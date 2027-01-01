# Changelog

All notable changes to this project will be documented in this file.

## [2.3.5] - 2027-01-01
### Improved
- **Standalone background-image tiles:** Standalone photo tiles and screenshot previews rendered as background images (with no text or other content inside) can now be zoomed, edited, and saved even without enabling "Target background images". Page wallpapers, repeating patterns, blurred decorative backdrops, and containers behind text remain ignored until the option is turned on.
- **Native video preview images:** Preview images built directly into video elements, including muted hover-preview tiles, can now be zoomed, edited, and saved in floating mode without enabling "Target background images". Video controls, small overlay buttons, finished videos, and already-playing videos remain ignored, and starting playback manually resets the preview cleanly.
- **Faster hover checks on large pages:** Narrowed modal-overlay checks during hover to elements actually in front of the image and skipped unnecessary work during pointer movement and while idle, further lowering CPU usage on complex sites.
- **Adaptive panel label column:** The adjustment panel now automatically sizes its label column to the active language and browser font rendering—preventing labels from being cut off without widening the panel or shrinking the sliders and flip buttons, while giving them extra space when labels are shorter.
- **Smoother panel dragging:** Refined dragging of the adjustment panel for smoother, more responsive movement on complex pages, with consistent grabbing-cursor feedback across the panel header and edges.

### Changed
- **Panel auto-close behavior:** Scrolling an inline image out of view (including under sticky headers) or closing a single floating image whose source disappeared no longer resets all other floating, pinned, or edited images on the page. Instead, the adjustment panel switches to the most recently active visible floating or edited image, or closes on its own while keeping existing edits intact. When an overlay without an image (such as a cookie dialog) covers an inline image, only that image is reset and the panel closes without wiping out other edits.
- **Visible-first reset order:** Resetting an edited image while the adjustment panel is open now only switches to remaining modified images currently visible in the viewport (staying on the reset image or closing the panel otherwise, while keeping offscreen edits intact). Pressing `Esc` prioritizes visible modified images first and still falls back to offscreen ones.
- **Vertical thumbnail scrollers:** In vertical multi-slide scrollers without navigation buttons, scrolling the selected thumbnail out of view now closes the adjustment panel directly instead of jumping to an adjacent thumbnail, while sliders with navigation controls continue switching to the next visible slide.
- **URL changes while scrolling:** Pages that update the web address as you scroll through feeds or articles no longer count as page navigation and no longer close the adjustment panel or reset edited images, while clicking links or using browser navigation still resets them as expected.
- **Localized panel labels (JA/TR):** Shortened overly wide panel labels in Japanese and Turkish to avoid unnecessary truncation and indentation.

