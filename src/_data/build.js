// Build stamp: changes on every build, so each deploy ships a new service worker that refreshes caches.
module.exports = { id: Date.now().toString(36) };
