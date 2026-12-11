# Remove BG — starter website

A mobile-friendly background-removal website. The image processing runs in the visitor's browser using `@imgly/background-removal`; images are not uploaded to your own server.

## Before commercial launch — IMPORTANT

This starter uses `@imgly/background-removal` 1.7.0, which is offered under the **AGPL-3.0** license. If you run a modified version as a network service, AGPL obligations can include making the corresponding source code available to users. For a closed-source/commercial product, contact IMG.LY about a commercial license or have a qualified professional review your compliance before monetizing. See:
- https://github.com/imgly/background-removal-js
- https://www.gnu.org/licenses/agpl-3.0.html

The AI model/WASM assets are fetched from IMG.LY's CDN on first use. The first processing run can be slow and needs internet access. Performance depends on the user's phone/computer. This is a starter, not a guaranteed production service.

## Run on your computer

1. Install Node.js LTS: https://nodejs.org/
2. Extract this ZIP.
3. Open a terminal in this folder.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local address printed in the terminal (usually http://localhost:5173).

To make a production build:

```bash
npm run build
```

The finished site is created in the `dist` folder.

## Free hosting

You can deploy the `dist` folder to a static hosting provider such as Cloudflare Pages or GitHub Pages. Free-plan limits and terms can change. For Vite deployment instructions:
https://vite.dev/guide/static-deploy.html

## Android app — phase 2

The same web app can later be wrapped with Capacitor. This requires Android Studio and an Android SDK for building an APK. A free Android build is possible on your own computer, but publishing on Google Play requires a one-time developer registration fee (check Google's current fee and rules). Do not promise a Play Store launch for zero cost.

## Current features

- JPG, PNG, WEBP upload
- Drag and drop
- AI background removal in browser
- Transparent PNG download
- Preview background colors and export with selected color
- Mobile responsive layout

## Not included yet

- Accounts, cloud storage, subscriptions, payments, ad network integration, analytics, batch processing, admin dashboard.
- No revenue is guaranteed. Add monetization only after license review, testing, privacy policy, and traffic growth.
