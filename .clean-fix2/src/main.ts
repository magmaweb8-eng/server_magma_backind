/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createApp } from 'vue';
import App from './App.vue';
import './index.css';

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

  createApp(App).mount('#root');
}
