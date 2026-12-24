/** checkout.js — renders the live MySQL-backed cart and places orders. */
(function(){
  "use strict";
  let initialized=false;
  let checkoutSettings={shippingFee:200,taxRate:0.05,freeShippingThreshold:5000};

  document.addEventListener("components:ready", async function(){
    if(initialized) return;
    initialized=true;
    await waitForCartAndCatalog();
    await loadCheckoutSettings();
    init();
  });

  async function waitForCartAndCatalog(){
    try{
      if(window.CreaseEditsCart?.readyPromise) await window.CreaseEditsCart.readyPromise;
    }catch(e){}
    if(window.CreaseEditsCart?.lines?.().length) return;

    // A second catalog request is intentional: checkout must be able to
    // render even if cart initialization and components loaded concurrently.
    try{
      if(window.CEApi){
        const data=await window.CEApi.getProducts();
        if(Array.isArray(data.products)&&typeof setProducts==='function') setProducts(data.products);
      }
    }catch(e){}
  }

  async function loadCheckoutSettings(){
    try{
      if(!window.CEApi) return;
      const [shipping,tax,threshold]=await Promise.all([
        window.CEApi.getSetting("shippingFee"),
        window.CEApi.getSetting("taxRate"),
        window.CEApi.getSetting("freeShippingThreshold")
      ]);
      const nextShipping=Number(shipping?.value);
      const nextTax=Number(tax?.value);
      const nextThreshold=Number(threshold?.value);
      if(Number.isFinite(nextShipping)&&nextShipping>=0) checkoutSettings.shippingFee=nextShipping;
      if(Number.isFinite(nextTax)&&nextTax>=0&&nextTax<=1) checkoutSettings.taxRate=nextTax;
      if(Number.isFinite(nextThreshold)&&nextThreshold>=0) checkoutSettings.freeShippingThreshold=nextThreshold;
    }catch(e){
      console.warn("Could not load checkout settings; using defaults.",e);
    }
  }

  function init(){
    const summary=document.getElementById("checkoutSummary");
    if(!summary)return;
    renderSummary();
    wireForm();
  }

  function renderSummary(){
    const lines=window.CreaseEditsCart.lines();
    const wrap=document.getElementById("checkoutSummary");
    const btn=document.getElementById("placeOrderBtn");
    if(!lines.length){
      wrap.innerHTML=`<p class="muted">Your cart is empty.</p>`;
      if(btn)btn.disabled=true;
      return;
    }
    if(btn)btn.disabled=false;
    wrap.innerHTML=lines.map(l=>`
      <div class="flex justify-between items-center" style="padding:.7rem 0;border-bottom:1px solid rgba(0,0,53,.08);">
        <div class="flex items-center gap-3">
          <img src="${l.product.images?.[0]||''}" alt="${l.product.name}" style="width:52px;height:64px;object-fit:cover;border-radius:8px;">
          <div>
            <div style="font-weight:600;font-size:.9rem;">${l.product.name}</div>
            <div class="muted" style="font-size:.78rem;">${l.item.size||''} ${l.item.color?'· '+l.item.color:''} · Qty ${l.item.qty}</div>
          </div>
        </div>
        <div style="font-weight:600;">Rs. ${l.lineTotal.toLocaleString()}</div>
      </div>`).join("");

    const subtotal=window.CreaseEditsCart.subtotal();
    const threshold=checkoutSettings.freeShippingThreshold;
    const shipping=(threshold>0 && subtotal>=threshold)?0:checkoutSettings.shippingFee;
    const tax=subtotal*checkoutSettings.taxRate;
    const total=subtotal+shipping+tax;
    document.getElementById("sumSubtotal").textContent=`Rs. ${subtotal.toLocaleString()}`;
    document.getElementById("sumShipping").textContent=shipping===0?"Free":`Rs. ${shipping.toLocaleString()}`;
    document.getElementById("sumTax").textContent=`Rs. ${tax.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}`;
    document.getElementById("sumTotal").textContent=`Rs. ${total.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  }

  function wireForm(){
    const form=document.getElementById("checkoutForm");
    if(!form)return;
    form.addEventListener("submit",async e=>{
      e.preventDefault();
      const required=form.querySelectorAll("[required]");
      let ok=true;
      required.forEach(field=>{
        const fieldWrap=field.closest(".form-field");
        if(!field.value.trim()){fieldWrap?.classList.add("has-error");ok=false;}
        else fieldWrap?.classList.remove("has-error");
      });
      if(!ok){window.ceToast&&window.ceToast("Please fill in the highlighted fields");return;}

      const lines=window.CreaseEditsCart.lines();
      if(!lines.length){window.ceToast&&window.ceToast("Your cart is empty");return;}
      const payload={
        paymentMethod:"Cash on Delivery",
        items:lines.map(l=>({id:l.product.id,qty:l.item.qty,size:l.item.size,color:l.item.color})),
        customer:{name:document.getElementById("ckName").value,email:document.getElementById("ckEmail").value,phone:document.getElementById("ckPhone").value},
        shipping:{address:document.getElementById("ckAddress").value,city:document.getElementById("ckCity").value,zip:document.getElementById("ckZip").value}
      };
      const btn=document.getElementById("placeOrderBtn");
      btn.disabled=true;btn.textContent="Placing order…";
      try{
        const {order}=await window.CEApi.placeOrder(payload);
        localStorage.setItem("ce_last_order",JSON.stringify(order));
        window.CreaseEditsCart.clear();
        location.href="order-success.php";
      }catch(err){
        window.ceToast&&window.ceToast(err.message||"Could not place order");
        btn.disabled=false;btn.textContent="Place Order";
      }
    });
  }
})();