### Fixed
- **Opaque gradient overlays:** Images and background tiles covered by opaque gradient overlays are ignored once hidden behind the gradient, closing an open adjustment panel immediately when an animated tile slides out of sight.
- **Unrelated tile rows on panel hover:** Hovering the adjustment panel or editing an image inside a wide or rotated strip no longer hides neighboring video-preview tile rows or affects unrelated page sections.
- **Faded hover video-preview thumbnails:** Thumbnails that fade out behind playing hover video previews are now reliably targeted, kept visible during inline editing, and stay fully opaque in floating zoom instead of turning transparent.
- **Popover overlays and theater galleries:** Floating images, selection frames, zoom badges, and the adjustment panel now stay visible and interactive above native site popovers and modal overlays (such as Steam's theater mode). Transparent overlay wrappers and button tooltips are ignored so hovering controls no longer closes the panel, and switching between normal and theater gallery views resets active edits cleanly while keeping the panel open.
- **Hover preview cards:** Targeting or opening the adjustment panel on temporary hover preview cards over linked tiles now selects the underlying tile image directly and immediately hides the hover card (along with its preview video) while editing or viewing the image in the panel. Right-click + mouse-wheel zooming also prevents site popups from closing mid-zoom, and URL variant matching now recognizes more resolution suffixes when switching between views.
- **Additional carousels and sliders:** Added support for more storefront and web carousels so hidden slides are properly skipped while navigation arrows and thumbnails remain clickable.
- **Hover blur and visual effects:** Visual effects applied only while hovering an image or its card (such as blur overlays) are no longer carried over into floating zoom or saved images, keeping zoomed images sharp on the first zoom and after every reset.
- **Unwanted autoplay after resetting video previews:** Resetting an edited preview image on an embedded video player no longer causes paused videos to start playing automatically.
- **Rounded selection frames on embedded players:** The panel selection frame now accurately follows rounded corners on embedded video players and other nested page containers.
- **Closing modal galleries:** Fixed cases where closing a modal gallery view could unexpectedly close the adjustment panel or pick a different thumbnail in the underlying slider instead of returning to the matching image.
- **Dragging the panel over animated elements:** Deferred heavy selection-frame checks while dragging the adjustment panel, keeping panel movement smooth even when an image inside a continuously animated strip is selected.
- **Panel on overlapping layouts:** Opening or inline-resizing a background image partially covered by an existing carousel or card layout no longer triggers an unintended target switch or closes the panel.
- **Blurred backdrop layers during browser zoom:** Prevented blurred ambient background layers behind floating images from reappearing when browser zoom or viewport resizing rewrites their inline styles, and ensured hidden duplicate layers cannot be targeted instead of the main image.
- **Inline slider scroll behavior:** Prevented the adjustment panel from switching to unrelated page images when scrolling an inline slider out of view (including under sticky headers) instead of closing.

## [2.3.4] - 2026-12-24
### Fixed
- **SVG aspect ratio and sharp exports:** Fixed SVG images and SVG backgrounds being stretched when saved or copied—both inside differently proportioned containers (such as square logo boxes) and for SVGs without fixed dimensions. Aligned their selection frame and zoom bounds to the graphic's natural proportions, and rendered exported SVGs directly at the target size so enlarged exports stay crisp.
- **Embedded video posters:** Editing a video preview thumbnail in embedded players now keeps its natural proportions across inline zoom, floating zoom, and saving instead of stretching to fill the frame, and no longer causes the adjustment panel to close shortly after opening. Editing a poster after a video finishes playing also hides the underlying final video frame and keeps inline-resized posters centered inside the player.
- **Horizontal carousels:** Added support for horizontal video preview strips and Bazaarvoice review photo carousels so sliding the active image out of view switches the adjustment panel to the next visible item instead of closing it, while keeping navigation arrows clickable.
- **Lightbox close and offscreen reset hand-off:** Closing a fullscreen lightbox now resets floating edits, waits for the matching page image to reappear, and ignores decorative background banners instead of jumping to an unrelated sidebar image or feed carousel. Resetting a floating image after scrolling its original image out of view now closes the panel cleanly instead of attaching to a different carousel on the page.
- **Stuck `Ctrl` state from context menu:** Opening the context menu while holding `Ctrl` no longer leaves zoom actions stuck in inline mode after the key is released inside the menu. The selected context-menu zoom command still applies `Ctrl` for that action, while subsequent context-menu commands and right-click + mouse-wheel zooms return to normal floating behavior.
- **Adjustment panel styling:** Prevented inherited page styles (such as centered text, RTL direction, or italic/bold body fonts) from affecting the alignment and styling of the panel's header info lines and labels.

## [2.3.3] - 2026-12-18
### Improved
- **Carousel animation performance:** Selection-frame tracking now uses GPU-composited transforms, throttles repeated checks, and defers slide rebinding until transitions finish—improving performance and responsiveness when paging through animated carousels. When several equal-sized cards are visible, target selection now consistently prefers the card under the pointer (outside the panel) or the centered card.
- **Faster overlay checks on hover:** Reduced full-document queries when checking for covering modals under the pointer, further lowering hover CPU usage on large, complex pages.

### Fixed
- **Amazon product galleries:** The hover magnifier and side zoom window are now hidden while editing a product image (inline or floating) or hovering the adjustment panel. Switching between product thumbnails keeps the panel open and follows the visible image. Modifier-clicks now open the full-screen gallery view on all product images.
- **Thumbnail buttons & keyboard shortcuts:** Images inside clickable button wrappers (such as product thumbnails) can now be targeted and edited, and clicking button controls no longer blocks keyboard shortcuts afterwards.
- **SVG icon overlays:** Small SVG overlay icons placed over photos (such as play buttons on video preview thumbnails) no longer intercept targeting, so the underlying image can be hovered, zoomed and edited directly.
- **Inline edits in multi-image carousels:** Fixed inline adjustments on images inside horizontal multi-thumbnail carousels (such as review photo strips) automatically resetting while the adjustment panel is open.
- **Zoomed-in gallery images:** Inline zooming and rotating on images scaled by the page or its wrapper (such as eBay zoomable galleries and Swiper zoom modals) now keep accurate dimensions, stay centered without shifting downward, and block the page's hover panning while edited.
- **Panel interaction in modal galleries:** Improved compatibility with full-screen modal galleries so the adjustment panel stays interactive and on top of floating images and selection frames in dialogs that restrict clicks or focus. Editing an image keeps the panel and dialog controls clickable, and open galleries mistakenly flagged as hidden are still recognized.
- **Carousel hand-off & slide targeting:** Closing a full-screen gallery—including with a floating image—reliably returns to the main product slider instead of closing the panel or jumping to adjacent thumbnail strips. Opening a gallery view without a main image (such as a video) closes the panel instead of latching onto small strip thumbnails, switching slides in card carousels picks the largest visible image rather than small overlay badges or icons, and switching the main image via thumbnail previews (such as on eBay product pages) keeps the selection frame visible. Also improved detection and navigation support for additional image sliders (such as eBay banner, product and search result carousels, as well as hybrid Swiper/Slick listing sliders).
- **Scrolling past inline galleries:** Scrolling an inline product gallery under a sticky header or past lazy-loaded recommendation carousels further down the page now closes the adjustment panel instead of jumping to another image.
- **Small images in the panel:** Tiny graphics smaller than 12 × 12 px are now ignored on webpages, while small icons (such as 16 × 16 px favicons) zoom smoothly from their actual width instead of jumping to 20 px, reset and export at their true size, and keep the panel's width and zoom fields in sync beyond the slider range.

## [2.3.2] - 2026-12-13
### Improved
- **Hover detection performance:** Reduced redundant checks when detecting images under the pointer, lowering CPU usage on complex and image-heavy pages.
- **YouTube promo banners:** The large hero background image in YouTube's promo carousel can now be zoomed, rotated and edited without enabling "Target background images", as long as no promo video is playing.

### Fixed
- **Unstyled panel on strict CSP pages:** Fixed the adjustment panel appearing unstyled on webpages and directly opened image tabs whose server sends a strict Content Security Policy blocking inline styles.
- **Reddit image carousels:** Switching between slides or opening and closing the full-screen gallery view on Reddit now keeps the adjustment panel open and follows the visible image, ignoring blurred background copies and preventing the selection frame from extending outside the slider. Next/previous buttons remain clickable while a slide is floating, and returning from the full-screen view to the slider immediately closes the floating gallery copy (with or without the panel open) instead of leaving it next to the slider image.
- **Opening Reddit images in a new tab:** "Open image in new tab" now opens Reddit images directly in a dedicated editable tab instead of being redirected back to the post page.
- **Scrolling past inline sliders:** Scrolling an inline image carousel out of view now closes the adjustment panel directly instead of jumping to an unrelated image elsewhere on the page.
- **Partially covered images:** Fixed the adjustment panel auto-closing on images whose center is covered by overlaid buttons or UI elements while the rest of the image remains visible.
- **Inline zoom in flex layouts & cropped tiles:** Fixed inline-zoomed thumbnails shifting sideways or jumping out of wrapping flex layouts (closing the panel), and kept cropped tile framing consistent across inline zoom, floating zoom, and saving while original size still reveals the full image.
- **Panel button layout:** Shielded panel buttons from inherited host-page text-wrapping rules so labels stay single-line and evenly sized, with tooltip fallback on the flip buttons.

## [2.3.1] - 2026-12-11
### Improved
- **Consistent drag detection across refresh rates:** Dragging floating images now uses a fixed 4 px movement threshold instead of counting pointer events, preventing accidental drag triggers on high-refresh-rate displays.
- **Context menu icon contrast (Chrome/Edge):** Adjusted the context menu icon color for better visibility in dark themes while keeping good contrast in light mode.
- **Cropped image handling:** Once crop mode is closed, the cropped area is now treated as the image itself—the zoom badge, hover targeting, keyboard shortcuts, zooming, fit to window, rotation, flipping and pinning all align to the visible cropped region.
- **Numeric crop dimensions and aspect-ratio lock:** Active crop mode now shows editable width and height fields (in pixels) in the panel along with a lock button to keep the current crop aspect ratio while typing or dragging crop handles.
- **Settings tab icon:** The settings page now displays the extension's theme-aware icon in the browser tab, adapting automatically to custom, light, dark and private/incognito themes.
- **Blob and data image support:** Enabled full extension support in temporary blob and embedded image tabs, and updated "Open image in new tab" to open these images and canvas graphics in a dedicated editable tab.

### Fixed
- **Selective reset when disabling background images:** Turning off "Target background images" no longer resets regular images or closes the panel on open tabs—only background images that require the option are reverted.
- **Panel frame on rotated, animated and rounded containers:** The inline selection frame and panel width now follow the combined rotation, scale, rounded corners (including custom corner shapes such as squircles) and running CSS animations of parent containers instead of drawing a straight bounding box.
- **Quick zoom and rotation on canvas graphics:** Using quick zoom or rotating fullscreen canvas graphics now stays inline instead of attempting to create an empty floating copy.
- **Decorative image containers:** Visible images and canvas graphics inside non-interactive decorative wrappers (such as stylized cover banners) can now be targeted, zoomed and edited in the panel.
- **Fit to window in inline mode:** Fitting inline images or canvas graphics to the window no longer scrolls the page unexpectedly and skips redundant resizing when the element already matches the window size.
- **Panel target switching in media carousels:** Scrolling a slide out of view in horizontal media sliders now switches the panel to the largest visible slide instead of closing it, and multi-slide carousels now select targets by their actually visible area rather than the unclipped image size.
- **Cropping in single-image tabs:** Fixed crop handles not responding in native single-image views and enabled crop mode when the enhanced single-image view option is active.
- **Side-by-side images in galleries and brochures:** Zooming or editing one image in a multi-image viewer (such as double-page brochure spreads) no longer disables pointer interaction on neighboring visible images or lets clicks fall through to hidden banners behind them. Spacer images and 3D backface-hidden pages are ignored, while images uncovered beneath floating copies remain directly interactive.
- **Animated resets on overlapping duplicates:** Resetting stacked background images or hover-zoom duplicates with animation no longer flashes the underlying copy or briefly hides the main image before the transition ends.
- **Exporting and saving blob images:** Saving, copying and viewing file info for temporary blob images now work reliably even when the page omits the image format or clears the temporary image link after loading.
- **Zoom-in cursor in single-image view:** With "Single image view" enabled, the zoom-in cursor now appears only when clicking will actually enlarge the image, matching the toggle threshold.

## [2.3.0] - 2026-12-07
### Added
- **New image filters:** Added contrast, saturation, hue, sepia, blur and sharpness to the panel. Saving and copying apply all active filters.
- **Crop mode:** A new button lets you trim a floating image by dragging its edges (one side) or corners (two sides) or by moving the crop frame. Saving and copying use only the cropped area; a small button resets the crop.
- **Hold to compare:** Holding the new compare button temporarily shows the image without filters.
- **Fit to window:** A new panel button fits the image to the window, like the context menu entry.
- **Quick 90° markers:** Small markers on the rotation slider at -90° and +90° (with hover tooltips) jump directly to those angles on click without getting in the way of dragging the slider.
- **Format and file size:** The panel header shows the image format and file size under the resolution. This requests only the HTTP headers of the image while the panel is open.
- **Better saving:** The save menu has a quality slider for JPEG and WebP, an option to use the original file name, "Copy image URL" and "Save original". With "Load larger image version in floating zoom" enabled, "Save original" fetches the larger version right away; thumbnail URLs of known image hosts are resolved to the original file through a built-in URL whitelist.
- **Context menu:** New entries "Copy image URL" and "Open image in new tab".
- **Pause per tab:** A pause button in the toolbar popup disables the extension until the tab is reloaded or closed. The badge turns orange; adding the site to the excluded list ends the pause.
- **Backup and sync:** Settings can be exported to and imported from a JSON file. An optional setting syncs them between devices through browser sync.

### Improved
- **Panel layout:** The panel can be dragged from empty areas as well as from the header and scrolls on small windows.
- **Product zoom lenses:** Images behind site-owned magnifier overlays can now be targeted, zoomed and edited. The page's magnifier is hidden while the image is edited or while hovering the panel and works again afterwards.
- **Background images under link overlays:** With "Target background images" enabled, tiles whose background image sits beneath a transparent full-size link (e.g. banner tiles) are now recognized.
- **YouTube end-screen thumbnails:** Video suggestions shown on YouTube's end screen can now be zoomed, rotated and edited without enabling "Target background images".
- **X.com when logged out:** Photos on X.com can now be zoomed, rotated, moved and edited without being logged in, even while the "Continue to X" banner is shown. Images inside inert containers are recognized when a transparent clickable overlay sits on top of them. Decorative fade overlays no longer block images beneath them.
- **More slider support:** The article slider on stock3.com now works with the panel. It stays open when you move between slides and switches to the image of the new slide instead of closing.
- **Multi-slide Swiper carousels:** All visible slides in multi-slide Swiper carousels can now be selected and edited, not just the active slide.
- **Image switchers:** Hover image switching now keeps working as long as the image is unmodified and the pointer is not over the panel, matching other hover previews. The main image is only locked while it is edited or while the pointer is over the panel.

### Changed
- **Collapsible filter section:** Moved the existing brightness, opacity, invert and grayscale controls together with the new filters into a collapsible "Filters" section, complete with an active-filter counter and a one-click reset button.
- **Permissions:** The extension now requests `clipboardWrite` (for "Copy image URL" in the context menu) and `scripting` (to load its stylesheet on demand).
- **Privacy (quiet until used):** On pages where you haven't used the extension, it now stays idle without injecting styles, preloading background thumbnails on hover, or reacting to page markup and scripts. When active, its top-level UI containers avoid recognizable IDs or class names, and signals from embedded video players stay inside the extension.
- **Real input only:** Mouse, keyboard and wheel events dispatched by a web page (not by you) are now ignored.
- **Fresh install page:** Installing the extension now opens the local settings page with a dismissible welcome banner (including a link to the README on GitHub) instead of opening the external changelog tab.
- **Single image view in frames:** The "Single image view" option is now applied only to image pages opened in a tab, no longer to images embedded in iframes.
- **Localization:** Updated translations for the new panel, popup and settings controls.

### Fixed
- **Panel on SPA navigation:** Clicking a link inside a teaser slider on a Single-Page Application now reliably closes the panel instead of jumping to an unrelated image on the new page, while gallery and lightbox sub-routes keep the panel open.
- **In-place hover-zoom images:** Images with a built-in hover-zoom overlay layer now scale inline immediately in both directions, and the original hides without transition delay when switching to floating mode.
- **Modal dialogs and overlays:** Floating images and the panel stay usable over overlays that lock the background page, and clicking inside the panel no longer closes the dialog.
- **Panel jitter while dragging:** The panel now snaps to device pixels when opened, dragged or zoomed, preventing controls inside the panel from shifting slightly on scaled displays or non-100% page zoom.
- **Gallery hand-off to product pages:** When leaving a gallery view, the panel now skips small thumbnail strips in favor of the main image while still following the same image in full-size grids.
- **Video player posters:** Editing or zooming a video poster in embedded players (e.g. Glomex) now also hides stacked fallback posters and preloaded video frames behind it. Inline edits keep the play button visible, starting playback reliably resets the poster and shows the video, and hidden placeholder thumbnails behind playing videos (e.g. on MSN) are no longer targeted.
- **Zoom badge on right-click hold:** Holding right-click while the panel is open now shows the zoom badge only on the hovered image, matching the behavior when the panel is closed.
- **Context menu icon (Chrome/Edge):** Fixed the top edge of the icon being clipped in the Edge context menu without changing the toolbar icon size.
- **Context menu visibility:** The context menu now starts hidden and resets when switching tabs or windows or loading a new page, so it no longer lingers on browser pages or PDFs. In Chrome and Edge, visibility also syncs on hover for more reliable updates on right-click.
- **Dynamically updated background thumbnails:** Background-image thumbnails (e.g. YouTube video posters) no longer reappear behind a floating copy when the page updates their image URL, and keep the updated image on reset.
- **Clicks on unmodified images:** Plain clicks on unmodified images whose cursor style is set by the page are no longer blocked by mistake, and the click shield now stays inactive on excluded or paused sites.
- **Single image view after re-enabling:** Re-enabling the extension on a single-image tab (by resuming or removing the site from the excluded list) now restores direct mouse-wheel zoom without reloading the tab.
- **Floating images across gallery tabs:** Switching between gallery categories that remount the slider (e.g. photos and floor plans) now keeps floating images open and cleanly re-hides the slide original when returning to its tab.
- **Repeated size toggle on right-click hold:** Holding right-click and clicking left now toggles repeatedly between default and actual size even when the panel is closed, matching the behavior with the panel open.
- **Disabling "Target background images":** Turning off the option now immediately blocks previously touched background images on already open tabs without reloading.

## [2.2.2] - 2026-11-25
### Improved
- **X.com support:** Photos and profile pictures on X.com can now be zoomed, rotated, moved and edited even with "Target background images" disabled. Opening or closing the full-size photo view keeps the panel open and automatically follows the main visible image.
- **Higher-resolution images on X.com:** With "Load larger image version in floating zoom" enabled, floating zoom loads X.com photos in their original resolution and profile pictures and banners in higher resolution, and uses those versions when saving or copying.
- **Auto-rotating image tiles:** When a tile swaps its image (e.g. crossfading grids like on x.ai), the panel now follows the newly visible image instead of closing, and floating images stay open and focused until reset.
- **Overlays and dialogs:** When a lightbox, dialog or full-page overlay opens over the image the panel is on, the panel moves to the image shown in it. If the overlay shows no image (e.g. a cookie dialog), the panel closes after a brief delay. When the overlay is closed again, the panel returns to the visible image or closes. Native dialogs are recognized as well.

### Fixed
- **Resolution handling on multi-resolution images:** Floating zoom no longer shows ever-increasing pixel dimensions in the panel for images that offer several resolutions. The panel and "Default / Actual size" now use the real resolution of the loaded image, and floating zoom switches to the next larger version provided by the page once you zoom beyond 100%.
- **Safer image export in embedded content:** The background download used when saving or copying an image now applies the same local network and HTTPS checks to embedded content as to regular pages.
- **Fullscreen:** The panel now closes when a page element other than a video goes fullscreen, instead of staying open behind it.
- **Embedded video players (Shadow DOM):** Video posters behind play-button overlays inside Shadow DOM players (e.g. on MSN) can now be zoomed and edited. Starting playback closes the panel and resets the poster.

## [2.2.1] - 2026-11-22
### Improved
- **Inline zoom on background images:** CSS background images can now be zoomed inline just like regular images, scaling from their center without tiling, and restoring all styling on reset.
- **Images in SVG graphics:** Images embedded in SVG graphics can now be zoomed, rotated, moved and edited in the panel. They are always edited as a floating image.
- **Dark mode & private window toolbar icon:** The toolbar icon now switches to a lighter blue on dark browser themes and in private/incognito windows for better contrast.
- **Privacy (no web-accessible resources):** The panel template is now loaded internally instead of being exposed as a web-accessible resource, so websites can no longer probe for the extension via `panel.html`.
- **Sharper responsive images in floating zoom:** Images that offer multiple resolutions now load sharper versions as you zoom in, and saving or copying uses the higher-resolution version too.
- **Better slider support:** More kinds of image sliders, including embedded ones, now work with the panel. It stays on the visible slide when you move between slides, including while a slide is still sliding into place.
- **Slider navigation on edited slides:** Next/previous arrows and pagination controls inside carousels remain clickable while a slide image is zoomed or rotated.
- **Leaving a gallery or enlarged view:** The panel now moves to the image shown in the view you return to instead of closing, and a floating image from the previous view is reset. If no image shows up within a short moment, the panel still closes.
- **Panel prefers edited images:** When the panel has to move on, e.g. after closing an enlarged view, it now goes to a visible edited image (floating or inline) before falling back to the largest image on the page. The image keeps its edits.
- **Video grids and thumbnail overlays:** Thumbnails shown as background images beneath a transparent layer (title, play button), e.g. on the end screen of an embedded video player, are now recognized for hover, shortcuts, context menu and panel. A finished or hidden video no longer blocks that area; a visible playing or paused player still does.
- **Hover effects on edited images:** A page's own hover animation, such as a slight scale-up, keeps working while an image, thumbnail or background image is zoomed or rotated inline. Rotation and mirroring no longer override the page's own transform.
- **Zoom and rotation without page animations:** CSS transitions defined by a page are paused while you zoom, rotate or reset an image inline, so it follows the mouse wheel and resets immediately instead of lagging behind, and resume right afterwards so hover effects keep working. Rotating past ±180° no longer swings back the long way around, including with the `R`/`L` shortcuts and the context menu.
- **Slides with playing videos:** The panel stays open when switching slides and closes only if no image is found.
- **Scrolling and page performance:** Scrolling is no longer intercepted unless an image is actively targeted, hovering over image-heavy pages uses less CPU, and hidden 0×0/1×1 iframes (such as trackers) stay dormant unless they become visible.
- **Panel close button accessibility:** The `×` button in the panel header is now a real button and can be reached and activated with the keyboard.
- **Performance and cleanup:** Moving the pointer over active video players and keeping edited images open uses less CPU, and temporary frames and internal state are cleaned up immediately as soon as an image is reset or a gesture ends.

### Changed
- **Page change detection:** A change of the URL hash (`#section`) no longer counts as a page change. Anchor links and scroll-spy updates no longer close an open panel and reset all images; only a different site, path or query does.
- **Toolbar icon:** Slightly refined the icon geometry and rounded the handle end.
- **Panel title and context menu wording:** The panel header now shows a short title (e.g. "Image settings") instead of the action phrase "Adjust image values...", in all languages. The context menu entry "Adjust / save…" now uses the proper ellipsis character.
- **Minimum zoom value:** The zoom value in the panel and the zoom badge never fall below 1 % and always show the same number. Before, a very large image at its minimum width (20 px) could show 0 % in one place and 1 % in another. The zoom slider now also reaches down to 1 % instead of 5 %.
- **Zoom badge in the panel:** Changing only opacity or brightness no longer shows the zoom badge, matching flip and effect toggles. Leaving the panel after resetting an image back to its defaults no longer flashes a 100 % badge either.

### Fixed
- **Gallery view transitions:** Resolved an issue where closing a modal gallery back to the page view or switching carousel tabs (e.g. on real estate portals) closed the panel due to slider re-initialization and image URL variations.
- **Carousel target persistence:** Navigating backwards or forwards in image sliders now reliably transfers the panel border to the new slide instead of clinging to the displaced previous image, also when that image was zoomed or edited.
- **Edits after navigating in the same tab:** Zoomed, floating and pinned images and the open panel are now reset when a page is left. Previously they were still there after returning with the browser's back button.
- **Opening a gallery with edited images:** When a gallery, lightbox or enlarged view opens over the page, or the page URL changes, edited and floating images of the underlying view are reset automatically, with or without an open panel. With the panel open, it moves on to the visible image of the new view instead of closing.
- **Buttons around edited images:** Nearby buttons, such as a close button, no longer stop working while an image is edited.
- **Background image frame alignment and duplicates:** Fixed frame, outline and floating-image misalignment on background images that have empty borders, are positioned with offsets or edge alignment, or are shown at a fixed size. Also ensured stacked duplicate background layers and previously rotated inline containers are hidden when switching to floating mode.
- **Panel closing on floating images:** The panel no longer closes after the first zoom step of a floating image next to a finished or hidden video.
- **Hover previews after the panel:** Preview videos on hover (e.g. on Steam) work again after the pointer leaves the panel on an unmodified image or background image; they previously stayed hidden until an image was edited and reset.
- **Hover filters and opacity on unmodified images:** A page's own inline hover filter or opacity effect (such as a slight darkening on gallery slides) is no longer mistaken for an edit by the extension. The panel keeps showing 100 % and clicking the image (e.g. to open an enlarged view) is no longer blocked.
- **Panel in page dark modes:** The number fields' spin buttons no longer turn dark inside the panel on sites with their own dark mode while the browser theme is light. The panel now always follows the browser theme.
- **Embedded frames on disabled sites:** Frames from other domains embedded in a disabled page, such as embedded players, widgets or galleries, are now disabled too. Previously they stayed active even though the popup showed the site as disabled. A frame is also disabled if its own domain is on the exclusion list, as before.
- **Panel number fields while typing:** Typing a value below the minimum into a panel number field, e.g. "5" on the way to "50", no longer applies that value for a moment (which could make the image almost invisible or black). The value is now applied once it is valid, and still adjusted to the allowed range when you leave the field. Spin buttons, arrow keys and the mouse wheel also stop at each field's limits (including the image's minimum zoom).
- **Closed Shadow DOM in Chrome and Edge:** Images and galleries inside closed Shadow DOMs are now detected in Chromium-based browsers as well, matching Firefox.
- **Saving excluded domains in settings:** Changes typed or pasted into the excluded domains list are now saved automatically after a short pause and when switching away from or closing the settings tab, instead of being lost if you did not click outside the field first.
- **Typing in panel fields on sites with global shortcuts:** Entering values into the panel's number fields no longer lets page scripts steal focus while typing.
- **Visibility in strict lightboxes (e.g. Wikipedia):** Floating images, the panel and the zoom badge now stay visible in lightboxes that hide the rest of the page while open.
- **Stale context menu entries:** The context menu is now hidden reliably when right-clicking outside an image, and disappears immediately across all tabs (including browser pages) when disabled in the settings.
- **Quick zoom cancellation:** Releasing `Alt` now reliably ends an active quick zoom.
- **First panel open timing issue:** Opening the panel for the first time no longer applies stale values or appears if the target or site state changed while the panel template was loading.
- **Restoring inline page styles:** Partial inline styles are now preserved when resetting an image or leaving the panel instead of being cleared.

