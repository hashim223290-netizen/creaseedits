<?php
/** Crease Edits — MySQL/PHP API for Hostinger. */
ini_set('display_errors','0');
error_reporting(E_ALL);
require_once __DIR__ . '/config.php';

session_name('crease_session');
session_set_cookie_params(['httponly'=>true,'samesite'=>'Lax','secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
session_start();
header('Content-Type: application/json; charset=utf-8');

function respond(array $data,int $status=200):void{ http_response_code($status); echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES); exit; }
function err(string $message,int $status=400):void{ respond(['error'=>$message],$status); }
function body():array{ static $b=null; if($b===null){$b=json_decode(file_get_contents('php://input')?:'{}',true)??[];} return $b; }
function requireFields(array $fields):void{ $b=body(); foreach($fields as $f){if(!array_key_exists($f,$b)|| (is_string($b[$f])&&trim($b[$f])==='')) err("Missing required field: $f.");} }
function requireAuth():void{if(empty($_SESSION['userId']))err('You must be signed in to do that.',401);}
function requireAdmin():void{if(empty($_SESSION['userId'])||($_SESSION['role']??'')!=='admin')err('Admin access required.',403);}
function isEmail(string $v):bool{return (bool)filter_var(trim($v),FILTER_VALIDATE_EMAIL);}
function isPositiveNumber($v):bool{return is_numeric($v)&&(float)$v>0;}
function newId(string $p):string{return $p.'_'.base_convert((string)time(),10,36).base_convert((string)random_int(0,1679615),10,36);}
function iso(?string $v=null):string{return $v?:date('c');}
function jsonOut($v):string{return json_encode($v??[],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);}
function jsonIn($v,$default=[]){if($v===null||$v==='')return $default; $x=json_decode($v,true); return is_array($x)?$x:$default;}
function publicUser(array $u):array{unset($u['passwordHash']); return $u;}
function rowProduct(array $r):array{
  $rawImages=jsonIn($r['images']);
  $colorImages=[];
  $images=[];
  if(is_array($rawImages)){
    $isMap=false;
    foreach($rawImages as $k=>$v){ if(!is_int($k) && is_string($v)){$isMap=true;break;} }
    if($isMap){
      foreach($rawImages as $color=>$img){
        if(is_string($img) && trim($img)!=='') $colorImages[(string)$color]=(string)$img;
      }
      $images=array_values($colorImages);
    }else{
      $images=array_values(array_filter($rawImages,fn($v)=>is_string($v)&&trim($v)!==''));
      // Legacy compatibility: the first color-variant implementation stored
      // color images as a plain ordered array. If the number of saved images
      // exactly matches the number of named colors, reconstruct the mapping
      // by position so existing products continue to work without re-uploading.
      $savedColors=jsonIn($r['colors'],[]);
      if(count($savedColors)>1 && count($savedColors)===count($images)){
        foreach($savedColors as $i=>$color){
          $color=trim((string)$color);
          if($color!=='' && isset($images[$i])) $colorImages[$color]=$images[$i];
        }
      }
    }
  }
  return ['id'=>$r['id'],'name'=>$r['name'],'category'=>$r['category'],'price'=>(float)$r['price'],'oldPrice'=>$r['old_price']===null?null:(float)$r['old_price'],'stock'=>(int)$r['stock'],'rating'=>(float)$r['rating'],'reviews'=>(int)$r['review_count'],'tags'=>jsonIn($r['tags']), 'colors'=>jsonIn($r['colors'],['Default']),'sizes'=>jsonIn($r['sizes'],['One Size']),'images'=>$images,'colorImages'=>$colorImages, 'desc'=>$r['description']??'', 'createdAt'=>iso($r['created_at']??null), 'updatedAt'=>$r['updated_at']?iso($r['updated_at']):null];
}
function getProductRow(string $id):?array{$s=db()->prepare('SELECT * FROM products WHERE id=? LIMIT 1');$s->execute([$id]);$r=$s->fetch();return $r?:null;}
function getUserRow(string $id):?array{$s=db()->prepare('SELECT * FROM users WHERE id=? LIMIT 1');$s->execute([$id]);$r=$s->fetch();return $r?:null;}
function settings():array{ $r=db()->query('SELECT setting_key,setting_value FROM settings')->fetchAll(); $out=[]; foreach($r as $x)$out[$x['setting_key']]=json_decode($x['setting_value'],true); return $out; }
function settingGet(string $key):void{
  $allowed=['homeHeroImage','siteFavicon','shippingFee','taxRate','freeShippingThreshold'];
  if(!in_array($key,$allowed,true)) err('Setting not found.',404);
  $s=db()->prepare('SELECT setting_value FROM settings WHERE setting_key=? LIMIT 1');
  $s->execute([$key]);
  $row=$s->fetch();
  $value=$row ? json_decode($row['setting_value'],true) : null;
  if($value===null && $key==='homeHeroImage') $value='/uploads/shop-front.jpg';
  if($value===null && $key==='siteFavicon') $value='/icons/favicon.svg';
  if($value===null && $key==='shippingFee') $value=200;
  if($value===null && $key==='taxRate') $value=0.05;
  if($value===null && $key==='freeShippingThreshold') $value=5000;
  respond(['key'=>$key,'value'=>$value]);
}
function settingUpdate(string $key):void{
  requireAdmin();
  $allowed=['homeHeroImage','siteFavicon','shippingFee','taxRate','freeShippingThreshold'];
  if(!in_array($key,$allowed,true)) err('Setting not found.',404);
  $b=body(); $value=$b['value']??null;
  if($key==='homeHeroImage' || $key==='siteFavicon'){
    if(!is_string($value)||trim($value)==='') err('A setting value is required.');
    if($key==='homeHeroImage' && !preg_match('#^/uploads/[A-Za-z0-9._/-]+$#',$value)) err('Invalid hero image path.');
    if($key==='siteFavicon' && !preg_match('#^/uploads/[A-Za-z0-9._/-]+$#',$value)) err('Invalid website logo path.');
  } else {
    if(!is_numeric($value) || (float)$value < 0) err('Setting value must be a non-negative number.');
    $value=(float)$value;
    if($key==='taxRate' && $value>1) err('Tax rate must be between 0 and 100%.');
  }
  $s=db()->prepare('INSERT INTO settings(setting_key,setting_value) VALUES(?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)');
  $s->execute([$key,json_encode($value,JSON_UNESCAPED_SLASHES)]);
  respond(['ok'=>true,'key'=>$key,'value'=>$value]);
}

$path=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)??'/'; $base='/shop-api'; if(strpos($path,$base)===0)$path=substr($path,strlen($base)); $path='/'.trim($path,'/');
$seg=array_values(array_filter(explode('/',trim($path,'/')))); $resource=$seg[0]??''; $a=$seg[1]??null; $bseg=$seg[2]??null; $method=strtoupper($_SERVER['REQUEST_METHOD']??'GET');
if($method==='OPTIONS'){http_response_code(204);exit;}

