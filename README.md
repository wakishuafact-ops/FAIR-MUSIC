# FAIR MUSIC — Home + Audio Stage 2

## What is included
- Responsive black-and-gold Home page.
- Audio page with search, local audio upload, browser playback, cover preview, likes and download for uploaded local files.
- Bottom navigation between Home and Audio.
- No backend credentials or secret keys are included.

## Important limitations
This is a **front-end development stage**, not yet a global music platform. Tracks uploaded here use temporary browser object URLs and are not uploaded to a cloud server, are not visible to other users, and disappear when the page/session is refreshed or closed. Demo tracks are sample catalogue entries and do not contain playable audio.
Real accounts, cloud music/cover storage, permanent uploads, global streaming, validated play counts, artist revenue, wallets, withdrawals, ads and payments require the backend and payment integrations in later stages. Do not treat demo likes or sample play labels as real engagement or earnings.

## Upload to the existing GitHub repository
1. Open the `FAIR-MUSIC` repository.
2. Upload and replace these three files in the repository root: `index.html`, `style.css`, `app.js`.
3. Keep all three at the root (same level as README), not inside the `assets` folder.
4. Commit the changes to `main`.
5. Wait for GitHub Pages deployment, then refresh `https://wakishuafact-ops.github.io/FAIR-MUSIC/`.

## Test
Open Audio from the bottom navigation, tap Upload song, choose an audio file from your device, enter title and artist, then tap Add to this device. The track should appear in the list and play in the browser. This is a local-device test only.
