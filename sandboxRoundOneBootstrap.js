(function () {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('sandbox')) return;

  window.SandboxRuntime = { mode: 'sandbox', roundOneTrial: true };
  const liveBackend = window.BACKEND_URL;
  window.BACKEND_URL = '';
  try {
    const mode = params.get('sandbox');
    if (params.getAll('sandbox').length !== 1 || !['round1', 'payment'].includes(mode)) {
      throw new Error('Invalid Sandbox test mode');
    }
    if (navigator.serviceWorker?.controller) {
      throw new Error('Sandbox requires a separate frontend origin without an existing service worker');
    }
    const url = new URL(mode === 'payment'
      ? window.SANDBOX_PAYMENT_BACKEND_URL : window.SANDBOX_ROUND_ONE_BACKEND_URL);
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    const local = host === 'localhost' || host === '127.0.0.1';
    if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
        url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
        host === 'bhimbie.com' || host.endsWith('.bhimbie.com') ||
        url.origin === new URL(liveBackend).origin) {
      throw new Error('Sandbox backend must be a separate Development origin');
    }
    if (mode === 'payment') {
      const frontend = new URL(window.SANDBOX_PAYMENT_FRONTEND_ORIGIN);
      const frontendHost = frontend.hostname.toLowerCase().replace(/\.$/, '');
      const frontendLocal = frontendHost === 'localhost' || frontendHost === '127.0.0.1';
      if ((frontend.protocol !== 'https:' && !(frontendLocal && frontend.protocol === 'http:')) ||
          frontend.username || frontend.password || frontend.pathname !== '/' || frontend.search || frontend.hash ||
          frontendHost === 'bhimbie.com' || frontendHost.endsWith('.bhimbie.com') ||
          frontend.origin !== window.location.origin) {
        throw new Error('Sandbox payment frontend must use its configured separate origin');
      }
      window.SandboxRuntime = { mode: 'sandbox', roundOneTrial: false, paymentTest: true };
    }
    window.BACKEND_URL = url.origin;
  } catch (error) {
    window.SandboxBootstrapError = 'Sandbox test is not configured safely.';
    console.error(window.SandboxBootstrapError, error);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const banner = document.createElement('div');
    banner.textContent = window.SandboxBootstrapError || (window.SandboxRuntime.paymentTest
      ? 'SANDBOX PAYMENT TEST - NO REAL MONEY'
      : 'SANDBOX TEST - ROUND 1 - NO PURCHASES');
    banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;' +
      'padding:8px;background:#713f12;color:white;text-align:center;font-weight:bold';
    document.body.appendChild(banner);
  });
})();
