/** Persistent wishlist: MySQL for signed-in customers, localStorage for guests. */
(function(){
  "use strict";
  const KEY="ce_wishlist";
  let serverReady=false;
  function read(){try{return JSON.parse(localStorage.getItem(KEY))||[];}catch(e){return [];}}
  function write(ids){localStorage.setItem(KEY,JSON.stringify(ids));document.dispatchEvent(new CustomEvent("wishlist:updated"));}
  async function api(path,options={}){const r=await fetch("/shop-api"+path,{method:options.method||"GET",headers:{"Content-Type":"application/json"},credentials:"include",body:options.body?JSON.stringify(options.body):undefined});let d=null;try{d=await r.json();}catch(e){}if(!r.ok)throw Object.assign(new Error((d&&d.error)||"Request failed"),{status:r.status});return d;}
  async function currentUser(){try{return (await api('/auth/me')).user;}catch(e){return null;}}
  async function saveServer(ids){try{await api('/wishlist',{method:'POST',body:{ids}});serverReady=true;}catch(e){serverReady=false;}}
  async function loadServer(){
    const user=await currentUser();
    if(!user){serverReady=false;document.dispatchEvent(new CustomEvent('wishlist:ready'));return;}
    try{
      const remote=(await api('/wishlist')).ids||[];
      const alreadySynced=localStorage.getItem('ce_wishlist_synced_user')===String(user.id);
      const local=read();
      const merged=alreadySynced?remote:[...remote,...local.filter(id=>!remote.includes(id))];
      write(merged); await saveServer(merged);
      localStorage.setItem('ce_wishlist_synced_user',String(user.id));
      serverReady=true;
    }catch(e){serverReady=false;}
    document.dispatchEvent(new CustomEvent('wishlist:ready'));
  }
  function syncFromServer(){return loadServer();}
  function has(id){return read().includes(id);}
  function toggle(id){let ids=read();if(ids.includes(id))ids=ids.filter(x=>x!==id);else ids.push(id);write(ids);if(serverReady)saveServer(ids);else loadServer();return ids.includes(id);}
  function remove(id){const ids=read().filter(x=>x!==id);write(ids);if(serverReady)saveServer(ids);}
  function count(){return read().length;}
  function products(){const all=typeof PRODUCTS!=="undefined"?PRODUCTS:[];return read().map(id=>all.find(p=>p.id===id)).filter(Boolean);}
  function forgetAccount(){localStorage.removeItem('ce_wishlist_synced_user');}
  window.CreaseEditsWishlist={has,toggle,remove,count,products,read,syncFromServer,forgetAccount,get ready(){return serverReady;}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadServer);else loadServer();
})();