## [2.2.0] - 2026-11-08
### Added
- **Invert, grayscale and pixel mode:** Three new toggle buttons in the panel. Invert and grayscale help with dark film scenes, document scans, diagrams or X-ray images. Pixel mode enlarges pixel art, icons, QR codes and text screenshots with sharp, unsmoothed pixels. All three are included in the exported image and are restored by every reset.
- **Image details in the panel header:** The header now shows the original resolution and the current size relative to it (e.g. `1920 × 1080 px · 187 %`), so it is clear at a glance when an image is enlarged beyond its native resolution. Hidden for SVG images and images without a known size.
- **Export format selection:** The save button is now a split button. Its arrow opens a menu to save as PNG, JPEG or WebP, which keeps large photos much smaller. The choice is remembered, and JPEG exports get a white background instead of transparency. The menu is fully keyboard accessible (`↑`/`↓`, `Home`/`End`, `Esc`).
- **Copy to clipboard:** A new entry in the same menu copies the edited image to the clipboard as PNG, ready to paste into chats, documents or image editors. No additional permission is required.
- **Toolbar popup with per-site switch:** Clicking the toolbar icon now opens a popup that shows the current site and its status, a button to disable or enable the extension there, and a link to the settings. On subdomains, the popup asks whether to disable only that subdomain or the whole domain.
- **Disabled-site indicator:** On sites where the extension is disabled, the toolbar icon shows a red badge and an adapted tooltip. The update badge always takes priority, and it is now also shown next to the settings link in the popup until the settings have been opened.
- **Larger image versions in floating zoom (opt-in):** New setting, off by default. When an image is enlarged beyond its own resolution in floating mode, the extension can load a larger version provided by the page, via attributes such as `data-orig-file` or `data-original`, or via a link to an image file. The larger file is requested only while zooming in floating mode (never on hover), is used only if it is bigger and has the same aspect ratio, and replaces the original only after it has loaded and been decoded. The export uses it too and falls back to the displayed image if the larger file cannot be exported.
- **Pin image to screen:** A floating image can now be pinned so it stays fixed in the window while the page scrolls. Toggle it with the new pin button in the panel (shown in red while active) or with the `F` key while hovering an image. Pinned images get a red frame, can still be dragged, and always keep a small part within the window, even after resizing it. Unpinning leaves the image floating at its current position, and every reset also removes the pin.
- **Unpin all images shortcut:** Pressing `Shift` + `F` now unpins all currently pinned images across the page at once.
- **Frame colors:** The frame around zoomed images (hover and open panel) and the frame around pinned images can now be set in the options, with a live preview, an "Off" switch and a reset button for each. The pressed pin button in the panel follows the chosen pin color immediately.
- **Wildcards in the exclusion list:** The list of disabled domains now supports the `*` wildcard, e.g. `example.*` for all domain endings or `shop*.example.com`. Like plain entries, a pattern also covers subdomains. `*.example.com` behaves exactly like `example.com`, and entries made up only of wildcards are ignored.

