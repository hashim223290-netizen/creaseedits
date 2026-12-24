<?php
// Load Shop by Category cards server-side so the homepage does not depend on
// JavaScript timing, animation libraries, or the category API being available.
$homeCategoryCards = [];
try {
    require_once __DIR__ . '/shop-api/config.php';
    $pdo = db();
    $stmt = $pdo->query("SELECT id, title, image_url, sort_order FROM category_cards ORDER BY sort_order ASC, created_at ASC");
    $homeCategoryCards = $stmt->fetchAll();
} catch (Throwable $e) {
    // Keep the homepage renderable if the database is temporarily unavailable.
    $homeCategoryCards = [];
}

function homeCategoryUrl(string $title): string {
    $slug = strtolower(trim($title));
    if ($slug === 'men') return 'men.php';
    if ($slug === 'women') return 'women.php';
    if ($slug === 'shoes') return 'shoes.php';
    if ($slug === 'accessories') return 'accessories.php';
    return 'shop.php?category=' . rawurlencode($slug);
}
function homeCategoryEsc(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<script>(function(){try{var t=localStorage.getItem('ce-theme');if(!t){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Crease Edits — Considered Clothing, Shoes & Accessories</title>
<meta name="description" content="Crease Edits is a modern western-clothing house for men and women — tailored basics, shoes and accessories, made to be worn every day.">
<meta property="og:title" content="Crease Edits — Considered Clothing, Shoes & Accessories">
<meta property="og:description" content="Tailored western clothing, shoes and accessories for men and women.">
<meta property="og:type" content="website">
<link rel="icon" href="shop-api/favicon.php" type="image/png">
<link rel="shortcut icon" href="shop-api/favicon.php" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/animations.css">
<link rel="stylesheet" href="css/responsive.css">
</head>
<body data-page="index.php">

  <div class="page-loader"><div class="mark">Crease Edits</div><div class="bar"></div></div>
  <a href="#main" class="skip-link">Skip to content</a>

  <header id="site-header"></header>

  <main id="main">

    <!-- ============ HERO ============ -->
    <section class="ce-home-hero" id="homeHero" style="--hero-image:url('uploads/shop-front.jpg');">
      <div class="ce-home-hero__media" aria-hidden="true"></div>
      <div class="ce-home-hero__overlay" aria-hidden="true"></div>
      <div class="container ce-home-hero__content">
        <p class="eyebrow ce-home-hero__eyebrow">Autumn / Winter Edit</p>
        <h1>Wear Your <em>Confidence</em></h1>
        <p class="ce-home-hero__copy">Tailored western clothing, shoes and accessories, cut from honest materials and built to outlast a season.</p>
        <div class="ce-home-hero__bottom">
          <div class="ce-home-hero__stats" aria-label="Store highlights">
          <div><strong>4.7★</strong><span>Customer rating</span></div>
          <div><strong>12k+</strong><span>Happy customers</span></div>
            <div><strong>7-Days</strong><span>Exchange Policy</span></div>
          </div>
          <div class="ce-home-hero__actions">
            <a href="shop.php" class="btn btn-primary">Shop the Edit</a>
            <a href="women.php" class="btn btn-outline ce-home-hero__outline">Explore Women's</a>
          </div>
        </div>
      </div>
    </section>
    <style>
      .ce-home-hero{position:relative;min-height:calc(100vh - var(--nav-h));display:flex;align-items:center;overflow:hidden;background:#080817;color:#fff;}
      .ce-home-hero__media,.ce-home-hero__overlay{position:absolute;inset:0;}
      .ce-home-hero__media{background-image:var(--hero-image);background-size:cover;background-position:center;transform:scale(1.015);}
      .ce-home-hero__overlay{background:linear-gradient(90deg,rgba(0,0,25,.72) 0%,rgba(0,0,25,.48) 42%,rgba(0,0,25,.20) 100%),linear-gradient(0deg,rgba(0,0,25,.28),rgba(0,0,25,.08));}
      .ce-home-hero__content{position:relative;z-index:2;width:100%;padding-top:calc(var(--nav-h) + var(--sp-5));padding-bottom:var(--sp-6);}
      .ce-home-hero__eyebrow{color:rgba(255,255,255,.82);}
      .ce-home-hero h1{max-width:760px;margin:.65rem 0 1rem;color:#fff;font-size:clamp(3rem,7vw,6.7rem);line-height:.95;letter-spacing:-.045em;}
      .ce-home-hero h1 em{font-style:italic;color:var(--gold);}
      .ce-home-hero__copy{max-width:570px;color:rgba(255,255,255,.84);font-size:clamp(1rem,1.6vw,1.15rem);line-height:1.75;}
      .ce-home-hero__bottom{display:flex;align-items:center;justify-content:space-between;gap:2rem;margin-top:var(--sp-5);width:100%;}
      .ce-home-hero__actions{display:flex;justify-content:flex-end;align-items:center;gap:.8rem;flex-wrap:wrap;margin:0 0 0 auto;}
      .ce-home-hero__outline{color:#fff;border-color:rgba(255,255,255,.72);background:transparent;}
      .ce-home-hero__outline:hover{color:var(--ink);background:#fff;border-color:#fff;}
      .ce-home-hero__stats{display:flex;align-items:stretch;gap:0;margin-top:0;max-width:650px;}
      .ce-home-hero__stats>div{padding:0 1.5rem;border-left:1px solid rgba(255,255,255,.28);min-width:150px;}
      .ce-home-hero__stats>div:first-child{padding-left:0;border-left:0;}
      .ce-home-hero__stats strong{display:block;font-family:var(--font-display);font-size:1.45rem;color:#fff;}
      .ce-home-hero__stats span{display:block;margin-top:.2rem;color:rgba(255,255,255,.68);font-size:.78rem;}
      @media(max-width:700px){
        .ce-home-hero{min-height:760px;align-items:flex-end;}
        .ce-home-hero__media{background-position:center;}
        .ce-home-hero__overlay{background:linear-gradient(0deg,rgba(0,0,25,.82) 0%,rgba(0,0,25,.48) 48%,rgba(0,0,25,.18) 100%);}
        .ce-home-hero__content{padding-top:calc(var(--nav-h) + 3rem);padding-bottom:3rem;}
        .ce-home-hero h1{font-size:clamp(2.8rem,13vw,4.5rem);}
        .ce-home-hero__copy{line-height:1.6;}
        .ce-home-hero__bottom{display:flex;flex-direction:column;align-items:flex-start;gap:1.5rem;}
        .ce-home-hero__actions{justify-content:flex-start;margin:0;}
        .ce-home-hero__stats{display:grid;grid-template-columns:1fr 1fr;gap:1rem 0;}
        .ce-home-hero__stats>div{padding:0 1rem;border-left:1px solid rgba(255,255,255,.24);min-width:0;}
        .ce-home-hero__stats>div:nth-child(3){grid-column:1/-1;padding-left:0;border-left:0;}
      }
    </style>

    <!-- ============ FEATURED CATEGORIES ============ -->
    <section>
      <div class="container">
        <div class="section-head center reveal">
          <p class="eyebrow" style="justify-content:center;">Shop by category</p>
          <h2>Four wardrobes, one edit.</h2>
        </div>
        <div id="shopByCategoryGrid" class="grid grid-4">
          <?php foreach ($homeCategoryCards as $card): ?>
            <?php $title = (string)($card['title'] ?? ''); $image = (string)($card['image_url'] ?? ''); ?>
            <a href="<?= homeCategoryEsc(homeCategoryUrl($title)) ?>" class="ce-category-card" style="position:relative; border-radius:var(--radius); overflow:hidden; aspect-ratio:3/4; display:block; text-decoration:none;">
              <img src="<?= homeCategoryEsc($image) ?>" alt="<?= homeCategoryEsc($title) ?>" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block; transition:transform .7s var(--ease);">
              <span style="position:absolute; inset:0; background:linear-gradient(0deg, rgba(0,0,53,.65), transparent 55%); pointer-events:none;"></span>
              <span style="position:absolute; bottom:1.2rem; left:1.2rem; color:#fff; font-family:var(--font-display); font-size:1.3rem; z-index:2;"><?= homeCategoryEsc($title) ?></span>
            </a>
          <?php endforeach; ?>
        </div>
      </div>
    </section>

    <!-- ============ TRENDING ============ -->
    <section style="background:var(--cream-dim);">
      <div class="container">
        <div class="flex justify-between items-center reveal" style="margin-bottom:var(--sp-5); flex-wrap:wrap; gap:1rem;">
          <div>
            <p class="eyebrow">Trending now</p>
            <h2 class="mb-0">What everyone's wearing</h2>
          </div>
          <a href="shop.php" class="btn btn-outline btn-sm">View all</a>
        </div>
        <div class="grid grid-4" id="trendingRail"></div>

        <!-- New Arrivals is intentionally inside the same "What everyone's wearing" section. -->
        <div style="margin-top:var(--sp-6);">
          <div class="flex justify-between items-center reveal" style="margin-bottom:var(--sp-5); flex-wrap:wrap; gap:1rem;">
            <div>
              <p class="eyebrow">Just landed</p>
              <h2 class="mb-0">New Arrivals</h2>
            </div>
            <div style="display:flex; gap:.6rem; flex-wrap:wrap; justify-content:flex-end;">
              <a href="new-arrivals.php" class="btn btn-outline btn-sm">View all</a>
              <a href="shop.php" class="btn btn-outline btn-sm">All Products</a>
            </div>
          </div>
          <div class="grid grid-4" id="newArrivalsRail"></div>
        </div>
      </div>
    </section>

    <!-- ============ DISCOUNT BANNER ============ -->
    <section>
      <div class="container">
        <div class="reveal-zoom" style="position:relative; border-radius:var(--radius); overflow:hidden; padding: var(--sp-6) var(--sp-5); background: linear-gradient(120deg, var(--ink), #001a6b 60%, var(--glow)); background-size:220% 220%; animation: gradientShift 8s ease infinite; text-align:center;">
          <p class="eyebrow" style="justify-content:center; color:var(--gold);">Limited time</p>
          <h2 style="color:var(--cream);">End of Season Sale — up to 30% off</h2>
          <p style="color:rgba(250,247,241,.75); max-width:480px; margin-inline:auto;">Marked-down staples across men's, women's, shoes and accessories. While stock lasts.</p>
          <a href="shop.php" class="btn btn-primary glow-pulse" style="margin-top:1rem; background:var(--cream); color:var(--ink); animation:none;">Shop the Sale</a>
        </div>
      </div>
    </section>

    <!-- ============ BEST SELLERS ============ -->
    <section style="background:var(--cream-dim);">
      <div class="container">
        <div class="flex justify-between items-center reveal" style="margin-bottom:var(--sp-5); flex-wrap:wrap; gap:1rem;">
          <div>
            <p class="eyebrow">Fan favourites</p>
            <h2 class="mb-0">Best Sellers</h2>
          </div>
          <a href="shop.php" class="btn btn-outline btn-sm">View all</a>
        </div>
        <div class="grid grid-4" id="bestSellersRail"></div>
      </div>
    </section>

    <!-- ============ CUSTOMER REVIEWS ============ -->
    <section>
      <div class="container">
        <div class="section-head center reveal">
          <p class="eyebrow" style="justify-content:center;">Testimonials</p>
          <h2>Loved on repeat</h2>
        </div>
        <div class="grid grid-3 stagger">
          <div class="glass-card reveal" style="--i:0; padding: var(--sp-4);">
            <div class="stars">★★★★★</div>
            <p style="margin-top:.8rem;">"The Ashford blazer fits like it was made for me. Ordering another in charcoal before winter."</p>
            <strong>— Hassan M., Islamabad</strong>
          </div>
          <div class="glass-card reveal" style="--i:1; padding: var(--sp-4);">
            <div class="stars">★★★★★</div>
            <p style="margin-top:.8rem;">"Genuinely surprised by the fabric quality at this price. The trench coat is my new everyday piece."</p>
            <strong>— Sana A., Lahore</strong>
          </div>
          <div class="glass-card reveal" style="--i:2; padding: var(--sp-4);">
            <div class="stars">★★★★☆</div>
            <p style="margin-top:.8rem;">"Fast delivery to Rawalpindi and the Chelsea boots are exactly as pictured. Will shop again."</p>
            <strong>— Usman T., Rawalpindi</strong>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ INSTAGRAM GALLERY ============ -->
    <section style="background:var(--cream-dim);">
      <div class="container">
        <div class="section-head center reveal">
          <p class="eyebrow" style="justify-content:center;">@creeaseedits</p>
          <h2>Styled by our community</h2>
        </div>
        <div class="grid grid-4 stagger" style="gap:.7rem;">
          <a href="#" class="reflect reveal-zoom" style="--i:0; border-radius:12px; overflow:hidden; aspect-ratio:1;"><img src="https://picsum.photos/seed/insta1/400/400" alt="Instagram style photo 1"></a>
          <a href="#" class="reflect reveal-zoom" style="--i:1; border-radius:12px; overflow:hidden; aspect-ratio:1;"><img src="https://picsum.photos/seed/insta2/400/400" alt="Instagram style photo 2"></a>
          <a href="#" class="reflect reveal-zoom" style="--i:2; border-radius:12px; overflow:hidden; aspect-ratio:1;"><img src="https://picsum.photos/seed/insta3/400/400" alt="Instagram style photo 3"></a>
          <a href="#" class="reflect reveal-zoom" style="--i:3; border-radius:12px; overflow:hidden; aspect-ratio:1;"><img src="https://picsum.photos/seed/insta4/400/400" alt="Instagram style photo 4"></a>
        </div>
      </div>
    </section>

    <!-- ============ BRANDS ============ -->
    <section>
      <div class="container">
        <p class="eyebrow text-center reveal" style="justify-content:center;">As worn with</p>
        <div class="flex justify-between items-center reveal" style="flex-wrap:wrap; gap:2.5rem; opacity:.6; margin-top:1.5rem; font-family:var(--font-display); font-size:1.3rem; text-align:center;">
          <span>MAISON&nbsp;&amp;&nbsp;CO</span><span>NORTHFIELD</span><span>ATELIER&nbsp;9</span><span>Ridgeline</span><span>VESTIRE</span>
        </div>
      </div>
    </section>

    <!-- ============ NEWSLETTER ============ -->
    <section style="background:var(--cream-dim);">
      <div class="container text-center reveal" style="max-width:560px;">
        <p class="eyebrow" style="justify-content:center;">Join the list</p>
        <h2>Get first access to new drops</h2>
        <form class="newsletter-form" id="newsletterFormHome" style="max-width:420px; margin-inline:auto;">
          <label for="homeNewsletterEmail" class="sr-only">Email address</label>
          <input type="email" id="homeNewsletterEmail" placeholder="Your email" required style="background:rgba(255,255,255,.6); border-color:rgba(0,0,53,.15); color:var(--ink);">
          <button type="submit" class="btn btn-primary btn-sm">Subscribe</button>
        </form>
      </div>
    </section>

    <!-- ============ STORE LOCATION ============ -->
    <section>
      <div class="container">
        <div class="grid grid-2 reveal" style="align-items:center;">
          <div>
            <p class="eyebrow">Visit us</p>
            <h2>Our flagship store</h2>
            <p>Street 1, 5th Road, Bangsar Plaza Commercial Market, Block B Satellite Town, Rawalpindi, 46300, Pakistan.</p>
            <p><strong>Phone:</strong> 0322 9274852</p>
            <a href="contact.php" class="btn btn-outline">Get Directions</a>
          </div>
          <div class="glass-card" style="padding:.6rem; border-radius: var(--radius); overflow:hidden;">
            <iframe
              title="Crease Edits store location map"
              src="https://www.google.com/maps?q=Street+1,+5th+Road,+Bangsar+Plaza+Commercial+Market+Rd,+Block+B+Satellite+Town,+Rawalpindi,+46300,+Pakistan&output=embed"
              width="100%" height="340" style="border:0; border-radius: 12px;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade">
            </iframe>
          </div>
        </div>
      </div>
    </section>

  </main>

  <footer id="site-footer"></footer>

  <script src="js/products-data.js"></script>
  <script src="js/cart.js"></script>
  <script src="js/wishlist.js"></script>
  <script src="js/api.js?v=3"></script>
  <script src="js/components.js?v=13"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
  <script src="js/gsap-animations.js?v=2"></script>
  <script src="js/animations.js"></script>
  <script src="js/main.js?v=21"></script>
  <script src="js/shop.js?v=3"></script>
  <script>
    document.addEventListener("components:ready", async () => {
      // The owner can change the hero image from the Admin Dashboard.
      try {
        const heroSetting = await window.CEApi.getSetting("homeHeroImage");
        if (heroSetting && heroSetting.value) {
          const hero = document.getElementById("homeHero");
          if (hero) hero.style.setProperty("--hero-image", `url("${String(heroSetting.value).replace(/"/g, '\\"')}")`);
        }
      } catch (error) {
        console.warn("Could not load home hero image setting:", error);
      }

      renderProductRail("trendingRail", PRODUCTS.slice(0,4));

      // New Arrivals is controlled by the owner in Admin Dashboard.
      // Query the backend specifically for products tagged "new" so this
      // rail can never fall back to the hardcoded/recent product list.
      try {
        const result = await window.CEApi.getProducts("?tag=new");
        const selected = Array.isArray(result && result.products) ? result.products : [];
        window.NEW_ARRIVALS = selected;
        renderProductRail("newArrivalsRail", selected.slice(0,4));
      } catch (error) {
        console.error("Could not load New Arrivals:", error);
        const rail = document.getElementById("newArrivalsRail");
        if (rail) rail.innerHTML = "";
      }

      renderProductRail("bestSellersRail", BEST_SELLERS.slice(0,4));
      const homeForm = document.getElementById("newsletterFormHome");
      homeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        homeForm.querySelector("input").value = "";
        ceToast("Thanks — you're on the list.");
      });
    });
  </script>
</body>
</html>
