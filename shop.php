<!DOCTYPE html>
<html lang="en">
<head>
<script>(function(){try{var t=localStorage.getItem('ce-theme');if(!t){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Shop All — Crease Edits</title>
<meta name="description" content="Browse the full Crease Edits catalog — men's and women's clothing, shoes and accessories.">
<link rel="icon" href="icons/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/animations.css">
<link rel="stylesheet" href="css/responsive.css">
<style>
  .shop-filters-wrap{ padding-top:0; }
  .filters-panel{ width:100%; }
  .filters-row{ display:grid; grid-template-columns:1.35fr 1.15fr 1.45fr auto; gap:1.25rem; align-items:end; }
  .filter-group{ margin-bottom:0; min-width:0; }
  .filter-group h4{ font-family:var(--font-body); font-size:.8rem; text-transform:uppercase; letter-spacing:.08em; margin-bottom:.8rem; }
  .check-row{ display:inline-flex; align-items:center; gap:.45rem; margin:0 1rem .45rem 0; font-size:.9rem; }
  .price-inputs{ display:grid; grid-template-columns:1fr 1fr; gap:.7rem; margin-bottom:.75rem; }
  .price-input-wrap{ position:relative; }
  .price-input-wrap span{ position:absolute; left:.8rem; top:50%; transform:translateY(-50%); font-size:.8rem; color:var(--muted); pointer-events:none; }
  .price-input{ width:100%; padding:.65rem .7rem .65rem 2rem; border-radius:10px; border:1.5px solid rgba(0,0,53,.14); background:var(--paper,#fff); color:inherit; font:inherit; box-sizing:border-box; }
  .price-sliders{ display:grid; grid-template-columns:1fr 1fr; gap:.8rem; }
  .price-slider label{ display:block; font-size:.7rem; margin-bottom:.2rem; color:var(--muted); }
  .price-slider input[type=range]{ width:100%; }
  .filter-actions{ display:flex; align-items:center; gap:.65rem; }
  .shop-results{ margin-top:var(--sp-5); }
  @media (max-width: 900px){
    .filters-row{ grid-template-columns:1fr 1fr; }
    .filter-actions{ grid-column:1 / -1; }
  }
  @media (max-width: 620px){
    .filters-row{ grid-template-columns:1fr; gap:1rem; }
    .filter-actions{ grid-column:auto; }
    .price-sliders{ grid-template-columns:1fr; gap:.4rem; }
  }
</style>
</head>
<body data-page="shop.php">
  <div class="page-loader"><div class="mark">Crease Edits</div><div class="bar"></div></div>
  <a href="#main" class="skip-link">Skip to content</a>
  <header id="site-header"></header>

  <main id="main">
    <section class="page-hero">
      <div class="container">
        <div class="breadcrumbs"><a href="index.php">Home</a> / Shop</div>
        <p class="eyebrow" style="justify-content:center;">Full Catalog</p>
        <h1>Shop All</h1>
        <p class="muted" style="max-width:520px; margin-inline:auto;">Every piece we make, in one place — filter by category, price or search for something specific.</p>
      </div>
    </section>

    <section class="shop-filters-wrap">
      <div class="container">
        <aside class="filters-panel glass-card" style="padding: var(--sp-4);">
          <div class="filters-row">
            <div class="filter-group">
              <h4>Search</h4>
              <input type="search" id="searchInput" placeholder="Search products…" class="form-field" style="width:100%; padding:.7rem 1rem; border-radius:10px; border:1.5px solid rgba(0,0,53,.14); box-sizing:border-box;">
            </div>
            <div class="filter-group">
              <h4>Category</h4>
              <label class="check-row"><input type="checkbox" class="cat-filter" value="men"> Men</label>
              <label class="check-row"><input type="checkbox" class="cat-filter" value="women"> Women</label>
              <label class="check-row"><input type="checkbox" class="cat-filter" value="shoes"> Shoes</label>
              <label class="check-row"><input type="checkbox" class="cat-filter" value="accessories"> Accessories</label>
            </div>
            <div class="filter-group">
              <h4>Price: Rs. <span id="priceMinOutput">40</span> &ndash; Rs. <span id="priceOutput">100000</span></h4>
              <div class="price-inputs">
                <div class="price-input-wrap"><span>Rs.</span><input type="number" id="priceMinInput" class="price-input" min="40" max="100000" value="40" step="1" aria-label="Minimum price"></div>
                <div class="price-input-wrap"><span>Rs.</span><input type="number" id="priceMaxInput" class="price-input" min="40" max="100000" value="100000" step="1" aria-label="Maximum price"></div>
              </div>
              <div class="price-sliders">
                <div class="price-slider"><label for="priceRangeMin">Min</label><input type="range" id="priceRangeMin" min="40" max="100000" value="40" step="1"></div>
                <div class="price-slider"><label for="priceRange">Max</label><input type="range" id="priceRange" min="40" max="100000" value="100000" step="1"></div>
              </div>
            </div>
            <div class="filter-actions">
              <button class="btn btn-ghost btn-block btn-sm" id="clearFilters">Clear Filters</button>
            </div>
          </div>
        </aside>

        <div class="shop-results">
          <div class="flex justify-between items-center" style="margin-bottom: var(--sp-3);">
            <span class="muted" id="resultCount">Loading…</span>
            <select id="sortSelect" style="padding:.6rem 1rem; border-radius:10px; border:1.5px solid rgba(0,0,53,.14); background:#fff;">
              <option value="featured">Sort: Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
          <div class="grid grid-4" id="productGrid"></div>
        </div>
      </div>
    </section>
  </main>

  <footer id="site-footer"></footer>

  <script src="js/products-data.js"></script>
  <script src="js/cart.js"></script>
  <script src="js/wishlist.js"></script>
  <script src="js/api.js"></script>
  <script src="js/components.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
  <script src="js/gsap-animations.js?v=2"></script>
  <script src="js/animations.js"></script>
  <script src="js/main.js"></script>
  <script src="js/shop.js?v=3"></script>
  <script>document.addEventListener("components:ready", () => initShopPage(null));</script>
</body>
</html>
