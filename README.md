# Hen & Harvest — rich edition

A responsive, animated website for a planned egg-and-desi poultry farm in Andhra Pradesh.

Website: https://henandharvest.github.io/

Repository: https://github.com/henandharvest/henandharvest.github.io

## Experience

- Deep forest-green, gold and sage art direction with local Playfair Display and DM Sans fonts.
- Real-time Three.js scene with original procedural chicks, a brown hen, eggs, grass, a floating miniature platform, lighting, shadows and drifting particles.
- Egg hatching, Pip's hop control, scene rotation, pointer response and day/evening lighting.
- Original SVG illustration fallback when WebGL cannot start or when opened directly as a local file.
- Moving farm ribbon, scroll reveals, subtle card tilt, a scroll-progress line and replayable hatching.
- Farm story, egg/desi product plans, labelled photographic moodboard, interactive farm map, native FAQ accordions and enquiry basket.
- Mobile menu, keyboard-accessible tabs/dialogs, reduced-motion support and a pause-animation preference.
- Enquiry copy/download. WhatsApp is optional and disabled until a valid number is configured.

## Run locally

From this folder, run `python3 -m http.server 8080`, then open http://localhost:8080.

Use HTTP to see the real-time 3D scene. Opening `index.html` directly still works with the vector fallback, but browsers restrict loading local JavaScript modules. No build, package install, API key or paid service is needed.

## GitHub Pages

The publishing source is `main` → `/ (root)`. Every commit to `main` triggers GitHub's Pages deployment once this source is enabled in Settings → Pages. `index.html` and `.nojekyll` are at the repository root. All assets use relative paths and support the organization-site root at `/`.

Official source configuration: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

There is deliberately no custom Actions workflow; GitHub's built-in branch publisher handles this static site.

## Edit real farm details

- `index.html`: working brand, farm story, plans, availability and product descriptions.
- `site-config.js`: enquiry farm name and optional WhatsApp number (digits including country code; leave empty until confirmed).
- `styles.css`: original responsive base.
- `rich.css`: upgraded colours, local fonts, visual system and responsive overrides.
- `script.js`: navigation, farm map, draft basket, hatching, day/night and motion preference.
- `rich.js`: scroll progress, subtle card response, FAQ behavior and 3D interaction events.
- `scene.js`: original 3D miniature farm and characters.
- `credits.html`: asset provenance, license links and design-research reference.

Visible branding is editable in HTML; `farmName` in the config affects enquiry text. `location` and `launchStatus` in the config remain reserved fields, not live content bindings.

## Content accuracy

The farm is still in planning. Stock photographs are visibly labelled; they are not photos of this farm or proof of current inventory. The initial plan is 1,000 commercial layer pullets plus a separate 100-chick desi-type meat trial, potentially growing to 200 birds per batch after validation. No desi-egg supply, organic certification, prices, reviews, open date or return guarantee is invented. The farm map is an illustration, not a construction plan.

## Enquiries and privacy

The farm basket creates a draft, not an order. Nothing is sent to a server. Visitors can copy or download the text; a configured WhatsApp link opens a user-reviewed message only when clicked. No customer details are stored. Only motion and volume preferences are kept in local storage. Clipboard requires browser support and a secure context; download is the fallback. No analytics, tracking scripts or cookies are added by the application. GitHub hosting is subject to GitHub's own policies.

## Free resources and attribution

- Three.js r180, MIT; license included in `assets/vendor/THREE-LICENSE.txt`.
- DM Sans and Playfair Display, SIL Open Font License; files included in `assets/fonts/`.
- Pexels photography by Surendra Basnet and cottonbro studio, under the Pexels License. Source links appear in `credits.html`.
- All SVG illustrations and procedural 3D characters are original to this project.

Resources are served locally. No third-party runtime CDN or stock image hotlink is required. Asset credits and licenses must remain with the files. The photograph source licenses do not imply endorsement.

## Verification

Chrome checks cover desktop and mobile widths, WebGL initialization and fallback, page overflow, scene controls, navigation, map/tabs, keyboard controls, enquiry drafts, safe note rendering, download, Escape close, animation pause and reduced motion. Verification is not a comprehensive browser/assistive-technology certification.

## Basket and atmosphere update

The basket now starts empty, shows explicit egg/bird quantities, preserves chosen quantities when reopened, wraps long notes and offers Clear basket. Enquiry notes remain in page memory only; refreshing starts a new empty basket.

Farm sounds are off on every page load. Use the floating sound control to play, mute, change the soundscape or adjust volume. The two recordings are requested only after pressing Play; playback pauses for dialogs and hidden tabs. Repeated toggles reuse a single audio context and decoded recordings. Only motion and volume preferences are stored locally. Hen recording: Angel_Perez_Grandi, CC BY 4.0, shortened by sampa.sp.br. Chick recording: YostPeter, CC0. Full links and modification notes are in credits.html and assets/audio/CREDITS.txt.

Additional motion includes hen pecking, individual leg movement, chick strolls, blinking, wing flutters and a decorative walking-flock band. Pause animations and system reduced-motion settings apply.