try {
 switch($resource){
 case 'health': respond(['ok'=>true,'php'=>PHP_VERSION,'database'=>'mysql','time'=>date('c')]);
 case 'auth':
   if($method==='POST'&&$a==='register')authRegister(); elseif($method==='POST'&&$a==='login')authLogin(); elseif($method==='POST'&&$a==='logout')authLogout(); elseif($method==='GET'&&$a==='me')authMe(); else err('Auth route not found.',404); break;
 case 'cart':
   if($method==='GET'&&$a===null)cartGet(); elseif($method==='POST'&&$a===null)cartSave(); else err('Cart route not found.',404); break;
 case 'wishlist':
   if($method==='GET'&&$a===null)wishlistGet(); elseif($method==='POST'&&$a===null)wishlistSave(); else err('Wishlist route not found.',404); break;
 case 'products':
   if($method==='GET'&&$a===null)productsAll(); elseif($method==='GET')productsOne($a); elseif($method==='POST'&&$a===null)productsCreate(); elseif($method==='PUT')productsUpdate($a); elseif($method==='DELETE')productsDelete($a); else err('Products route not found.',404); break;
 case 'settings':
   if($method==='GET'&&$a!==null)settingGet($a); elseif($method==='PUT'&&$a!==null)settingUpdate($a); else err('Settings route not found.',404); break;
 case 'category-cards':
   categoryCardsEnsure();
   if($method==='GET'&&$a===null)categoryCardsList(); elseif($method==='POST'&&$a===null)categoryCardsCreate(); elseif($method==='PUT'&&$a!==null)categoryCardsUpdate($a); elseif($method==='DELETE'&&$a!==null)categoryCardsDelete($a); else err('Category cards route not found.',404); break;
 case 'orders':
   if($method==='POST'&&$a===null)ordersCreate(); elseif($method==='GET'&&$a===null)ordersAll(); elseif($method==='GET')ordersOne($a); elseif($method==='PUT'&&$bseg==='status')ordersStatus($a); elseif($method==='DELETE'&&$a===null)ordersDeleteAll(); else err('Orders route not found.',404); break;
 case 'reviews': if($method==='GET'&&$a!==null)reviewsGet($a); elseif($method==='POST'&&$a!==null)reviewsAdd($a); else err('Reviews route not found.',404); break;
 case 'admin': if($method==='POST'&&$a==='login')adminLogin(); elseif($method==='POST'&&$a==='logout')adminLogout(); elseif($method==='GET'&&$a==='session')adminSession(); elseif($method==='GET'&&$a==='stats')adminStats(); elseif($method==='POST'&&$a==='new-arrivals'&&$bseg==='clear')adminClearNewArrivals(); else err('Admin route not found.',404); break;
 case 'contact': if($method==='POST'&&$a===null)contactSend(); elseif($method==='POST'&&$a==='newsletter')newsletter(); else err('Contact route not found.',404); break;
 case 'upload': if($method==='POST')uploadImage(); else err('Upload route not found.',404); break;
 default: err('API route not found.',404);
 }
} catch(PDOException $e){ error_log($e->getMessage()); err('A database error occurred. Please try again.',500); } catch(Throwable $e){ error_log($e->getMessage()); err('Server error. Please try again.',500); }

