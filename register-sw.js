if (isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('./service-worker.js', import.meta.url), {
    updateViaCache: 'none',
  }).catch((error) => console.error('Panorama Viewer offline setup failed', error));
}