### Improved
- **Safer CORS fallback for image export:** The background download accepts only `http(s)` URLs without embedded credentials, refuses local and private network targets (unless the page itself is local), discards responses redirected to such targets and checks the file size before downloading. Cookies are sent only for the page's own image, and for larger versions only on the page's own origin.
- **Code structure:** Domain rules and URL checks now live in a shared helper (`shared-utils.js`), and saving and copying share one render function.
- **Keyboard shortcuts help:** The "Enable keyboard shortcuts" option now has a help icon that lists all shortcuts (zoom, move, fit to window, rotate, panel, pin, reset). The help icons can also be opened with the keyboard.
- **Carousel, lightbox and Shadow DOM persistence:** When browsing image sliders, modal galleries or Shadow DOM carousels (e.g. on MSN), the adjustment panel now follows the slide: after a slide change it automatically switches to the newly visible image and stays open as long as a valid target exists. Resetting, fitting or unpinning an image in a gallery no longer closes the panel either; it moves on to the image currently shown. Floating images stay active even if the website rotates or detaches the underlying slide in the background. A short grace period bridges slide animations, and URL changes while paging through a gallery no longer close the panel. Recognizes ARIA carousels, Swiper and Slick sliders, including slides inside Shadow DOM, and slides showing a `<canvas>`. The panel also stays open when a website rebuilds its slider while paging.
- **Background image restoration:** Elements utilizing CSS background images now track and revert visibility and styling uniformly alongside regular image elements.
- **Video poster and background image detection:** Enhanced support for video thumbnails, posters, and background-image containers. Natural dimensions are now probed in the background, allowing the adjustment panel to display resolution details immediately on open and enabling direct shortcut interactions even when the global background-image option is disabled. In sliders, the panel also follows poster and thumbnail backgrounds on the active slide; with the option enabled, any background image of at least 40 px.
- **Shortcuts with input methods:** The keyboard shortcuts now also work while a Korean, Japanese or Chinese input method is active, including full-width input modes. The zoom, fit and rotate keys are recognized by their physical key where the input method reports something else than the plain character, without affecting other keyboard layouts.
- **Lightbox and overlay detection:** Image lightboxes of additional site frameworks are now recognized as media containers. A modal dialog only blocks an image if it is actually in front of it; hidden, inert or non-interactive dialogs are ignored.
- **Localization:** New interface texts.