function authRegister():void{requireFields(['name','email','password']);$b=body();$name=trim($b['name']);$email=strtolower(trim($b['email']));$pass=$b['password'];if(strlen($name)<2)err('Enter your full name.');if(!isEmail($email))err('Enter a valid email address.');if(strlen($pass)<6)err('Password must be at least 6 characters.');$q=db()->prepare('SELECT id FROM users WHERE email=? LIMIT 1');$q->execute([$email]);if($q->fetch())err('An account with that email already exists.',409);$u=['id'=>newId('u'),'name'=>$name,'email'=>$email,'passwordHash'=>password_hash($pass,PASSWORD_DEFAULT),'role'=>'customer','createdAt'=>date('c')];$s=db()->prepare('INSERT INTO users(id,name,email,password_hash,role,created_at) VALUES(?,?,?,?,?,?)');$s->execute([$u['id'],$u['name'],$u['email'],$u['passwordHash'],$u['role'],$u['createdAt']]);$_SESSION['userId']=$u['id'];$_SESSION['role']='customer';respond(['user'=>publicUser($u)],201);}
function verifyPass(string $plain,string $stored):bool{return password_verify($plain,$stored);}
function authLogin():void{requireFields(['email','password']);$b=body();$email=strtolower(trim($b['email']));$s=db()->prepare('SELECT * FROM users WHERE email=? LIMIT 1');$s->execute([$email]);$u=$s->fetch();if(!$u||!verifyPass($b['password'],$u['password_hash']))err('Incorrect email or password.',401);$_SESSION['userId']=$u['id'];$_SESSION['role']=$u['role'];respond(['user'=>publicUser(['id'=>$u['id'],'name'=>$u['name'],'email'=>$u['email'],'passwordHash'=>$u['password_hash'],'role'=>$u['role'],'createdAt'=>iso($u['created_at'])])]);}
function authLogout():void{$_SESSION=[];if(ini_get('session.use_cookies')){$p=session_get_cookie_params();setcookie(session_name(),'',['expires'=>time()-42000,'path'=>$p['path'],'domain'=>$p['domain'],'secure'=>$p['secure'],'httponly'=>$p['httponly'],'samesite'=>$p['samesite']??'Lax']);}session_destroy();respond(['ok'=>true]);}
function authMe():void{requireAuth();$u=getUserRow($_SESSION['userId']);if(!$u)err('Account not found.',404);respond(['user'=>publicUser(['id'=>$u['id'],'name'=>$u['name'],'email'=>$u['email'],'passwordHash'=>$u['password_hash'],'role'=>$u['role'],'createdAt'=>iso($u['created_at'])])]);}

function cartGet():void{
  requireAuth();
  $uid=$_SESSION['userId'];
  $s=db()->prepare('SELECT product_id,size_value,color_value,qty FROM cart_items WHERE user_id=? ORDER BY id ASC');
  $s->execute([$uid]);
  $items=[];
  foreach($s->fetchAll() as $r){$items[]=['id'=>$r['product_id'],'size'=>$r['size_value'],'color'=>$r['color_value'],'qty'=>(int)$r['qty']];}
  respond(['items'=>$items]);
}
function cartSave():void{
  requireAuth();
  $b=body(); $items=$b['items']??[]; if(!is_array($items))err('Invalid cart data.');
  $uid=$_SESSION['userId']; $pdo=db(); $pdo->beginTransaction();
  try{
    $del=$pdo->prepare('DELETE FROM cart_items WHERE user_id=?'); $del->execute([$uid]);
    $ins=$pdo->prepare('INSERT INTO cart_items(user_id,product_id,size_value,color_value,qty) VALUES(?,?,?,?,?)');
    $valid=[];
    foreach($items as $item){
      $pid=trim((string)($item['id']??'')); $qty=(int)($item['qty']??0); if($pid===''||$qty<1)continue;
      if(!getProductRow($pid))continue;
      $size=isset($item['size'])&&$item['size']!==''?(string)$item['size']:null;
      $color=isset($item['color'])&&$item['color']!==''?(string)$item['color']:null;
      $qty=min($qty,999);
      $ins->execute([$uid,$pid,$size,$color,$qty]);
      $valid[]=['id'=>$pid,'size'=>$size,'color'=>$color,'qty'=>$qty];
    }
    $pdo->commit(); respond(['items'=>$valid]);
  }catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();throw $e;}
}
function wishlistGet():void{
  requireAuth();
  $s=db()->prepare('SELECT product_id FROM wishlist_items WHERE user_id=? ORDER BY id ASC'); $s->execute([$_SESSION['userId']]);
  respond(['ids'=>array_values(array_map(fn($r)=>$r['product_id'],$s->fetchAll()))]);
}
function wishlistSave():void{
  requireAuth();
  $b=body(); $ids=$b['ids']??[]; if(!is_array($ids))err('Invalid wishlist data.');
  $pdo=db(); $pdo->beginTransaction();
  try{
    $del=$pdo->prepare('DELETE FROM wishlist_items WHERE user_id=?'); $del->execute([$_SESSION['userId']]);
    $ins=$pdo->prepare('INSERT INTO wishlist_items(user_id,product_id) VALUES(?,?)'); $valid=[]; $seen=[];
    foreach($ids as $raw){$pid=trim((string)$raw);if($pid===''||isset($seen[$pid])||!getProductRow($pid))continue;$seen[$pid]=true;$ins->execute([$_SESSION['userId'],$pid]);$valid[]=$pid;}
    $pdo->commit(); respond(['ids'=>$valid]);
  }catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();throw $e;}
}

