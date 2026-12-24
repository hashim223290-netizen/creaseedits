/**
 * gsap-animations.js
 * Modern scroll-driven motion layer built on GSAP + ScrollTrigger.
 * Progressively enhances the existing .reveal / .reveal-zoom / .reveal-left /
 * .reveal-right / .stagger markup already used across every page — no HTML
 * changes required. Falls back silently (existing CSS reveal still runs) if
 * GSAP fails to load, and fully respects prefers-reduced-motion.
 *
 * Load order: after gsap.min.js + ScrollTrigger.min.js, and after
 * animations.js — main.js calls CEGsap.init() once the header/footer exist.
 */
window.CEGsap = (function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let smoother = { current: 0, target: 0, ticking: false };

  function ready() {
    return typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  }

  /* ---------------- Buttery smooth scrolling ----------------
   * Lightweight scroll-smoothing (no extra plugin needed): eases the
   * native scroll position toward the target scroll on every frame.
   * Skipped entirely for reduced-motion users and touch-only devices
   * (native momentum scroll on mobile already feels best there). */
  function initSmoothScroll() {
    if (reduceMotion) return;
    if (!window.matchMedia("(pointer:fine)").matches) return;
    if (window.matchMedia("(max-width: 900px)").matches) return;

    document.documentElement.classList.add("ce-smooth");
    let current = window.scrollY;
    let target = window.scrollY;
    let raf = null;

    function onScroll() {
      target = window.scrollY;
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function tick() {
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.5) {
        current = target;
        raf = null;
      } else {
        raf = requestAnimationFrame(tick);
      }
      document.body.style.setProperty("--scroll-offset", `${(target - current).toFixed(2)}px`);
      if (window.ScrollTrigger) window.ScrollTrigger.update();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- Smooth anchor scrolling ---------------- */
  function initAnchorScroll() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      if (ready()) {
        gsap.to(window, {
          duration: 1,
          scrollTo: { y: target, offsetY: 90 },
          ease: "power3.inOut",
        });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  /* ---------------- Navbar: shrink + hide-on-scroll-down ---------------- */
  function initNavbarMotion() {
    const nav = document.getElementById("navbar");
    if (!nav || !ready()) return;
    let lastY = window.scrollY;
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = window.scrollY;
        const goingDown = y > lastY && y > 140;
        gsap.to(nav, { yPercent: goingDown ? -100 : 0, duration: 0.45, ease: "power3.out", overwrite: "auto" });
        lastY = y;
      },
    });
  }

  /* ---------------- Hero: entrance timeline + parallax ---------------- */
  function initHero() {
    const hero = document.querySelector(".hero");
    if (!hero || !ready()) return;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    const eyebrow = hero.querySelector(".eyebrow");
    const heading = hero.querySelector("h1");
    const paras = hero.querySelectorAll("p:not(.eyebrow)");
    const ctaRow = hero.querySelector(".flex.gap-3");
    const stats = hero.querySelectorAll(".flex.gap-3 + .flex.gap-3 > div, .flex.gap-3 ~ .flex.gap-3 > div");
    const media = hero.querySelector(".hero-media");
    const floaters = hero.querySelectorAll(".glass-card.float");

    gsap.set([eyebrow, heading, paras, ctaRow, media, floaters], { clearProps: "willChange" });

    if (eyebrow) tl.from(eyebrow, { opacity: 0, y: 18, duration: 0.6 });
    if (heading) {
      // Split the heading into words for a staggered rise, preserving inner <em> markup.
      // Tokenize into HTML tags / words / whitespace so we never split inside a tag's attributes
      // (e.g. `<em style="...">`) — naive `.split(" ")` would break on spaces inside the tag itself.
      const tokens = heading.innerHTML.match(/<[^>]+>|[^\s<]+|\s+/g) || [];
      const words = [];
      let current = "";
      tokens.forEach((tok) => {
        if (/^\s+$/.test(tok)) {
          if (current) { words.push(current); current = ""; }
        } else {
          current += tok;
        }
      });
      if (current) words.push(current);

      heading.innerHTML = words
        .map((w) => `<span class="ce-word" style="display:inline-block; overflow:hidden;"><span style="display:inline-block;">${w}&nbsp;</span></span>`)
        .join("");
      tl.from(
        heading.querySelectorAll(".ce-word > span"),
        { yPercent: 120, duration: 0.9, stagger: 0.05 },
        "-=0.3"
      );
    }
    if (paras.length) tl.from(paras, { opacity: 0, y: 16, duration: 0.7, stagger: 0.08 }, "-=0.5");
    if (ctaRow) tl.from(ctaRow, { opacity: 0, y: 16, duration: 0.6 }, "-=0.4");
    if (stats.length) tl.from(stats, { opacity: 0, y: 12, duration: 0.5, stagger: 0.08 }, "-=0.35");
    if (media) tl.from(media, { opacity: 0, scale: 0.92, duration: 1 }, "-=0.9");
    if (floaters.length) tl.from(floaters, { opacity: 0, y: 20, scale: 0.9, duration: 0.6, stagger: 0.12 }, "-=0.4");

    // Gentle parallax drift on the hero image as you scroll past it.
    if (media && !reduceMotion) {
      gsap.to(media, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
      });
    }
  }

  /* ---------------- Scroll reveals (upgrades .reveal / .reveal-zoom / etc) ---------------- */
  function initReveals() {
    if (!ready()) return;

    const revealMap = [
      { sel: ".reveal", from: { y: 44, opacity: 0 } },
      { sel: ".reveal-zoom", from: { scale: 0.9, opacity: 0 } },
      { sel: ".reveal-left", from: { x: -48, opacity: 0 } },
      { sel: ".reveal-right", from: { x: 48, opacity: 0 } },
    ];

    revealMap.forEach(({ sel, from }) => {
      document.querySelectorAll(sel).forEach((el) => {
        // These elements already carry the CSS transition classes; neutralise
        // the CSS-driven version so GSAP owns the motion without double-animating.
        el.classList.add("is-visible");
        el.style.transition = "none";
        gsap.fromTo(
          el,
          { ...from, willChange: "transform, opacity" },
          {
            y: 0,
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "willChange",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    });

    // Staggered grids (product rails, category tiles, etc.)
    document.querySelectorAll(".stagger").forEach((group) => {
      const items = Array.from(group.children);
      if (!items.length) return;
      items.forEach((el) => {
        el.style.transition = "none";
        el.classList.add("is-visible");
      });
      gsap.fromTo(
        items,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: {
            trigger: group,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }

  /* ---------------- Re-run reveals for content injected later
   * (shop grid results, related products, cart re-renders, etc.) ---------------- */
  function observeNew(container) {
    if (!ready() || !container) return;
    const items = container.querySelectorAll(".reveal, .reveal-zoom, .reveal-left, .reveal-right");
    items.forEach((el, i) => {
      el.style.transition = "none";
      gsap.fromTo(
        el,
        { y: 26, opacity: 0, scale: el.classList.contains("reveal-zoom") ? 0.94 : 1 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          delay: (i % 8) * 0.06,
          ease: "power3.out",
          clearProps: "willChange",
        }
      );
    });
    ScrollTrigger.refresh();
  }

  /* ---------------- Product card micro-interactions ---------------- */
  function initCardTilt() {
    if (reduceMotion || !ready()) return;
    if (!window.matchMedia("(pointer:fine)").matches) return;

    document.addEventListener("mouseenter", (e) => {
      const card = e.target.closest && e.target.closest(".product-card .thumb");
      if (!card) return;
      gsap.to(card.querySelector("img"), { scale: 1.07, duration: 0.6, ease: "power2.out" });
    }, true);
    document.addEventListener("mouseleave", (e) => {
      const card = e.target.closest && e.target.closest(".product-card .thumb");
      if (!card) return;
      gsap.to(card.querySelector("img"), { scale: 1, duration: 0.6, ease: "power2.out" });
    }, true);
  }

  /* ---------------- Section headings: subtle underline / eyebrow motion ---------------- */
  function initSectionHeads() {
    if (!ready()) return;
    document.querySelectorAll(".section-head").forEach((head) => {
      gsap.from(head.children, {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: head, start: "top 88%", toggleActions: "play none none reverse" },
      });
    });
  }

  function refresh() {
    if (ready()) ScrollTrigger.refresh();
  }

  function init() {
    if (!ready()) return; // CDN blocked/offline — CSS reveal system (animations.js) still covers motion.
    if (reduceMotion) {
      // Still allow content to be visible; skip motion entirely.
      document.querySelectorAll(".reveal, .reveal-zoom, .reveal-left, .reveal-right").forEach((el) => {
        el.classList.add("is-visible");
      });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    if (window.ScrollToPlugin) gsap.registerPlugin(ScrollToPlugin);

    initSmoothScroll();
    initAnchorScroll();
    initNavbarMotion();
    initHero();
    initReveals();
    initSectionHeads();
    initCardTilt();

    // Recalculate trigger positions after images/fonts settle.
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  return { init, observeNew, refresh };
})();