### Changed
- **Toolbar icon:** A click now opens the popup instead of the settings page directly. The settings are one click away via the popup.
- **Domain exclusion rules:** A rule for `www.example.com` now also covers `example.com` (but still not other subdomains such as `blog.example.com`). A rule for `example.com` continues to cover all subdomains. Entries with a port number (e.g. `example.com:8080`) now match by host.
- **Panel messages:** Messages now stay visible for 8 seconds instead of 6 (the copy confirmation for 2.5 seconds). The glow around the image frame while hovering the panel is slightly more subtle.
- **Single-image and fullscreen base size:** Natively zoomed single images and fullscreen images now scale directly from their currently displayed size rather than resetting to window size first, and no longer resize when hovering the panel.

### Fixed
- **Frame colors on filtered images:** The blue frame and shadow of floating images no longer take on the image's filters.
- **Reliable container and reset cleanup:** Fixed issues where resetting images or removing them from sliders left behind stale panel states and inactive click locks, ensuring parent links remain clickable and state is fully purged. Edits on an inline slide are now also released when the slider moves the slide away or swaps its image.
- **Actual-size toggle on unmodified images and backgrounds:** Fixed an issue where resetting or toggling to actual/natural size (`sizeFit` / right+left click) failed on untouched background images and still-loading image elements. Background posters now expand to their full native resolution directly from their initial state, and images smaller than their layout container reliably transition to floating mode.
- **Frame after dragging:** The frame around a dragged floating or pinned image no longer stays highlighted after the drag ends while the panel is open.
- **Shortcuts on non-Latin keyboard layouts:** Fixed the letter shortcuts (`R`, `L`, `P`, `F`) not working while a non-Latin layout such as Russian is active. They now follow the physical key.
- **Animation conflicts:** Resolved a bug where global CSS transitions on certain websites interfered with the extension. Dragging and scaling images via the panel now works instantly without rubber-band delays.
- **Original filters and opacity:** Images with an existing filter (e.g. blur) or reduced opacity keep that look when opacity or brightness is adjusted in the panel, and every reset now restores it instead of removing it. This also applies to filters and opacity set through CSS classes. Exported images include the original filter and opacity as well.
- **Image export and resizing for cropped images:** Images displayed with CSS cropping (e.g. fixed-ratio galleries) are no longer exported with distortion or unwanted crops. The export now precisely matches what is visible on screen, including position and framing. When an image is brought to its natural/original size, both the floating frame and the saved image now reliably preserve the true uncropped aspect ratio. Also applies to background images.
- **Video overlays and carousels:** Fixed conflicts with vertical video feeds and media overlays, preventing videos from appearing blank or being incorrectly hidden when opened after inline image modifications.
- **Image saving on Single-Page Applications:** Fixed an issue where clicking "Save" caused framework routers to intercept the download click and navigate to a 404 page.
- **Adjustment panel stability:** Fixed the panel unexpectedly closing when editing or floating images on pages with hidden side menus or dormant modal dialogs (such as news outlets using Angular SPAs).
- **Fullscreen, Swiper zoom, and native-zoom sync:** Switching an image between fit and zoomed-in or fullscreen mode (including zoomed Swiper slides and CSS-scaled images) now updates the open panel's width and zoom values right away, accurately compensates for existing transform scales when resizing inline, and prevents mouse wheel events from accidentally closing fullscreen overlays.
- **Panel sliders in modal dialogs:** Focus traps in modal overlays and lightboxes no longer interrupt dragging the panel sliders.
- **Stacking order in high-z-index modals:** Floating images and the panel frame now appear above overlays that use the maximum `z-index` without covering the panel or zoom badge.
- **Attribute-based image switchers with open panel:** The adjustment panel no longer closes automatically when an image switcher swaps `src` values stored in `data-src*` attributes on the same `<img>` element.
- **Images under transparent layers:** Fixed the panel not opening, and shortcuts and mouse wheel zoom not working, on images with a fully transparent image layer on top (e.g. in the Bing Images viewer).
- **Middle-click and link pass-through:** A plain middle-click no longer triggers "Fit to window" without the right mouse button held (except in the enhanced single-image view), restoring native browser autoscroll on floating images and reliably opening links in a new tab on modified inline images and their containers without triggering autoscroll. Link pass-through now also works for images and containers inside Shadow DOM.
- **Single-image view live activation:** Fixed a duplicate image appearing when enabling the single-image view option while a standalone image is already floating.