function productsAll():void{$sql='SELECT * FROM products';$where=[];$params=[];$q=$_GET;if(!empty($q['category'])){$where[]='category=?';$params[]=$q['category'];}if(!empty($q['tag'])){$where[]='JSON_CONTAINS(tags, ?)';$params[]=json_encode($q['tag']);}if(!empty($q['search'])){$where[]='LOWER(name) LIKE ?';$params[]='%'.strtolower($q['search']).'%';}if(isset($q['minPrice'])){$where[]='price>=?';$params[]=(float)$q['minPrice'];}if(isset($q['maxPrice'])){$where[]='price<=?';$params[]=(float)$q['maxPrice'];}if($where)$sql.=' WHERE '.implode(' AND ',$where);switch($q['sort']??''){case'price-asc':$sql.=' ORDER BY price ASC';break;case'price-desc':$sql.=' ORDER BY price DESC';break;case'rating':$sql.=' ORDER BY rating DESC';break;case'newest':$sql.=' ORDER BY created_at DESC';break;default:$sql.=' ORDER BY created_at DESC';}$s=db()->prepare($sql);$s->execute($params);$out=array_map('rowProduct',$s->fetchAll());respond(['count'=>count($out),'products'=>array_values($out)]);}
function productsOne(string $id):void{$r=getProductRow($id);if(!$r)err('Product not found.',404);respond(['product'=>rowProduct($r)]);}
function productsCreate():void{requireAdmin();requireFields(['name','category','price']);$b=body();$name=trim($b['name']);$price=(float)$b['price'];$oldPrice=array_key_exists('oldPrice',$b)&&$b['oldPrice']!==null&&$b['oldPrice']!==''?(float)$b['oldPrice']:null;if($name==='')err('Product name is required.');if(!isPositiveNumber($price))err('Price must be a positive number.');if($oldPrice!==null&&($oldPrice<=0||$oldPrice<=$price))err('Regular price must be higher than the discounted price.');$id=newId('p');$tags=isset($b['tags'])&&is_array($b['tags'])&&count($b['tags'])?array_values(array_unique($b['tags'])):[];if($oldPrice!==null&&!in_array('sale',$tags,true))$tags[]='sale';$colors=isset($b['colors'])&&is_array($b['colors'])&&count($b['colors'])?$b['colors']:['Default'];$sizes=isset($b['sizes'])&&is_array($b['sizes'])&&count($b['sizes'])?$b['sizes']:['One Size'];$images=isset($b['images'])&&is_array($b['images'])&&count($b['images'])?$b['images']:[];$colorImages=isset($b['colorImages'])&&is_array($b['colorImages'])?$b['colorImages']:[];if($colorImages){$clean=[];foreach($colorImages as $color=>$img){$color=trim((string)$color);$img=trim((string)$img);if($color!==''&&$img!=='')$clean[$color]=$img;}if($clean){$colorImages=$clean;$colors=array_values(array_unique(array_merge($colors,array_keys($clean))));$images=$clean;}}$now=date('c');$s=db()->prepare('INSERT INTO products(id,name,category,price,old_price,stock,rating,review_count,tags,colors,sizes,images,description,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');$s->execute([$id,$name,$b['category']??'men',$price,$oldPrice,(int)($b['stock']??0),0,0,jsonOut($tags),jsonOut($colors),jsonOut($sizes),jsonOut($images),$b['desc']??'',$now,$now]);respond(['product'=>rowProduct(getProductRow($id))],201);}
function productsUpdate(string $id):void{requireAdmin();$existing=getProductRow($id);if(!$existing)err('Product not found.',404);$b=body();$nextPrice=array_key_exists('price',$b)?(float)$b['price']:(float)$existing['price'];$nextOld=array_key_exists('oldPrice',$b)?($b['oldPrice']===''||$b['oldPrice']===null?null:(float)$b['oldPrice']):($existing['old_price']===null?null:(float)$existing['old_price']);if(array_key_exists('price',$b)&&!isPositiveNumber($b['price']))err('Price must be a positive number.');if($nextOld!==null&&($nextOld<=0||$nextOld<=$nextPrice))err('Regular price must be higher than the discounted price.');if(array_key_exists('colorImages',$b)){if(!is_array($b['colorImages']))err('Invalid color images.');$clean=[];foreach($b['colorImages'] as $color=>$img){$color=trim((string)$color);$img=trim((string)$img);if($color!==''&&$img!=='')$clean[$color]=$img;}$b['colorImages']=$clean;if($clean){$existingColors=array_key_exists('colors',$b)?(is_array($b['colors'])?$b['colors']:[]):jsonIn($existing['colors'],['Default']);$b['colors']=array_values(array_unique(array_merge($existingColors,array_keys($clean))));$b['images']=$clean;}}$map=['name'=>'name','category'=>'category','price'=>'price','oldPrice'=>'old_price','stock'=>'stock','images'=>'images','colors'=>'colors','sizes'=>'sizes','desc'=>'description','tags'=>'tags','rating'=>'rating','reviews'=>'review_count'];$sets=[];$vals=[];foreach($map as $k=>$col){if(array_key_exists($k,$b)){ $v=$b[$k]; if(in_array($k,['images','colors','sizes','tags'],true))$v=jsonOut($v); if($k==='oldPrice')$v=$v===''||$v===null?null:(float)$v; $sets[]="$col=?";$vals[]=$v;}}if(array_key_exists('oldPrice',$b)&&!array_key_exists('tags',$b)){$tags=jsonIn($existing['tags'],[]);$tags=array_values(array_filter($tags,fn($t)=>$t!=='sale'));if($nextOld!==null)$tags[]='sale';$sets[]='tags=?';$vals[]=jsonOut(array_values(array_unique($tags)));}$sets[]='updated_at=?';$vals[]=date('c');$vals[]=$id;$s=db()->prepare('UPDATE products SET '.implode(',',$sets).' WHERE id=?');$s->execute($vals);respond(['product'=>rowProduct(getProductRow($id))]);}
function productsDelete(string $id):void{requireAdmin();$s=db()->prepare('DELETE FROM products WHERE id=?');$s->execute([$id]);if(!$s->rowCount())err('Product not found.',404);respond(['ok'=>true]);}

