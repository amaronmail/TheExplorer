ASKAMAR THE EXPLORER — YOUTH / GEN-Z REFRESH

WHAT CHANGED
- Refreshed the visual system to a cinematic, dark-ocean palette with electric turquoise and sunset-coral accents.
- Reworked the homepage hero copy and hierarchy for a stronger travel-discovery first impression.
- Modernized the navigation, route cards, section typography, buttons, and responsive layouts.
- Preserved the existing journey content, map, local clocks, visa dialog, currency tools, guestbook, 3D ocean code, and supporting assets.
- Added a Southeast Asia YouTube series area with country cards for Vietnam, Thailand, Malaysia, and Indonesia.
- The country cards are intentionally marked “VIDEOS LANDING SOON” and link to the channel until each country's video is published. No unpublished video URLs were invented.
- Kept the existing channel archive videos below the new country-series cards.

HOW TO PREVIEW
1. Extract the entire ZIP folder.
2. Keep the folder structure unchanged.
3. Open index.html in a modern browser. For best results, use a local static web server or upload the complete folder to your hosting provider.

WHEN A COUNTRY VIDEO IS PUBLISHED
- Edit index.html and find the country card in the section with id="youtube-feature".
- Replace that card's href="https://www.youtube.com/@askamar" with the published video's URL.
- Change “VIDEOS LANDING SOON” to “WATCH THE EPISODE”.
- Optionally add a thumbnail image or an embedded player for the newest episode.

IMPORTANT
- Upload the complete extracted website, including assets/, images/, index.html, styles.css, script.js, and ocean-3d.js.
- Do not upload only index.html; the existing map, images, and scripts depend on the accompanying folders/files.
- The website's existing content and external integrations are retained; check live third-party services and travel details before publishing.


HOMEPAGE REDESIGN (December 2026)
--------------------------------
The homepage hero has been rebuilt around a full-viewport destination photograph, oversized country title, cinematic dark overlay, and a selectable destination-card slider inspired by the visual reference supplied by the site owner. The slider cycles through the site's real route imagery for Vietnam, Thailand, Malaysia and Indonesia. Select a photo card or dot to change the country title, background image and introduction. On touch devices, swipe the card rail.

The rest of the original site sections and tools are retained. The new hero behavior lives in hero-slider.js; styling is appended to styles.css. Keep the images/ folder and hero-slider.js alongside index.html when publishing.


Version 5 update: Added the small supporting brand line “YOUTHFUL ENERGY ✦ BUDGET TRAVEL ✦ BIG ADVENTURES” directly below the animated main tagline. The supporting line uses compact typography so it remains secondary to the animated slogan.

Homepage gallery update: the former duplicate Saigon card has been replaced with a generated cinematic Vung Tau coastline visual (images/cities/vung-tau-coastline.jpg). The existing Vung Tau Christ statue photo in the route/story section is unchanged.


VUNG TAU PHOTO SOURCE
The Vung Tau golden-hour carousel card uses a real photograph by Long Nguyen from Pexels (photo page: https://www.pexels.com/photo/vung-tau-city-skyline-in-vietnam-18738830/). The image is loaded from Pexels CDN, so that card requires an internet connection.


VUNG TAU HERO CARD PHOTO
The Vung Tau Christ the King carousel card uses a real aerial photograph by Chuhai07, hosted on Wikimedia Commons. The image is dedicated under CC0 1.0 Universal (public domain dedication): https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_ch%E1%BB%A5p_t%E1%BB%AB_tr%C3%AAn_cao_T%C6%B0%E1%BB%A3ng_Ch%C3%BAa_Kit%C3%B4_Vua_TPVT_05022026.jpg
