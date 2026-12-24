/**
 * Persistent cart: MySQL for signed-in customers, localStorage for guests.
 * Cart mutations are serialized so a new Add-to-Cart action can never be
 * overwritten by an older MySQL sync request.
 */
(function(){
  "use strict";
  const KEY="ce_cart";
  const SYNC_KEY="ce_cart_synced_user";
  let serverReady=false;
  let catalogPromise=null;
  let initPromise=null;
  let saveQueue=Promise.resolve();
  let localRevision=0;
  let lastUserId=null;

  function read(){try{return JSON.parse(localStorage.getItem(KEY))||[];}catch(e){return [];}}
  function normalize(items){
    const out=[];
    for(const item of (Array.isArray(items)?items:[])){
      const id=String(item?.id||'').trim();
      const qty=Math.min(999,Math.max(1,Number(item?.qty)||1));
      if(!id) continue;
      const size=item?.size ?? null;
      const color=item?.color ?? null;
      const existing=out.find(x=>x.id===id&&x.size===size&&x.color===color);
      if(existing) existing.qty=Math.min(999,existing.qty+qty);
      else out.push({id,size,color,qty});
    }
    return out;
  }
  function write(items){
    localRevision++;
    localStorage.setItem(KEY,JSON.stringify(normalize(items)));
    document.dispatchEvent(new CustomEvent("cart:updated"));
  }
  function dispatchReady(){document.dispatchEvent(new CustomEvent("cart:ready"));}
  function findProduct(id){return (typeof PRODUCTS!=="undefined"?PRODUCTS:[]).find(p=>p.id===id);}

  function ensureCatalog(){
    if(typeof PRODUCTS!=="undefined"&&Array.isArray(PRODUCTS)&&PRODUCTS.length) return Promise.resolve(true);
    if(catalogPromise) return catalogPromise;
    catalogPromise=(async()=>{
      try{
        const r=await fetch("/shop-api/products",{credentials:"include",cache:"no-store"});
        if(!r.ok) return false;
        const d=await r.json();
        if(Array.isArray(d.products)&&typeof setProducts==="function") setProducts(d.products);
        return Array.isArray(d.products)&&d.products.length>0;
      }catch(e){return false;}
      finally{catalogPromise=null;}
    })();
    return catalogPromise;
  }

  async function api(path,options={}){
    const r=await fetch("/shop-api"+path,{
      method:options.method||"GET",
      headers:{"Content-Type":"application/json"},
      credentials:"include",
      cache:"no-store",
      body:options.body?JSON.stringify(options.body):undefined
    });
    let d=null; try{d=await r.json();}catch(e){}
    if(!r.ok) throw Object.assign(new Error((d&&d.error)||"Request failed"),{status:r.status});
    return d;
  }
  async function currentUser(){try{return(await api('/auth/me')).user;}catch(e){return null;}}

  function queueServerSave(items){
    const snapshot=normalize(items);
    saveQueue=saveQueue.then(async()=>{
      try{
        await api('/cart',{method:'POST',body:{items:snapshot}});
        serverReady=true;
      }catch(e){serverReady=false;throw e;}
    }).catch(()=>{});
    return saveQueue;
  }

  async function loadServer(){
    await ensureCatalog();
    const user=await currentUser();
    if(!user){serverReady=false;lastUserId=null;dispatchReady();return;}
    lastUserId=String(user.id);
    try{
      const startRevision=localRevision;
      const remote=normalize((await api('/cart')).items||[]);
      const currentLocal=read();
      const alreadySynced=localStorage.getItem(SYNC_KEY)===lastUserId;
      let merged=remote;

      // If the browser cart changed while the server request was in flight,
      // preserve that new local change instead of replacing it with stale data.
      if(!alreadySynced || localRevision!==startRevision){
        merged=normalize([...remote,...currentLocal]);
      }

      write(merged);
      localStorage.setItem(SYNC_KEY,lastUserId);
      serverReady=true;
      await queueServerSave(merged);
    }catch(e){serverReady=false;}
    dispatchReady();
  }

  function syncFromServer(){
    if(!initPromise) initPromise=loadServer();
    return initPromise;
  }

  function add(id,size,color,qty){
    qty=Math.max(1,Number(qty)||1);
    const items=read();
    const ex=items.find(i=>i.id===id&&i.size===size&&i.color===color);
    if(ex) ex.qty=Math.min(999,ex.qty+qty);
    else items.push({id,size:size||null,color:color||null,qty});
    write(items);

    // Always queue the newest complete cart. If initialization is still in
    // progress, wait for it first; the revised local cart is then saved.
    syncFromServer().then(()=>queueServerSave(read()));
  }

  function updateQty(index,qty){
    const items=read();
    if(!items[index]) return;
    if(qty<=0) items.splice(index,1); else items[index].qty=Math.min(999,Math.max(1,qty));
    write(items);
    syncFromServer().then(()=>queueServerSave(read()));
  }

  function remove(index){
    const items=read(); items.splice(index,1); write(items);
    syncFromServer().then(()=>queueServerSave(read()));
  }

  function clear(){
    write([]);
    syncFromServer().then(()=>queueServerSave([]));
  }

  function count(){return read().reduce((sum,i)=>sum+Math.max(0,Number(i.qty)||0),0);}
  function lines(){
    return read().map((item,index)=>{
      const product=findProduct(item.id);
      return {index,item,product,lineTotal:product?Number(product.price||0)*item.qty:0};
    }).filter(l=>l.product);
  }
  function subtotal(){return lines().reduce((sum,l)=>sum+l.lineTotal,0);}
  function forgetAccount(){localStorage.removeItem(SYNC_KEY);lastUserId=null;serverReady=false;}

  window.CreaseEditsCart={
    add,updateQty,remove,clear,count,lines,subtotal,read,syncFromServer,forgetAccount,
    get ready(){return serverReady;},
    get readyPromise(){return syncFromServer();}
  };

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>{initPromise=loadServer();});
  else initPromise=loadServer();
})();