function ordersCreate():void{requireFields(['items','customer','shipping']);$b=body();$items=$b['items'];if(!is_array($items)||!count($items))err('Your cart is empty.');$pdo=db();$pdo->beginTransaction();try{$subtotal=0;$lines=[];foreach($items as $line){$pid=$line['id']??'';$qty=max(1,(int)($line['qty']??1));$r=getProductRow($pid);if(!$r)throw new RuntimeException("Unknown product: $pid");if((int)$r['stock']<$qty)err('"'.$r['name'].'" only has '.$r['stock'].' left in stock.',409);$prod=rowProduct($r);$subtotal+=(float)$prod['price']*$qty;$lines[]=['productId'=>$prod['id'],'name'=>$prod['name'],'price'=>$prod['price'],'qty'=>$qty,'size'=>$line['size']??null,'color'=>$line['color']??null];}$cfg=settings();$threshold=(float)($cfg['freeShippingThreshold']??5000);$shippingFee=array_key_exists('shippingFee',$cfg)?(float)$cfg['shippingFee']:(float)($cfg['flatShippingRate']??200);$taxRate=(float)($cfg['taxRate']??0.05);$shipping=($threshold>0 && $subtotal>=$threshold)?0:$shippingFee;$tax=$subtotal*$taxRate;$total=$subtotal+$shipping+$tax;$orderId=(string)random_int(100000,999999).'-'.base_convert((string)time(),10,36);$now=date('c');$s=$pdo->prepare('INSERT INTO orders(id,user_id,customer_json,shipping_json,payment_method,subtotal,shipping_cost,tax,total,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)');$s->execute([$orderId,$_SESSION['userId']??null,jsonOut($b['customer']),jsonOut($b['shipping']),$b['paymentMethod']??'card',round($subtotal,2),round($shipping,2),round($tax,2),round($total,2),'pending',$now]);$oi=$pdo->prepare('INSERT INTO order_items(order_id,product_id,name,price,qty,size_value,color_value) VALUES(?,?,?,?,?,?,?)');$up=$pdo->prepare('UPDATE products SET stock=stock-? WHERE id=? AND stock>=?');foreach($lines as $line){$oi->execute([$orderId,$line['productId'],$line['name'],$line['price'],$line['qty'],$line['size'],$line['color']]);$up->execute([$line['qty'],$line['productId'],$line['qty']]);} $pdo->commit();respond(['order'=>['id'=>$orderId,'userId'=>$_SESSION['userId']??null,'customer'=>$b['customer'],'shipping'=>$b['shipping'],'paymentMethod'=>$b['paymentMethod']??'card','items'=>$lines,'subtotal'=>round($subtotal,2),'shippingCost'=>round($shipping,2),'tax'=>round($tax,2),'total'=>round($total,2),'status'=>'pending','createdAt'=>$now]],201);}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();if($e instanceof RuntimeException)err($e->getMessage(),400);throw $e;}}
function orderFromRow(array $r):array{
  $s=db()->prepare('SELECT product_id,name,price,qty,size_value,color_value FROM order_items WHERE order_id=?');
  $s->execute([$r['id']]);
  $items=[];
  foreach($s->fetchAll() as $i){
    $imageUrl=null;
    if(!empty($i['product_id'])){
      $product=getProductRow((string)$i['product_id']);
      if($product){
        $images=jsonIn($product['images']??'[]');
        if(is_array($images)&&!empty($images[0])) $imageUrl=(string)$images[0];
      }
    }
    $items[]=['productId'=>$i['product_id'],'name'=>$i['name'],'price'=>(float)$i['price'],'qty'=>(int)$i['qty'],'size'=>$i['size_value'],'color'=>$i['color_value'],'image'=>$imageUrl];
  }
  return ['id'=>$r['id'],'userId'=>$r['user_id'],'customer'=>jsonIn($r['customer_json']), 'shipping'=>jsonIn($r['shipping_json']),'paymentMethod'=>$r['payment_method'],'items'=>$items,'subtotal'=>(float)$r['subtotal'],'shippingCost'=>(float)$r['shipping_cost'],'tax'=>(float)$r['tax'],'total'=>(float)$r['total'],'status'=>$r['status'],'createdAt'=>iso($r['created_at'])];
}
function ordersAll():void{requireAuth();$pdo=db();if(($_SESSION['role']??'')==='admin'){$rows=$pdo->query('SELECT * FROM orders ORDER BY created_at DESC')->fetchAll();}else{$s=$pdo->prepare('SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC');$s->execute([$_SESSION['userId']]);$rows=$s->fetchAll();}respond(['orders'=>array_map('orderFromRow',$rows)]);}
function ordersOne(string $id):void{requireAuth();$s=db()->prepare('SELECT * FROM orders WHERE id=? LIMIT 1');$s->execute([$id]);$r=$s->fetch();if(!$r)err('Order not found.',404);if(($_SESSION['role']??'')!=='admin'&&$r['user_id']!==$_SESSION['userId'])err("You don't have access to this order.",403);respond(['order'=>orderFromRow($r)]);}
function ordersStatus(string $id):void{requireAdmin();requireFields(['status']);$status=body()['status'];if(!in_array($status,['pending','processing','shipped','delivered','cancelled'],true))err('Invalid order status.');$s=db()->prepare('UPDATE orders SET status=? WHERE id=?');$s->execute([$status,$id]);if(!$s->rowCount())err('Order not found.',404);$q=db()->prepare('SELECT * FROM orders WHERE id=?');$q->execute([$id]);respond(['order'=>orderFromRow($q->fetch())]);}
function ordersDeleteAll():void{requireAdmin();db()->exec('DELETE FROM orders');respond(['ok'=>true]);}