## [2.1.1] - 2026-10-22
### Improved
- **YouTube thumbnails:** Thumbnails in YouTube search results and the sidebar can now be zoomed, rotated and adjusted right away, using shortcuts, mouse gestures or the panel. The hover preview (animated image or video) is disabled for as long as the thumbnail is modified and no longer restarts.
- **Panel keyboard isolation:** Keyboard events and focus inside the panel are now isolated from host page scripts, so they can no longer intercept panel inputs.
- **Higher limits for panel input fields:** Number input fields in the custom panel now allow sizes up to 16,384 px on the longer side (matching the maximum canvas export limit), independent of the zoom value. The maximum zoom adapts to the image accordingly and entering a higher value snaps the field to it. The same limit applies to mouse wheel zoom and quick zoom. Slider ranges remain untouched to preserve comfortable and precise mouse control.
- **Export notices and CORS error handling:** In addition to notifying users when an image is downscaled to fit export limits, the panel now provides a distinct error message when a CORS-restricted image exceeds the background fallback download limit.
- **Code cleanup:** Zoom badge styling consolidated, unused code removed, duplicated reset and cleanup logic merged into shared helpers, and stored state of removed floating images is now released.
- **Performance:** Lower CPU usage with the panel open and faster image detection on large pages.
- **Context menu zoom badge:** Applying transformations via the context menu now temporarily displays the HUD zoom percentage badge when the feature is enabled.
- **Real-time badge alignment:** Eliminated badge position jumping when using "Zoom to cursor" or toggling between layout and actual size; the badge now positions itself instantly on the animated target frame.
- **Generic modal overlay detection:** Enhanced backdrop and gallery recognition so that full-screen popups, media lightboxes, and video players are reliably detected, regardless of how a website is coded.
- **Panel slider handles (Chrome/Edge):** The slider handles in the panel are now slightly larger and easier to grab. Firefox keeps its native sliders.

### Changed
- **Panel text selection:** All panel buttons (reset, save, close, flip horizontal/vertical, and the small reset icons) can no longer be text-selected, consistent with the panel header and zoom badge.
- **Zoom badge on right click:** A plain right click that only opens the context menu no longer flashes the zoom badge. It now appears after the right button has been held for 1 second without changing the image. Zooming, rotating and keyboard shortcuts still show it immediately.
- **Zoom badge option wording:** Updated the settings label for the zoom badge to explicitly state that both the zoom percentage and rotation angle are displayed on the image.
- **Typing conflict with image shortcuts:** Image shortcuts and arrow-key panning are now ignored while typing in active input fields or text areas, even if the mouse pointer hovers over an image.

