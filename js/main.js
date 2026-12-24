/**
 * main.js
 * Site-wide behaviour that isn't purely animation: navbar scroll state +
 * mobile menu, header badge sync, newsletter stub. Delegates all motion
 * effects to animations.js (CEAnimations.init()). Runs after components.js
 * injects the header/footer (listens for the "components:ready" event).
 */
(function(){
  "use strict";

  document.addEventListener("components:ready", init);
  if (!document.getElementById("site-header")) document.addEventListener("DOMContentLoaded", init);

  function init(){
    initNavbar();
    initNewsletter();
    initShopByCategory();
    updateBadges();
    if (window.CEAnimations) window.CEAnimations.init();
    if (window.CEGsap) window.CEGsap.init();
  }

  /* ---------------- Homepage Shop by Category ---------------- */
  async function initShopByCategory(){
    const grid = document.getElementById("shopByCategoryGrid");
    const heading = grid?.closest("section")?.querySelector("h1,h2,h3,h4,h5,h6");
    if (!grid || !heading || !window.CEApi || document.documentElement.dataset.categoryCardsReady === "1") return;
    document.documentElement.dataset.categoryCardsReady = "1";

    try {
      const response = await window.CEApi.getCategoryCards();
      const cards = Array.isArray(response?.cards) ? response.cards : [];
      if (!cards.length) return;
      renderShopByCategoryCards(grid, cards);
    } catch (err) {
      console.error("Shop by Category load failed:", err);
    }
  }

  function categoryCardUrl(title){
    const slug = String(title || "").trim().toLowerCase();
    if (slug === "men") return "men.php";
    if (slug === "women") return "women.php";
    if (slug === "shoes") return "shoes.php";
    if (slug === "accessories") return "accessories.php";
    return "shop.php?category=" + encodeURIComponent(slug);
  }

  function renderShopByCategoryCards(grid, cards){
    if (!grid) return;
    if (!document.getElementById("ceCategoryCardsStyles")){
      const style = document.createElement("style");
      style.id = "ceCategoryCardsStyles";
      style.textContent = `
        #shopByCategoryGrid.ce-category-cards-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;width:100%;margin-top:2rem;}
        #shopByCategoryGrid .ce-category-card{position:relative;display:block;min-width:0;aspect-ratio:3/4;border-radius:var(--radius,22px);overflow:hidden;background:#eee;text-decoration:none;color:#fff;isolation:isolate;box-shadow:0 10px 30px rgba(10,12,45,.08);}
        #shopByCategoryGrid .ce-category-card::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,6,40,0) 42%,rgba(4,6,40,.78) 100%);z-index:1;pointer-events:none;}
        #shopByCategoryGrid .ce-category-card img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.7,.2,1);}
        #shopByCategoryGrid .ce-category-card span{position:absolute;left:24px;bottom:24px;z-index:2;font-family:var(--font-display,Georgia,"Times New Roman",serif);font-size:1.3rem;font-weight:600;line-height:1.1;text-shadow:0 2px 14px rgba(0,0,0,.25);}
        #shopByCategoryGrid .ce-category-card:hover img{transform:scale(1.045);}
        @media (max-width:1100px){#shopByCategoryGrid.ce-category-cards-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
        @media (max-width:600px){#shopByCategoryGrid.ce-category-cards-grid{grid-template-columns:1fr;gap:18px;}}
      `;
      document.head.appendChild(style);
    }
    grid.classList.add("ce-category-cards-grid");
    grid.innerHTML = cards.map(card => {
      const image = String(card.image || "");
      const title = String(card.title || "");
      return `<a class="ce-category-card" href="${escapeCategoryAttr(categoryCardUrl(title))}"><img src="${escapeCategoryAttr(image)}" alt="${escapeCategoryAttr(title)}" loading="lazy"><span>${escapeCategoryHtml(title)}</span></a>`;
    }).join("");
    if (window.CEAnimations && typeof window.CEAnimations.init === "function") {
      try { window.CEAnimations.init(); } catch (_) {}
    }
  }

  function escapeCategoryHtml(value){
    return String(value ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }
  function escapeCategoryAttr(value){ return escapeCategoryHtml(value); }

  /* ---------------- Navbar ---------------- */
  function initNavbar(){
    const nav = document.getElementById("navbar");
    const toggle = document.getElementById("navToggle");
    const panel = document.getElementById("mobilePanel");
    if (!nav) return;

    const onScroll = () => {
      if (window.scrollY > 40) nav.classList.add("is-scrolled");
      else nav.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive:true });

    if (toggle && panel){
      toggle.addEventListener("click", () => {
        const open = panel.classList.toggle("is-open");
        toggle.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
      });
      panel.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
        panel.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }));
    }
  }

  /* ---------------- Newsletter (wired to /shop-api/contact/newsletter) ---------------- */
  function initNewsletter(){
    const form = document.getElementById("newsletterForm");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = form.querySelector("input[type=email]") || form.querySelector("input");
      const msg = document.getElementById("newsletterMsg");
      const email = input ? input.value.trim() : "";
      if (!email) return;
      try {
        if (window.CEApi) await window.CEApi.subscribeNewsletter(email);
      } catch (err) {
        // silently succeed — avoids leaking subscription status
      }
      if (input) input.value = "";
      if (msg) msg.hidden = false;
    });
  }

  /* ---------------- Cart / Wishlist badges (shared header) ---------------- */
  function updateBadges(){
    const cartCount = window.CreaseEditsCart ? window.CreaseEditsCart.count() : 0;
    const wishCount = window.CreaseEditsWishlist ? window.CreaseEditsWishlist.count() : 0;
    setBadge("cartBadge", cartCount);
    setBadge("wishlistBadge", wishCount);
  }
  function setBadge(id, count){
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = count;
    el.hidden = count === 0;
  }
  document.addEventListener("cart:updated", updateBadges);
  document.addEventListener("wishlist:updated", updateBadges);
  window.updateHeaderBadges = updateBadges;

})();
