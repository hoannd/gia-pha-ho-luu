// Service worker trống: không lưu trang nào. Lý do nằm ở src/layouts/Khung.astro.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (suKien) => suKien.waitUntil(self.clients.claim()));
