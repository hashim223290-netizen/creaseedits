/**
 * shop.js
 * - productCardHTML(): shared card markup used on Home rails, Shop grid,
 *   category pages, and "related products" on the product page.
 * - initShopPage(): full listing page with search / category / price / sort
 *   and a skeleton-loading simulation (stands in for a future API latency).
 */
(function(){
  "use strict";

  function starString(rating){
    const full = Math.round(rating);
    return "★".repeat(full) + "☆".repeat(5-full);
  }

  function imageForColor(p, color){
    const map = p && p.colorImages;
    if (map && typeof map === "object" && color && map[color]) return map[color];
    return Array.isArray(p?.images) && p.images.length ? p.images[0] : "";
  }

  // Renders quick-select chips for color/size directly on a product card,
  // so a size/color can be chosen before adding to cart from the grid.
  // Skips products that only have the default single option ("Default" /
  // "One Size"), so existing single-variant products render unchanged.
  function cardVariantsHTML(p){
    const hasColors = Array.isArray(p.colors) && (p.colors.length > 1 || (p.colors.length === 1 && p.colors[0] !== "Default"));
    const hasSizes  = Array.isArray(p.sizes)  && (p.sizes.length  > 1 || (p.sizes.length  === 1 && p.sizes[0]  !== "One Size"));
    if (!hasColors && !hasSizes) return "";

    let html = '<div class="card-variants">';
    if (hasColors){
      html += `<div class="variant-group" data-variant="color">` +
        p.colors.map((c,i) => `<button type="button" class="card-chip ${i===0?'is-selected':''}" data-color="${c}" data-color-image="${imageForColor(p,c)}" title="Color: ${c}">${c}</button>`).join("") +
        `</div>`;
    }
    if (hasSizes){
      html += `<div class="variant-group" data-variant="size">` +
        p.sizes.map((s,i) => `<button type="button" class="card-chip ${i===0?'is-selected':''}" data-size="${s}" title="Size: ${s}">${s}</button>`).join("") +
        `</div>`;
    }
    html += "</div>";
    return html;
  }

  function productCardHTML(p){
    const wished = window.CreaseEditsWishlist && window.CreaseEditsWishlist.has(p.id);
    const stockLabel = p.stock === 0 ? '<span class="stock out">Out of stock</span>'
      : p.stock <= 5 ? `<span class="stock low">Only ${p.stock} left</span>`
      : '<span class="stock in">In stock</span>';
    const discountPercent = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const tag = discountPercent > 0
      ? `<span class="tag gold">Sale${discountPercent ? ` -${discountPercent}%` : ''}</span>`
      : (p.tags && p.tags[0]
        ? `<span class="tag ${p.tags[0]==='sale' ? 'gold':''}">${p.tags[0]==='new'?'New':p.tags[0]==='sale'?'Sale':'Bestseller'}</span>`
        : "");
    const priceHTML = p.oldPrice
      ? `<span class="price">Rs. ${p.price.toLocaleString()}</span><span class="price old">Rs. ${p.oldPrice.toLocaleString()}</span>`
      : `<span class="price">Rs. ${p.price.toLocaleString()}</span>`;

    return `
    <article class="product-card reveal-zoom" data-id="${p.id}" data-category="${p.category}" data-price="${p.price}">
      ${tag}
      <a href="product.php?id=${p.id}" class="thumb-link">
        <div class="thumb">
          <img class="product-card-image" src="${imageForColor(p, p.colors?.[0])}" alt="${p.name}" loading="lazy" width="700" height="900">
        </div>
      </a>
      <div class="quick-actions">
        <button type="button" class="wish-btn ${wished?'is-active':''}" aria-label="Add to wishlist" title="Add to wishlist">
          <svg viewBox="0 0 24 24" fill="${wished?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7.5-4.6-10-9.2C.6 8.1 2.4 4 6.4 4c2.1 0 3.7 1.2 4.6 2.8C11.9 5.2 13.5 4 15.6 4c4 0 5.8 4.1 4.4 7.8-2.5 4.6-10 9.2-10 9.2z"/></svg>
        </button>
        <button type="button" class="cart-btn" aria-label="Add to cart" title="Add to cart" ${p.stock===0?'disabled':''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></svg>
        </button>
        <button type="button" class="share-btn" aria-label="Share product" title="Share" data-id="${p.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8 15.8 6.2M8.2 13.2l7.6 4.6"/></svg>
        </button>
      </div>
      <div class="info">
        <div class="cat">${p.category}</div>
        <h3><a href="product.php?id=${p.id}">${p.name}</a></h3>
        <div class="stars" aria-label="Rated ${p.rating} of 5">${starString(p.rating)} <span class="muted" style="font-size:.72rem;">(${p.reviews})</span></div>
        <div class="price-row">${priceHTML}</div>
        <div style="margin-top:.4rem;">${stockLabel}</div>
        ${cardVariantsHTML(p)}
        <button type="button" class="btn btn-primary btn-sm buy-now-btn" data-id="${p.id}" ${p.stock===0?'disabled':''} style="width:100%;margin-top:.65rem;padding:.62rem .8rem;font-size:.7rem;">Buy Now</button>
      </div>
    </article>`;
  }

  function skeletonCard(){
    return `<div class="product-card skeleton" style="height:420px;"></div>`;
  }

  function wireCardEvents(container){
    container.querySelectorAll(".wish-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const card = btn.closest(".product-card");
        const active = window.CreaseEditsWishlist.toggle(card.dataset.id);
        btn.classList.toggle("is-active", active);
        btn.querySelector("svg").setAttribute("fill", active ? "currentColor" : "none");
      });
    });
    container.querySelectorAll(".variant-group").forEach(group => {
      group.addEventListener("click", (e) => {
        const btn = e.target.closest(".card-chip");
        if (!btn) return;
        e.preventDefault();
        group.querySelectorAll(".card-chip").forEach(b => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        if(group.dataset.variant === "color") {
          const card = group.closest(".product-card");
          const img = card?.querySelector(".product-card-image");
          const src = btn.dataset.colorImage || "";
          if(img && src) {
            img.style.opacity = "0.35";
            const preload = new Image();
            preload.onload = () => { img.src = src; img.style.opacity = "1"; };
            preload.onerror = () => { img.style.opacity = "1"; };
            preload.src = src;
          }
        }
      });
    });

    container.querySelectorAll(".cart-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const card = btn.closest(".product-card");
        const size = card.querySelector('.variant-group[data-variant="size"] .card-chip.is-selected')?.dataset.size || null;
        const color = card.querySelector('.variant-group[data-variant="color"] .card-chip.is-selected')?.dataset.color || null;
        window.CreaseEditsCart.add(card.dataset.id, size, color, 1);
        toast(`Added "${card.querySelector("h3").textContent}" to cart`);
      });
    });
    container.querySelectorAll(".buy-now-btn").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.disabled) return;
        const card = btn.closest(".product-card");
        const size = card.querySelector('.variant-group[data-variant="size"] .card-chip.is-selected')?.dataset.size || null;
        const color = card.querySelector('.variant-group[data-variant="color"] .card-chip.is-selected')?.dataset.color || null;
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = "Processing…";
        try {
          window.CreaseEditsCart.add(card.dataset.id, size, color, 1);
          try {
            await fetch("/shop-api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              keepalive: true,
              body: JSON.stringify({ items: window.CreaseEditsCart.read() })
            });
          } catch (_) {}
          location.href = "checkout.php";
        } catch (err) {
          btn.disabled = false;
          btn.textContent = originalText;
          toast("Could not continue to checkout");
        }
      });
    });
    container.querySelectorAll(".share-btn").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        const url = `${location.origin}${location.pathname.replace(/[^/]*$/,'')}product.php?id=${btn.dataset.id}`;
        if (navigator.share){ try{ await navigator.share({ url }); }catch(_){} }
        else { await navigator.clipboard.writeText(url).catch(()=>{}); toast("Link copied to clipboard"); }
      });
    });
  }

  function toast(msg){
    let el = document.getElementById("ceToast");
    if (!el){
      el = document.createElement("div");
      el.id = "ceToast";
      el.style.cssText = "position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);background:var(--ink);color:var(--cream);padding:.9rem 1.6rem;border-radius:999px;font-size:.85rem;z-index:5000;opacity:0;transition:all .4s cubic-bezier(.22,1,.36,1);box-shadow:0 14px 40px rgba(0,0,53,.35);";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    requestAnimationFrame(() => { el.style.opacity = "1"; el.style.transform = "translateX(-50%) translateY(0)"; });
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      el.style.opacity = "0"; el.style.transform = "translateX(-50%) translateY(20px)";
    }, 2200);
  }
  window.ceToast = toast;

  function renderRail(containerId, list){
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = list.map(productCardHTML).join("");
    wireCardEvents(el);
    if (window.CEGsap) window.CEGsap.observeNew(el);
    else if (window.CEAnimations) window.CEAnimations.observeNew(el);
  }
  window.renderProductRail = renderRail;
  window.productCardHTML = productCardHTML;

  /* ---------------- Full shop / category listing ---------------- */
  function initShopPage(fixedCategory){
    const grid = document.getElementById("productGrid");
    if (!grid) return;

    // components.js can emit components:ready more than once. Prevent a
    // second shop instance from attaching another set of price listeners.
    if (grid.dataset.shopInitialized === "1") return;
    grid.dataset.shopInitialized = "1";

    const searchInput = document.getElementById("searchInput");
    const sortSelect = document.getElementById("sortSelect");
    const priceRangeMin = document.getElementById("priceRangeMin");
    const priceRange = document.getElementById("priceRange");
    const priceMinInput = document.getElementById("priceMinInput");
    const priceMaxInput = document.getElementById("priceMaxInput");
    const priceMinOutput = document.getElementById("priceMinOutput");
    const priceOutput = document.getElementById("priceOutput");
    const categoryChecks = document.querySelectorAll(".cat-filter");
    const resultCount = document.getElementById("resultCount");
    const clearBtn = document.getElementById("clearFilters");

    const PRICE_MIN = 40;
    const PRICE_MAX = 100000;

    let state = {
      q: "",
      categories: fixedCategory ? [fixedCategory] : [],
      minPrice: PRICE_MIN,
      maxPrice: PRICE_MAX,
      sort: "featured"
    };

    function clampPrice(value){
      return Math.max(PRICE_MIN, Math.min(PRICE_MAX, Math.round(Number(value))));
    }

    function apply(){
      let list = PRODUCTS.filter(p => {
        if (state.categories.length && !state.categories.includes(p.category)) return false;
        if (p.price < state.minPrice) return false;
        if (p.price > state.maxPrice) return false;
        if (state.q && !p.name.toLowerCase().includes(state.q.toLowerCase())) return false;
        return true;
      });

      switch(state.sort){
        case "price-asc": list.sort((a,b)=>a.price-b.price); break;
        case "price-desc": list.sort((a,b)=>b.price-a.price); break;
        case "rating": list.sort((a,b)=>b.rating-a.rating); break;
        case "newest": list.sort((a,b)=> (b.tags.includes('new')?1:0) - (a.tags.includes('new')?1:0)); break;
        default: break;
      }
      render(list);
    }

    function render(list){
      if (resultCount) resultCount.textContent = `${list.length} product${list.length!==1?'s':''}`;
      if (!list.length){
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
          <div class="icon">🔍</div><h3>No products match your filters</h3>
          <p class="muted">Try widening your price range or clearing filters.</p>
        </div>`;
        return;
      }
      grid.innerHTML = list.map(productCardHTML).join("");
      wireCardEvents(grid);
      if (window.CEGsap) window.CEGsap.observeNew(grid);
      else if (window.CEAnimations) window.CEAnimations.observeNew(grid);
    }

    function updatePriceDisplay(){
      // Sliders always reflect the current numeric state.
      if (priceRangeMin) priceRangeMin.value = String(state.minPrice);
      if (priceRange) priceRange.value = String(state.maxPrice);
      if (priceMinOutput) priceMinOutput.textContent = state.minPrice.toLocaleString();
      if (priceOutput) priceOutput.textContent = state.maxPrice.toLocaleString();
    }

    function setMinPrice(value, keepInput){
      if (value === "" || value === null || value === undefined) return;
      const number = Number(String(value).replace(/[^0-9]/g, ""));
      if (!Number.isFinite(number)) return;

      let next = clampPrice(number);
      // Keep min <= max. If the user raises min above max, move max with it.
      if (next > state.maxPrice) state.maxPrice = next;
      state.minPrice = next;

      updatePriceDisplay();
      if (!keepInput && priceMinInput) priceMinInput.value = String(state.minPrice);
      if (priceMaxInput) priceMaxInput.value = String(state.maxPrice);
      apply();
    }

    function setMaxPrice(value, keepInput){
      if (value === "" || value === null || value === undefined) return;
      const number = Number(String(value).replace(/[^0-9]/g, ""));
      if (!Number.isFinite(number)) return;

      let next = clampPrice(number);
      // Keep min <= max. If the user lowers max below min, move min with it.
      if (next < state.minPrice) state.minPrice = next;
      state.maxPrice = next;

      updatePriceDisplay();
      if (priceMinInput) priceMinInput.value = String(state.minPrice);
      if (!keepInput && priceMaxInput) priceMaxInput.value = String(state.maxPrice);
      apply();
    }

    // Number inputs are deliberately converted to text inputs so the browser
    // cannot rewrite the value while the user is typing. They still accept
    // numeric input through the numeric keyboard on phones.
    [priceMinInput, priceMaxInput].forEach(input => {
      if (!input) return;
      input.type = "text";
      input.inputMode = "numeric";
      input.autocomplete = "off";
      input.spellcheck = false;
    });

    // Initial UI state.
    updatePriceDisplay();
    if (priceMinInput) priceMinInput.value = String(state.minPrice);
    if (priceMaxInput) priceMaxInput.value = String(state.maxPrice);

    // Render immediately; no delayed state changes that can fight with the
    // user's first price interaction.
    apply();

    if (searchInput) searchInput.addEventListener("input", (e) => {
      state.q = e.target.value;
      apply();
    });

    if (sortSelect) sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      apply();
    });

    // Sliders: filter immediately while dragging and synchronize both inputs.
    if (priceRangeMin) priceRangeMin.addEventListener("input", (e) => {
      setMinPrice(e.target.value, false);
    });

    if (priceRange) priceRange.addEventListener("input", (e) => {
      setMaxPrice(e.target.value, false);
    });

    // Text inputs: filter on every valid numeric change and synchronize the
    // matching slider immediately. The active input itself is not overwritten.
    if (priceMinInput){
      priceMinInput.addEventListener("input", (e) => {
        const raw = e.target.value.replace(/[^0-9]/g, "");
        e.target.value = raw;
        if (raw !== "") setMinPrice(raw, true);
      });
      priceMinInput.addEventListener("blur", () => {
        if (priceMinInput.value === "") priceMinInput.value = String(state.minPrice);
        setMinPrice(priceMinInput.value, false);
      });
    }

    if (priceMaxInput){
      priceMaxInput.addEventListener("input", (e) => {
        const raw = e.target.value.replace(/[^0-9]/g, "");
        e.target.value = raw;
        if (raw !== "") setMaxPrice(raw, true);
      });
      priceMaxInput.addEventListener("blur", () => {
        if (priceMaxInput.value === "") priceMaxInput.value = String(state.maxPrice);
        setMaxPrice(priceMaxInput.value, false);
      });
    }

    if (!fixedCategory && categoryChecks.length){
      categoryChecks.forEach(cb => cb.addEventListener("change", () => {
        state.categories = Array.from(categoryChecks).filter(c=>c.checked).map(c=>c.value);
        apply();
      }));
    }

    if (clearBtn){
      clearBtn.addEventListener("click", () => {
        state = {
          q: "",
          categories: fixedCategory ? [fixedCategory] : [],
          minPrice: PRICE_MIN,
          maxPrice: PRICE_MAX,
          sort: "featured"
        };
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "featured";
        if (priceMinInput) priceMinInput.value = String(PRICE_MIN);
        if (priceMaxInput) priceMaxInput.value = String(PRICE_MAX);
        updatePriceDisplay();
        categoryChecks.forEach(cb => cb.checked = false);
        apply();
      });
    }
  }
  window.initShopPage = initShopPage;

})();