### Fixed
- **Modifier clicks:** Fixed modifier clicks (Ctrl, Shift, Alt, Meta) and middle-clicks failing on containers where images and headline links are siblings using stretched link overlays, and on modified video poster images (inline as well as on the container area left behind by a floating poster), so the video starts as it would without the extension.
- **Fit to window on inline images:** Fixed an issue where fitting an inline image to the window (key 0, right+middle click, or context menu) placed it offset from the window center, shifted up or down depending on where the image sat on the page.
- **Right+middle click on linked images:** Fixed an issue where right+middle click ("Fit to window") also opened the image link, or, on containers with stretched link overlays, opened the link without fitting the image at all. The gesture is now handled reliably regardless of the event target or the order in which the buttons are released.
- **Sub-pixel aspect ratio precision:** Fixed an issue where minor aspect ratio discrepancies (below the previous 1% tolerance threshold) on images caused tiny 1–2 pixel gaps between the image edge and the floating or panel border. Aspect ratios are now calculated with sub-pixel precision.
- **Panel inline frame visibility on mode transition:** Fixed an issue where transitioning from floating zoom back to inline mode unintentionally displayed the blue panel selection frame. The inline indicator now strictly appears when hovering over or focusing the adjustment panel, and upon panel-triggered image activation.
- **Modifier keys and live settings changes:** Releasing an unrelated key while holding Ctrl or Alt no longer resets the modifier state, and excluding a site (or switching off related options) while a page is open now also closes the panel and stops all remaining background timers.
- **Localization:** Corrected the English label of the "Revert images when releasing the right click" option.
- **Badge flash on reset actions:** Fixed unwanted badge flashes during reset operations. The badge no longer appears when resetting images via right-click + left-click, panel mini-reset buttons, `Esc`, `Shift`+`Esc`, or releasing the right mouse button in auto-reset mode.
- **Gesture reliability on Bing Images:** Resolved a conflict preventing right-click + left-click toggling on Bing image search results.
- **Gallery overlays with video:** While a video slide is shown in a gallery or modal overlay, images of the page behind the overlay can no longer be selected, zoomed or opened in the panel.
- **Panel inline frame on rotated images:** Fixed an issue where the blue inline frame did not follow a rotated image while its size changed through a hover transition (e.g. on Bing Images). The frame now stays exactly on the image edge at any rotation angle, including after zooming.
- **Zoom-in shortcut on international keyboards:** Fixed an issue where pressing the equals key (`=`) while holding `Shift` unintentionally triggered zoom-in. This prevents accidental zooming when pressing `Shift`+`0` on German (QWERTZ) keyboards or `Shift`+`-` on Japanese (JIS) layouts, while keeping `+`/`=` zooming fully functional on US/ANSI keyboards.
- **Arrow key conflicts in image overlays:** Pressing arrow keys while a floating image is active now exclusively moves the image instead of simultaneously triggering page or gallery navigation.
- **Stacking order of inline images:** Fixed an issue where modified inline images punched through page headers, search bars, and autocomplete dropdowns. Inline images now use a dynamic, capped stacking range, guaranteeing that the most recently manipulated image stays above adjacent grid tiles while strictly remaining beneath search inputs and navigation overlays.

## [2.1.0] - 2026-10-12
### Added
- **Update notice:** After a minor or major update, a dismissible banner with a link to this changelog now appears on the settings page, and the toolbar icon shows a badge until the settings are opened. The changelog tab now opens automatically on fresh installs only.
- **CORS fallback for image export:** If the image's server blocks exporting, the extension now retries the download in the background, so many previously blocked images can be saved.
- **Reset confirmation:** The "Reset" button on the settings page now asks for confirmation before restoring the default settings.
- **Touch and stylus support:** Migrated gesture handling from legacy mouse events to universal pointer events and touch events. This greatly improves interactions on touchscreens, trackpads, and with styluses.
- **Image switcher support:** The main image is edited, the hover image stays untouched. The tile link is blocked for plain clicks while the image is modified and works again after reset.
- **License:** Added the full MPL-2.0 license text (`LICENSE`).

### Improved
- **Overlay image detection:** Added a fallback during target checks, allowing images hidden behind transparent interaction overlays, anchors, or slider buttons to be zoomed directly.
- **Heuristic visual target scoring:** Implemented an intelligent scoring system in the target-detection engine to reliably identify the primary visible image while filtering out zero-dimension, transparent, or hidden overlay layers.
- **Visual stability:** Isolated the adjustment panel using Shadow DOM, preventing websites with aggressive styling from breaking the panel's layout.
- **Code refactoring:** Moved panel components into a dedicated template (`panel.html`) for cleaner architecture and better maintainability.
- **Automatic reset on modal and lightbox transitions:** The adjustment panel now automatically closes and reverts active transformations whenever the page enters a focus mode.
- **Carousel focus loss:** The panel now closes automatically when a slider shifts the active image out of its container.
- **Fullscreen floating mode:** Fullscreen images now always float, preventing layout glitches and collapsing text in surrounding articles.
- **Gallery overlay exclusion:** Introduced a rule-based whitelist for sites with active modal overlays (e.g., Bing Image Search) to ignore out-of-bounds background images, preventing unintended zooming and shortcut triggers on masked content.
- **DOM observer overhead:** The mutation observer for floating images now activates strictly on demand instead of running continuously, reducing idle CPU usage to zero.
- **Gesture event performance:** Deduplicated parallel event handlers during active drag and rotation gestures.
- **Topmost stacking for dragged and modified images:** The most recently manipulated or dragged image is now automatically elevated above all other floating and modified images.
- **Sequential panel reset flow:** Resetting an image via the adjustment panel now immediately shifts active focus and bounding indicators to the next remaining modified image. When all images are reverted, the panel remains focused on the final reset image.
- **Hover detection performance:** Image detection under the cursor now runs at most once per frame and skips images that are not under the pointer, reducing CPU load on image-heavy pages.
- **Panel performance:** An open adjustment panel now performs far fewer style calculations while idle, and its sync loop can no longer run twice in parallel.
- **Settings loading:** Content scripts now read the settings directly from storage, which saves a message round trip to the background script on every page and frame.
- **Context menu:** The menu is now created once and only shown or hidden, instead of being rebuilt on every right click.
- **Touchpad zoom:** Small wheel deltas (e.g. touchpads) now zoom proportionally. Regular mouse wheel steps are unchanged.
- **Image export limits:** Very large exports are scaled down to the browser's canvas limits instead of failing, and errors are shown inside the panel instead of a blocking dialog.
- **Accessibility (reduced motion):** The extension now respects the system-wide "prefers-reduced-motion" setting. UI animations and transitions (like the panel opening or image resetting) are automatically disabled for users who prefer no animations.
- **Localization and size toggle labels:** Streamlined the wording for the reset/native-size toggle across all locales. This accurately reflects the dual-action toggle behavior (layout size vs. native resolution).

### Changed
- **Zoom badge alignment:** Added dynamic Y-offset calculation based on zoom ratio, keeping the badge above the upper edge when downscaling below 100%.
- **Minimum image size limit:** Replaced the relative 5% threshold with a strict absolute minimum width of **20 px**. High-resolution images can now be zoomed out much further while ensuring the element always remains visible and clickable.
- **Modifier clicks open links:** Clicks with `Ctrl`, `Shift`, `Alt` or `Meta` as well as middle clicks are no longer blocked on modified images, so links can still be opened in a new tab or window. Plain clicks stay blocked until the image is reset. This now applies consistently to inline images, floating images and image switchers.
- **Revert on right-click release:** The "Revert images when releasing the right click" option now also works while the adjustment panel is open, and only reverts images that were actually changed by the right click. Plain right clicks no longer reset images modified by shortcuts, dragging or the panel.

