<!DOCTYPE html>
<html lang="en">
<head>
<script>(function(){try{var t=localStorage.getItem('ce-theme');if(!t){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Checkout — Crease Edits</title>
<meta name="description" content="Complete your Crease Edits order.">
<link rel="icon" href="shop-api/favicon.php" type="image/png">
<link rel="shortcut icon" href="shop-api/favicon.php" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/animations.css">
<link rel="stylesheet" href="css/responsive.css">
<style>
  .cod-badge{ display:flex; align-items:center; gap:.8rem; background:rgba(0,0,53,.04); border:1.5px solid rgba(0,0,53,.1); border-radius:12px; padding:1rem 1.2rem; margin-top:.4rem; }
  .cod-badge .cod-icon{ font-size:1.6rem; flex-shrink:0; }
  .cod-badge p{ margin:0; font-size:.88rem; }
</style>
</head>
<body data-page="checkout.php">
  <div class="page-loader"><div class="mark">Crease Edits</div><div class="bar"></div></div>
  <a href="#main" class="skip-link">Skip to content</a>
  <header id="site-header"></header>

  <main id="main">
    <section class="page-hero">
      <div class="container">
        <div class="breadcrumbs"><a href="index.php">Home</a> / <a href="cart.php">Cart</a> / Checkout</div>
        <p class="eyebrow" style="justify-content:center;">Step 2 of 3</p>
        <h1>Checkout</h1>
      </div>
    </section>

    <section style="padding-top:0;">
      <div class="container grid grid-2" style="align-items:start; grid-template-columns: 1.5fr 1fr;">
        <form id="checkoutForm" class="glass-card" style="padding: var(--sp-5);">
          <h3>Customer Information</h3>
          <div class="form-row">
            <div class="form-field">
              <label for="ckName">Full name</label>
              <input type="text" id="ckName" required>
            </div>
            <div class="form-field">
              <label for="ckEmail">Email</label>
              <input type="email" id="ckEmail" required>
            </div>
          </div>
          <div class="form-field">
            <label for="ckPhone">Phone number</label>
            <input type="tel" id="ckPhone" required>
          </div>

          <h3 style="margin-top: var(--sp-4);">Shipping Address</h3>
          <div class="form-field">
            <label for="ckAddress">Street address</label>
            <input type="text" id="ckAddress" required>
          </div>
          <div class="form-row">
            <div class="form-field">
              <label for="ckCity">City</label>
              <input type="text" id="ckCity" required>
            </div>
            <div class="form-field">
              <label for="ckZip">Postal code</label>
              <input type="text" id="ckZip" required>
            </div>
          </div>

          <h3 style="margin-top: var(--sp-4);">Payment Method</h3>
          <div class="cod-badge">
            <span class="cod-icon">💵</span>
            <div>
              <strong>Cash on Delivery</strong>
              <p class="muted">Pay in cash when your order arrives at your door. No card required.</p>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block" style="margin-top: var(--sp-4);" id="placeOrderBtn">Place Order</button>
        </form>

        <div class="glass-card" style="padding: var(--sp-4); position:sticky; top: calc(var(--nav-h) + 20px);">
          <h3>Order Summary</h3>
          <div id="checkoutSummary"></div>
          <div class="flex justify-between" style="padding:.4rem 0; margin-top:.6rem;"><span class="muted">Subtotal</span><span id="sumSubtotal">Rs. 0</span></div>
          <div class="flex justify-between" style="padding:.4rem 0;"><span class="muted">Shipping</span><span id="sumShipping">Free</span></div>
          <div class="flex justify-between" style="padding:.4rem 0;"><span class="muted">Tax</span><span id="sumTax">Rs. 0</span></div>
          <div class="divider" style="margin:.8rem 0;"></div>
          <div class="flex justify-between" style="font-weight:700; font-size:1.15rem;"><span>Total</span><span id="sumTotal">Rs. 0</span></div>
        </div>
      </div>
    </section>
  </main>

  <footer id="site-footer"></footer>

  <script src="js/products-data.js"></script>
  <script src="js/cart.js?v=4"></script>
  <script src="js/wishlist.js"></script>
  <script src="js/api.js"></script>
  <script src="js/components.js?v=13"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
  <script src="js/gsap-animations.js?v=2"></script>
  <script src="js/animations.js"></script>
  <script src="js/main.js"></script>
  <script src="js/checkout.js?v=5"></script>
</body>
</html>
