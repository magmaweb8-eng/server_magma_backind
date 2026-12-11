/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createApp } from 'vue';
import App from './App.vue';
import SoftGreenHeartButton from './components/SoftGreenHeartButton.vue';
import './index.css';
import './styles/responsive.css';

const isLocalHost = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname);
const shouldRedirectToHttps = window.location.protocol === 'http:' && !isLocalHost && (!window.location.port || window.location.port === '80');
if (shouldRedirectToHttps) {
  const secureUrl = new URL(window.location.href);
  secureUrl.protocol = 'https:';
  secureUrl.port = '';
  window.location.replace(secureUrl.toString());
} else {
  // Prevent Vite dev server HMR WebSocket disconnection errors from bubbling as unhandled rejections
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason && (event.reason.message?.includes('WebSocket') || String(event.reason).includes('WebSocket'))) {
      event.preventDefault();
    }
  });

  const app = createApp(App);
  // Global registration so the private soft-green heart always resolves,
  // even if a stale dev-server module cache misses the local import.
  app.component('SoftGreenHeartButton', SoftGreenHeartButton);
  app.mount('#root');
}