### Fixed
- **Panel zoom integration:** Preserved native `Ctrl` zoom and value readouts when the panel is open, deferring floating mode until panel controls are adjusted.
- **Image container lock:** Inactivated original image containers from badge and zoom triggers until the active floating copy is reset.
- **Off-image re-zoom prevention:** Prevented re-triggering right-click + wheel floating zoom when the cursor is positioned outside the active image boundaries.
- **Quick zoom persistence:** Prevented unexpected timeout of quick zoom activity.
- **Quick zoom floating fix:** Prevented Quick Zoom from breaking page layouts on sites with forced inline styles.
- **Panel inline frame:** Corrected bounding and rendering behavior for the custom panel's inline frame.
- **Hovered target priority:** Hovered images now consistently take precedence over open panel selections.
- **Shortcut target recognition:** Fixed shortcuts failing on images inside interactive elements (e.g. gallery buttons).
- **Seamless transition in single image view:** The add-on now perfectly harmonizes with the browser's native zoom (zoom-in / zoom-out).
- **Modal image gestures:** Improved gesture recognition and rotation precision when interacting with images inside complex gallery sliders and lightbox components.
- **Aspect ratio zoom drift:** Fixed inaccurate scale multipliers and badge percentages on images with non-native CSS aspect ratios. Preset actions like "Size x 2.0" and "Size x 0.5" now reliably reach exact target sizes (200% / 50%).
- **Single image view scroll restoration:** When resetting an image in the single-image view, the extension now reliably remembers and restores your exact previous scroll position.
- **Inline click shield:** Prevented native website actions (e.g., galleries) from triggering on modified images by reliably blocking clicks through invisible overlays.
- **Accurate target selection in stacked containers:** Prevented target detection from latching onto underlying low-resolution thumbnails or invisible search overlays instead of the primary rendered image.
- **Multi-image containers:** Tiles that combine several images (e.g. one large and two small images in Bing Image Search) now block their link as long as any of their images is modified, no matter which of the images was changed or clicked.

## [2.0.1] - 2026-09-24
### Fixed
- **Revert images when releasing the right click:** Improved functionality with automatically reverting and releasing images when the right mouse button is released.
- **Single image view:** Fixed edge cases in the single image view (controlling mouse wheel zoom behavior and ensuring stable resets via the custom panel).
- **Dragging:** Optimized image dragging mechanics to prevent unwanted layout jumps.
- **Image frame:** The blue selection and quick zoom frames now align precisely with the actual image bounds.
- **Language adjustments:** Minor corrections and additions to localizations.

## [2.0.0] - 2026-09-21
### Added
- **Interactive custom panel:** Replaced the basic zoom prompt with a sleek, draggable floating UI offering precise sliders and inputs for Zoom, Width, Rotation, Opacity, and Brightness. Launch it instantly on images using the new `P` keyboard shortcut.
- **Image export:** Save your manipulated images (including applied filters, flips, and rotations) directly as a PNG file. Safely catches and warns about server-side CORS restrictions.
- **Image flipping:** Added horizontal and vertical flip controls within the new custom panel.
- **Zoom to cursor:** New setting to zoom directly towards the current mouse pointer position (Floating mode) rather than just scaling from the center.
- **Quick zoom:** Hold `Ctrl` + `Alt` + `Right Click` + `Left Click` and drag the mouse up or down for a seamless, fast scaling experience.
- **Advanced reset (`Shift` + `Esc`):** Safely restore the original state of all images while keeping the custom panel active for further adjustments.
- **New localizations:** Added Korean (ko) and Turkish (tr). The extension is now fully translated into 11 languages.
- **Dark mode support:** The options page now automatically adapts to your system's native dark theme.

### Changed
- **Options page (Firefox):** The settings page now opens in a dedicated, separate tab for better readability and improved design, rather than an embedded pop-up.
- **Single image view improvements:** Fixed edge cases in the single image view, allowing direct mouse wheel zooming without a right-click and enabling smooth dragging after enlargement.
- **Zoom limits:** Enforced a lower zoom limit capping the minimum size at 5% of the original scale and a minimum width of 20 pixels to prevent images from becoming unrecoverably small.
- **Localization:** Expanded all language files to support the new panel UI, tooltips, buttons, etc.

### Fixed
- **Optimizations and performance:** Delivered significant performance boosts during scaling and rotation, plugged memory leaks, and applied various under-the-hood bugfixes.
- **Aggressive CSS overrides:** Fixed issues where zooming out was blocked by website stylesheets (e.g., on real estate or gallery sites).
- **DOM reset reliability:** Completely overhauled the style reset logic. Hard flags are now thoroughly purged in a two-step process, guaranteeing images return to their exact original state without layout artifacts.

## [1.1.2] - 2026-09-09
### Fixed
- **Options page:** Minor adjustment relevant only to the Edge/Chrome version.

## [1.1.1] - 2026-09-09
### Added
- **Support link:** Added a Ko-fi button to the settings page, including a new icon asset.
- **New localizations:** Added Spanish (es), French (fr), Italian (it), Brazilian Portuguese (pt_BR), Simplified Chinese (zh_CN), and Russian (ru).

### Changed
- **Update notice:** The auto-opened changelog tab now links directly to `CHANGELOG.md` instead of the repository homepage, and only opens on fresh installs or minor/major version updates (not on patch releases).

## [1.1.0] - 2026-09-07
### Added
- **Keyboard shortcuts:** Support for zooming (`+`/`-`), moving (Arrow keys), resetting (`0` / `Esc`), and rotating (`R`/`L`).
- **HUD zoom badge:** Modern floating glassmorphism badge displaying the current zoom ratio and rotation angle.
- **Custom zoom:** Added an option to the context menu to enter a specific zoom percentage via a prompt dialog.
- **Domain exclusion:** New settings option to disable the extension on specific websites (e.g., maps, design tools).
- **Chromium support:** Fully compatible with Google Chrome and Microsoft Edge using a Manifest V3 Service Worker.
- **State cleanup:** Spotless DOM state purge when the extension is disabled on a page.

### Changed
- **Freehand rotation:** Upgraded rotation mechanics to use vector-based math for smooth, interactive mouse rotation.
- **Settings UI:** Overhauled the options page with a modular architecture and automatic localized strings (i18n).

### Fixed
- **Accidental clicks:** Prevented unintended link clicks or image opening immediately after dragging or freehand rotation.
- **DOM artifacts:** Fixed an issue where the extension left CSS or hidden elements behind when resetting an image.
- **Context menu errors:** Improved menu creation logic to prevent duplicate ID errors in the background script.

## [1.0.1] - Initial Fork & Modernization
### Added
- Initial fork of the abandoned Firefox add-on *Zoom Image* (v2.7.1) originally created by Amu.
- Re-released under the Mozilla Public License 2.0 (MPL-2.0).
- Replaced outdated PNG raster icons with scalable SVG graphics.
- **Localization:** Added German (de) locale.

### Changed
- **Manifest V3:** Migrated the extension structure to Manifest V3.
- **Vanilla JS rewrite:** Removed the legacy jQuery (3.1.1) dependency entirely in favor of native JavaScript.
- **Memory management:** Refactored DOM element tracking using modern `WeakMap` implementation to attach metadata efficiently.