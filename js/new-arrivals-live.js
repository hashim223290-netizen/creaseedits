/* Live New Arrivals loader
 * The admin dashboard marks products with the "new" tag in MySQL.
 * This script always reads the live catalog before rendering the homepage
 * New Arrivals rail, so the section is never driven by a hardcoded list.
 */
(function () {
  'use strict';

  function parseTags(value) {
    if (Array.isArray(value)) return value.map(String);
    if (typeof value !== 'string') return [];
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch (_) {}
    return value.split(',').map(s => s.trim()).filter(Boolean);
  }

  async function loadLiveNewArrivals() {
    const rail = document.getElementById('newArrivalsRail');
    if (!rail || !window.CEApi) return;

    try {
      const response = await window.CEApi.getProducts('?sort=newest');
      const products = Array.isArray(response && response.products) ? response.products : [];

      // Update the shared catalog too, so product cards and other homepage
      // code use exactly the same live records.
      if (typeof window.setProducts === 'function') window.setProducts(products);

      const selected = products.filter(product =>
        parseTags(product.tags).some(tag => tag.toLowerCase() === 'new')
      );

      // Never fall back to hardcoded/recent products here. Only products
      // explicitly selected by the owner appear in New Arrivals.
      window.NEW_ARRIVALS = selected;

      if (typeof window.renderProductRail === 'function') {
        window.renderProductRail('newArrivalsRail', selected.slice(0, 4));
      }
    } catch (error) {
      console.error('New Arrivals live load failed:', error);
    }
  }

  function start() {
    // Run after the common components have loaded the API/catalog, then do
    // one explicit live request so this section cannot depend on stale data.
    loadLiveNewArrivals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
