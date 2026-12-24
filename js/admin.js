/**
 * admin.js
 * Talks to /api/admin/* and /api/products (see routes/admin.js,
 * routes/products.js). The dashboard checks /api/admin/session on load and
 * bounces to admin-login.php if the session isn't an admin session —
 * this is a real server-side check, not a client-side flag.
 */
(function(){
  "use strict";

  let initialized = false;
  function initializeAdmin() {
    if (initialized) return;
    initialized = true;
    wireAdminLogin();
    guardDashboard();
  }

  // components.js may dispatch components:ready before admin.js is loaded.
  // Initialize immediately when the DOM is already ready, while also supporting
  // the event for pages where it has not fired yet.
  document.addEventListener("components:ready", initializeAdmin, { once: true });
  if (document.readyState !== "loading") {
    initializeAdmin();
  } else {
    document.addEventListener("DOMContentLoaded", initializeAdmin, { once: true });
  }

  function wireAdminLogin(){
    const form = document.getElementById("adminLoginForm");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = form.querySelector("#adminUser").value.trim();
      const password = form.querySelector("#adminPass").value;
      const errEl = document.getElementById("adminLoginError");
      errEl.hidden = true;
      try {
        await window.CEApi.adminLogin({ email, password });
        location.href = "admin-dashboard.php";
      } catch (err) {
        errEl.textContent = err.message || "Sign-in failed.";
        errEl.hidden = false;
      }
    });
  }

  async function guardDashboard(){
    const dash = document.getElementById("adminDashboard");
    if (!dash) return;
    try {
      const { isAdmin } = await window.CEApi.adminSession();
      if (!isAdmin){ location.href = "admin-login.php"; return; }
    } catch (err) {
      location.href = "admin-login.php";
      return;
    }
    wireDashboard();
    wireHomeHeroSettings();
    wireSiteFaviconSettings();
    wireShippingTaxSettings();
  }

  function renderSizeInputs(containerId, selectedSizes){
    const container = document.getElementById(containerId);
    if (!container) return;
    const values = Array.isArray(selectedSizes) ? selectedSizes.filter(v => String(v ?? '').trim()) : [];
    // Keep a real input + Add Size button in the DOM at all times.
    // Event delegation in admin-dashboard.php handles click/Enter even if
    // dashboard initialization happens late or another script errors.
    container.innerHTML = '';
    values.forEach(value => addSizeTag(containerId, value, false));
    const wrap = document.createElement('div');
    wrap.className = 'custom-size-entry-wrap';
    wrap.innerHTML = '<input type="text" class="custom-size-entry" placeholder="Enter size (e.g. S, XL, 32, 38W)" autocomplete="off"><button type="button" class="custom-size-add">Add Size</button>';
    container.appendChild(wrap);
  }

  function escapeHtmlAttr(value){
    return String(value ?? '').replace(/&/g,"&amp;").replace(/\"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  }

  function escapeHtml(value){
    return String(value ?? '').replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&#39;");
  }

  function colorVariantRows(containerId){
    const container=document.getElementById(containerId);
    return container ? Array.from(container.querySelectorAll('[data-variant-row]')) : [];
  }

  function addColorVariantRow(containerId, color='', image='', removable=true){
    const container=document.getElementById(containerId);
    if(!container) return null;
    const row=document.createElement('div');
    row.className='color-variant-row';
    row.setAttribute('data-variant-row','');
    row.dataset.currentImage=image || '';
    row.innerHTML=`<input type="text" class="color-variant-name" placeholder="Color name (e.g. Black)" value="${escapeHtmlAttr(color)}">` +
      `<input type="file" class="color-variant-image" accept="image/png,image/jpeg,image/webp,image/gif">` +
      `<button type="button" class="btn btn-outline btn-sm color-variant-remove" aria-label="Remove color">×</button>`;
    if(image){
      const preview=document.createElement('img');
      preview.className='color-variant-preview';
      preview.src=image; preview.alt='Current color image';
      row.appendChild(preview);
    }
    row.querySelector('.color-variant-remove').disabled=!removable && colorVariantRows(containerId).length<=1;
    const file=row.querySelector('.color-variant-image');
    file.addEventListener('change',()=>{
      const old=row.querySelector('.color-variant-preview');
      if(old) old.remove();
      const fileObj=file.files?.[0];
      if(fileObj){
        const preview=document.createElement('img');
        preview.className='color-variant-preview'; preview.alt='Selected color image';
        row.appendChild(preview);
        readFileAsDataURL(fileObj).then(url=>preview.src=url).catch(()=>preview.remove());
      }
    });
    container.appendChild(row);
    return row;
  }

  function wireColorVariantList(containerId, addButtonId){
    const container=document.getElementById(containerId);
    const addBtn=document.getElementById(addButtonId);
    if(!container || container.dataset.wired==='1') return;
    container.dataset.wired='1';
    container.addEventListener('click',(e)=>{
      const remove=e.target.closest('.color-variant-remove');
      if(!remove) return;
      const rows=colorVariantRows(containerId);
      if(rows.length>1) remove.closest('[data-variant-row]')?.remove();
      else { const row=rows[0]; if(row){row.querySelector('.color-variant-name').value='';row.dataset.currentImage='';row.querySelector('.color-variant-image').value='';row.querySelector('.color-variant-preview')?.remove();} }
    });
    addBtn?.addEventListener('click',()=>{addColorVariantRow(containerId);});
  }

  function collectColorVariants(containerId){
    const rows=colorVariantRows(containerId);
    const seen=new Set(), variants=[];
    rows.forEach(row=>{
      const color=row.querySelector('.color-variant-name')?.value.trim() || '';
      if(!color || seen.has(color.toLowerCase())) return;
      seen.add(color.toLowerCase());
      variants.push({color, file:row.querySelector('.color-variant-image')?.files?.[0] || null, currentImage:row.dataset.currentImage || ''});
    });
    return variants;
  }

  function renderColorVariants(containerId, colors, colorImages, fallbackImage){
    const container=document.getElementById(containerId);
    if(!container) return;
    container.innerHTML='';
    const list=Array.isArray(colors)&&colors.length?colors:['Default'];
    list.forEach(color=>addColorVariantRow(containerId,color,(colorImages&&colorImages[color])||'',true));
    if(!list.length) addColorVariantRow(containerId,'Default',fallbackImage||'',false);
  }

  function addSizeTag(containerId, value, focusEntry=true){
    const container = document.getElementById(containerId);
    if (!container) return false;
    const normalized = String(value ?? '').trim();
    if (!normalized) return false;

    const existing = Array.from(container.querySelectorAll('.custom-size-tag-value'))
      .map(el => el.textContent.trim().toLowerCase());
    if (existing.includes(normalized.toLowerCase())) return false;

    const tag = document.createElement('span');
    tag.className = 'custom-size-tag';
    tag.innerHTML = `<span class="custom-size-tag-value">${escapeHtmlAttr(normalized)}</span><button type="button" class="custom-size-remove" title="Remove size" aria-label="Remove size">×</button>`;
    container.insertBefore(tag, container.querySelector('.custom-size-entry') || null);
    tag.querySelector('.custom-size-remove').addEventListener('click', () => tag.remove());
    if (focusEntry) container.querySelector('.custom-size-entry')?.focus();
    return true;
  }

  function addSizeEntry(containerId){
    const container = document.getElementById(containerId);
    if (!container || container.querySelector('.custom-size-entry')) return;
    const wrap = document.createElement('span');
    wrap.className = 'custom-size-entry-wrap';
    wrap.innerHTML = `
      <input type="text" class="custom-size-entry" placeholder="Enter size (e.g. S, XL, 32, 38W)" autocomplete="off">
      <button type="button" class="custom-size-add" title="Add size">Add Size</button>
    `;
    const input = wrap.querySelector('.custom-size-entry');
    const button = wrap.querySelector('.custom-size-add');
    const commit = () => {
      const value = input.value.trim();
      if (!value) { input.focus(); return; }
      if (addSizeTag(containerId, value)) {
        input.value = '';
      } else {
        input.value = '';
        input.focus();
      }
    };
    button.addEventListener('click', commit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        commit();
      }
    });
    container.appendChild(wrap);
  }

  function getCustomSizes(containerId){
    return Array.from(document.querySelectorAll(`#${containerId} .custom-size-tag-value`))
      .map(el => el.textContent.trim())
      .filter(Boolean)
      .filter((v, i, arr) => arr.findIndex(x => x.toLowerCase() === v.toLowerCase()) === i);
  }

  async function wireSiteFaviconSettings(){
    const form = document.getElementById("siteFaviconForm");
    if (!form || form.dataset.wired === "1") return;
    form.dataset.wired = "1";

    const input = document.getElementById("siteFaviconInput");
    const preview = document.getElementById("siteFaviconSelectedPreview");
    const current = document.getElementById("siteFaviconPreview");
    const status = document.getElementById("siteFaviconStatus");
    const saveBtn = document.getElementById("siteFaviconSaveBtn");

    try {
      const setting = await window.CEApi.getSetting("siteFavicon");
      if (setting && setting.value && current) current.src = setting.value + (setting.value.includes("?") ? "&" : "?") + "v=" + Date.now();
    } catch (_) {}

    input?.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) { if (preview) preview.hidden = true; return; }
      if (file.size > 5 * 1024 * 1024) {
        input.value = "";
        if (preview) preview.hidden = true;
        if (status) status.textContent = "Logo must be 5 MB or smaller.";
        return;
      }
      readFileAsDataURL(file).then((dataUrl) => {
        if (preview) { preview.src = dataUrl; preview.hidden = false; }
        if (status) status.textContent = file.name;
      }).catch(() => { if (preview) preview.hidden = true; });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const file = input?.files && input.files[0];
      if (!file) {
        if (status) status.textContent = "Choose a logo first.";
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = "Uploading…";
      if (status) status.textContent = "";
      try {
        const dataUrl = await readFileAsDataURL(file);
        const uploaded = await window.CEApi.uploadImage(dataUrl);
        await window.CEApi.updateSetting("siteFavicon", uploaded.url);
        if (current) current.src = uploaded.url + "?v=" + Date.now();
        if (preview) preview.hidden = true;
        input.value = "";
        if (status) status.textContent = "Website logo saved successfully. Open/reload a store page to see it in the browser tab.";
        if (typeof window.CEApplyFavicon === "function") window.CEApplyFavicon(uploaded.url);
      } catch (err) {
        if (status) status.textContent = err.message || "Could not save website logo.";
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Website Logo";
      }
    });
  }

  async function wireHomeHeroSettings(){
    const form = document.getElementById("homeHeroForm");
    if (!form || form.dataset.wired === "1") return;
    form.dataset.wired = "1";

    const input = document.getElementById("homeHeroImageInput");
    const preview = document.getElementById("homeHeroSelectedPreview");
    const current = document.getElementById("homeHeroPreview");
    const status = document.getElementById("homeHeroStatus");
    const saveBtn = document.getElementById("homeHeroSaveBtn");

    try {
      const setting = await window.CEApi.getSetting("homeHeroImage");
      if (setting && setting.value && current) current.src = setting.value;
    } catch (_) {}

    input?.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) { if (preview) preview.hidden = true; return; }
      if (file.size > 5 * 1024 * 1024) {
        input.value = "";
        if (preview) preview.hidden = true;
        if (status) status.textContent = "Image must be 5 MB or smaller.";
        return;
      }
      readFileAsDataURL(file).then((dataUrl) => {
        if (preview) { preview.src = dataUrl; preview.hidden = false; }
        if (status) status.textContent = file.name;
      }).catch(() => { if (preview) preview.hidden = true; });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const file = input?.files && input.files[0];
      if (!file) {
        if (status) status.textContent = "Choose an image first.";
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = "Uploading…";
      if (status) status.textContent = "";
      try {
        const dataUrl = await readFileAsDataURL(file);
        const uploaded = await window.CEApi.uploadImage(dataUrl);
        if (window.CEApi && typeof window.CEApi.updateSetting === "function") {
          await window.CEApi.updateSetting("homeHeroImage", uploaded.url);
        } else {
          // Compatibility fallback for any cached/older api.js.
          const response = await fetch(`/shop-api/settings/${encodeURIComponent("homeHeroImage")}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ value: uploaded.url })
          });
          let payload = null;
          try { payload = await response.json(); } catch (_) {}
          if (!response.ok) throw new Error((payload && payload.error) || `Could not save hero image (${response.status})`);
        }
        if (current) current.src = uploaded.url;
        if (preview) { preview.hidden = true; preview.src = ""; }
        input.value = "";
        if (status) status.textContent = "Saved successfully.";
        window.ceToast && window.ceToast("Home hero image updated");
      } catch (err) {
        if (status) status.textContent = err.message || "Could not save image.";
        window.ceToast && window.ceToast(err.message || "Could not save image.");
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Hero Image";
      }
    });
  }

  function wireDashboard(){
    document.getElementById("adminLogoutBtn")?.addEventListener("click", async () => {
      await window.CEApi.adminLogout();
      location.href = "admin-login.php";
    });

    renderStats();
    renderProductTable();
    renderOrdersTable();
    wireColorVariantList("newProductColorVariants", "newProductAddColorVariantBtn");
    wireColorVariantList("editProductColorVariants", "editProductAddColorVariantBtn");
    wireAddProductForm();
    wireCategoryCardsPanel();
    wireNav();
    wireProductEditModal();
    wireProductRatingModal();
    wireProductReviewsModal();
    wireClearAllOrders();
    wireNewArrivalsPanel();
  }

  async function wireShippingTaxSettings(){
    const form=document.getElementById("shippingTaxForm");
    if(!form || form.dataset.wired==="1") return;
    form.dataset.wired="1";
    const shippingInput=document.getElementById("shippingFeeInput");
    const taxInput=document.getElementById("taxRateInput");
    const thresholdInput=document.getElementById("freeShippingThresholdInput");
    const status=document.getElementById("shippingTaxStatus");
    const btn=document.getElementById("shippingTaxSaveBtn");

    const load=async()=>{
      try{
        const [shipping,tax,threshold]=await Promise.all([
          window.CEApi.getSetting("shippingFee"),
          window.CEApi.getSetting("taxRate"),
          window.CEApi.getSetting("freeShippingThreshold")
        ]);
        shippingInput.value=Number(shipping.value ?? 200);
        taxInput.value=(Number(tax.value ?? 0.05)*100).toString();
        thresholdInput.value=Number(threshold.value ?? 5000);
      }catch(err){
        status.textContent=err.message||"Could not load settings.";
      }
    };
    await load();

    form.addEventListener("submit",async e=>{
      e.preventDefault();
      const shipping=Number(shippingInput.value);
      const taxPercent=Number(taxInput.value);
      const threshold=Number(thresholdInput.value);
      if(!Number.isFinite(shipping)||shipping<0||!Number.isFinite(taxPercent)||taxPercent<0||taxPercent>100||!Number.isFinite(threshold)||threshold<0){
        status.textContent="Please enter valid non-negative values (tax must be 0–100%).";
        return;
      }
      btn.disabled=true;
      status.textContent="Saving…";
      try{
        await Promise.all([
          window.CEApi.updateSetting("shippingFee",shipping),
          window.CEApi.updateSetting("taxRate",taxPercent/100),
          window.CEApi.updateSetting("freeShippingThreshold",threshold)
        ]);
        status.textContent="Saved successfully. Checkout will use the new charges.";
      }catch(err){
        status.textContent=err.message||"Could not save settings.";
      }finally{
        btn.disabled=false;
      }
    });
  }

  /* ---- Homepage Shop by Category manager ---- */
  let categoryCards = [];

  function categoryCardEscape(value){
    return String(value ?? '').replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }

  function ensureCategoryCardsPanel(){
    let panel = document.getElementById("categoryCardsPanel");
    if (panel) return panel;

    panel = document.createElement("section");
    panel.id = "categoryCardsPanel";
    panel.className = "admin-panel";
    panel.hidden = true;
    panel.innerHTML = `
      <div class="glass-card" style="padding:1.25rem;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;margin-bottom:1rem;">
          <div>
            <h2 style="margin:0 0 .35rem;">Shop by Category</h2>
            <p class="muted" style="margin:0;">Manage the cards shown in “Four wardrobes, one edit.” on the homepage. Changes are saved to the database and appear for every visitor.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="refreshCategoryCardsBtn">Refresh</button>
        </div>

        <form id="categoryCardForm" style="display:grid;grid-template-columns:minmax(180px,1fr) minmax(180px,1fr) auto;gap:.8rem;align-items:end;margin-bottom:1.2rem;">
          <input type="hidden" id="categoryCardEditId" value="">
          <label style="display:grid;gap:.35rem;">Card text
            <input id="categoryCardTitle" type="text" maxlength="120" placeholder="e.g. Men" required>
          </label>
          <label style="display:grid;gap:.35rem;">Card image
            <input id="categoryCardImage" type="file" accept="image/jpeg,image/png,image/webp,image/gif">
            <span id="categoryCardCurrentImage" class="muted" style="font-size:.75rem;">Required when adding a new card. Optional when editing.</span>
          </label>
          <button type="submit" class="btn btn-primary" id="categoryCardSaveBtn">Add Card</button>
        </form>
        <div id="categoryCardEditHint" class="muted" style="display:none;margin:-.6rem 0 1rem;">Editing an existing card. Choose a new image only if you want to replace the current one. <button type="button" class="btn btn-sm btn-outline" id="categoryCardCancelBtn">Cancel</button></div>
        <div id="categoryCardsStatus" class="muted" style="margin-bottom:.8rem;"></div>
        <div id="categoryCardsList" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1rem;"></div>
      </div>`;

    const main = document.querySelector("#adminDashboard .admin-main");
    if (main) main.appendChild(panel);

    return panel;
  }

  async function loadCategoryCards(){
    const list = document.getElementById("categoryCardsList");
    if (!list || !window.CEApi) return;
    list.innerHTML = `<div class="glass-card muted" style="padding:1rem;grid-column:1/-1;">Loading category cards…</div>`;
    try {
      const data = await window.CEApi.getCategoryCards();
      categoryCards = Array.isArray(data.cards) ? data.cards : [];
      renderCategoryCards();
    } catch (err) {
      list.innerHTML = `<div class="glass-card" style="padding:1rem;grid-column:1/-1;">Could not load category cards. ${categoryCardEscape(err.message || "Please try again.")}</div>`;
    }
  }

  function renderCategoryCards(){
    const list = document.getElementById("categoryCardsList");
    if (!list) return;
    if (!categoryCards.length) {
      list.innerHTML = `<div class="glass-card muted" style="padding:1.25rem;grid-column:1/-1;text-align:center;">No category cards yet. Add your first card above.</div>`;
      return;
    }
    list.innerHTML = categoryCards.map(card => `
      <article class="glass-card" style="overflow:hidden;display:flex;flex-direction:column;">
        <img src="${categoryCardEscape(card.image)}" alt="${categoryCardEscape(card.title)}" style="width:100%;height:210px;object-fit:cover;display:block;">
        <div style="padding:1rem;display:flex;align-items:center;justify-content:space-between;gap:.7rem;">
          <strong>${categoryCardEscape(card.title)}</strong>
          <div style="display:flex;gap:.4rem;">
            <button type="button" class="btn btn-sm btn-outline category-card-edit" data-id="${categoryCardEscape(card.id)}">Edit</button>
            <button type="button" class="btn btn-sm category-card-delete" data-id="${categoryCardEscape(card.id)}" style="color:#b42318;">Delete</button>
          </div>
        </div>
      </article>`).join("");

    list.querySelectorAll(".category-card-edit").forEach(btn => btn.addEventListener("click", () => beginCategoryCardEdit(btn.dataset.id)));
    list.querySelectorAll(".category-card-delete").forEach(btn => btn.addEventListener("click", () => deleteCategoryCard(btn.dataset.id)));
  }

  function beginCategoryCardEdit(id){
    const card = categoryCards.find(x => x.id === id);
    if (!card) return;
    document.getElementById("categoryCardEditId").value = card.id;
    document.getElementById("categoryCardTitle").value = card.title || "";
    document.getElementById("categoryCardImage").value = "";
    const currentImage = document.getElementById("categoryCardCurrentImage");
    if (currentImage) currentImage.innerHTML = `Current image: <img src="${categoryCardEscape(card.image || "")}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:6px;vertical-align:middle;margin-left:.35rem;">`;
    document.getElementById("categoryCardSaveBtn").textContent = "Save Changes";
    document.getElementById("categoryCardEditHint").style.display = "block";
    document.getElementById("categoryCardsPanel")?.scrollIntoView({behavior:"smooth",block:"start"});
  }

  function cancelCategoryCardEdit(){
    document.getElementById("categoryCardForm")?.reset();
    document.getElementById("categoryCardEditId").value = "";
    document.getElementById("categoryCardSaveBtn").textContent = "Add Card";
    document.getElementById("categoryCardEditHint").style.display = "none";
    const currentImage = document.getElementById("categoryCardCurrentImage");
    if (currentImage) currentImage.textContent = "Required when adding a new card. Optional when editing.";
  }

  async function deleteCategoryCard(id){
    const card = categoryCards.find(x => x.id === id);
    if (!card || !confirm(`Delete the “${card.title}” category card?`)) return;
    try {
      await window.CEApi.deleteCategoryCard(id);
      categoryCards = categoryCards.filter(x => x.id !== id);
      renderCategoryCards();
      window.ceToast && window.ceToast("Category card deleted");
    } catch (err) {
      window.ceToast && window.ceToast(err.message || "Could not delete category card");
    }
  }

  function wireCategoryCardsPanel(){
    const panel = ensureCategoryCardsPanel();
    if (!panel || panel.dataset.wired === "1") return;
    panel.dataset.wired = "1";
    const form = document.getElementById("categoryCardForm");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = document.getElementById("categoryCardTitle").value.trim();
      const editId = document.getElementById("categoryCardEditId").value.trim();
      const file = document.getElementById("categoryCardImage").files?.[0];
      const btn = document.getElementById("categoryCardSaveBtn");
      if (!title) { window.ceToast && window.ceToast("Enter card text"); return; }
      if (!editId && !file) { window.ceToast && window.ceToast("Choose a card image"); return; }
      btn.disabled = true; btn.textContent = file ? "Uploading…" : "Saving…";
      try {
        let image = editId ? (categoryCards.find(x => x.id === editId)?.image || "") : "";
        if (file) {
          if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
          image = (await window.CEApi.uploadImage(await readFileAsDataURL(file))).url;
        }
        if (editId) {
          const data = await window.CEApi.updateCategoryCard(editId, {title, image});
          categoryCards = categoryCards.map(x => x.id === editId ? data.card : x);
          window.ceToast && window.ceToast("Category card updated");
        } else {
          const data = await window.CEApi.createCategoryCard({title, image});
          categoryCards.push(data.card);
          window.ceToast && window.ceToast("Category card added");
        }
        cancelCategoryCardEdit();
        renderCategoryCards();
      } catch (err) {
        window.ceToast && window.ceToast(err.message || "Could not save category card");
      } finally {
        btn.disabled = false;
        btn.textContent = document.getElementById("categoryCardEditId").value ? "Save Changes" : "Add Card";
      }
    });
    document.getElementById("categoryCardCancelBtn")?.addEventListener("click", cancelCategoryCardEdit);
    document.getElementById("refreshCategoryCardsBtn")?.addEventListener("click", loadCategoryCards);
    loadCategoryCards();
  }

  function wireClearAllOrders(){
    const btn = document.getElementById("clearAllOrdersBtn");
    if (!btn || btn._wired) return;
    btn._wired = true;
    btn.addEventListener("click", async () => {
      if (!confirm("This will permanently remove ALL orders and reset total revenue to zero. Continue?")) return;
      btn.disabled = true;
      try {
        await window.CEApi.clearAllOrders();
        window.ceToast && window.ceToast("All orders removed and revenue reset");
        renderOrdersTable();
        renderStats();
      } catch (err) {
        window.ceToast && window.ceToast(err.message || "Could not clear orders");
      } finally {
        btn.disabled = false;
      }
    });
  }

  function wireNav(){
    const tabs = document.querySelectorAll(".admin-tab");
    tabs.forEach(tab => tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      document.querySelectorAll(".admin-panel").forEach(p => p.hidden = true);
      document.getElementById(tab.dataset.target).hidden = false;
    }));
  }

  async function renderStats(){
    try {
      const stats = await window.CEApi.adminStats();
      document.getElementById("statProducts").textContent = stats.totalProducts;
      document.getElementById("statOrders").textContent = stats.totalOrders;
      document.getElementById("statRevenue").textContent = `Rs. ${stats.revenue.toLocaleString()}`;
      document.getElementById("statLowStock").textContent = stats.lowStock;
    } catch (err) {
      window.ceToast && window.ceToast("Could not load dashboard stats");
    }
  }

  let productMapById = {};

  async function renderProductTable(){
    const tbody = document.getElementById("productTableBody");
    if (!tbody) return;
    let products = [];
    try {
      ({ products } = await window.CEApi.getProducts());
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="8" class="muted" style="padding:1.5rem;">Could not load products.</td></tr>`;
      return;
    }

    productMapById = {};
    products.forEach(p => productMapById[p.id] = p);

    tbody.innerHTML = products.map((p) => {
      const sizesLabel = (p.sizes && p.sizes.length) ? p.sizes.join(", ") : "One Size";
      const colorsLabel = (p.colors && p.colors.length) ? p.colors.join(", ") : "Default";
      return `
      <tr>
        <td><img src="${p.images[0]}" alt="${p.name}" style="width:44px;height:56px;object-fit:cover;border-radius:6px;"></td>
        <td>${p.name}</td>
        <td style="text-transform:capitalize;">${p.category}</td>
        <td>${p.oldPrice && p.oldPrice > p.price ? `<span style="font-weight:600;">Rs. ${p.price.toLocaleString()}</span> <span class="price old">Rs. ${p.oldPrice.toLocaleString()}</span>` : `Rs. ${p.price.toLocaleString()}`}</td>
        <td>${p.stock}</td>
        <td style="max-width:200px;"><span class="variant-pill">Sizes: ${sizesLabel}</span><span class="variant-pill">Colors: ${colorsLabel}</span></td>
        <td>${p.rating} <span class="muted" style="font-size:.75rem;">(${p.reviews || 0} reviews)</span></td>
        <td style="white-space:nowrap;">
          <button class="btn btn-sm btn-outline" data-edit="${p.id}">Edit</button>
          <button class="btn btn-sm btn-outline" data-rating="${p.id}">Rating</button>
          <button class="btn btn-sm btn-outline" data-reviews="${p.id}">Reviews</button>
          <button class="btn btn-sm btn-ghost" data-del="${p.id}">Delete</button>
        </td>
      </tr>`;
    }).join("");

    tbody.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!confirm("Delete this product?")) return;
        try {
          await window.CEApi.deleteProduct(btn.dataset.del);
          window.ceToast && window.ceToast("Product deleted");
          renderProductTable();
          renderStats();
        } catch (err) {
          window.ceToast && window.ceToast(err.message || "Could not delete product");
        }
      });
    });

    tbody.querySelectorAll("[data-edit]").forEach(btn => {
      btn.addEventListener("click", () => {
        const product = productMapById[btn.dataset.edit];
        if (product) openProductEditModal(product);
        else console.error(`[admin] No product found for id "${btn.dataset.edit}" — Edit button did nothing.`);
      });
    });

    tbody.querySelectorAll("[data-rating]").forEach(btn => {
      btn.addEventListener("click", () => {
        const product = productMapById[btn.dataset.rating];
        if (product) openProductRatingModal(product);
      });
    });

    tbody.querySelectorAll("[data-reviews]").forEach(btn => {
      btn.addEventListener("click", () => {
        const product = productMapById[btn.dataset.reviews];
        if (product) openProductReviewsModal(product);
      });
    });
  }

  /* ---- Edit Product Modal ---- */
  function openProductEditModal(product){
    const modal = document.getElementById("productEditModal");
    if (!modal) { console.error("[admin] #productEditModal not found in the page — the HTML on this page may be out of date."); return; }

    // Open the modal FIRST, then populate fields defensively — this way a
    // problem filling in one field can never silently prevent the modal
    // from appearing at all.
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (!el) { console.error(`[admin] #${id} not found — cannot populate edit form field.`); return; }
      el.value = value;
    };

    try {
      setVal("editProductId", product.id);
      setVal("editProductName", product.name || "");
      setVal("editProductCategory", (product.category || "men").toLowerCase());
      const hasDiscount = product.oldPrice !== null && product.oldPrice !== undefined && Number(product.oldPrice) > Number(product.price);
      setVal("editProductRegularPrice", hasDiscount ? product.oldPrice : (product.price || 0));
      setVal("editProductDiscountedPrice", hasDiscount ? product.price : "");
      setVal("editProductStock", product.stock || 0);
      renderColorVariants("editProductColorVariants", product.colors || ["Default"], product.colorImages || {}, product.images?.[0] || "");
      renderSizeInputs("editProductSizeRow", product.sizes || []);
    } catch (err) {
      console.error("[admin] Error populating edit form:", err);
    }
  }

  function closeProductEditModal(){
    const modal = document.getElementById("productEditModal");
    if (modal) modal.style.display = "none";
    document.body.style.overflow = "";
  }

  function wireProductEditModal(){
    const closeBtn = document.getElementById("productEditModalClose");
    const cancelBtn = document.getElementById("editProductCancelBtn");
    const modal = document.getElementById("productEditModal");
    const form = document.getElementById("editProductForm");
    if (!form) { console.error("[admin] #editProductForm not found — Edit Product save handler was not attached."); return; }
    if (form._wired) return;
    form._wired = true;

    closeBtn?.addEventListener("click", closeProductEditModal);
    cancelBtn?.addEventListener("click", closeProductEditModal);
    modal?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeProductEditModal(); });

    document.getElementById("addEditProductSizeBtn")?.remove();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("editProductId").value;
      const name = document.getElementById("editProductName").value.trim();
      const category = document.getElementById("editProductCategory").value;
      const regularPrice = Number(document.getElementById("editProductRegularPrice").value);
      const discountedRaw = document.getElementById("editProductDiscountedPrice").value.trim();
      const discountedPrice = discountedRaw === "" ? null : Number(discountedRaw);
      const price = discountedPrice === null ? regularPrice : discountedPrice;
      const stock = Number(document.getElementById("editProductStock").value);
      const variants = collectColorVariants("editProductColorVariants");
      const sizes = getCustomSizes("editProductSizeRow");

      if (!name || !Number.isFinite(regularPrice) || regularPrice <= 0) { window.ceToast && window.ceToast("Name and regular price are required"); return; }
      if (discountedPrice !== null && (!Number.isFinite(discountedPrice) || discountedPrice <= 0 || discountedPrice >= regularPrice)) { window.ceToast && window.ceToast("Discounted price must be greater than 0 and lower than the regular price"); return; }

      const submitBtn = document.getElementById("editProductSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving…";
      try {
        const colorImages = {};
        let firstImage = "";
        for (const variant of variants) {
          let image = variant.currentImage || "";
          if (variant.file) {
            if (variant.file.size > 5 * 1024 * 1024) throw new Error(`Image for ${variant.color} must be 5 MB or smaller.`);
            image = (await window.CEApi.uploadImage(await readFileAsDataURL(variant.file))).url;
          }
          if (image) { colorImages[variant.color] = image; if (!firstImage) firstImage = image; }
        }
        const colors = variants.length ? variants.map(v => v.color) : ["Default"];
        await window.CEApi.updateProduct(id, {
          name, category, price, oldPrice: discountedPrice === null ? null : regularPrice, stock,
          colors, colorImages, images: firstImage ? [firstImage] : undefined,
          sizes: sizes.length ? sizes : ["One Size"],
        });
        window.ceToast && window.ceToast("Product updated");
        closeProductEditModal();
        renderProductTable();
        renderStats();
      } catch (err) {
        window.ceToast && window.ceToast(err.message || "Could not update product");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Save Changes";
      }
    });
  }

  /* ---- Set Rating Modal ---- */
  function openProductRatingModal(product){
    const modal = document.getElementById("productRatingModal");
    if (!modal) return;
    document.getElementById("ratingProductId").value = product.id;
    document.getElementById("productRatingName").textContent = product.name || "";
    document.getElementById("productRatingInput").value = product.rating || 0;
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  function closeProductRatingModal(){
    const modal = document.getElementById("productRatingModal");
    if (modal) modal.style.display = "none";
    document.body.style.overflow = "";
  }

  function wireProductRatingModal(){
    const closeBtn = document.getElementById("productRatingModalClose");
    const cancelBtn = document.getElementById("productRatingCancelBtn");
    const modal = document.getElementById("productRatingModal");
    const form = document.getElementById("productRatingForm");
    if (!form || form._wired) return;
    form._wired = true;

    closeBtn?.addEventListener("click", closeProductRatingModal);
    cancelBtn?.addEventListener("click", closeProductRatingModal);
    modal?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeProductRatingModal(); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("ratingProductId").value;
      let rating = Number(document.getElementById("productRatingInput").value);
      if (isNaN(rating) || rating < 0 || rating > 5) { window.ceToast && window.ceToast("Rating must be between 0 and 5"); return; }
      rating = Math.round(rating * 10) / 10;

      const submitBtn = document.getElementById("productRatingSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving…";
      try {
        await window.CEApi.updateProduct(id, { rating });
        window.ceToast && window.ceToast("Rating updated");
        closeProductRatingModal();
        renderProductTable();
      } catch (err) {
        window.ceToast && window.ceToast(err.message || "Could not update rating");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Save Rating";
      }
    });
  }

  /* ---- Set Reviews Count Modal ---- */
  function openProductReviewsModal(product){
    const modal = document.getElementById("productReviewsModal");
    if (!modal) return;
    document.getElementById("reviewsProductId").value = product.id;
    document.getElementById("productReviewsName").textContent = product.name || "";
    document.getElementById("productReviewsInput").value = product.reviews || 0;
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  function closeProductReviewsModal(){
    const modal = document.getElementById("productReviewsModal");
    if (modal) modal.style.display = "none";
    document.body.style.overflow = "";
  }

  function wireProductReviewsModal(){
    const closeBtn = document.getElementById("productReviewsModalClose");
    const cancelBtn = document.getElementById("productReviewsCancelBtn");
    const modal = document.getElementById("productReviewsModal");
    const form = document.getElementById("productReviewsForm");
    if (!form || form._wired) return;
    form._wired = true;

    closeBtn?.addEventListener("click", closeProductReviewsModal);
    cancelBtn?.addEventListener("click", closeProductReviewsModal);
    modal?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeProductReviewsModal(); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("reviewsProductId").value;
      let reviews = Number(document.getElementById("productReviewsInput").value);
      if (isNaN(reviews) || reviews < 0) { window.ceToast && window.ceToast("Reviews count must be 0 or more"); return; }
      reviews = Math.round(reviews);

      const submitBtn = document.getElementById("productReviewsSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving…";
      try {
        await window.CEApi.updateProduct(id, { reviews });
        window.ceToast && window.ceToast("Reviews count updated");
        closeProductReviewsModal();
        renderProductTable();
      } catch (err) {
        window.ceToast && window.ceToast(err.message || "Could not update reviews count");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Save";
      }
    });
  }

  // Reads a File as a base64 data URL (e.g. "data:image/png;base64,....").
  function readFileAsDataURL(file){
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read the selected file."));
      reader.readAsDataURL(file);
    });
  }

  function wireAddProductForm(){
    const form = document.getElementById("addProductForm");
    if (!form) return;

    const categorySelect = form.querySelector("#newProductCategory");
    renderSizeInputs("newProductSizeRow", []);
    document.getElementById("addNewProductSizeBtn")?.remove();

    const imageInput = form.querySelector("#newProductImage");
    const preview = document.getElementById("newProductImagePreview");
    imageInput?.addEventListener("change", () => {
      const file = imageInput.files && imageInput.files[0];
      if (!file){ preview.hidden = true; return; }
      readFileAsDataURL(file).then((dataUrl) => {
        preview.src = dataUrl;
        preview.hidden = false;
      }).catch(() => { preview.hidden = true; });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = form.querySelector("#newProductName").value.trim();
      const category = categorySelect.value;
      const regularPrice = Number(form.querySelector("#newProductRegularPrice").value);
      const discountedRaw = form.querySelector("#newProductDiscountedPrice").value.trim();
      const discountedPrice = discountedRaw === "" ? null : Number(discountedRaw);
      const price = discountedPrice === null ? regularPrice : discountedPrice;
      const stock = Number(form.querySelector("#newProductStock").value);
      const file = imageInput?.files && imageInput.files[0];
      if (!name || !Number.isFinite(regularPrice) || regularPrice <= 0) { window.ceToast && window.ceToast("Name and regular price are required"); return; }
      if (discountedPrice !== null && (!Number.isFinite(discountedPrice) || discountedPrice <= 0 || discountedPrice >= regularPrice)) { window.ceToast && window.ceToast("Discounted price must be greater than 0 and lower than the regular price"); return; }

      const sizes = getCustomSizes("newProductSizeRow");
      const variants = collectColorVariants("newProductColorVariants");

      const submitBtn = document.getElementById("addProductSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = file ? "Uploading…" : "Adding…";

      try {
        let imageUrl = `https://picsum.photos/seed/${encodeURIComponent(name)}/700/900`;
        if (file) {
          const dataUrl = await readFileAsDataURL(file);
          const { url } = await window.CEApi.uploadImage(dataUrl);
          imageUrl = url;
        }
        const colorImages = {};
        for (const variant of variants) {
          if (variant.file) {
            if (variant.file.size > 5 * 1024 * 1024) throw new Error(`Image for ${variant.color} must be 5 MB or smaller.`);
            colorImages[variant.color] = (await window.CEApi.uploadImage(await readFileAsDataURL(variant.file))).url;
          }
        }
        if (!file && Object.keys(colorImages).length) imageUrl = Object.values(colorImages)[0];
        const colors = variants.length ? variants.map(v => v.color) : ["Default"];

        await window.CEApi.createProduct({
          name, category, price, oldPrice: discountedPrice === null ? null : regularPrice, stock,
          images: [imageUrl], colorImages,
          desc: "Newly added product — description pending.",
          sizes: sizes.length ? sizes : undefined,
          colors,
        });
        form.reset();
        const colorList=document.getElementById("newProductColorVariants");
        if(colorList){ colorList.innerHTML=""; addColorVariantRow("newProductColorVariants"); }
        preview.hidden = true;
        renderProductTable();
        renderStats();
        window.ceToast && window.ceToast("Product added");
      } catch (err) {
        window.ceToast && window.ceToast(err.message || "Could not add product");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Add Product";
      }
    });
  }

  /* ---- Home New Arrivals Manager ---- */
  let newArrivalsProducts = [];

  function wireNewArrivalsPanel(){
    const list = document.getElementById("newArrivalsList");
    if (!list || list._wired) return;
    list._wired = true;

    document.getElementById("newArrivalsSearch")?.addEventListener("input", renderNewArrivalsPanel);
    document.getElementById("newArrivalsCategory")?.addEventListener("change", renderNewArrivalsPanel);
    document.getElementById("refreshNewArrivalsBtn")?.addEventListener("click", loadNewArrivalsPanel);
    document.getElementById("removeAllNewArrivalsBtn")?.addEventListener("click", removeAllNewArrivals);

    // Load once immediately; the panel can then be opened without waiting.
    loadNewArrivalsPanel();
  }

  async function loadNewArrivalsPanel(){
    const list = document.getElementById("newArrivalsList");
    if (!list) return;
    list.innerHTML = `<div class="glass-card muted" style="padding:1rem;">Loading products…</div>`;
    try {
      const { products } = await window.CEApi.getProducts();
      newArrivalsProducts = Array.isArray(products) ? products : [];
      renderNewArrivalsPanel();
    } catch (err) {
      list.innerHTML = `<div class="glass-card" style="padding:1rem;">Could not load products. ${escapeHtml(err.message || "Please try again.")}</div>`;
    }
  }

  async function removeAllNewArrivals(){
    const selectedCount = newArrivalsProducts.filter(p => Array.isArray(p.tags) && p.tags.includes("new")).length;
    if (!selectedCount) {
      window.ceToast && window.ceToast("There are no New Arrivals to remove.");
      return;
    }
    const confirmed = window.confirm(`Remove all ${selectedCount} product${selectedCount === 1 ? "" : "s"} from New Arrivals?\n\nThis will remove only the \"new\" tag. Your products, prices, images, sizes, colors, discounts and stock will not be deleted.`);
    if (!confirmed) return;

    const btn = document.getElementById("removeAllNewArrivalsBtn");
    if (btn) { btn.disabled = true; btn.textContent = "Removing…"; }
    try {
      const response = await fetch("/shop-api/admin/new-arrivals/clear", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) throw new Error(data.error || "Could not remove New Arrivals.");
      newArrivalsProducts = newArrivalsProducts.map(p => ({ ...p, tags: Array.isArray(p.tags) ? p.tags.filter(tag => tag !== "new") : [] }));
      renderNewArrivalsPanel();
      window.ceToast && window.ceToast(`Removed ${Number(data.removed || selectedCount)} product${Number(data.removed || selectedCount) === 1 ? "" : "s"} from New Arrivals.`);
    } catch (err) {
      window.ceToast && window.ceToast(err.message || "Could not remove New Arrivals.");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Remove All New Arrivals"; }
    }
  }

  function renderNewArrivalsPanel(){
    const list = document.getElementById("newArrivalsList");
    if (!list) return;
    const q = (document.getElementById("newArrivalsSearch")?.value || "").trim().toLowerCase();
    const category = (document.getElementById("newArrivalsCategory")?.value || "").toLowerCase();
    const filtered = newArrivalsProducts.filter(p => {
      const matchesSearch = !q || String(p.name || "").toLowerCase().includes(q) || String(p.id || "").toLowerCase().includes(q);
      const matchesCategory = !category || String(p.category || "").toLowerCase() === category;
      return matchesSearch && matchesCategory;
    });

    if (!filtered.length) {
      list.innerHTML = `<div class="glass-card muted" style="padding:1rem; grid-column:1/-1;">No products found.</div>`;
      return;
    }

    list.innerHTML = filtered.map(p => {
      const selected = Array.isArray(p.tags) && p.tags.includes("new");
      const image = p.images && p.images[0] ? p.images[0] : "";
      return `
        <article class="glass-card" style="padding:.8rem; display:flex; flex-direction:column; gap:.7rem; border:1px solid ${selected ? "rgba(0,0,53,.22)" : "rgba(0,0,53,.08)"};">
          <div style="display:flex; gap:.8rem; align-items:center;">
            ${image ? `<img src="${escapeHtmlAttr(image)}" alt="${escapeHtmlAttr(p.name || "Product")}" style="width:76px;height:94px;object-fit:cover;border-radius:8px;flex:0 0 auto;">` : `<div style="width:76px;height:94px;border-radius:8px;background:var(--cream-dim);display:grid;place-items:center;font-size:.72rem;">No image</div>`}
            <div style="min-width:0;">
              <strong style="display:block; margin-bottom:.25rem;">${escapeHtml(p.name || "Untitled")}</strong>
              <div class="muted" style="font-size:.76rem;">${escapeHtml(p.category || "")}</div>
              <div style="font-size:.82rem; margin-top:.25rem;">Rs. ${Number(p.price || 0).toLocaleString()}</div>
            </div>
          </div>
          <button type="button" class="btn btn-sm ${selected ? "btn-outline" : "btn-primary"}" data-new-arrival-toggle="${escapeHtmlAttr(p.id)}" data-selected="${selected ? "1" : "0"}">
            ${selected ? "✓ Shown on Home — Remove" : "+ Add to New Arrivals"}
          </button>
        </article>`;
    }).join("");

    list.querySelectorAll("[data-new-arrival-toggle]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.newArrivalToggle;
        const product = newArrivalsProducts.find(p => p.id === id);
        if (!product) return;
        const currentlySelected = btn.dataset.selected === "1";
        const tags = Array.isArray(product.tags) ? [...product.tags] : [];
        const nextTags = currentlySelected
          ? tags.filter(tag => tag !== "new")
          : Array.from(new Set([...tags, "new"]));
        btn.disabled = true;
        btn.textContent = currentlySelected ? "Removing…" : "Adding…";
        try {
          const { product: updated } = await window.CEApi.updateProduct(id, { tags: nextTags });
          const index = newArrivalsProducts.findIndex(p => p.id === id);
          if (index >= 0) newArrivalsProducts[index] = updated;
          renderNewArrivalsPanel();
          window.ceToast && window.ceToast(currentlySelected ? "Removed from New Arrivals" : "Added to New Arrivals");
        } catch (err) {
          btn.disabled = false;
          btn.textContent = currentlySelected ? "✓ Shown on Home — Remove" : "+ Add to New Arrivals";
          window.ceToast && window.ceToast(err.message || "Could not update New Arrivals");
        }
      });
    });
  }

  const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

  /* ---- Order Detail Modal ---- */
  function openOrderModal(order){
    const modal = document.getElementById("orderModal");
    const content = document.getElementById("orderModalContent");
    if (!modal || !content) return;

    const c = order.customer || {};
    const s = order.shipping || {};
    const itemRows = (order.items || []).map(i => {
      const image = i.image
        ? `<img src="${i.image}" alt="${i.name}" loading="lazy" style="width:58px;height:72px;object-fit:cover;border-radius:8px;border:1px solid rgba(0,0,53,.08);display:block;">`
        : `<div style="width:58px;height:72px;border-radius:8px;background:rgba(0,0,53,.05);display:flex;align-items:center;justify-content:center;color:#888;font-size:.65rem;text-align:center;">No image</div>`;
      return `<tr>
        <td style="padding:.6rem .4rem;">${image}</td>
        <td style="padding:.6rem .4rem;"><strong>${i.name}</strong><div class="muted" style="font-size:.7rem;margin-top:.15rem;">${i.productId || ""}</div></td>
        <td style="padding:.6rem .4rem; text-align:center;">${i.color || "—"}</td>
        <td style="padding:.6rem .4rem; text-align:center;">${i.size || "—"}</td>
        <td style="padding:.6rem .4rem; text-align:center;">${i.qty}</td>
        <td style="padding:.6rem .4rem; text-align:right;">Rs. ${(i.price * i.qty).toLocaleString()}</td>
      </tr>`;
    }).join("");

    content.innerHTML = `
      <h2 style="margin-bottom:var(--sp-3); font-size:1.3rem;">Order #${order.id}</h2>

      <h4 style="margin-bottom:.5rem; font-size:.8rem; text-transform:uppercase; letter-spacing:.06em; color:#888;">Customer Information</h4>
      <div style="background:rgba(0,0,53,.03); border-radius:10px; padding:1rem 1.2rem; margin-bottom:var(--sp-3);">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:.5rem .8rem; font-size:.88rem;">
          <div><span style="color:#888;">Name</span><br><strong>${c.name || "—"}</strong></div>
          <div><span style="color:#888;">Email</span><br><strong>${c.email || "—"}</strong></div>
          <div><span style="color:#888;">Phone</span><br><strong>${c.phone || "—"}</strong></div>
          <div><span style="color:#888;">Payment</span><br><strong>${order.paymentMethod || "Cash on Delivery"}</strong></div>
        </div>
      </div>

      <h4 style="margin-bottom:.5rem; font-size:.8rem; text-transform:uppercase; letter-spacing:.06em; color:#888;">Delivery Address</h4>
      <div style="background:rgba(0,0,53,.03); border-radius:10px; padding:1rem 1.2rem; margin-bottom:var(--sp-3); font-size:.88rem;">
        <strong>${s.address || "—"}</strong><br>
        ${s.city || ""}${s.city && s.zip ? ", " : ""}${s.zip || ""}
      </div>

      <h4 style="margin-bottom:.5rem; font-size:.8rem; text-transform:uppercase; letter-spacing:.06em; color:#888;">Items Ordered</h4>
      <table style="font-size:.85rem; margin-bottom:var(--sp-3);">
        <thead><tr>
          <th style="padding:.5rem .4rem;">Image</th>
          <th style="padding:.5rem .4rem;">Product</th>
          <th style="padding:.5rem .4rem; text-align:center;">Color</th>
          <th style="padding:.5rem .4rem; text-align:center;">Size</th>
          <th style="padding:.5rem .4rem; text-align:center;">Qty</th>
          <th style="padding:.5rem .4rem; text-align:right;">Price</th>
        </tr></thead>
        <tbody>${itemRows}</tbody>
      </table>

      <div style="display:flex; justify-content:space-between; font-size:.88rem; padding:.3rem 0; border-top:1px solid rgba(0,0,53,.08); margin-top:.4rem;">
        <span class="muted">Subtotal</span><span>Rs. ${(order.subtotal||0).toLocaleString()}</span>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:.88rem; padding:.3rem 0;">
        <span class="muted">Shipping</span><span>${(order.shippingCost||0) === 0 ? "Free" : "Rs. "+(order.shippingCost||0).toLocaleString()}</span>
      </div>
      <div style="display:flex; justify-content:space-between; font-weight:700; font-size:1rem; padding:.6rem 0; border-top:2px solid rgba(0,0,53,.12); margin-top:.3rem;">
        <span>Total</span><span>Rs. ${(order.total||0).toLocaleString()}</span>
      </div>
      <div style="margin-top:var(--sp-3); font-size:.82rem; color:#888;">
        Placed on ${new Date(order.createdAt).toLocaleString()} &nbsp;·&nbsp;
        Status: <strong style="text-transform:capitalize;">${order.status}</strong>
      </div>`;

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  function closeOrderModal(){
    const modal = document.getElementById("orderModal");
    if (modal) modal.style.display = "none";
    document.body.style.overflow = "";
  }

  async function renderOrdersTable(){
    const tbody = document.getElementById("orderTableBody");
    if (!tbody) return;

    // Wire modal close buttons (once)
    const closeBtn = document.getElementById("orderModalClose");
    if (closeBtn && !closeBtn._wired) {
      closeBtn.addEventListener("click", closeOrderModal);
      closeBtn._wired = true;
      document.getElementById("orderModal").addEventListener("click", (e) => {
        if (e.target === e.currentTarget) closeOrderModal();
      });
    }

    let orders = [];
    try {
      ({ orders } = await window.CEApi.myOrders()); // admin session -> returns ALL orders
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="8" class="muted" style="padding:1.5rem;">Could not load orders.</td></tr>`;
      return;
    }
    if (!orders.length){
      tbody.innerHTML = `<tr><td colspan="8" class="muted" style="padding:1.5rem;">No orders placed yet.</td></tr>`;
      return;
    }

    // Store orders for modal lookup
    const orderMap = {};
    orders.forEach(o => orderMap[o.id] = o);

    tbody.innerHTML = orders.map(o => {
      const itemList = (o.items||[]).map(i => {
        const variant = [i.color, i.size].filter(Boolean).join(" / ");
        return `<div style="font-size:.8rem; line-height:1.5;">
          <span style="font-weight:600;">${i.name}</span>
          <span class="muted"> × ${i.qty}${variant ? " · " + variant : ""}</span>
        </div>`;
      }).join("");
      return `
      <tr data-order-row="${o.id}">
        <td style="white-space:nowrap;">#${o.id}</td>
        <td style="white-space:nowrap;">${new Date(o.createdAt).toLocaleDateString()}</td>
        <td style="white-space:nowrap;">${o.customer ? o.customer.name : "—"}</td>
        <td style="white-space:nowrap;">${o.customer ? (o.customer.phone || "—") : "—"}</td>
        <td style="min-width:180px;">${itemList}</td>
        <td style="white-space:nowrap;">Rs. ${(o.total||0).toLocaleString()}</td>
        <td>
          <select class="order-status-select" data-order-id="${o.id}" style="text-transform:capitalize; padding:.4rem .6rem; border-radius:8px; border:1px solid rgba(0,0,53,.12);">
            ${ORDER_STATUSES.map(s => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s[0].toUpperCase()}${s.slice(1)}</option>`).join("")}
          </select>
        </td>
        <td><button class="btn btn-sm btn-outline" data-view-order="${o.id}" style="white-space:nowrap;">View</button></td>
      </tr>`;
    }).join("");

    tbody.querySelectorAll(".order-status-select").forEach(select => {
      select.addEventListener("change", async () => {
        const orderId = select.dataset.orderId;
        const newStatus = select.value;
        const previous = select.dataset.prevValue || newStatus;
        select.disabled = true;
        try {
          await window.CEApi.updateOrderStatus(orderId, newStatus);
          select.dataset.prevValue = newStatus;
          window.ceToast && window.ceToast(`Order #${orderId} marked as ${newStatus}`);
        } catch (err) {
          select.value = previous; // revert on failure
          window.ceToast && window.ceToast(err.message || "Could not update order status");
        } finally {
          select.disabled = false;
        }
      });
      select.dataset.prevValue = select.value;
    });

    tbody.querySelectorAll("[data-view-order]").forEach(btn => {
      btn.addEventListener("click", () => {
        const order = orderMap[btn.dataset.viewOrder];
        if (order) openOrderModal(order);
      });
    });
  }
})();
