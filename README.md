<div align="center">
  <img src="icons/icon-dark.svg" width="96" height="96" alt="Zoom &amp; Drag Logo">
  <h1>Zoom &amp; Drag</h1>
  
  <a href="https://chromewebstore.google.com/detail/zoom-drag/nhkdmakncmidecakecdgccejngjmbcak">
  <img src="https://img.shields.io/badge/Chrome-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Get it on Chrome">
  </a>
  <a href="https://addons.mozilla.org/firefox/addon/zoom-drag/">
    <img src="https://img.shields.io/badge/Firefox-FF7139?style=for-the-badge&logo=Firefox-Browser&logoColor=white" alt="Get it on Firefox">
  </a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/zoom-drag/kimnociommgmkchjaedhkceemdlgimnl">
  <img src="https://img.shields.io/badge/Edge-0078D7?style=for-the-badge&logo=microsoftedge&logoColor=white" alt="Get it on Edge">
  </a>
</div>

Zoom & Drag enables you to seamlessly zoom, rotate, freely move, pin, crop, adjust filters, and save or copy images, video thumbnails, and CSS background graphics directly on any webpage. Control everything effortlessly via intuitive mouse gestures, keyboard shortcuts, or the built-in context menu—all without breaking the page layout.

## ✨ Key Features
- **Universal Media Support:** Works smoothly on standard images, canvas graphics, temporary blob and embedded images, video thumbnails, web galleries and sliders, images in SVG graphics, and CSS background graphics.
- **Context Menu:** Access quick actions such as zoom, rotation, fit to window, actual size, copying the image URL, and opening the image in a new tab directly from the right-click context menu.
- **Adjustment Panel:** Launch the sleek, draggable custom panel (via the `P` shortcut on images or the context menu)—complete with live resolution, format, and file size info—to precisely tweak zoom, dimensions, rotation, flip the image, fit it to the window, or toggle sharp pixel mode. Small markers on the rotation slider turn the image by exactly 90° per click.
- **Filters:** A collapsible filter section offers brightness, contrast, saturation, hue, sepia, blur, sharpness, opacity, invert colors, and grayscale, with a counter for active filters and a one-click reset. Hold the compare button to peek at the original without filters.
- **Crop Mode:** Trim a floating image by dragging its edges or corners, moving the crop frame, or entering exact pixel dimensions in the panel—with an optional aspect-ratio lock. Saving and copying use only the cropped area, and a mini button resets the crop.
- **Pin Images to Screen:** Pin floating images (via the `F` key or the panel button) so they stay fixed in your viewport while scrolling the page—ideal for comparing details or keeping reference graphics in view.
- **Image Export & Clipboard Copy:** Save your customized images (including all applied filters, crop, effects, flips, and rotations) as PNG, JPEG, or WebP files via the panel’s Save button, with an adjustable quality for JPEG and WebP and an option to reuse the original file name, or copy them directly to your clipboard. The save menu also copies the image URL and saves the unmodified original file.
- **High-Resolution Upgrade (Opt-in):** Optionally load a larger image version provided by the webpage when zooming beyond the image's own resolution in floating zoom, and fetch it right away when saving the original. Known thumbnail URL patterns are resolved through a built-in URL whitelist. Images that offer multiple resolutions automatically load sharper versions as you zoom in.
- **Zoom to Cursor:** Optionally zoom precisely towards your mouse pointer instead of the image center (Floating mode).
- **Single Image View:** Automatically optimizes standalone image tabs for direct mouse wheel zooming without requiring a right-click, becoming freely movable after enlarging.
- **Smart UI & Custom Frames:** A floating HUD badge displays the current zoom ratio and rotation angle while interacting, and highlight frame colors for zoomed and pinned images can be freely customized or disabled in the settings.
- **Toolbar Popup & Domain Filtering:** Quickly disable or enable the extension for the current subdomain or entire domain via the toolbar popup (indicated by a status badge), pause it temporarily for the current tab until it is reloaded or closed (orange badge), or manage excluded websites in the settings (the `*` wildcard is supported, e.g. `example.*`).
- **Intuitive Controls:** Zoom, rotate, and drag using right-click & mouse wheel gestures or dedicated keyboard shortcuts, with full support for non-Latin keyboard layouts and CJK input methods (IME).
- **Configurable:** Swap mouse commands, reverse the wheel direction, fine-tune zoom and rotation steps, set the right-click timeout, or revert images automatically when releasing the right click—all in the settings. Export and import your settings as a JSON file, or optionally sync them between devices through your browser's own sync.
- **Modern & Lightweight:** Built on Manifest V3 with pure Vanilla JS (zero external libraries).
- **Multilingual:** Fully translated into 11 languages.
- **Privacy First:** Operates entirely locally and stays idle on pages until you actually use it (no styles injected upfront, no tracking, no analytics); settings sync is optional and handled by your browser. See my [Privacy Policy](PRIVACY.md) for more details.

## 🖱️ Mouse Controls
- **Zoom:** Hold `Right Click` + Scroll Mouse Wheel
- **Quick Zoom:** `Ctrl` + `Alt` + `Right Click` + `Left Click` and drag
- **Rotate:** `Alt` + Hold `Right Click` + Scroll Mouse Wheel
- **Quick Rotation:** `Alt` + `Right Click` + `Left Click` and drag
- **Drag:** Click and hold `Left Click` to move (on zoomed images)
- **Default / Actual size:** `Right Click` + `Left Click`
- **Fit to window:** `Right Click` + `Middle Click`

## ⌨️ Keyboard Shortcuts

**Image Controls (hover or active image):**
- **Zoom:** `+` / `-` (or `Numpad +` / `Numpad -`)
- **Move:** `Arrow Keys`
- **Rotate 90°:** `R` (Right) / `L` (Left)
- **Fit to Window:** `0`
- **Pin / Unpin Image on Screen:** `F` (`Shift` + `F` to unpin all images)
- **Open / Close Panel:** `P`

**General & Panel:**
- **Close Panel / Reset Image:** `Esc`
- **Advanced Reset:** `Shift` + `Esc` (resets images, keeps panel open)
- **Modifier:** Hold `Shift` for alternate steps (faster zoom/move, 45° rotation)

## 📜 History
Zoom & Drag is a fundamentally modernized and completely rewritten evolution of the abandoned Firefox add-on *Zoom Image*.

From version 1.0.1 onwards, and specifically through the v1.1.0 native JS rewrite and the massive v2.0.0+ feature updates, the project has been substantially extended, modernized, and is now actively maintained.

See [Changelog](CHANGELOG.md) for a detailed history of updates, new features, and bug fixes.

## 🚀 Zoom Further
Enjoying the extension? Fuel future releases and help keep Zoom & Drag actively maintained:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/pscholz)

## ⚖️ License
Released under the [Mozilla Public License 2.0 (MPL-2.0)](LICENSE).