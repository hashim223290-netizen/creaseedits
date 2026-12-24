<!DOCTYPE html>
<html lang="en">
<head>
<script>(function(){try{var t=localStorage.getItem('ce-theme');if(!t){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sign In — Crease Edits</title>
<meta name="description" content="Sign in to your Crease Edits account.">
<link rel="icon" href="shop-api/favicon.php" type="image/png">
<link rel="shortcut icon" href="shop-api/favicon.php" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/animations.css">
<link rel="stylesheet" href="css/responsive.css">
</head>
<body data-page="login.php">
  <div class="page-loader"><div class="mark">Crease Edits</div><div class="bar"></div></div>
  <header id="site-header"></header>

  <main id="main">
    <section style="padding-top: calc(var(--nav-h) + var(--sp-5)); min-height:80vh; display:flex; align-items:center;">
      <div class="container" style="max-width:440px;">
        <div class="glass-card reveal-zoom is-visible" style="padding: var(--sp-5);">
          <p class="eyebrow" style="justify-content:center;">Welcome back</p>
          <h1 style="text-align:center; font-size:2rem;">Sign In</h1>
          <form id="loginForm">
            <div class="form-field">
              <label for="loginEmail">Email</label>
              <input type="email" id="loginEmail" required>
              <span class="error"></span>
            </div>
            <div class="form-field">
              <label for="loginPassword">Password</label>
              <input type="password" id="loginPassword" required>
              <span class="error"></span>
            </div>
            <div class="flex justify-between items-center" style="font-size:.85rem; margin-bottom: var(--sp-3);">
              <label class="flex items-center gap-2"><input type="checkbox"> Remember me</label>
              <a href="#" style="color:var(--glow);">Forgot password?</a>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Sign In</button>
          </form>
          <p class="text-center muted" style="margin-top: var(--sp-3);">Don't have an account? <a href="register.php" style="color:var(--gold); font-weight:600;">Create one</a></p>
        </div>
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
  <script src="js/auth.js?v=6"></script>
</body>
</html>