function reviewsGet(string $pid):void{$s=db()->prepare('SELECT * FROM reviews WHERE product_id=? ORDER BY created_at DESC');$s->execute([$pid]);$rows=$s->fetchAll();$out=array_map(fn($r)=>['id'=>$r['id'],'productId'=>$r['product_id'],'userId'=>$r['user_id'],'name'=>$r['name'],'rating'=>(int)$r['rating'],'text'=>$r['review_text'],'createdAt'=>iso($r['created_at'])],$rows);respond(['reviews'=>$out]);}
function reviewsAdd(string $pid):void{requireAuth();requireFields(['rating','text']);$b=body();$rating=(int)$b['rating'];$text=trim($b['text']);if($rating<1||$rating>5)err('Rating must be between 1 and 5.');if(strlen($text)<3)err('Review text is too short.');$p=getProductRow($pid);if(!$p)err('Product not found.',404);$u=getUserRow($_SESSION['userId']);$review=['id'=>newId('r'),'productId'=>$pid,'userId'=>$_SESSION['userId'],'name'=>$u['name']??'Customer','rating'=>$rating,'text'=>$text,'createdAt'=>date('c')];$s=db()->prepare('INSERT INTO reviews(id,product_id,user_id,name,rating,review_text,created_at) VALUES(?,?,?,?,?,?,?)');$s->execute([$review['id'],$pid,$_SESSION['userId'],$review['name'],$rating,$text,$review['createdAt']]);$a=db()->prepare('SELECT AVG(rating) avg, COUNT(*) cnt FROM reviews WHERE product_id=?');$a->execute([$pid]);$avg=$a->fetch();$up=db()->prepare('UPDATE products SET rating=?, review_count=?, updated_at=? WHERE id=?');$up->execute([round((float)$avg['avg'],1),(int)$avg['cnt'],date('c'),$pid]);respond(['review'=>$review],201);}

