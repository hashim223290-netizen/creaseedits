/**
 * components.js
 * Vanilla-JS "includes" — builds the navbar and footer once and injects them
 * into every page via #site-header / #site-footer. Keeps 20+ pages in sync
 * without a templating engine. Works over file:// (no fetch/CORS needed).
 */

function buildHeader(activePage){
  const links = [
    ["index.php","Home"],
    ["shop.php","Shop"],
    ["men.php","Men"],
    ["women.php","Women"],
    ["shoes.php","Shoes"],
    ["accessories.php","Accessories"],
    ["about.php","About"],
    ["contact.php","Contact"],
  ];

  const navLinks = links.map(([href,label]) =>
    `<a href="${href}" ${activePage===href ? 'aria-current="page"':''}>${label}</a>`
  ).join("");

  const mobileLinks = links.map(([href,label]) =>
    `<a href="${href}" ${activePage===href ? 'aria-current="page"':''}>${label}</a>`
  ).join("");

  return `
  <nav class="navbar" id="navbar" aria-label="Primary">
    <div class="container">
      <a href="index.php" class="brand">Crease<span>Edits</span></a>

      <div class="nav-links" id="navLinks">${navLinks}</div>

      <div class="nav-actions">
        <a href="wishlist.php" class="icon-btn" aria-label="Wishlist">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7.5-4.6-10-9.2C.6 8.1 2.4 4 6.4 4c2.1 0 3.7 1.2 4.6 2.8C11.9 5.2 13.5 4 15.6 4c4 0 5.8 4.1 4.4 7.8-2.5 4.6-10 9.2-10 9.2z"/></svg>
          <span class="badge" id="wishlistBadge" hidden>0</span>
        </a>
        <a href="cart.php" class="icon-btn" aria-label="Shopping cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></svg>
          <span class="badge" id="cartBadge" hidden>0</span>
        </a>
        <a href="login.php" class="icon-btn" aria-label="Account" id="accountLink">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>
        </a>
        <button class="icon-btn" id="themeToggle" aria-label="Switch to dark theme" title="Switch theme">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" id="themeIconSun"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7"/></svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" id="themeIconMoon" style="display:none;"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/></svg>
        </button>
        <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobilePanel">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </nav>

  <div class="mobile-panel" id="mobilePanel">
    ${mobileLinks}
    <div class="flex gap-3" style="margin-top:2rem;">
      <a href="login.php" class="btn btn-outline btn-sm">Sign In</a>
      <a href="cart.php" class="btn btn-primary btn-sm">Cart</a>
    </div>
  </div>`;
}

