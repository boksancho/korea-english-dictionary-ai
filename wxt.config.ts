import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

// See https://wxt.dev/api/config.html
export default defineConfig({
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  extensionApi: 'chrome',
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    permissions: ['storage', 'tabs'],
    // Add origin trial tokens here. To get an Edge token:
    // 1. Load the built extension in Edge, note the extension ID from edge://extensions
    // 2. Register at https://developer.microsoft.com/microsoft-edge/origin-trials
    //    using origin: chrome-extension://YOUR_EXTENSION_ID
    // 3. Paste the generated token in this array
    trial_tokens: [] as string[],
    web_accessible_resources: [
      {
        resources: ["example-iframe.html", "example-main-world.js"],
        matches: ["*://*/*"],
      },
    ],
  },
});
