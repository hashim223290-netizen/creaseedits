<!DOCTYPE html>
<html lang="en">
<head>
<script>(function(){try{var t=localStorage.getItem('ce-theme');if(!t){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin Dashboard — Crease Edits</title>
<meta name="robots" content="noindex">
<link rel="icon" href="shop-api/favicon.php" type="image/png">
<link rel="shortcut icon" href="shop-api/favicon.php" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/animations.css">
<link rel="stylesheet" href="css/responsive.css">
<style>
  body{ background: var(--cream-dim); }
  .admin-shell{ display:grid; grid-template-columns: 240px 1fr; min-height:100vh; }
  .admin-sidebar{ background: var(--ink); color: var(--cream); padding: var(--sp-4) var(--sp-3); }
  .admin-sidebar .brand{ color: var(--cream); font-size:1.3rem; margin-bottom: var(--sp-5); }
  .admin-tab{ display:block; width:100%; text-align:left; padding: .8rem 1rem; border-radius:10px; background:none; border:none; color: rgba(250,247,241,.7); font-weight:500; margin-bottom:.4rem; }
  .admin-tab.is-active{ background: rgba(255,255,255,.1); color: var(--cream); }
  .admin-main{ padding: var(--sp-4) var(--sp-5); }
  .stat-card{ padding: var(--sp-3) var(--sp-4); background:#fff; border-radius: var(--radius); box-shadow: 0 10px 30px rgba(0,0,53,.06); }
  .stat-card .num{ font-family: var(--font-display); font-size:1.8rem; }
  table{ width:100%; border-collapse: collapse; background:#fff; border-radius: var(--radius); overflow:hidden; }
  th, td{ padding: .8rem 1rem; text-align:left; border-bottom:1px solid rgba(0,0,53,.06); font-size:.88rem; }
  th{ background: var(--cream-dim); font-size:.72rem; text-transform:uppercase; letter-spacing:.06em; }
  .size-check-row{ display:flex; flex-wrap:wrap; gap:.5rem; margin-top:.4rem; }
  .size-check{ display:inline-flex; align-items:center; gap:.35rem; padding:.4rem .75rem; border:1.3px solid rgba(0,0,53,.14); border-radius:8px; font-size:.82rem; cursor:pointer; user-select:none; }
  .size-check input{ margin:0; accent-color: var(--ink); }
  .custom-size-list{ display:flex; flex-wrap:wrap; align-items:center; gap:.45rem; margin-top:.4rem; max-width:620px; min-height:42px; padding:.25rem; border:1.3px solid rgba(0,0,53,.14); border-radius:10px; background:#fff; }
  .custom-size-tag{ display:inline-flex; align-items:center; gap:.35rem; padding:.42rem .55rem .42rem .75rem; border:1px solid rgba(0,0,53,.12); border-radius:999px; background:var(--cream-dim); font-size:.82rem; line-height:1; }
  .custom-size-tag-value{ white-space:nowrap; }
  .custom-size-entry-wrap{ flex:1 1 360px; min-width:280px; display:flex; align-items:center; gap:.55rem; width:100%; }
  .custom-size-entry{ width:100%; box-sizing:border-box; border:0; outline:none; padding:.55rem .65rem; background:transparent; font:inherit; }
  .custom-size-entry::placeholder{ color:#999; }
  .custom-size-add{ display:inline-flex !important; align-items:center; justify-content:center; flex:0 0 auto; border:0; border-radius:8px; background:var(--ink); color:var(--cream); padding:.55rem .9rem; min-height:38px; font:inherit; font-size:.78rem; font-weight:600; cursor:pointer; white-space:nowrap; visibility:visible !important; opacity:1 !important; }
  .custom-size-add:hover{ opacity:.9; }
  .custom-size-remove{ width:22px; height:22px; border:0; border-radius:50%; background:transparent; cursor:pointer; font-size:1rem; line-height:1; padding:0; color:#555; }
  .color-variant-list{display:grid;gap:.55rem;}
  .color-variant-row{display:grid;grid-template-columns:minmax(120px,1fr) minmax(180px,1.4fr) 34px;gap:.5rem;align-items:center;padding:.55rem;border:1px solid rgba(0,0,53,.10);border-radius:10px;background:rgba(0,0,53,.015);}
  .color-variant-row .color-variant-image{min-width:0;font-size:.76rem;}
  .color-variant-preview{width:42px;height:52px;object-fit:cover;border-radius:5px;border:1px solid rgba(0,0,53,.10);margin-left:.35rem;}
  @media(max-width:620px){.color-variant-row{grid-template-columns:1fr 34px}.color-variant-row .color-variant-image{grid-column:1/-1}.color-variant-preview{grid-column:1/-1;margin-left:0;}}
  .custom-size-remove:hover{ background:rgba(0,0,53,.08); }
  .variant-pill{ display:inline-block; padding:.15rem .5rem; border-radius:6px; background: var(--cream-dim); font-size:.72rem; margin:.1rem .2rem .1rem 0; }
  @media (max-width: 900px){ .admin-shell{ grid-template-columns: 1fr; } .admin-sidebar{ display:flex; overflow-x:auto; gap:.4rem; padding: var(--sp-2); } .admin-sidebar .brand{ display:none; } .admin-tab{ white-space:nowrap; margin-bottom:0; } }
</style>
</head>
<body data-page="admin-dashboard.php">
  <div id="adminDashboard" class="admin-shell">
    <aside class="admin-sidebar">
      <div class="brand">Crease<span style="color:var(--gold); font-style:italic; font-weight:400;">Edits</span></div>
      <button class="admin-tab is-active" data-target="panelOverview">Overview</button>
      <button class="admin-tab" data-target="panelProducts">Products</button>
      <button class="admin-tab" data-target="panelNewArrivals">New Arrivals</button>
      <button class="admin-tab" data-target="panelHomeHero">Home Hero</button>
      <button class="admin-tab" data-target="panelWebsiteLogo">Website Logo</button>
      <button class="admin-tab" data-target="panelShippingTax">Shipping Fee &amp; Tax</button>
      <button class="admin-tab" data-target="panelOrders">Orders</button>
      <button class="admin-tab" data-target="categoryCardsPanel" id="categoryCardsTab">Shop by Category</button>
      <div style="margin-top: var(--sp-5);">
        <button class="btn btn-outline btn-sm btn-block" id="adminLogoutBtn" style="color:var(--cream); border-color:rgba(255,255,255,.3);">Log Out</button>
        <a href="index.php" class="btn btn-ghost btn-sm btn-block" style="margin-top:.6rem; background:transparent; color:rgba(250,247,241,.7); border-color:transparent;">← View Store</a>
      </div>
    </aside>

    <div class="admin-main">
      <!-- Overview -->
      <div id="panelOverview" class="admin-panel">
        <h1 style="font-size:1.8rem;">Dashboard Overview</h1>
        <div class="grid grid-4">
          <div class="stat-card"><div class="muted" style="font-size:.78rem;">Total Products</div><div class="num" id="statProducts">—</div></div>
          <div class="stat-card"><div class="muted" style="font-size:.78rem;">Total Orders</div><div class="num" id="statOrders">—</div></div>
          <div class="stat-card"><div class="muted" style="font-size:.78rem;">Revenue</div><div class="num" id="statRevenue">—</div></div>
          <div class="stat-card"><div class="muted" style="font-size:.78rem;">Low Stock</div><div class="num" id="statLowStock">—</div></div>
        </div>
        <p class="muted" style="margin-top: var(--sp-4);">Use the tabs on the left to manage products and view incoming orders.</p>
      </div>

      <!-- Products -->
      <div id="panelProducts" class="admin-panel" hidden>
        <h1 style="font-size:1.8rem;">Product Management</h1>

        <div class="glass-card" style="padding: var(--sp-4); margin-bottom: var(--sp-4); background:#fff;">
          <h3>Add New Product</h3>
          <form id="addProductForm" class="grid grid-4" style="align-items:end;">
            <div class="form-field mb-0"><label for="newProductName">Name</label><input type="text" id="newProductName" required></div>
            <div class="form-field mb-0">
              <label for="newProductCategory">Category</label>
              <select id="newProductCategory">
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="shoes">Shoes</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>
            <div class="form-field mb-0"><label for="newProductRegularPrice">Regular Price (Rs.)</label><input type="number" id="newProductRegularPrice" min="0" step="0.01" required></div>
            <div class="form-field mb-0"><label for="newProductDiscountedPrice">Discounted Price (Rs.) <span class="muted" style="font-weight:400;">optional</span></label><input type="number" id="newProductDiscountedPrice" min="0" step="0.01" placeholder="Leave blank for no discount"></div>
            <div class="form-field mb-0"><label for="newProductStock">Stock</label><input type="number" id="newProductStock" min="0" value="10"></div>
            <div class="form-field mb-0">
              <label for="newProductImage">Image</label>
              <input type="file" id="newProductImage" accept="image/png,image/jpeg,image/webp,image/gif">
            </div>
            <div class="form-field mb-0" style="grid-column: 1/-1;">
              <label>Available Sizes</label>
              <div class="custom-size-list" id="newProductSizeRow">
                <div class="custom-size-entry-wrap">
                  <input type="text" class="custom-size-entry" placeholder="Enter size (e.g. S, XL, 32, 38W)" autocomplete="off">
                  <button type="button" class="custom-size-add">Add Size</button>
                </div>
              </div>
              <span class="muted" style="display:block;font-size:.78rem;margin-top:.35rem;">Type a size, then click <strong>Add Size</strong> or press Enter. Click × to remove a size.</span>
            </div>
            <div class="form-field mb-0" style="grid-column: 1/-1;">
              <label>Color Variants</label>
              <div id="newProductColorVariants" class="color-variant-list">
                <div class="color-variant-row" data-variant-row>
                  <input type="text" class="color-variant-name" placeholder="Color name (e.g. Black)">
                  <input type="file" class="color-variant-image" accept="image/png,image/jpeg,image/webp,image/gif">
                  <button type="button" class="btn btn-outline btn-sm color-variant-remove" aria-label="Remove color">×</button>
                </div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" id="newProductAddColorVariantBtn" style="margin-top:.55rem;">+ Add Color</button>
              <span class="muted" style="display:block;font-size:.78rem;margin-top:.35rem;">Add each color separately and upload its image. When a customer selects a color on the product card, its saved image will appear.</span>
            </div>
            <div style="grid-column: 1/-1; display:flex; align-items:center; gap: var(--sp-3);">
              <img id="newProductImagePreview" alt="Preview" hidden style="width:52px;height:66px;object-fit:cover;border-radius:6px;border:1px solid rgba(0,0,53,.08);">
              <button type="submit" class="btn btn-primary btn-sm" id="addProductSubmitBtn">Add Product</button>
              <span class="muted" style="font-size:.78rem;">Leave image blank to use a placeholder photo.</span>
            </div>
          </form>
        </div>

        <div style="overflow-x:auto;">
          <table>
            <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Variants</th><th>Rating</th><th>Actions</th></tr></thead>
            <tbody id="productTableBody"><tr><td colspan="8" class="muted" style="padding:1.5rem;">Loading…</td></tr></tbody>
          </table>
        </div>
      </div>

      <!-- New Arrivals -->
      <div id="panelNewArrivals" class="admin-panel" hidden>
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.8rem; margin-bottom:var(--sp-3);">
          <div>
            <h1 style="font-size:1.8rem; margin-bottom:.2rem;">New Arrivals</h1>
            <p class="muted" style="margin:0;">Choose which products appear in the <strong>New Arrivals</strong> section on the home page.</p>
          </div>
          <div style="display:flex; gap:.5rem; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" id="refreshNewArrivalsBtn">Refresh</button>
            <button class="btn btn-sm" id="removeAllNewArrivalsBtn" style="background:#8b1e1e;color:#fff;border-color:#8b1e1e;">Remove All New Arrivals</button>
          </div>
        </div>
        <div style="display:flex; gap:.7rem; flex-wrap:wrap; margin-bottom:var(--sp-3);">
          <input type="search" id="newArrivalsSearch" placeholder="Search products..." style="max-width:320px;">
          <select id="newArrivalsCategory" style="max-width:220px;">
            <option value="">All Categories</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="shoes">Shoes</option>
            <option value="accessories">Accessories</option>
            <option value="kids">Kids</option>
          </select>
        </div>
        <div id="newArrivalsList" class="grid grid-3">
          <div class="glass-card muted" style="padding:1rem;">Loading products…</div>
        </div>
        <p class="muted" style="margin-top:var(--sp-3); font-size:.78rem;">Products marked <strong>Shown on Home</strong> are stored in MySQL and will remain in New Arrivals until you remove them.</p>
      </div>

      <!-- Home Hero -->
      <div id="panelHomeHero" class="admin-panel" hidden>
        <div style="margin-bottom:var(--sp-3);">
          <h1 style="font-size:1.8rem; margin-bottom:.2rem;">Home Hero</h1>
          <p class="muted" style="margin:0;">Change the background picture used in the first section of the home page. The text and buttons stay unchanged.</p>
        </div>
        <div class="glass-card" style="padding:var(--sp-4); background:#fff; max-width:900px;">
          <div id="homeHeroCurrent" style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;margin-bottom:var(--sp-4);">
            <div style="width:180px;height:110px;border-radius:12px;overflow:hidden;background:var(--cream-dim);border:1px solid rgba(0,0,53,.08);">
              <img id="homeHeroPreview" src="uploads/shop-front.jpg" alt="Current home hero" style="width:100%;height:100%;object-fit:cover;display:block;">
            </div>
            <div>
              <strong>Current hero image</strong>
              <p class="muted" style="margin:.25rem 0 0;font-size:.78rem;">Use a JPG, PNG, WEBP or GIF image up to 5 MB.</p>
            </div>
          </div>
          <form id="homeHeroForm" style="display:grid;gap:1rem;">
            <div class="form-field mb-0">
              <label for="homeHeroImageInput">Choose new picture</label>
              <input type="file" id="homeHeroImageInput" accept="image/png,image/jpeg,image/webp,image/gif">
            </div>
            <div style="display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;">
              <img id="homeHeroSelectedPreview" alt="Selected preview" hidden style="width:100px;height:70px;object-fit:cover;border-radius:8px;border:1px solid rgba(0,0,53,.08);">
              <button type="submit" class="btn btn-primary btn-sm" id="homeHeroSaveBtn">Save Hero Image</button>
              <span class="muted" id="homeHeroStatus" style="font-size:.78rem;"></span>
            </div>
          </form>
        </div>
      </div>

      <!-- Website Logo / Favicon -->
      <div id="panelWebsiteLogo" class="admin-panel" hidden>
        <div style="margin-bottom:var(--sp-3);">
          <h1 style="font-size:1.8rem; margin-bottom:.2rem;">Website Logo</h1>
          <p class="muted" style="margin:0;">Change the small logo shown in the browser tab. The new logo is applied across the whole website.</p>
        </div>
        <div class="glass-card" style="padding:var(--sp-4); background:#fff; max-width:900px;">
          <div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;margin-bottom:var(--sp-4);">
            <div style="width:96px;height:96px;border-radius:12px;overflow:hidden;background:var(--cream-dim);border:1px solid rgba(0,0,53,.08);display:flex;align-items:center;justify-content:center;">
              <img id="siteFaviconPreview" src="icons/favicon.svg" alt="Current website logo" style="width:72px;height:72px;object-fit:contain;display:block;">
            </div>
            <div>
              <strong>Current website logo</strong>
              <p class="muted" style="margin:.25rem 0 0;font-size:.78rem;">Recommended: square PNG, JPG, WEBP or ICO. Maximum 5 MB.</p>
            </div>
          </div>
          <form id="siteFaviconForm" style="display:grid;gap:1rem;">
            <div class="form-field mb-0">
              <label for="siteFaviconInput">Choose new logo</label>
              <input type="file" id="siteFaviconInput" accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon">
            </div>
            <div style="display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;">
              <img id="siteFaviconSelectedPreview" alt="Selected logo preview" hidden style="width:72px;height:72px;object-fit:contain;border-radius:8px;border:1px solid rgba(0,0,53,.08);background:var(--cream-dim);">
              <button type="submit" class="btn btn-primary btn-sm" id="siteFaviconSaveBtn">Save Website Logo</button>
              <span class="muted" id="siteFaviconStatus" style="font-size:.78rem;"></span>
            </div>
          </form>
        </div>
      </div>

      <!-- Shipping Fee & Tax -->
      <div id="panelShippingTax" class="admin-panel" hidden>
        <div style="margin-bottom:var(--sp-3);">
          <h1 style="font-size:1.8rem; margin-bottom:.2rem;">Shipping Fee &amp; Tax</h1>
          <p class="muted" style="margin:0;">Manage the charges applied to customer orders. Changes are saved in MySQL and reflected on checkout.</p>
        </div>
        <div class="glass-card" style="padding:var(--sp-4); background:#fff; max-width:900px;">
          <form id="shippingTaxForm" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;align-items:end;">
            <div class="form-field mb-0">
              <label for="shippingFeeInput">Shipping Fee (Rs.)</label>
              <input type="number" id="shippingFeeInput" min="0" step="0.01" required>
              <span class="muted" style="display:block;font-size:.75rem;margin-top:.3rem;">Applied when the order is below the free-shipping threshold.</span>
            </div>
            <div class="form-field mb-0">
              <label for="taxRateInput">Tax (%)</label>
              <input type="number" id="taxRateInput" min="0" max="100" step="0.01" required>
              <span class="muted" style="display:block;font-size:.75rem;margin-top:.3rem;">Calculated on the order subtotal.</span>
            </div>
            <div class="form-field mb-0">
              <label for="freeShippingThresholdInput">Free Shipping Above (Rs.)</label>
              <input type="number" id="freeShippingThresholdInput" min="0" step="0.01" required>
              <span class="muted" style="display:block;font-size:.75rem;margin-top:.3rem;">Set to 0 to disable free shipping.</span>
            </div>
            <div style="grid-column:1/-1;display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;">
              <button type="submit" class="btn btn-primary btn-sm" id="shippingTaxSaveBtn">Save Shipping &amp; Tax</button>
              <span class="muted" id="shippingTaxStatus" style="font-size:.78rem;"></span>
            </div>
          </form>
        </div>
      </div>

      <!-- Orders -->
      <div id="panelOrders" class="admin-panel" hidden>
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.6rem;">
          <h1 style="font-size:1.8rem;">Orders</h1>
          <button class="btn btn-outline btn-sm" id="clearAllOrdersBtn">Remove All Orders &amp; Revenue</button>
        </div>
        <div style="overflow-x:auto;">
          <table>
            <thead><tr><th>Order #</th><th>Date</th><th>Customer</th><th>Phone</th><th>Items</th><th>Total</th><th>Status</th><th>Details</th></tr></thead>
            <tbody id="orderTableBody"><tr><td colspan="8" class="muted" style="padding:1.5rem;">Loading…</td></tr></tbody>
          </table>
        </div>
        <p class="muted" style="margin-top: var(--sp-2); font-size:.78rem;">Change the dropdown in the Status column to update an order's fulfilment status. Click View to see full customer and order details.</p>
      </div>

      <!-- Shop by Category -->
      <section id="categoryCardsPanel" class="admin-panel" hidden>
        <div class="glass-card" style="padding:1.25rem;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;margin-bottom:1rem;">
            <div>
              <h1 style="font-size:1.8rem;margin:0 0 .35rem;">Shop by Category</h1>
              <p class="muted" style="margin:0;">Manage the cards shown in “Shop by category — Four wardrobes, one edit.” on the homepage.</p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="refreshCategoryCardsBtn">Refresh</button>
          </div>

          <form id="categoryCardForm" style="display:grid;grid-template-columns:minmax(180px,1fr) minmax(220px,1fr) auto;gap:.8rem;align-items:end;margin-bottom:1.2rem;">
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
          <div id="categoryCardsList" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1rem;"></div>
        </div>
      </section>
    </div>
  </div>

  <!-- Order Detail Modal -->
  <div id="orderModal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(0,0,53,.45); backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:1rem;">
    <div style="background:#fff; border-radius:16px; max-width:560px; width:100%; max-height:90vh; overflow-y:auto; padding: var(--sp-5); position:relative; box-shadow: 0 24px 64px rgba(0,0,53,.18);">
      <button id="orderModalClose" style="position:absolute; top:1rem; right:1rem; background:none; border:none; font-size:1.4rem; cursor:pointer; color:var(--ink); line-height:1;">✕</button>
      <div id="orderModalContent"></div>
    </div>
  </div>

  <!-- Edit Product Modal -->
  <div id="productEditModal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(0,0,53,.45); backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:1rem;">
    <div style="background:#fff; border-radius:16px; max-width:560px; width:100%; max-height:90vh; overflow-y:auto; padding: var(--sp-5); position:relative; box-shadow: 0 24px 64px rgba(0,0,53,.18);">
      <button id="productEditModalClose" style="position:absolute; top:1rem; right:1rem; background:none; border:none; font-size:1.4rem; cursor:pointer; color:var(--ink); line-height:1;">✕</button>
      <h2 style="margin-bottom:var(--sp-3); font-size:1.3rem;">Edit Product</h2>
      <form id="editProductForm">
        <input type="hidden" id="editProductId">
        <div class="form-field"><label for="editProductName">Name</label><input type="text" id="editProductName" required></div>
        <div class="form-field">
          <label for="editProductCategory">Category</label>
          <select id="editProductCategory">
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="shoes">Shoes</option>
            <option value="accessories">Accessories</option>
          </select>
        </div>
        <div class="form-field"><label for="editProductRegularPrice">Regular Price (Rs.)</label><input type="number" id="editProductRegularPrice" min="0" step="0.01" required></div>
        <div class="form-field"><label for="editProductDiscountedPrice">Discounted Price (Rs.) <span class="muted" style="font-weight:400;">optional</span></label><input type="number" id="editProductDiscountedPrice" min="0" step="0.01" placeholder="Leave blank for no discount"></div>
        <div class="form-field"><label for="editProductStock">Stock</label><input type="number" id="editProductStock" min="0"></div>
        <div class="form-field">
          <label>Color Variants</label>
          <div id="editProductColorVariants" class="color-variant-list"></div>
          <button type="button" class="btn btn-outline btn-sm" id="editProductAddColorVariantBtn" style="margin-top:.55rem;">+ Add Color</button>
          <span class="muted" style="display:block;font-size:.78rem;margin-top:.35rem;">Each color can have its own product image. Existing images are preserved unless you choose a new image.</span>
        </div>
        <div class="form-field">
          <label>Available Sizes</label>
          <div class="custom-size-list" id="editProductSizeRow">
            <div class="custom-size-entry-wrap">
              <input type="text" class="custom-size-entry" placeholder="Enter size (e.g. S, XL, 32, 38W)" autocomplete="off">
              <button type="button" class="custom-size-add">Add Size</button>
            </div>
          </div>
          <span class="muted" style="display:block;font-size:.78rem;margin-top:.35rem;">Type a size, then click <strong>Add Size</strong> or press Enter. Click × on a tag to remove it.</span>
        </div>
        <div style="display:flex; gap: var(--sp-2); margin-top: var(--sp-3);">
          <button type="submit" class="btn btn-primary btn-sm" id="editProductSubmitBtn">Save Changes</button>
          <button type="button" class="btn btn-outline btn-sm" id="editProductCancelBtn">Cancel</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Set Rating Modal -->
  <div id="productRatingModal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(0,0,53,.45); backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:1rem;">
    <div style="background:#fff; border-radius:16px; max-width:420px; width:100%; padding: var(--sp-5); position:relative; box-shadow: 0 24px 64px rgba(0,0,53,.18);">
      <button id="productRatingModalClose" style="position:absolute; top:1rem; right:1rem; background:none; border:none; font-size:1.4rem; cursor:pointer; color:var(--ink); line-height:1;">✕</button>
      <h2 style="margin-bottom:var(--sp-3); font-size:1.3rem;">Set Product Rating</h2>
      <p class="muted" id="productRatingName" style="margin-bottom: var(--sp-3); font-size:.88rem;"></p>
      <form id="productRatingForm">
        <input type="hidden" id="ratingProductId">
        <div class="form-field">
          <label for="productRatingInput">Rating (0–5)</label>
          <input type="number" id="productRatingInput" min="0" max="5" step="0.1" required>
        </div>
        <div style="display:flex; gap: var(--sp-2); margin-top: var(--sp-3);">
          <button type="submit" class="btn btn-primary btn-sm" id="productRatingSubmitBtn">Save Rating</button>
          <button type="button" class="btn btn-outline btn-sm" id="productRatingCancelBtn">Cancel</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Set Reviews Count Modal -->
  <div id="productReviewsModal" style="display:none; position:fixed; inset:0; z-index:9999; background:rgba(0,0,53,.45); backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:1rem;">
    <div style="background:#fff; border-radius:16px; max-width:420px; width:100%; padding: var(--sp-5); position:relative; box-shadow: 0 24px 64px rgba(0,0,53,.18);">
      <button id="productReviewsModalClose" style="position:absolute; top:1rem; right:1rem; background:none; border:none; font-size:1.4rem; cursor:pointer; color:var(--ink); line-height:1;">✕</button>
      <h2 style="margin-bottom:var(--sp-3); font-size:1.3rem;">Set Number of Reviews</h2>
      <p class="muted" id="productReviewsName" style="margin-bottom: var(--sp-3); font-size:.88rem;"></p>
      <form id="productReviewsForm">
        <input type="hidden" id="reviewsProductId">
        <div class="form-field">
          <label for="productReviewsInput">Reviews Count</label>
          <input type="number" id="productReviewsInput" min="0" step="1" required>
        </div>
        <div style="display:flex; gap: var(--sp-2); margin-top: var(--sp-3);">
          <button type="submit" class="btn btn-primary btn-sm" id="productReviewsSubmitBtn">Save</button>
          <button type="button" class="btn btn-outline btn-sm" id="productReviewsCancelBtn">Cancel</button>
        </div>
      </form>
    </div>
  </div>

  <script src="js/products-data.js"></script>
  <script src="js/cart.js"></script>
  <script src="js/wishlist.js"></script>
  <script src="js/api.js?v=4"></script>
  <script src="js/components.js?v=13"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
  <script src="js/gsap-animations.js?v=2"></script>
  <script src="js/animations.js"></script>
  <script src="js/admin.js?v=22"></script>
  <script>
  (function(){
    function esc(v){ return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;"); }
    function add(container, value){
      value=String(value||"").trim(); if(!value) return false;
      var exists=[].slice.call(container.querySelectorAll(".custom-size-tag-value")).some(function(el){ return el.textContent.trim().toLowerCase()===value.toLowerCase(); });
      if(exists) return false;
      var tag=document.createElement("span"); tag.className="custom-size-tag";
      tag.innerHTML='<span class="custom-size-tag-value">'+esc(value)+'</span><button type="button" class="custom-size-remove" aria-label="Remove size" title="Remove size">×</button>';
      var entry=container.querySelector(".custom-size-entry-wrap");
      container.insertBefore(tag, entry || null);
      return true;
    }
    document.addEventListener("click",function(e){
      var btn=e.target.closest && e.target.closest(".custom-size-add");
      if(btn){
        e.preventDefault(); e.stopPropagation();
        var wrap=btn.closest(".custom-size-entry-wrap"), container=btn.closest(".custom-size-list"), input=wrap && wrap.querySelector(".custom-size-entry");
        if(input && container){ if(add(container,input.value)){ input.value=""; } input.focus(); }
        return;
      }
      var remove=e.target.closest && e.target.closest(".custom-size-remove");
      if(remove){ e.preventDefault(); remove.closest(".custom-size-tag")?.remove(); }
    },true);
    document.addEventListener("keydown",function(e){
      if(e.key!=="Enter" || !e.target.matches(".custom-size-entry")) return;
      e.preventDefault(); e.stopPropagation();
      var input=e.target, container=input.closest(".custom-size-list");
      if(container && add(container,input.value)){ input.value=""; }
      input.focus();
    },true);
  })();
  </script>
</body>
</html>