function buildFooter(){
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">Crease<span style="color:var(--gold);font-style:italic;font-weight:400;">Edits</span></div>
          <p style="color:rgba(250,247,241,.65);max-width:320px;">Considered clothing, shoes and accessories for men and women — cut for quality, styled for every day.</p>
          <div class="social-row">
            <a href="https://www.instagram.com/creaseedits.pk" target="_blank" rel="noopener" aria-label="Instagram @creaseedits.pk" title="@creaseedits.pk">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>
            </a>
            <a href="https://www.tiktok.com/@creaseedits.pk" target="_blank" rel="noopener" aria-label="TikTok @creaseedits.pk" title="@creaseedits.pk">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
            </a>
            <a href="https://wa.me/855768219577" target="_blank" rel="noopener" aria-label="WhatsApp +855 768219577" title="+855 768219577">
              <svg width="16" height="16" viewBox="0 0 32 32" fill="none"><path fill="currentColor" d="M16 3C9 3 3.4 8.6 3.4 15.6c0 2.2.6 4.4 1.7 6.3L3 29l7.3-2c1.8 1 3.8 1.5 5.7 1.5C23 28.5 28.6 23 28.6 16S23 3 16 3zm0 19.3c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.9 1 1-3.8-.3-.4c-1-1.6-1.6-3.5-1.6-5.5 0-5.8 4.7-10.5 10.5-10.5S26.5 10.2 26.5 16 21.8 22.3 16 22.3zm5.7-7.8c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6 0-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.8 5.9 5.3 2.9 1.2 3.5.9 4.1.9.6 0 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.1-.4-.2-.7-.4z"/></svg>
            </a>
          </div>
        </div>
        <div>
          <h4>Shop</h4>
          <ul>
            <li><a href="men.php">Men</a></li>
            <li><a href="women.php">Women</a></li>
            <li><a href="shoes.php">Shoes</a></li>
            <li><a href="accessories.php">Accessories</a></li>
          </ul>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><a href="about.php">About Us</a></li>
            <li><a href="contact.php">Contact</a></li>
            <li><a href="privacy.php">Privacy Policy</a></li>
            <li><a href="terms.php">Terms of Service</a></li>
          </ul>
        </div>
        <div class="footer-col-newsletter">
          <h4>Stay in the loop</h4>
          <p style="color:rgba(250,247,241,.65);">New arrivals and private sales, once or twice a month.</p>
          <form class="newsletter-form" id="newsletterForm">
            <label for="newsletterEmail" class="sr-only">Email address</label>
            <input type="email" id="newsletterEmail" placeholder="Your email" required>
            <button type="submit" class="btn btn-primary btn-sm">Join</button>
          </form>
          <p class="hint" id="newsletterMsg" style="color:var(--gold);margin-top:.6rem;" hidden>Thanks — you're on the list.</p>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 Crease Edits. All rights reserved.</span>
        <span>Street 1, 5th Road, Bangsar Plaza Commercial Market, Rawalpindi 46300, Pakistan · 0322 9274852</span>
      </div>
      <div style="text-align:center; padding: .9rem 0 .2rem; border-top:1px solid rgba(250,247,241,.1); margin-top:.8rem; font-size:.78rem; color:rgba(250,247,241,.45); letter-spacing:.02em;">
        Made By <strong style="color:rgba(250,247,241,.7); font-style:italic;">~&#119919;&#119938;&#1588;&#119946;</strong> With <span style="color:#e25555; font-size:.9rem;">&#10084;</span>
      </div>
    </div>
  </footer>`;
}

function buildWhatsAppWidget(){
  const el = document.createElement("div");
  el.id = "waWidget";
  el.innerHTML = `
    <style>
      #waWidget{position:fixed;bottom:24px;right:24px;z-index:9990;display:flex;flex-direction:column;align-items:flex-end;gap:10px;}
      #waBubble{display:flex;align-items:center;gap:8px;background:#fff;border-radius:50px;padding:10px 18px 10px 14px;box-shadow:0 4px 20px rgba(0,0,0,.15);cursor:pointer;border:none;font-family:inherit;font-size:.85rem;font-weight:600;color:#111;transition:box-shadow .2s;}
      #waBubble:hover{box-shadow:0 6px 28px rgba(0,0,0,.2);}
      #waBubble .wa-arrow{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:var(--ink,#00003a);color:#fff;transition:transform .3s;}
      #waBubble.is-open .wa-arrow{transform:rotate(180deg);}
      #waIconBtn{display:none;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:#25D366;box-shadow:0 4px 16px rgba(37,211,102,.45);border:none;cursor:pointer;transition:transform .2s,box-shadow .2s;animation:waPopIn .25s ease;}
      #waIconBtn:hover{transform:scale(1.1);box-shadow:0 6px 22px rgba(37,211,102,.55);}
      #waIconBtn.is-visible{display:flex;}
      @keyframes waPopIn{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
    </style>
    <button id="waIconBtn" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
        <path fill="#fff" d="M16 3C9 3 3.4 8.6 3.4 15.6c0 2.2.6 4.4 1.7 6.3L3 29l7.3-2c1.8 1 3.8 1.5 5.7 1.5C23 28.5 28.6 23 28.6 16S23 3 16 3z"/>
        <path fill="#25D366" d="M16 5.2c-5.8 0-10.5 4.7-10.5 10.4 0 2 .6 3.9 1.6 5.5l.3.5-1.2 4.3 4.4-1.1.5.3c1.5.9 3.2 1.4 5 1.4 5.8 0 10.5-4.7 10.5-10.5S21.8 5.2 16 5.2z"/>
        <path fill="#fff" d="M12.3 10.2c-.3-.6-.6-.7-.9-.7h-.8c-.3 0-.7.1-1 .5-.4.4-1.4 1.4-1.4 3.4s1.5 3.9 1.7 4.2c.2.3 2.9 4.6 7.1 6.3 3.5 1.4 4.2 1.1 5 1s2.5-1 2.9-2 .4-1.8.3-2c-.2-.2-.5-.3-1-.5s-3.1-1.5-3.6-1.7-.8-.3-1.2.3c-.3.5-1.3 1.7-1.6 2s-.6.3-1.1.1c-.5-.2-2-.7-3.8-2.3-1.4-1.2-2.3-2.8-2.6-3.3-.3-.5 0-.7.2-.9l.6-.8c.2-.3.2-.5.4-.8.1-.3 0-.6-.1-.8z"/>
      </svg>
    </button>
    <button id="waBubble" aria-expanded="false" aria-controls="waIconBtn">
      <span class="wa-arrow">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 15l-6-6-6 6"/></svg>
      </span>
      <span>Chat on WhatsApp</span>
    </button>`;
  document.body.appendChild(el);

  const bubble = document.getElementById("waBubble");
  const iconBtn = document.getElementById("waIconBtn");

  bubble.addEventListener("click", () => {
    const open = iconBtn.classList.toggle("is-visible");
    bubble.classList.toggle("is-open", open);
    bubble.setAttribute("aria-expanded", String(open));
  });

  iconBtn.addEventListener("click", () => {
    window.open("https://wa.me/855768219577", "_blank", "noopener");
  });
}

/**
 * Theme (dark/light) handling.
 * The current theme is applied to <html data-theme="..."> as early as
 * possible by a tiny inline script in each page's <head> (before CSS/paint),
 * so there's no flash of the wrong theme. This function just keeps the
 * toggle button's icon/label in sync and wires up the click handler once
 * the header (which contains #themeToggle) has been injected.
 */
async function CEApplyFavicon(url){
  if (!url) return;
  const absolute = new URL(url, window.location.href).href;
  const cacheBusted = absolute + (absolute.includes("?") ? "&" : "?") + "v=" + Date.now();
  const oldLinks = Array.from(document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]'));
  const type = /\.ico(?:$|\?)/i.test(absolute) ? "image/x-icon" :
    (/\.svg(?:$|\?)/i.test(absolute) ? "image/svg+xml" :
    (/\.gif(?:$|\?)/i.test(absolute) ? "image/gif" :
    (/\.webp(?:$|\?)/i.test(absolute) ? "image/webp" : "image/png")));

  // Replace every favicon declaration, not just the first one. Browsers can
  // otherwise continue using a stale <link rel="icon"> from the document head.
  oldLinks.forEach(el => el.remove());
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.type = type;
  icon.href = cacheBusted;
  document.head.appendChild(icon);

  const shortcut = document.createElement("link");
  shortcut.rel = "shortcut icon";
  shortcut.type = type;
  shortcut.href = cacheBusted;
  document.head.appendChild(shortcut);
}
window.CEApplyFavicon = CEApplyFavicon;

async function loadSiteFavicon(){
  if (!window.CEApi) return;
  try {
    const setting = await window.CEApi.getSetting("siteFavicon");
    if (setting && setting.value) await CEApplyFavicon(setting.value);
  } catch (_) {}
}

function getTheme(){
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyThemeIcon(theme){
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const sun = document.getElementById("themeIconSun");
  const moon = document.getElementById("themeIconMoon");
  if (theme === "dark") {
    if (sun) sun.style.display = "none";
    if (moon) moon.style.display = "";
    btn.setAttribute("aria-label", "Switch to light theme");
    btn.setAttribute("title", "Switch to light theme");
  } else {
    if (sun) sun.style.display = "";
    if (moon) moon.style.display = "none";
    btn.setAttribute("aria-label", "Switch to dark theme");
    btn.setAttribute("title", "Switch to dark theme");
  }
}

function setTheme(theme){
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem("ce-theme", theme); } catch (err) { /* private mode etc. */ }
  applyThemeIcon(theme);
}

function initThemeToggle(){
  applyThemeIcon(getTheme());
  const btn = document.getElementById("themeToggle");
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = "1";
  btn.addEventListener("click", () => {
    setTheme(getTheme() === "dark" ? "light" : "dark");
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  // Try to refresh the catalog from the live API; silently keep the
  // static fallback (already loaded by products-data.js) if the server
  // isn't running or this page was opened directly as a file.
  if (window.CEApi) {
    try {
      const { products } = await window.CEApi.getProducts();
      if (typeof setProducts === "function") setProducts(products);
    } catch (err) {
      // offline / server not running — PRODUCTS_FALLBACK is already active
    }
  }

  const headerEl = document.getElementById("site-header");
  const footerEl = document.getElementById("site-footer");
  const page = document.body.getAttribute("data-page") || "";

  if (headerEl) headerEl.innerHTML = buildHeader(page);
  if (footerEl) footerEl.innerHTML = buildFooter();
  buildWhatsAppWidget();
  initThemeToggle();
  loadSiteFavicon();

  document.dispatchEvent(new CustomEvent("components:ready"));
});
