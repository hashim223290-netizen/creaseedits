<!DOCTYPE html>
<html lang="en">
<head>
<script>(function(){try{var t=localStorage.getItem('ce-theme');if(!t){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>New Arrivals — Crease Edits</title>
<meta name="description" content="Shop the latest New Arrivals selected by Crease Edits.">
<link rel="icon" href="shop-api/favicon.php" type="image/png">
<link rel="shortcut icon" href="shop-api/favicon.php" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/animations.css">
<link rel="stylesheet" href="css/responsive.css">
<style>
  .na-actions{display:flex;gap:.7rem;flex-wrap:wrap;justify-content:center;margin-top:1.2rem}
  .na-empty{text-align:center;padding:4rem 1rem;grid-column:1/-1}
</style>
</head>
<body data-page="new-arrivals.php">
  <div class="page-loader"><div class="mark">Crease Edits</div><div class="bar"></div></div>
  <a href="#main" class="skip-link">Skip to content</a>
  <header id="site-header"></header>

  <main id="main">
    <section class="page-hero">
      <div class="container">
        <div class="breadcrumbs"><a href="index.php">Home</a> / New Arrivals</div>
        <p class="eyebrow" style="justify-content:center;">What everyone's wearing</p>
        <h1>New Arrivals</h1>
        <p class="muted" style="max-width:560px; margin-inline:auto;">Discover the latest pieces selected by Crease Edits.</p>
        <div class="na-actions">
          <a href="shop.php" class="btn btn-primary">All Products</a>
          <a href="index.php" class="btn btn-outline">Back to Home</a>
        </div>
      </div>
    </section>

    <section style="padding-top:0;">
      <div class="container">
        <div class="flex justify-between items-center" style="margin-bottom:var(--sp-4);">
          <span class="muted" id="newArrivalCount">Loading…</span>
        </div>
        <div class="grid grid-4" id="newArrivalsPageGrid"></div>
      </div>
    </section>
  </main>

  <footer id="site-footer"></footer>

  <script src="js/products-data.js"></script>
  <script src="js/cart.js"></script>
  <script src="js/wishlist.js"></script>
  <script src="js/api.js"></script>
  <script src="js/components.js?v=13"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
  <script src="js/gsap-animations.js?v=2"></script>
  <script src="js/animations.js"></script>
  <script src="js/main.js"></script>
  <script src="js/shop.js?v=3"></script>
  <script>
    document.addEventListener("components:ready", async () => {
      const grid = document.getElementById("newArrivalsPageGrid");
      const count = document.getElementById("newArrivalCount");
      if (!grid) return;
      grid.innerHTML = Array(4).fill('<div class="product-card skeleton" style="height:420px;"></div>').join("");
      try {
        const result = await window.CEApi.getProducts("?tag=new");
        const products = Array.isArray(result && result.products) ? result.products : [];
        if (count) count.textContent = `${products.length} product${products.length === 1 ? "" : "s"}`;
        if (!products.length) {
          grid.innerHTML = '<div class="na-empty"><h3>No new arrivals right now</h3><p class="muted">Please check back soon for our latest pieces.</p><a href="shop.php" class="btn btn-primary" style="margin-top:1rem;">All Products</a></div>';
          return;
        }
        renderProductRail("newArrivalsPageGrid", products);
      } catch (error) {
        console.error("Could not load New Arrivals:", error);
        if (count) count.textContent = "";
        grid.innerHTML = '<div class="na-empty"><h3>Unable to load New Arrivals</h3><p class="muted">Please refresh the page and try again.</p><a href="shop.php" class="btn btn-primary" style="margin-top:1rem;">All Products</a></div>';
      }
    });
  </script>
</body>
</html>