function adminLogin():void{requireFields(['email','password']);$b=body();$s=db()->prepare("SELECT * FROM users WHERE email=? AND role='admin' LIMIT 1");$s->execute([strtolower(trim($b['email']))]);$u=$s->fetch();if(!$u||!verifyPass($b['password'],$u['password_hash']))err('Incorrect admin email or password.',401);$_SESSION['userId']=$u['id'];$_SESSION['role']='admin';respond(['admin'=>publicUser(['id'=>$u['id'],'name'=>$u['name'],'email'=>$u['email'],'passwordHash'=>$u['password_hash'],'role'=>$u['role'],'createdAt'=>iso($u['created_at'])])]);}
function adminLogout():void{authLogout();}
function adminSession():void{respond(['isAdmin'=>!empty($_SESSION['userId'])&&($_SESSION['role']??'')==='admin']);}
function adminClearNewArrivals():void{
  requireAdmin();
  $pdo=db();
  $rows=$pdo->query('SELECT id,tags FROM products')->fetchAll();
  $pdo->beginTransaction();
  try{
    $stmt=$pdo->prepare('UPDATE products SET tags=?, updated_at=? WHERE id=?');
    $removed=0; $now=date('c');
    foreach($rows as $row){
      $tags=jsonIn($row['tags']??'[]',[]);
      if(!is_array($tags)||!in_array('new',$tags,true)) continue;
      $next=array_values(array_filter($tags,fn($tag)=>$tag!=='new'));
      $stmt->execute([jsonOut($next),$now,$row['id']]);
      $removed++;
    }
    $pdo->commit();
    respond(['ok'=>true,'removed'=>$removed]);
  }catch(Throwable $e){
    if($pdo->inTransaction())$pdo->rollBack();
    throw $e;
  }
}
function adminStats():void{requireAdmin();$pdo=db();$total=(int)$pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();$low=(int)$pdo->query('SELECT COUNT(*) FROM products WHERE stock>0 AND stock<=5')->fetchColumn();$out=(int)$pdo->query('SELECT COUNT(*) FROM products WHERE stock=0')->fetchColumn();$orders=(int)$pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();$rev=(float)$pdo->query('SELECT COALESCE(SUM(total),0) FROM orders WHERE status<>"cancelled"')->fetchColumn();$cust=(int)$pdo->query("SELECT COUNT(*) FROM users WHERE role='customer'")->fetchColumn();$recent=$pdo->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 5')->fetchAll();respond(['totalProducts'=>$total,'lowStock'=>$low,'outOfStock'=>$out,'totalOrders'=>$orders,'revenue'=>round($rev,2),'totalCustomers'=>$cust,'recentOrders'=>array_map('orderFromRow',$recent)]);}

function categoryCardsEnsure():void{
  static $ready=false;
  if($ready) return;
  db()->exec("CREATE TABLE IF NOT EXISTS category_cards (
    id VARCHAR(80) NOT NULL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NULL,
    INDEX idx_category_cards_order (sort_order, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
  categoryCardsSeedDefaults();
  $ready=true;
}
function categoryCardFromRow(array $r):array{
  return ['id'=>(string)$r['id'],'title'=>(string)$r['title'],'image'=>(string)$r['image_url'],'sortOrder'=>(int)$r['sort_order'],'createdAt'=>iso($r['created_at']??null),'updatedAt'=>$r['updated_at']?iso($r['updated_at']):null];
}
function validCategoryImage(string $value):bool{
  return (bool)preg_match('#^/uploads/[A-Za-z0-9._/-]+$#',$value) ||
         (bool)preg_match('#^https?://[^\s<>"\']+$#i',$value);
}
function categoryCardsSeedDefaults():void{
  $pdo=db();
  $count=(int)$pdo->query('SELECT COUNT(*) FROM category_cards')->fetchColumn();
  if($count>0)return;
  $defaults=[
    ['Men','https://picsum.photos/seed/catmen/500/650'],
    ['Women','https://picsum.photos/seed/catwomen/500/650'],
    ['Shoes','https://picsum.photos/seed/catshoes/500/650'],
    ['Accessories','https://picsum.photos/seed/catacc/500/650']
  ];
  $now=date('Y-m-d H:i:s');
  $s=$pdo->prepare('INSERT INTO category_cards(id,title,image_url,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?)');
  foreach($defaults as $i=>$card)$s->execute([newId('cat'),$card[0],$card[1],$i,$now,$now]);
}

function categoryCardsList():void{
  $rows=db()->query('SELECT * FROM category_cards ORDER BY sort_order ASC, created_at ASC')->fetchAll();
  respond(['cards'=>array_map('categoryCardFromRow',$rows)]);
}
function categoryCardsCreate():void{
  requireAdmin(); requireFields(['title','image']); categoryCardsEnsure();
  $b=body(); $title=trim((string)$b['title']); $image=trim((string)$b['image']);
  if($title===''||mb_strlen($title)>120) err('Card text must be between 1 and 120 characters.');
  if(!validCategoryImage($image)) err('Invalid category card image path.');
  $next=(int)db()->query('SELECT COALESCE(MAX(sort_order),-1)+1 FROM category_cards')->fetchColumn();
  $now=date('Y-m-d H:i:s'); $id=newId('cat');
  $s=db()->prepare('INSERT INTO category_cards(id,title,image_url,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?)');
  $s->execute([$id,$title,$image,$next,$now,$now]);
  $q=db()->prepare('SELECT * FROM category_cards WHERE id=?'); $q->execute([$id]);
  respond(['card'=>categoryCardFromRow($q->fetch())],201);
}
function categoryCardsUpdate(string $id):void{
  requireAdmin(); categoryCardsEnsure();
  $b=body(); $q=db()->prepare('SELECT * FROM category_cards WHERE id=? LIMIT 1'); $q->execute([$id]); $row=$q->fetch(); if(!$row) err('Category card not found.',404);
  $title=array_key_exists('title',$b)?trim((string)$b['title']):(string)$row['title'];
  $image=array_key_exists('image',$b)?trim((string)$b['image']):(string)$row['image_url'];
  $order=array_key_exists('sortOrder',$b)?(int)$b['sortOrder']:(int)$row['sort_order'];
  if($title===''||mb_strlen($title)>120) err('Card text must be between 1 and 120 characters.');
  if(!validCategoryImage($image)) err('Invalid category card image path.');
  $s=db()->prepare('UPDATE category_cards SET title=?,image_url=?,sort_order=?,updated_at=? WHERE id=?');
  $s->execute([$title,$image,max(0,$order),date('Y-m-d H:i:s'),$id]);
  $q=db()->prepare('SELECT * FROM category_cards WHERE id=?'); $q->execute([$id]);
  respond(['card'=>categoryCardFromRow($q->fetch())]);
}
function categoryCardsDelete(string $id):void{
  requireAdmin(); categoryCardsEnsure();
  $s=db()->prepare('DELETE FROM category_cards WHERE id=?'); $s->execute([$id]);
  if(!$s->rowCount()) err('Category card not found.',404);
  respond(['ok'=>true]);
}

function contactSend():void{requireFields(['name','email','message']);$b=body();$name=trim($b['name']);$email=trim($b['email']);$msg=trim($b['message']);if($name==='')err('Enter your name.');if(!isEmail($email))err('Enter a valid email address.');if(strlen($msg)<3)err('Enter a message.');$s=db()->prepare('INSERT INTO contact_messages(id,name,email,subject,message,created_at) VALUES(?,?,?,?,?,?)');$s->execute([newId('m'),$name,$email,$b['subject']??'General enquiry',$msg,date('c')]);respond(['ok'=>true],201);}
function newsletter():void{requireFields(['email']);$email=strtolower(trim(body()['email']));if(!isEmail($email))err('Enter a valid email address.');$q=db()->prepare('SELECT id FROM newsletter WHERE email=? LIMIT 1');$q->execute([$email]);if($q->fetch())respond(['ok'=>true,'alreadySubscribed'=>true]);$s=db()->prepare('INSERT INTO newsletter(email,subscribed_at) VALUES(?,?)');$s->execute([$email,date('c')]);respond(['ok'=>true],201);}
function uploadImage():void{requireAdmin();$data=body()['data']??'';if(!is_string($data)||!$data)err('No image data provided.');if(!preg_match('/^data:(image\/[a-zA-Z0-9.+\-]+);base64,([A-Za-z0-9+\/=]+)$/',$data,$m))err('Invalid image data.');$ext=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif','image/x-icon'=>'ico','image/vnd.microsoft.icon'=>'ico'][$m[1]]??null;if(!$ext)err('Only JPG, PNG, WEBP, or GIF images are allowed.');$buf=base64_decode($m[2],true);if($buf===false||strlen($buf)>5*1024*1024)err('Image is too large (max 5 MB).',413);$dir=dirname(__DIR__).'/uploads';if(!is_dir($dir))mkdir($dir,0755,true);$file='img_'.base_convert((string)time(),10,36).'_'.substr(base_convert((string)random_int(0,1679615),10,36),0,6).'.'.$ext;if(file_put_contents($dir.'/'.$file,$buf)===false)err('Could not save image.',500);respond(['url'=>'/uploads/'.$file],201);}
