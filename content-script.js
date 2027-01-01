/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * Original work Copyright (c) Amu (http://crossblade.her.jp/)
 * Modified work Copyright (c) 2026 pscholz
 *
 * Project:    Zoom & Drag
 * Repository: https://github.com/pscholz-src/zoom-and-drag
 */

globalThis.browser = globalThis.browser || globalThis.chrome;

let _logOutput = location.href.includes("zoomdraglog=1");

function d(t, v, level = "debug") {
	if (!_logOutput) return;
	const msg = `[ZoomDrag] ${t}: ${v}`;
	if (level === "warn") console.warn(msg);
	else if (level === "error") console.error(msg);
	else console.debug(msg);
}

d("Log Start", "==========");

const _firstkey = "first";
const _srckey = "source";
const _sizekey = "size";
const _rotkey = "rotate";
const _bgsrckey = "bgsrc";
const _bgsizekey = "bgsize";
const _flipXkey = "flipX";
const _flipYkey = "flipY";
const _pinkey = "pinned";
const _opackey = "opacity";
const _brightkey = "brightness";
const _fxkey = "effects";
const _cropkey = "crop";
const _cropLockKey = "cropLock";
const _pixelkey = "pixel";
const _galleryRootkey = "galleryRoot";
const _outerGalleryRootkey = "outerGalleryRoot";
const _fixedOverlaykey = "fixedOverlay";
const _topLayerRootkey = "topLayerRoot";
const _origRectkey = "origRect";
const _swapSlotkey = "swapSlot";
const _supportsPopoverOpen = Boolean(typeof CSS !== "undefined" && CSS.supports?.("selector(:popover-open)"));
const _popoverOpenSel = _supportsPopoverOpen ? "[popover]:popover-open" : "";
const _scrollSnapGallerySel =
	'[data-testid="ScrollSnap-List"], [data-tracking-click="reco-item-list"] > ul, sn-feed-carousel [class*="carouselContent"]';
const _galleryRootSel =
	`[role="dialog"], [aria-modal="true"], dialog[open], [aria-roledescription="carousel" i], #fullScreenGallery, #detailPage, #main-image-container, #slider.reader-view, #content.reader-view:has(#slider.reader-view), .slick-slider, .listing-carousel, .swiper, swiper-container, .splide, .ux-image-carousel, .carousel--slides, .carousel:has(.carousel__slider), .carousel_container:has(> .carousel_items), .gamehighlight_desktopcarousel, .gamehighlight_desktopcarousel [popover]:has(img, video), .lightbox-inner, cs-responsive-infopane, [data-testid="media-gallery-modal"], [data-testid="cdp-medias-gallery"], [data-testid="lightbox-template"], [data-testid="mg-main-slider"], [data-testid="TeaserHero.Slider"], .EmbedSidecar, .a-slider, .a-carousel-controls, .a-carousel-row, gallery-carousel, [role="presentation"]:has(> div > ul > li[style*="translateX"]), div[class*="bv-rnr__"]:has(> div > ul > li [id^="bv-carousel-media-"]), :is(${_scrollSnapGallerySel}):has(img)`;
const _panelModalMountSel = 'dialog, [aria-modal="true"], [role="dialog"]';
const _modalSimpleSel =
	`[aria-modal="true"], [role="dialog"], dialog[open], [data-testid="lightbox-template"]${_popoverOpenSel ? `, ${_popoverOpenSel}` : ""}`;
const _modalGalleryRootSel =
	'[role="dialog"], [aria-modal="true"], dialog[open], #fullScreenGallery, #detailPage, #slider.reader-view, #content.reader-view:has(#slider.reader-view), .lightbox-inner, [data-testid="media-gallery-modal"], [data-testid="cdp-medias-gallery"], [data-testid="lightbox-template"]';
const _galleryMainSel = '.swiper, .ux-image-carousel, [aria-roledescription="carousel" i], [data-testid="swipe-to-dismiss"], [data-testid="mg-main-slider"], [data-testid="mg-main-slider-modal"], [data-testid="modal-gallery-track"], .gamehighlight_desktopcarousel [popover]:has(img, video)';
const _galleryPrimarySel = '#mainImageWindow, #mainImageViewer, #mainImageRegion, [data-testid="selectedMedia"], #slider.reader-view, .gamehighlight_desktopcarousel [popover]:has(img, video)';
const _galleryThumbSel = '[data-testid="mediaItems"], [data-testid="mg-thumbnail-slider"], [data-testid="mg-thumbnail-slider-modal"], [data-testid="thumbnail-button"], [data-testid="Tweet-User-Avatar"], .a-slider .m-avatar, #ivThumbs';
const _activeSlideCoreSel =
	'.slick-current, .swiper-slide-active, .swiper-slide.slick-active, .splide__slide.is-active, .carousel_container > .carousel_items > .focus, [aria-roledescription="slide" i][aria-current="true"], [aria-roledescription="slide" i][aria-hidden="false"]';
const _activeSlideSel =
	`.slide.current, .mainImage.current, .curimgonview, ${_activeSlideCoreSel}, .a-slider .slider-item.active, :is([data-testid="mg-main-slider"], [data-testid="mg-main-slider-modal"], [data-testid="modal-gallery-track"]) [aria-current="true"]`;
const _inactiveSlideSel =
	'.slick-slide:not(.slick-active), .splide__slide[aria-hidden="true"], .a-slider .slider-item:not(.active), .carousel__list > li[aria-hidden="true"], .carousel__snap-point[aria-hidden="true"], .carousel__slide--hidden, .carousel_container > .carousel_items > :not(.focus), .a-carousel-card[aria-hidden="true"], :is([data-testid="mg-main-slider"], [data-testid="mg-main-slider-modal"]) [aria-current="false"], [data-testid="modal-gallery-track"][data-current-index] [data-testid="modal-gallery-slide"]:not([aria-current="true"]), [aria-roledescription="slide" i][aria-current="false"], [aria-roledescription="slide" i][aria-hidden="true"], [id^="bv-carousel-media-"][aria-hidden="true"]';
const _inactiveOrInertSlideSel = `${_inactiveSlideSel}, [inert]`;
const _imgHostContainerSel = ".imgContainer, .mainContainer, .richImage";
const _nativeZoomHostSel = ".fullscreen, .swiper-slide-zoomed, .swiper-zoom-container, .zoomed-in, .zoomable-in, .ux-image-carousel.zoom";
const _pagePanZoomHostSel = "#main-image-container, .ux-image-carousel-container, .ux-image-carousel, .swiper-zoom-container, .zoomed-in, .zoomable-in";
const _restWrapperSel = ".imgpt, .iusc, .isv-r, a, button, figure, picture";
const _ytVideoPreviewSel = "ytd-video-preview, #video-preview, .ytd-video-preview";

const _zdImgCls = "zdImgCls_b6ig4jvwe";
const _prioritySlideMediaSel =
	`:is(.slide.current, .mainImage.current, .curimgonview) img:not(.${_zdImgCls}), :is(${_activeSlideCoreSel}, .a-slider .slider-item.active, :is([data-testid="mg-main-slider"], [data-testid="mg-main-slider-modal"], [data-testid="modal-gallery-track"]) [aria-current="true"], .carousel--slides .carousel__snap-point:not([aria-hidden="true"]), .a-carousel-card:not([aria-hidden="true"])) :is(img, canvas):not(.${_zdImgCls})`;
const _draggedCls = "zdImgCls_dragged";
const _imgSrcViewCls = "zdImgCls_imgSrcView";
const _floatFrameCls = "zdImgCls_floatFrame";
const _frameExtAttr = "data-zd-frame-ext";
const _pinnedAttr = "data-zd-pinned";
const _hiResAttr = "data-zd-hires";
const _hiResStateAttr = "data-zd-hires-state";

const _rotApplied = new WeakMap();

const RESET_STYLE_PROPS = [
	"left",
	"top",
	"width",
	"height",
	"max-width",
	"max-height",
	"min-width",
	"min-height",
	"transform-origin",
	"object-fit",
	"background-image",
	"background-size",
	"background-position",
	"background-repeat",
	"cursor",
	"flex-shrink",
	"contain",
	"margin",
	"justify-self",
	"align-self",
	"rotate",
	"scale",
	"--zd-neutral-transform"
];

const _zdExImgBaseZ = 2147483640;
const _zdMaxZ = 2147483647;
const _pinGrip = 48;
const _toastDurationMs = 8000;
const _gallerySwitchGraceMs = 700;
const _gallerySwitchGraceStaleFactor = 2;
const _transitionResumeMs = 250;
const _galleryViewRatio = 0.45;
const _galleryResizeRatio = 0.15;
const _openGalleryCacheMs = 100;
const _largestImageMinWidth = 120;
const _largestImageMinHeight = 80;
const _sameImageMinAreaRatio = 0.2;
const _toastSuccessDurationMs = 2500;
const _zdBadgeHoldDelay = 1000;
const _hoverThrottleMs = 100;

const _maxExportSide = 16384;
const _maxExportPixels = 100000000;
const _maxSharpenPixels = 40000000;
const _cropMinPx = 20;
const _targetMinSidePx = 12;
const _dragThresholdPx = 4;
const _randHex = (bytes = 6) =>
	Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");
const _frameToken = _randHex(6);
const _fxDefaults = { contrast: 100, saturate: 100, sepia: 0, hue: 0, blur: 0, sharpen: 0 };
const _fxNumKeys = Object.keys(_fxDefaults);
const _fxRows = [
	{ key: "contrast", fx: "contrast", def: 100, min: 10, max: 200 },
	{ key: "sat", fx: "saturate", def: 100, min: 0, max: 300 },
	{ key: "hue", fx: "hue", def: 0, min: -180, max: 180 },
	{ key: "sepia", fx: "sepia", def: 0, min: 0, max: 100 },
	{ key: "blur", fx: "blur", def: 0, min: 0, max: 2 },
	{ key: "sharp", fx: "sharpen", def: 0, min: 0, max: 100 }
];
const _imageTypeNames = {
	"image/jpeg": "JPEG",
	"image/jpg": "JPEG",
	"image/png": "PNG",
	"image/apng": "APNG",
	"image/webp": "WebP",
	"image/gif": "GIF",
	"image/avif": "AVIF",
	"image/svg+xml": "SVG",
	"image/bmp": "BMP",
	"image/tiff": "TIFF",
	"image/heic": "HEIC",
	"image/x-icon": "ICO",
	"image/vnd.microsoft.icon": "ICO"
};
const _imageTypeExts = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/apng": "png",
	"image/webp": "webp",
	"image/gif": "gif",
	"image/avif": "avif",
	"image/svg+xml": "svg",
	"image/bmp": "bmp",
	"image/tiff": "tif",
	"image/heic": "heic",
	"image/x-icon": "ico",
	"image/vnd.microsoft.icon": "ico"
};
const _imgInfoCache = new Map();
const _imgInfoCacheLimit = 200;
const _imgInfoPending = new Set();
const _exportFormats = {
	png: { mime: "image/png", ext: "png" },
	jpeg: { mime: "image/jpeg", ext: "jpg" },
	webp: { mime: "image/webp", ext: "webp" }
};
const _fetchErrTooLarge = "image-too-large";
const _hiResDataAttrs = [
	"data-orig-file",
	"data-large-file",
	"data-full-url",
	"data-zoom-image",
	"data-large_image",
	"data-hires",
	"data-original"
];
const _hiResLazyAttrs = ["data-src", "data-lazy-src"];
const _hiResUrlRules = [
	{
		hosts: ["upload.wikimedia.org", "thumb.wikimedia.org"],
		path: /^\/(wikipedia\/[^/]+)\/thumb\/([0-9a-f])\/([0-9a-f]{2})\/([^/]+)\/[^/]+$/i,
		to: "https://upload.wikimedia.org/$1/$2/$3/$4"
	}
];

const _frameColorDefault = "#3575dd";
const _pinColorDefault = "#d93025";
const _floatIdleShadow = "0px 0px 4px 0px #666666";
const _noFrameVisual = { outline: "none", shadow: "none" };
const _noFrameVisuals = { idle: _noFrameVisual, hover: _noFrameVisual, panel: _noFrameVisual };

function buildFrameVisuals(color, idleShadow) {
	return {
		idle: { outline: "none", shadow: idleShadow },
		hover: { outline: "none", shadow: `0px 0px 4px 1px ${color}` },
		panel: {
			outline: `2px solid ${ZDShared.hexToRgba(color, 0.5)}`,
			shadow: `0 0 10px ${ZDShared.hexToRgba(color, 0.4)}`
		}
	};
}

let _zoom_dim = 10;
let _zoom_rotd = 15;
let _zoom_rcCancel = 3000;
let _zoom_reverse = false;
let _zoom_bgImg = false;
let _zoom_autoRtn = false;
let _zoom_ctrlRvs = false;
let _zoom_enableCxt = true;
let _zoom_ivpDrag = false;
let _zoom_clickSwap = false;
let _zoom_showZoomBadge = true;
let _zoom_enableKeyShortcuts = true;
let _zoom_frameColor = "#3575dd";
let _zoom_pinColor = "#d93025";
let _zoom_frameOff = false;
let _zoom_pinFrameOff = false;
let _zoom_trackCursor = true;
let _zoom_hiResUpgrade = false;
let _zoom_excludedDomains = "";
let _isExcludedHost = false;
let _topHost = "";

let _endInit = false;
let _settingsLoaded = false;
let _img_element = null;
let _current_element = null;
let _ctx_show = true;
const _accKeyState = { ctrl: false, alt: false };
let _ctxMenuCtrl = null;
let _dragParam = null;
let _dragMoved = false;
let _rotParam = null;
let _zoomParam = null;
let _cancelNextClick = false;
let _midChord = false;
let _clickFunc = null;
let _mdownFunc = null;
let _rclickTimer = null;
let _rightBtnDown = false;
let _rclickHoldTimer = null;
let _singleImgPage = false;
let _lastResetElement = null;
let _savedScrollPos = null;

const _isFirefox = Boolean(browser.runtime?.getURL?.("").startsWith("moz-extension:"));
const _isViewerPage =
	(location.protocol === "moz-extension:" || location.protocol === "chrome-extension:") &&
	location.pathname === "/viewer.html";
const _maxViewerBlobBytes = (_isFirefox ? 100 : 40) * 1024 * 1024;
const _maxViewerDataUrlChars = Math.ceil((_maxViewerBlobBytes * 4) / 3) + 128;

let _hoverTarget = null;
let _hoverCxtState = null;
let _lastMouseX = 0;
let _lastMouseY = 0;
let _hoverTimer = 0;
let _hoverEventData = null;
let _stackMemo = null;
let _blockWheelZoom = false;
let _blockNextEscKeyup = false;

let _isPaused = false;
let _cropModeImg = null;
let _compareState = null;

let _panelShadow = null;
let _panelCleanup = null;
let _panelPrefsSync = null;
let _panelHover = false;
let _panelTemplate = null;
let _panelStyleSheet = null;
let _previewLeaveTarget = null;
let _previewNavGuardTimer = null;
let _previewNavGuardUrl = "";
let _inlineSrcObserver = null;
let _floatFrameVisuals = buildFrameVisuals(_frameColorDefault, _floatIdleShadow);
let _pinFrameVisuals = buildFrameVisuals(_pinColorDefault, `0px 0px 4px 0px ${_pinColorDefault}`);
let _floatFrameObserver = null;
let _floatFrameObserved = null;
let _exImgInertObserver = null;
let _floatingMutationObserver = null;
let _observedFloatShadowRoots = new WeakSet();
let _exImgCheckRafId = 0;
const _maskedFloatDups = new Set();
const _maskedDupState = new WeakMap();
const _recycledLoadWatch = new WeakSet();
let _pinResizeRaf = 0;

let _zdSuppressBadge = false;
let _badgeHoldTimer = null;
let _badgeHoldTarget = null;
let _badgeTimer = null;
let _badgeRemoveTimer = null;
let _swTimer = null;
let _lastFocusAttempt = 0;
let _panelHost = null;
let _panelMountHost = null;
let _dialogMountCache = null;
let _openPopoverCache = null;
let _panelFrame = null;
let _exImgWrapper = null;
let _badgeEl = null;
let _fxFilterSvg = null;
let _srcViewImg = null;
let _srcViewOrig = null;
let _srcViewOrigSrc = "";
let _singlePageWheelHandler = null;
let _stylesInjected = false;
let _stylesInjectPromise = null;
let _stylesFails = 0;
const _stylesMaxFails = 3;

const _floatFrames = new Map();
const elementDataMap = new WeakMap();
const _modifiedElements = new Set();
const _rcModifiedEls = new WeakSet();
const _attachedElements = new WeakSet();
const _lockedSrcMap = new WeakMap();
const _inertOverlayMap = new WeakMap();
const _ownNodes = new WeakSet();
const _fxFilterIds = new Map();
const _lockedCards = new Set();
const _lockedSwHosts = new Set();
const _lockedSwImgs = new Set();
const _lockedSwFrames = new Set();
const _lockedPeImgs = new Set();
const _zoomNeutralEls = new Set();
const _floatingImgs = new WeakSet();
const _lockedPeEls = new Set();
const _lockedOvfEls = new Set();
const _lockedInertEls = new Set();
const _lockedAncVisEls = new Set();
const _hiddenVidEls = new Set();
const _previewVisImgs = new Set();
const _hiddenAnimEls = new Set();
const _hiddenZoomOverlays = new Set();
const _hiddenHoverPopovers = new Set();
const _hoverPopoverOwners = new WeakMap();
const _hoverPopoverSaved = new WeakMap();
const _hiddenSibVisEls = new Set();
const _hiddenOrigBgEls = new Set();
const _hzMainEls = new Set();

const _ownUiShieldEvts = [
	"mousedown",
	"mouseup",
	"pointerdown",
	"pointerup",
	"pointercancel",
	"click",
	"dblclick",
	"auxclick",
	"contextmenu",
	"touchstart",
	"touchend"
];

const _shadowHostTags = new Set([
	"article", "aside", "blockquote", "body", "div", "footer",
	"h1", "h2", "h3", "h4", "h5", "h6", "header", "main", "nav", "p", "section", "span"
]);

function protectOwnUiFromInert(el) {
	if (!el) return null;
	if (el.hasAttribute("inert")) el.removeAttribute("inert");
	const obs = new MutationObserver(() => {
		if (el.hasAttribute("inert")) el.removeAttribute("inert");
	});
	obs.observe(el, { attributes: true, attributeFilter: ["inert"] });
	return obs;
}

const getExImgWrapper = () => (_exImgWrapper?.isConnected ? _exImgWrapper : null);
const getPanelFrame = () => (_panelFrame?.isConnected ? _panelFrame : null);
const getBadgeEl = () => (_badgeEl?.isConnected ? _badgeEl : null);
const getFxFilterSvg = () => (_fxFilterSvg?.isConnected ? _fxFilterSvg : null);
const getSrcViewImg = () => (_srcViewImg?.isConnected ? _srcViewImg : null);
const isOwnFloating = (el) => Boolean(el && _floatingImgs.has(el));
const isOwnSrcView = (el) => Boolean(el && el === _srcViewImg);

function hasOwnedSetEntry(set) {
	if (!set.size) return false;
	for (const el of set) {
		if (el.isConnected) return true;
		set.delete(el);
	}
	return false;
}

function findOwnedLockedCard(el) {
	if (!el || !_lockedCards.size) return null;
	for (let p = el; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType === 1 && _lockedCards.has(p)) return p;
	}
	return null;
}

function findOwnedInertRoot(el) {
	if (!el || !_lockedInertEls.size) return null;
	for (let p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
		if (_lockedInertEls.has(p)) return p;
	}
	return null;
}

function hasOwnedPeImgIn(root) {
	if (!root || !_lockedPeImgs.size) return false;
	for (const el of _lockedPeImgs) {
		if (!el.isConnected) {
			_lockedPeImgs.delete(el);
			continue;
		}
		if (root === el || root.contains(el)) return true;
	}
	return false;
}

function hasOwnedSwLockFor(anchor) {
	if (!anchor || !_lockedSwHosts.size) return false;
	for (const host of _lockedSwHosts) {
		if (!host.isConnected) {
			_lockedSwHosts.delete(host);
			continue;
		}
		if (anchor === host || anchor.contains(host) || host.contains(anchor)) return true;
	}
	return false;
}

function hasOwnedHoverLockIn(card) {
	for (const scope of _hzLockedScopes) {
		if (!scope.isConnected) {
			_hzLockedScopes.delete(scope);
			continue;
		}
		if (card === scope || card.contains(scope)) return true;
	}
	for (const el of _zoomNeutralEls) {
		if (!el.isConnected) {
			_zoomNeutralEls.delete(el);
			continue;
		}
		if (card === el || card.contains(el)) return true;
	}
	return false;
}

function hasActivePanZoomImg(scope) {
	if (!scope || !_lockedPeImgs.size) return false;
	for (const el of _lockedPeImgs) {
		if (!el.isConnected) {
			_lockedPeImgs.delete(el);
			continue;
		}
		if (el.hasAttribute("data-zd-float-hidden") || !scope.contains(el)) continue;
		if (el.hasAttribute("data-zd-origin-lock")) return true;
		const d = getElData(el, _firstkey);
		if (d && (d.scaleX > 1.05 || d.scaleY > 1.05 || Boolean(d.origStyle?.transformOrigin))) return true;
	}
	return false;
}

function setZoomNeutral(el, active) {
	if (!el) return;
	if (active) {
		_zoomNeutralEls.add(el);
		el.setAttribute("data-zd-zoom-neutral", "");
	} else {
		el.removeAttribute("data-zd-zoom-neutral");
		_zoomNeutralEls.delete(el);
	}
}

function hasActiveExtensionState() {
	return (
		_modifiedElements.size > 0 ||
		Boolean(
			_img_element ||
				_dragParam ||
				_rotParam ||
				_zoomParam ||
				_rightBtnDown ||
				_cancelNextClick ||
				_midChord ||
				_swTimer ||
				_previewNavGuardTimer ||
				_inlineSrcObserver ||
				_floatingMutationObserver ||
				getPanelHost() ||
				getExImgWrapper() ||
				getSrcViewImg()
		) ||
		hasOwnedSetEntry(_lockedCards) ||
		hasOwnedSetEntry(_lockedPeImgs) ||
		hasOwnedSetEntry(_lockedSwHosts) ||
		hasOwnedSetEntry(_lockedSwImgs) ||
		_hiddenImgDups.size > 0 ||
		_maskedFloatDups.size > 0 ||
		_hzLockedScopes.size > 0 ||
		_hiddenVidEls.size > 0 ||
		_previewVisImgs.size > 0 ||
		_hiddenAnimEls.size > 0 ||
		_hiddenZoomOverlays.size > 0 ||
		_hiddenHoverPopovers.size > 0
	);
}

function createConstructableStyleSheet(cssText) {
	if (!cssText || typeof CSSStyleSheet !== "function") return null;
	try {
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(cssText);
		return sheet;
	} catch {
		return null;
	}
}

function adoptStyleSheet(target, sheet) {
	if (!target || !sheet || !("adoptedStyleSheets" in target)) return false;
	try {
		const before = target.adoptedStyleSheets.length;
		target.adoptedStyleSheets.push(sheet);
		return target.adoptedStyleSheets.length > before;
	} catch {
		return false;
	}
}

function ensureStylesLoaded() {
	if (_stylesInjected || _isViewerPage) {
		_stylesInjected = true;
		return Promise.resolve(true);
	}
	if (_stylesFails >= _stylesMaxFails) return Promise.resolve(false);
	if (!_stylesInjectPromise) {
		_stylesInjectPromise = browser.runtime
			.sendMessage({ id: "inject-style" })
			.then((res) => {
				if (res?.ok) {
					_stylesInjected = true;
					return true;
				}
				if (
					typeof res?.css === "string" &&
					res.css &&
					_singleImgPage &&
					/^(?:blob|data):/i.test(location.protocol)
				) {
					if (!adoptStyleSheet(document, createConstructableStyleSheet(res.css))) {
						const style = document.createElement("style");
						style.textContent = res.css;
						_ownNodes.add(style);
						(document.head || document.documentElement).appendChild(style);
					}
					_stylesInjected = true;
					return true;
				}
				_stylesFails++;
				return false;
			})
			.catch(() => {
				_stylesFails = _stylesMaxFails;
				return false;
			})
			.finally(() => {
				if (!_stylesInjected) _stylesInjectPromise = null;
			});
	}
	return _stylesInjectPromise;
}

function checkCanMountPanelInDialog(dialog) {
	if (dialog === document.body || dialog === document.documentElement || isOwnElement(dialog)) return false;
	if (dialog.hidden || dialog.hasAttribute("inert") || dialog.closest?.("[inert]")) return false;
	if (!isGalleryRootShown(dialog)) return false;
	const cs = window.getComputedStyle(dialog);
	if (cs.pointerEvents === "none" && !dialog.hasAttribute("data-zd-pe")) return false;
	let isNativeModal = false;
	try {
		isNativeModal = dialog.matches(":modal");
	} catch {}
	const r = dialog.getBoundingClientRect();
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const isLargeModal = r.width >= winW * _galleryViewRatio && r.height >= winH * _galleryViewRatio;
	if (!isNativeModal && !isLargeModal) return false;
	const isFullViewport = r.left <= 2 && r.top <= 2 && r.right >= winW - 2 && r.bottom >= winH - 2;
	const createsFixedCB =
		(cs.transform && cs.transform !== "none") ||
		(cs.perspective && cs.perspective !== "none") ||
		(cs.filter && cs.filter !== "none") ||
		(cs.backdropFilter && cs.backdropFilter !== "none") ||
		/\b(?:paint|layout|strict|content)\b/.test(cs.contain || "") ||
		/\b(?:transform|perspective|filter|backdrop-filter)\b/.test(cs.willChange || "");
	if (createsFixedCB && !isFullViewport) return false;
	if (!isNativeModal && !isFullViewport && (isClippingOverflow(cs.overflowX) || isClippingOverflow(cs.overflowY))) {
		return false;
	}
	return true;
}

function canMountPanelInDialog(dialog) {
	if (!dialog || dialog.nodeType !== 1 || !dialog.isConnected || dialog.getRootNode() !== document) return false;
	if (_dialogMountCache?.has(dialog)) return _dialogMountCache.get(dialog);
	const res = checkCanMountPanelInDialog(dialog);
	if (_dialogMountCache) _dialogMountCache.set(dialog, res);
	return res;
}

function findPanelMountHost(targetEl) {
	const orig = targetEl ? getElData(targetEl, _srckey) || targetEl : null;
	if (!orig || !orig.isConnected) return document.body;
	let best = null;
	for (let p = orig; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1 || p.getRootNode() !== document) continue;
		if (p.matches(_panelModalMountSel) && canMountPanelInDialog(p)) best = p;
	}
	return best || document.body;
}

let _activeForeignTopLayers = new WeakSet();
let _topLayerScrollBound = false;

function getOpenForeignPopovers() {
	if (!_popoverOpenSel) return [];
	if (_openPopoverCache?.list) return _openPopoverCache.list;
	let list = [];
	try {
		list = Array.from(document.querySelectorAll(_popoverOpenSel)).filter((el) => !isOwnElement(el));
	} catch {}
	if (_openPopoverCache) _openPopoverCache.list = list;
	return list;
}

function invalidateOpenPopoverCache() {
	if (_openPopoverCache) _openPopoverCache.list = null;
}

function isNativeTopLayer(el) {
	if (!el || el.nodeType !== 1 || !el.isConnected) return false;
	try {
		if (_supportsPopoverOpen && el.matches(":popover-open")) return true;
	} catch {}
	try {
		if (el.localName === "dialog" && el.matches(":modal")) return true;
	} catch {}
	return false;
}

function isTransparentBg(cs) {
	if (!cs) return true;
	const bg = cs.backgroundColor;
	if (!bg || bg === "transparent") return true;
	const nums = parseBgNums(cs);
	return nums.length === 0 || (nums.length >= 4 && nums[3] < 0.05);
}

function hasBlockingTopLayerChild(root, winW, winH, depth = 0) {
	if (depth > 3) return false;
	for (let ch = root.firstElementChild; ch; ch = ch.nextElementSibling) {
		if (isOwnElement(ch)) continue;
		const r = ch.getBoundingClientRect();
		if (r.width < winW * 0.3 || r.height < winH * 0.3) continue;
		const ccs = window.getComputedStyle(ch);
		if (ccs.display === "none" || ccs.visibility === "hidden" || parseFloat(ccs.opacity) < 0.05) continue;
		if (ccs.pointerEvents !== "none" || !isTransparentBg(ccs) || (ccs.backgroundImage && ccs.backgroundImage !== "none")) {
			return true;
		}
		if (hasBlockingTopLayerChild(ch, winW, winH, depth + 1)) return true;
	}
	return false;
}

function isTransparentPassThroughSurface(el, cs) {
	if (cs.pointerEvents !== "none" || el.hasAttribute("data-zd-pe")) return false;
	if (!isTransparentBg(cs) || (cs.backgroundImage && cs.backgroundImage !== "none")) return false;
	try {
		const bd = window.getComputedStyle(el, "::backdrop");
		if (bd && (!isTransparentBg(bd) || (bd.backgroundImage && bd.backgroundImage !== "none"))) return false;
	} catch {}
	return true;
}

function isPassThroughTopLayer(el) {
	if (!el || el.nodeType !== 1 || !el.isConnected) return false;
	if (el.localName === "dialog") {
		try {
			if (el.matches(":modal")) return false;
		} catch {}
	}
	if (el.getAttribute("role") === "tooltip") return true;
	const cs = window.getComputedStyle(el);
	if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) return true;
	if (!isTransparentPassThroughSurface(el, cs)) return false;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	return !hasBlockingTopLayerChild(el, winW, winH);
}

function isOpenPopoverEl(el) {
	if (!el || el.nodeType !== 1 || !el.isConnected || !el.hasAttribute("popover")) return false;
	if (isNativeTopLayer(el)) return true;
	const cs = window.getComputedStyle(el);
	return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) >= 0.05;
}

function isPassThroughWrapperPopover(el) {
	if (!el || el.nodeType !== 1 || !el.isConnected) return false;
	const cs = window.getComputedStyle(el);
	if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) return false;
	return isTransparentPassThroughSurface(el, cs);
}

function getHoverPopoverCardRect(popover) {
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const isCardRect = (r) =>
		r.width >= 40 && r.height >= 40 && r.width < winW * 0.6 && r.height < winH * 0.8;

	const pRect = popover.getBoundingClientRect();
	if (isCardRect(pRect)) return pRect;
	if (pRect.width >= winW * 0.6 || pRect.height >= winH * 0.8) {
		if (!isPassThroughWrapperPopover(popover)) return null;
	}

	const queue = [];
	for (let ch = popover.firstElementChild; ch; ch = ch.nextElementSibling) {
		if (!isOwnElement(ch)) queue.push({ el: ch, depth: 0 });
	}
	let best = null;
	let bestArea = 0;
	for (let i = 0; i < queue.length; i++) {
		const { el, depth } = queue[i];
		const cs = window.getComputedStyle(el);
		if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) continue;
		const r = el.getBoundingClientRect();
		if (r.width >= winW * 0.6 && r.height >= winH * 0.6 && (cs.pointerEvents !== "none" || !isTransparentBg(cs))) {
			return null;
		}
		if (isCardRect(r) && (cs.pointerEvents !== "none" || !isTransparentBg(cs))) {
			const area = r.width * r.height;
			if (area > bestArea) {
				best = r;
				bestArea = area;
			}
			continue;
		}
		if (depth < 4) {
			for (let ch = el.firstElementChild; ch; ch = ch.nextElementSibling) {
				if (!isOwnElement(ch)) queue.push({ el: ch, depth: depth + 1 });
			}
		}
	}
	return best;
}

function findTileImgForHoverPopover(popover, allowClosed = false) {
	if (!popover || popover.nodeType !== 1 || popover.localName === "dialog" || isOwnElement(popover)) return null;
	if (popover.getAttribute("role") === "tooltip") return null;
	if (!allowClosed) {
		if (!isOpenPopoverEl(popover)) return null;
	} else if (!popover.hasAttribute("popover")) {
		return null;
	}
	const parent = popover.parentElement;
	if (!parent) return null;

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const pRect = !allowClosed ? getHoverPopoverCardRect(popover) : null;
	if (!allowClosed && !pRect) return null;

	const popHref = popover.querySelector("a[href]")?.getAttribute("href") || "";
	let best = null;
	let bestArea = 0;

	const checkCandidate = (img) => {
		if (isOwnElement(img) || isOwnFloating(img) || isSpacerImg(img) || isAnimatedPreviewImg(img) || popover.contains(img)) return;
		const r = img.getBoundingClientRect();
		if (r.width < 20 || r.height < 20) return;
		if (pRect) {
			if (!sameBounds(pRect, r) && !rectsOverlap(pRect, r)) return;
			if (pRect.width > Math.max(r.width * 2.5, r.width + 200)) return;
		} else if (r.width >= winW * 0.6 || r.height >= winH * 0.8) {
			return;
		}
		const cs = window.getComputedStyle(img);
		if (cs.display === "none") return;
		const area = r.width * r.height;
		if (area > bestArea) {
			best = img;
			bestArea = area;
		}
	};

	if (parent !== document.body && parent !== document.documentElement) {
		const isExplicitHoverHost =
			parent.hasAttribute("data-hovered") ||
			parent.getAttribute("data-key") === "hover div" ||
			Boolean(parent.closest(".ImpressionTrackedElement, .SaleSectionCarousel, .carousel__slide"));
		for (const sib of parent.children) {
			if (sib === popover || isOwnElement(sib)) continue;
			const sibHref = sib.matches?.("a[href]")
				? sib.getAttribute("href") || ""
				: sib.querySelector?.("a[href]")?.getAttribute("href") || "";
			const sameHref = Boolean(popHref && sibHref && popHref === sibHref);
			if (!isExplicitHoverHost && !sameHref) continue;

			const imgs = sib.tagName === "IMG" ? [sib] : sib.querySelectorAll ? sib.querySelectorAll("img") : [];
			for (let i = 0; i < imgs.length; i++) checkCandidate(imgs[i]);
		}
		if (best) return best;
	}

	if (pRect && popHref) {
		const imgs = document.getElementsByTagName("img");
		for (let i = 0; i < imgs.length; i++) {
			const img = imgs[i];
			const a = img.closest?.("a[href]");
			if (a && a.getAttribute("href") === popHref) checkCandidate(img);
		}
	}
	return best;
}

function findHoverPreviewPopoverAncestor(node) {
	if (!node || node.nodeType !== 1 || isOwnElement(node)) return null;
	const pop = node.closest?.("[popover]");
	if (!pop || isOwnElement(pop) || !isOpenPopoverEl(pop)) return null;
	return findTileImgForHoverPopover(pop) ? pop : null;
}

function findHoverPreviewPopoverForImg(img) {
	if (!img || !img.isConnected) return null;
	const orig = getElData(img, _srckey) || img;
	let p = orig.parentElement;
	for (let i = 0; i < 8 && p && p !== document.body && p !== document.documentElement; i++, p = p.parentElement) {
		for (let ch = p.firstElementChild; ch; ch = ch.nextElementSibling) {
			if (ch.hasAttribute("popover") && !isOwnElement(ch) && isOpenPopoverEl(ch)) {
				if (findTileImgForHoverPopover(ch) === orig) return ch;
			}
		}
		if (p.matches?.('[role="listitem"], .carousel__slide, .ImpressionTrackedElement, article, li')) break;
	}
	for (const pop of getOpenForeignPopovers()) {
		if (findTileImgForHoverPopover(pop) === orig) return pop;
	}
	return null;
}

function isPointOnHoverPopoverMedia(popover, tileImg, x, y, hitNode = null) {
	const btn = hitNode?.closest?.("button, [role='button']");
	if (btn && popover.contains(btn) && !btn.querySelector("img, video")) {
		const br = btn.getBoundingClientRect();
		if (br.width > 0 && br.width <= 64 && br.height > 0 && br.height <= 64) return false;
	}
	if (inRect(tileImg, x, y)) return true;
	for (const media of popover.querySelectorAll("video, img")) {
		if (isOwnElement(media) || isSpacerImg(media)) continue;
		const r = media.getBoundingClientRect();
		if (r.width >= 40 && r.height >= 40 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
			return true;
		}
	}
	return false;
}

function findTileUnderHoverPopover(x, y, stack) {
	const pointStack = stack || deepElementsFromPoint(x, y);
	let checked = null;
	for (let i = 0; i < pointStack.length; i++) {
		const o = pointStack[i];
		if (!o || o.nodeType !== 1 || isOwnElement(o) || isInsidePanel(o)) continue;
		const pop = o.closest?.("[popover]");
		if (!pop || isOwnElement(pop) || !isOpenPopoverEl(pop)) continue;
		if (checked?.has(pop)) continue;
		(checked ??= new Set()).add(pop);
		const tileImg = findTileImgForHoverPopover(pop);
		if (tileImg && isPointOnHoverPopoverMedia(pop, tileImg, x, y, o)) {
			return tileImg;
		}
	}
	return null;
}

function isHoverPopoverSuppressTarget(orig, forcePanel = false) {
	if (!orig || !orig.isConnected) return false;
	if (_lockedPeImgs.has(orig) || isElementModified(orig) || isLockedOriginal(orig)) return true;
	if (_img_element && isSameImageGroup(_img_element, orig)) {
		if (forcePanel || getPanelHost() || _rotParam || _zoomParam || _dragParam) return true;
	}
	return false;
}

function hideHoverPreviewPopover(pop, owner) {
	if (!pop || isOwnElement(pop)) return;
	if (!_hoverPopoverSaved.has(pop)) {
		_hoverPopoverSaved.set(pop, {
			display: pop.style.getPropertyValue("display"),
			displayPri: pop.style.getPropertyPriority("display"),
			vis: pop.style.getPropertyValue("visibility"),
			visPri: pop.style.getPropertyPriority("visibility"),
			pe: pop.style.getPropertyValue("pointer-events"),
			pePri: pop.style.getPropertyPriority("pointer-events")
		});
	}
	const newlyHidden = !_hiddenHoverPopovers.has(pop);
	_hiddenHoverPopovers.add(pop);
	_hoverPopoverOwners.set(pop, owner);
	pop.style.setProperty("display", "none", "important");
	pop.style.setProperty("visibility", "hidden", "important");
	pop.style.setProperty("pointer-events", "none", "important");
	if (pop.getElementsByTagName) {
		for (const v of pop.getElementsByTagName("video")) {
			try {
				if (!v.paused) v.pause();
			} catch {}
		}
	}
	if (newlyHidden) {
		if (pop.parentElement) dispatchZoomLeave([pop, pop.parentElement]);
		invalidateOpenPopoverCache();
	}
}

function restoreHoverPreviewPopover(pop) {
	if (!pop || !_hiddenHoverPopovers.has(pop)) return;
	_hiddenHoverPopovers.delete(pop);
	_hoverPopoverOwners.delete(pop);
	const saved = _hoverPopoverSaved.get(pop);
	_hoverPopoverSaved.delete(pop);
	if (!saved) return;
	const restoreProp = (prop, val, pri) => {
		if (val) pop.style.setProperty(prop, val, pri);
		else pop.style.removeProperty(prop);
	};
	restoreProp("display", saved.display, saved.displayPri);
	restoreProp("visibility", saved.vis, saved.visPri);
	restoreProp("pointer-events", saved.pe, saved.pePri);
	invalidateOpenPopoverCache();
}

function syncHoverPreviewPopovers(extraTarget = null, forcePanel = false) {
	for (const pop of Array.from(_hiddenHoverPopovers)) {
		const owner = _hoverPopoverOwners.get(pop);
		if (!pop.isConnected || !owner || !isHoverPopoverSuppressTarget(owner, forcePanel)) {
			restoreHoverPreviewPopover(pop);
		}
	}
	const targets = new Set();
	for (const el of _lockedPeImgs) {
		if (el.isConnected) targets.add(el);
	}
	if (_img_element) {
		const activeOrig = getElData(_img_element, _srckey) || _img_element;
		if (activeOrig.isConnected && isHoverPopoverSuppressTarget(activeOrig, forcePanel)) targets.add(activeOrig);
	}
	if (extraTarget) {
		const extraOrig = getElData(extraTarget, _srckey) || extraTarget;
		if (extraOrig.isConnected && isHoverPopoverSuppressTarget(extraOrig, forcePanel)) targets.add(extraOrig);
	}
	for (const orig of targets) {
		const pop = findHoverPreviewPopoverForImg(orig);
		if (pop) hideHoverPreviewPopover(pop, orig);
	}
}

function isBlockingTopLayerOverlay(el) {
	if (!el || el.nodeType !== 1 || !el.isConnected || isOwnElement(el) || !isNativeTopLayer(el)) return false;
	if (el.localName === "dialog") {
		try {
			if (el.matches(":modal")) return true;
		} catch {}
	}
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const r = el.getBoundingClientRect();
	if (r.width < winW * 0.3 || r.height < winH * 0.3) return false;
	return !isPassThroughTopLayer(el) && !findTileImgForHoverPopover(el);
}

function findOpenTopLayerAncestor(el) {
	if (!el || !el.isConnected) return null;
	for (let p = el; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType === 1 && !isOwnElement(p) && isNativeTopLayer(p) && p.getAttribute("role") !== "tooltip") return p;
	}
	return null;
}

function getForeignTopLayerOverlays() {
	const found = [];
	const check = (el) => {
		if (isBlockingTopLayerOverlay(el) && !found.includes(el)) found.push(el);
	};
	getOpenForeignPopovers().forEach(check);
	const dialogs = document.getElementsByTagName("dialog");
	for (let i = 0; i < dialogs.length; i++) check(dialogs[i]);
	return found;
}

function getActiveTopLayerForOwnUi() {
	const activeOrig = _img_element ? getElData(_img_element, _srckey) || _img_element : null;
	if (!activeOrig || !activeOrig.isConnected) return null;
	const anc = findOpenTopLayerAncestor(activeOrig);
	if (anc) return anc;
	const hoverPop = findHoverPreviewPopoverForImg(activeOrig);
	return hoverPop && !_hiddenHoverPopovers.has(hoverPop) ? hoverPop : null;
}

function hasForeignTopLayerOverlay() {
	return getForeignTopLayerOverlays().length > 0 || Boolean(getActiveTopLayerForOwnUi());
}

function syncExImgWrapperTopLayerPos() {
	const exWrapper = getExImgWrapper();
	if (!exWrapper || !isNativeTopLayer(exWrapper)) return;
	exWrapper.style.setProperty("left", `${-window.scrollX}px`, "important");
	exWrapper.style.setProperty("top", `${-window.scrollY}px`, "important");
}

function updateTopLayerScrollListener() {
	const exWrapper = getExImgWrapper();
	const needScroll = Boolean(exWrapper && isNativeTopLayer(exWrapper));
	if (needScroll && !_topLayerScrollBound) {
		window.addEventListener("scroll", syncExImgWrapperTopLayerPos, { passive: true, capture: true });
		_topLayerScrollBound = true;
	} else if (!needScroll && _topLayerScrollBound) {
		window.removeEventListener("scroll", syncExImgWrapperTopLayerPos, { capture: true });
		_topLayerScrollBound = false;
	}
}

function cleanupEmptyExImgWrapper(force = false) {
	const exWrapper = getExImgWrapper();
	if (!exWrapper || exWrapper.children.length > 0) return false;
	if (!force && getPanelHost() && hasForeignTopLayerOverlay()) return false;
	exWrapper.remove();
	_exImgWrapper = null;
	if (_exImgInertObserver) {
		_exImgInertObserver.disconnect();
		_exImgInertObserver = null;
	}
	stopExImgObserver();
	updateTopLayerScrollListener();
	return true;
}

function ensureExImgWrapper() {
	let exImgWrapper = getExImgWrapper();
	if (!exImgWrapper) {
		exImgWrapper = document.createElement("div");
		exImgWrapper.style.cssText =
			"display: block !important; visibility: visible !important; opacity: 1 !important; pointer-events: none !important; position: absolute !important; top: 0 !important; left: 0 !important; right: auto !important; bottom: auto !important; width: 0 !important; height: 0 !important; margin: 0 !important; padding: 0 !important; border: none !important; background: transparent !important; z-index: 2147483640 !important; overflow: visible !important; overflow-anchor: none !important;";
		applyFrameVarsToElement(exImgWrapper);
		_ownNodes.add(exImgWrapper);
		_exImgWrapper = exImgWrapper;
		const stopExProp = (e) => e.stopPropagation();
		_ownUiShieldEvts.forEach((evt) => exImgWrapper.addEventListener(evt, stopExProp));
		document.body.insertBefore(exImgWrapper, getExUiAnchor());
		if (_exImgInertObserver) _exImgInertObserver.disconnect();
		_exImgInertObserver = protectOwnUiFromInert(exImgWrapper);
	} else if (exImgWrapper.hasAttribute("inert")) {
		exImgWrapper.removeAttribute("inert");
	}
	return exImgWrapper;
}

function raisePopoverTop(el, forceReopen = false) {
	if (!el || !el.isConnected || typeof el.showPopover !== "function") return false;
	if (el.getAttribute("popover") !== "manual") el.setAttribute("popover", "manual");
	const prevFocus = el === _panelHost ? getPanelShadow()?.activeElement : null;
	let changed = false;
	try {
		const isOpen = _supportsPopoverOpen && el.matches(":popover-open");
		if (isOpen) {
			if (!forceReopen) return false;
			el.hidePopover();
		}
		el.showPopover();
		changed = true;
	} catch {}
	if (prevFocus && prevFocus.isConnected && getPanelShadow()?.activeElement !== prevFocus) {
		try {
			prevFocus.focus({ preventScroll: true });
		} catch {}
	}
	return changed;
}

function leavePopoverTop(el) {
	if (!el || !el.isConnected) return;
	try {
		if (_supportsPopoverOpen && el.matches(":popover-open")) el.hidePopover();
	} catch {}
	if (el.hasAttribute("popover")) el.removeAttribute("popover");
}

function syncOwnTopLayer(forceReopen = false, preserveEmptyWrapper = false) {
	const foreign = getForeignTopLayerOverlays();
	const activeTopLayer = getActiveTopLayerForOwnUi();
	if (activeTopLayer && !foreign.includes(activeTopLayer)) foreign.push(activeTopLayer);
	const hasNewForeign = foreign.some((el) => !_activeForeignTopLayers.has(el));
	_activeForeignTopLayers = new WeakSet(foreign);

	const panel = getPanelHost();
	const badge = getBadgeEl();
	const frame = getPanelFrame();
	let exWrapper = getExImgWrapper();

	if (foreign.length === 0) {
		const hadTopLayerEx = Boolean(exWrapper && isNativeTopLayer(exWrapper));
		if (hadTopLayerEx) {
			leavePopoverTop(exWrapper);
			exWrapper.style.setProperty("position", "absolute", "important");
			exWrapper.style.setProperty("left", "0", "important");
			exWrapper.style.setProperty("top", "0", "important");
		}
		if (frame && isNativeTopLayer(frame)) leavePopoverTop(frame);
		if (badge && isNativeTopLayer(badge)) leavePopoverTop(badge);
		if (hadTopLayerEx && !preserveEmptyWrapper) cleanupEmptyExImgWrapper(true);
		updateTopLayerScrollListener();
		return;
	}

	if (panel && !exWrapper && document.body) {
		exWrapper = ensureExImgWrapper();
	}

	const needReopenAll = forceReopen || hasNewForeign;
	let lowerChanged = false;

	if (exWrapper) {
		exWrapper.style.setProperty("position", "fixed", "important");
		exWrapper.style.setProperty("left", `${-window.scrollX}px`, "important");
		exWrapper.style.setProperty("top", `${-window.scrollY}px`, "important");
		if (raisePopoverTop(exWrapper, needReopenAll)) lowerChanged = true;
	}
	if (frame) {
		if (raisePopoverTop(frame, needReopenAll || lowerChanged)) lowerChanged = true;
	}
	if (panel) {
		if (raisePopoverTop(panel, needReopenAll || lowerChanged)) lowerChanged = true;
	}
	if (badge) {
		raisePopoverTop(badge, needReopenAll || lowerChanged);
	}
	updateTopLayerScrollListener();
}

function openPanelPopover(panel) {
	if (!panel || !panel.isConnected || typeof panel.showPopover !== "function") return;
	try {
		if (!panel.matches(":popover-open")) panel.showPopover();
	} catch {}
}

function mountPanelIn(panel, host) {
	const targetHost = host || document.body;
	if (!panel || !targetHost) return false;
	const moved = panel.parentNode !== targetHost;
	if (moved) {
		const hadHover = _panelHover;
		targetHost.appendChild(panel);
		if (hadHover && !panel.matches(":hover")) _panelHover = false;
	}
	_panelMountHost = targetHost;
	openPanelPopover(panel);
	syncOwnTopLayer();
	return moved;
}

function syncPanelMountHost(targetEl) {
	const panel = getPanelHost();
	if (!panel || !document.body) return;
	mountPanelIn(panel, findPanelMountHost(targetEl));
}

function getPanelHost() {
	if (!_panelHost) return null;
	if (!_panelHost.isConnected && _panelMountHost && _panelMountHost !== document.body && document.body) {
		mountPanelIn(_panelHost, document.body);
	}
	return _panelHost.isConnected ? _panelHost : null;
}

function getPanelShadow() {
	const host = getPanelHost();
	return host && _panelShadow && _panelShadow.host === host ? _panelShadow : null;
}

function panelHasFocus() {
	const shadow = getPanelShadow();
	return Boolean(shadow && shadow.activeElement);
}

function isPanelHovered() {
	const panel = getPanelHost();
	return Boolean(panel && (_panelHover || panel.matches(":hover")));
}

function destroyPanel() {
	const panel = _panelHost;
	if (!panel) return false;
	const wasConnected = panel.isConnected || Boolean(_panelMountHost && _panelMountHost !== document.body);
	const activeImg = _img_element;
	const activeOrig = activeImg ? getElData(activeImg, _srckey) || activeImg : null;
	if (activeOrig && !isElementModified(activeImg) && !isElementModified(activeOrig)) {
		_galleryBaseline.delete(activeOrig);
	}
	_panelMountHost = null;
	_handOffWait.orig = null;
	if (_panelCleanup) _panelCleanup();
	panel.remove();
	if (_panelHost === panel) _panelHost = null;
	removePanelBorder();
	cleanupEmptyExImgWrapper(true);
	syncHoverPreviewPopovers();
	return wasConnected;
}

const BORDER_PROPS = ["outline-width", "outline-style", "outline-color", "outline-offset", "box-shadow"];
const _borderSaved = new WeakMap();

function isOwnBorderTarget(el) {
	return (
		el === _panelFrame ||
		Boolean(getElData(el, _srckey)) ||
		isOwnFloating(el) ||
		isOwnSrcView(el)
	);
}

function rememberInlineBorder(el) {
	if (!el || _borderSaved.has(el)) return;
	const entries = BORDER_PROPS.map((prop) => ({
		prop,
		value: el.style.getPropertyValue(prop),
		priority: el.style.getPropertyPriority(prop)
	})).filter((entry) => entry.value);
	_borderSaved.set(el, entries);
}

function suppressInlineBorder(el) {
	if (!el) return;
	rememberInlineBorder(el);
	el.style.setProperty("outline", "none", "important");
	el.style.setProperty("box-shadow", "none", "important");
}

function clearBorderStyles(el) {
	if (!el) return;

	if (isOwnBorderTarget(el)) {
		el.style.removeProperty("outline");
		el.style.removeProperty("outline-offset");
		el.style.removeProperty("box-shadow");
	} else if (_borderSaved.has(el)) {
		const entries = _borderSaved.get(el);
		_borderSaved.delete(el);
		el.style.removeProperty("outline");
		el.style.removeProperty("outline-offset");
		el.style.removeProperty("box-shadow");
		for (const { prop, value, priority } of entries) {
			el.style.setProperty(prop, value, priority);
		}
	}

	const floatRec = _floatFrames.get(el);
	if (floatRec) {
		floatRec.panel = false;
		refreshFloatFrameVisual(el);
	}
}

let _resetBatch = null;

function flushResetBatch() {
	const batch = _resetBatch;
	_resetBatch = null;
	if (!batch || !batch.length) return;
	document.documentElement.getBoundingClientRect();
	for (const { el, savedTrans } of batch) {
		if (savedTrans !== null) restoreInlineTransition(el, savedTrans);
		else releaseTransitionLock(el);
	}
}

function resetInlineStyles(el, origStyle = null, includeTransformAndZ = false) {
	if (!el) return;
	const suppressTrans = !el.classList.contains("zdImgCls_animated") && el.isConnected;
	const savedTrans =
		suppressTrans && !_transSuspended.has(el) && !isZdTransitionLock(el) ? captureInlineTransition(el) : null;
	if (suppressTrans) {
		el.style.setProperty("transition", "none", "important");
	}
	const keepUpdatedBg = el.style.getPropertyValue("background-image") !== "none";
	for (const prop of RESET_STYLE_PROPS) {
		if (prop === "background-image" && (!origStyle || keepUpdatedBg)) continue;
		el.style.removeProperty(prop);
	}
	_rotApplied.delete(el);
	if (includeTransformAndZ) {
		el.removeAttribute("data-zd-origin-lock");
		el.style.removeProperty("transform");
		el.style.removeProperty("z-index");
		el.style.removeProperty("object-position");
	}
	if (origStyle) {
		el.style.left = origStyle.left;
		el.style.top = origStyle.top;
		el.style.width = origStyle.width;
		el.style.height = origStyle.height;
		el.style.maxWidth = origStyle.maxWidth;
		el.style.maxHeight = origStyle.maxHeight;
		el.style.minWidth = origStyle.minWidth || "";
		el.style.minHeight = origStyle.minHeight || "";
		el.style.marginTop = origStyle.marginTop || "";
		el.style.marginRight = origStyle.marginRight || "";
		el.style.marginBottom = origStyle.marginBottom || "";
		el.style.marginLeft = origStyle.marginLeft || "";
		el.style.justifySelf = origStyle.justifySelf || "";
		el.style.alignSelf = origStyle.alignSelf || "";
		el.style.transformOrigin = origStyle.transformOrigin || "";
		el.style.objectFit = origStyle.objectFit || "";

		if (origStyle.backgroundImage !== undefined && !keepUpdatedBg) {
			el.style.backgroundImage = origStyle.backgroundImage;
		}
		if (origStyle.backgroundSize !== undefined) {
			el.style.backgroundSize = origStyle.backgroundSize;
		}
		if (origStyle.backgroundPosition) {
			el.style.backgroundPosition = origStyle.backgroundPosition;
		} else {
			if (origStyle.backgroundPositionX !== undefined) {
				el.style.backgroundPositionX = origStyle.backgroundPositionX;
			}
			if (origStyle.backgroundPositionY !== undefined) {
				el.style.backgroundPositionY = origStyle.backgroundPositionY;
			}
		}
		if (origStyle.backgroundRepeat !== undefined) {
			el.style.backgroundRepeat = origStyle.backgroundRepeat;
		}
		if (includeTransformAndZ) {
			let origTransform = origStyle.transform;
			if (
				origTransform &&
				/\bscale\((?!1\b)/.test(origTransform) &&
				el.closest?.(".swiper-zoom-container") &&
				!el.closest(".swiper-slide-zoomed")
			) {
				origTransform = origTransform.replace(/\bscale\([^)]*\)/g, "scale(1)");
			}
			el.style.transform = origTransform;
			if (origStyle.zIndex !== undefined) {
				el.style.zIndex = origStyle.zIndex;
			}
		}
	}
	if (suppressTrans) {
		if (_resetBatch) {
			_resetBatch.push({ el, savedTrans });
			return;
		}
		el.getBoundingClientRect();
		if (savedTrans !== null) restoreInlineTransition(el, savedTrans);
		else releaseTransitionLock(el);
	} else {
		releaseTransitionLock(el);
	}
}

function restoreElementZIndex(el) {
	if (!el) return;
	const data = getElData(el, _firstkey);
	el.style.removeProperty("z-index");
	if (data?.origStyle?.zIndex !== undefined) {
		el.style.zIndex = data.origStyle.zIndex;
	}
}

function shouldUseFloating(el) {
	if (!el) return false;
	const tag = el.tagName ? el.tagName.toUpperCase() : "";
	if (tag === "CANVAS") return false;
	const origElem = getElData(el, _srckey) || el;
	if (isSvgImageElement(origElem) || isVideoPosterElement(origElem)) return true;
	if (_singleImgPage) return !isOwnSrcView(el);
	if (el.classList.contains("fullscreen") || origElem.classList.contains("fullscreen")) return true;
	return _zoom_ctrlRvs ? _accKeyState.ctrl : !_accKeyState.ctrl;
}

const _imeKeyRe = /^Process$|[\u1100-\u11FF\u3000-\u30FF\u3130-\u318F\uAC00-\uD7AF\u4E00-\u9FFF]/;
const _imeCodeKeys = new Map([
	["Digit0", "0"],
	["Numpad0", "0"],
	["NumpadMultiply", "*"],
	["Minus", "-"],
	["Equal", "="]
]);

function getShortcutKey(e) {
	const key = typeof e.key === "string" ? e.key : "";
	if (e.isComposing) return key;
	if (/^[\uFF01-\uFF5E]$/.test(key)) return String.fromCharCode(key.charCodeAt(0) - 0xfee0);
	if (!/^[A-Za-z]$/.test(key) && /^Key[A-Z]$/.test(e.code)) return e.code.slice(3).toLowerCase();

	const imeKey = _imeCodeKeys.get(e.code);
	if (imeKey && _imeKeyRe.test(key) && (!e.shiftKey || e.code === "Equal")) return e.shiftKey ? "+" : imeKey;
	return key;
}

function normalizeRot(deg) {
	let d = deg % 360;
	if (d > 180) d -= 360;
	if (d < -180) d += 360;
	return d;
}

function isZdTransitionLock(el) {
	const prop = "transition-property";
	return el.style.getPropertyValue(prop) === "none" && el.style.getPropertyPriority(prop) === "important";
}

function releaseTransitionLock(el) {
	if (!el) return;
	if (_transSuspended.has(el)) {
		restorePageTransition(el);
		return;
	}
	if (isZdTransitionLock(el)) el.style.removeProperty("transition");
}

const TRANSITION_PROPS = [
	"transition-property",
	"transition-duration",
	"transition-timing-function",
	"transition-delay",
	"transition-behavior"
];

function captureInlineTransition(el) {
	return TRANSITION_PROPS.map((prop) => ({
		prop,
		value: el.style.getPropertyValue(prop),
		priority: el.style.getPropertyPriority(prop)
	})).filter((entry) => entry.value);
}

function restoreInlineTransition(el, entries) {
	el.style.removeProperty("transition");
	for (const { prop, value, priority } of entries) {
		el.style.setProperty(prop, value, priority);
	}
}

const _animCleanFns = new WeakMap();
const _deferredDupRestore = new WeakMap();
const _transSuspended = new WeakMap();

function scheduleDeferredDupRestore(owner, container) {
	if (!owner) return;
	const prev = _deferredDupRestore.get(owner);
	_deferredDupRestore.set(owner, { container: container || prev?.container || null });
}

function flushDeferredDupRestore(owner, force = false) {
	const rec = owner ? _deferredDupRestore.get(owner) : null;
	if (!rec) return;
	_deferredDupRestore.delete(owner);
	if (!force && owner.isConnected && (isElementModified(owner) || owner.hasAttribute("data-zd-float-hidden"))) {
		return;
	}
	restoreSiblingVisibilitiesImmediate(rec.container, owner);
}

function suspendPageTransition(el) {
	let rec = _transSuspended.get(el);
	if (!rec) {
		rec = {
			entries: captureInlineTransition(el),
			timer: 0
		};
		_transSuspended.set(el, rec);
		el.style.setProperty("transition", "none", "important");
	}
	clearTimeout(rec.timer);
	rec.timer = setTimeout(() => restorePageTransition(el), _transitionResumeMs);
}

function restorePageTransition(el) {
	const rec = _transSuspended.get(el);
	if (!rec) return;
	clearTimeout(rec.timer);
	_transSuspended.delete(el);
	if (!isZdTransitionLock(el)) return;
	restoreInlineTransition(el, rec.entries);
}

function enableAnim(el) {
	if (getPanelHost()) {
		disableAnim(el);
		return;
	}
	if (el) {
		ensureStylesLoaded();
		releaseTransitionLock(el);
		const prev = _animCleanFns.get(el);
		if (prev) {
			clearTimeout(prev.timer);
			el.removeEventListener("transitionend", prev.onEnd);
			_animCleanFns.delete(el);
		}
		if (!el.classList.contains("zdImgCls_animated")) {
			el.classList.add("zdImgCls_animated");
		}
		const cleanup = () => {
			const rec = _animCleanFns.get(el);
			if (rec) {
				clearTimeout(rec.timer);
				el.removeEventListener("transitionend", rec.onEnd);
				_animCleanFns.delete(el);
			}
			el.classList.remove("zdImgCls_animated");
			flushDeferredDupRestore(el);
		};
		const onEnd = (e) => {
			if (!e || e.target === el) cleanup();
		};
		const timer = setTimeout(cleanup, 220);
		_animCleanFns.set(el, { timer, onEnd });
		el.addEventListener("transitionend", onEnd);
	}
}

function disableAnim(el) {
	if (el) {
		const rec = _animCleanFns.get(el);
		if (rec) {
			clearTimeout(rec.timer);
			el.removeEventListener("transitionend", rec.onEnd);
			_animCleanFns.delete(el);
		}
		el.classList.remove("zdImgCls_animated");
		flushDeferredDupRestore(el);
		if (isOwnFloating(el) || isOwnSrcView(el)) {
			el.style.setProperty("transition", "none", "important");
		}
	}
}

const _clickHostSel = "a[href], button, [role='link'], [role='button'], [data-action='main-image-click'] > .imgTagWrapper, [data-action='main-image-click']";

function sameBounds(r1, r2, tol = 28) {
	return (
		r1.width > 20 &&
		r1.height > 20 &&
		r2.width > 20 &&
		r2.height > 20 &&
		Math.abs(r1.left - r2.left) <= tol &&
		Math.abs(r1.top - r2.top) <= tol &&
		Math.abs(r1.width - r2.width) <= tol &&
		Math.abs(r1.height - r2.height) <= tol
	);
}

function rectsOverlap(r1, r2) {
	if (r1.width <= 10 || r1.height <= 10 || r2.width <= 10 || r2.height <= 10) return false;
	const xOverlap = Math.max(0, Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left));
	const yOverlap = Math.max(0, Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top));
	const overlapArea = xOverlap * yOverlap;
	const minArea = Math.min(r1.width * r1.height, r2.width * r2.height);
	return overlapArea >= minArea * 0.5;
}

function isFullscreenVideo(el) {
	const fs = document.fullscreenElement;
	return Boolean(fs && el && (fs === el || fs.contains(el) || el.contains(fs)));
}

function isVideoInCoveringOverlay(video, refImg) {
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	for (let p = composedParent(video); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		if (isOwnElement(p) || composedContains(p, refImg)) return false;
		const cs = window.getComputedStyle(p);
		if (cs.pointerEvents === "none") continue;
		if (cs.position === "fixed" || p.matches?.('[role="dialog"], [aria-modal="true"]')) {
			const r = p.getBoundingClientRect();
			if (r.width >= winW * 0.45 && r.height >= winH * 0.45) return true;
		}
	}
	return false;
}

function isPreviewVideoOverlay(node, refImg) {
	if (!node || node.nodeType !== 1) return false;
	let video = node.tagName === "VIDEO" ? node : node.querySelector ? node.querySelector("video") : null;
	if (!video && node.closest) {
		const p = node.closest("[id*='preview' i], [class*='preview' i], [id*='mouseover' i], [class*='mouseover' i]");
		if (p) video = p.querySelector("video") || p;
	}
	if (!video || isFullscreenVideo(video)) return false;
	if (
		video.tagName === "VIDEO" &&
		!isIdleVideo(video) &&
		isVideoStarted(video) &&
		(isPlayerVideo(video) || isEmbeddedPlayerVideo(video))
	) {
		return false;
	}

	const vRect = video.getBoundingClientRect();
	if (vRect.width === 0 || vRect.height === 0) return !refImg;

	if (refImg) {
		if (isVideoInCoveringOverlay(video, refImg)) return false;
		const iRect = refImg.getBoundingClientRect();
		if (sameBounds(vRect, iRect) || rectsOverlap(vRect, iRect)) return true;
	}
	return false;
}

const _previewRootSel =
	"[id*='preview' i], [class*='preview' i], [id*='mouseover' i], [class*='mouseover' i], [id*='player' i], [class*='player' i]";

function findPreviewRoot(video) {
	let root = null;
	for (let p = video.parentElement; p && p !== document.body; p = p.parentElement) {
		if (p.matches(_previewRootSel)) root = p;
	}
	return root || video.parentElement || video;
}

function findPreviewVideos(x, y, stack) {
	const m = _stackMemo;
	if (m && x === m.x && y === m.y && m.previewVideos) return m.previewVideos;
	const found = [];
	const videos = document.getElementsByTagName("video");
	if (!videos.length) {
		if (m && x === m.x && y === m.y) m.previewVideos = found;
		return found;
	}

	const add = (v) => {
		if (!v || isOwnElement(v) || _hiddenImgDups.has(v) || found.includes(v) || isFullscreenVideo(v)) return;
		const r = v.getBoundingClientRect();
		if (r.width < 40 || r.height < 40 || x < r.left || x > r.right || y < r.top || y > r.bottom) return;
		const cs = getComputedStyle(v);
		if (cs.display === "none" || cs.visibility === "hidden") return;
		found.push(v);
	};

	for (let i = 0; i < videos.length; i++) add(videos[i]);
	for (const o of stack || deepElementsFromPoint(x, y)) {
		if (!o || o.nodeType !== 1 || isOwnElement(o) || o.getRootNode() === document) continue;
		if (o.tagName === "VIDEO") {
			add(o);
			continue;
		}
		const p = o.closest ? o.closest(_previewRootSel) : null;
		if (p) add(p.querySelector("video"));
	}
	if (m && x === m.x && y === m.y) m.previewVideos = found;
	return found;
}

function isAnimatedPreviewImg(el) {
	return Boolean(el && el.tagName === "IMG" && !isOwnElement(el) && /\/an_webp\//i.test(el.currentSrc || el.src || ""));
}

function getStaticPreviewSrc(url) {
	return (url || "").replace(/\/an_webp\/([^/]+)\/([a-z0-9]+)_\d+s\.webp.*$/i, "/vi/$1/$2.jpg");
}

function isVideoAncestorVisible(v) {
	for (let p = v; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const pcs = window.getComputedStyle(p);
		if (pcs.display === "none" || (p === v && pcs.visibility === "hidden")) return false;
		if (p !== v && parseFloat(pcs.opacity) < 0.05) return false;
	}
	return true;
}

function isPreviewVideoCoveringImg(v, el, includeHidden = false) {
	if (!v || isOwnElement(v) || isFullscreenVideo(v)) return false;
	const hiddenByUs = _hiddenVidEls.has(v);
	if (hiddenByUs && !includeHidden) return false;
	if (!hiddenByUs) {
		if (_hiddenImgDups.has(v) || isPlayerVideo(v) || (!isIdleVideo(v) && isVideoStarted(v) && isEmbeddedPlayerVideo(v))) return false;
		const vcs = window.getComputedStyle(v);
		if (vcs.display === "none" || vcs.visibility === "hidden") return false;
		if (parseFloat(vcs.opacity) < 0.05 && v.paused && v.currentTime === 0) return false;
		if (!isVideoAncestorVisible(v)) return false;
	}
	const vRect = hiddenByUs ? getVideoLayoutRect(v) : v.getBoundingClientRect();
	if (vRect.width < 20 || vRect.height < 20) return false;
	if (isVideoInCoveringOverlay(v, el)) return false;
	const iRect = getBaseLayoutRect(el);
	return sameBounds(vRect, iRect) || rectsOverlap(vRect, iRect);
}

function hasActivePreviewVideo(el, includeHidden = false, x, y, stack = null) {
	if (!el || !el.isConnected || isOwnElement(el) || isOwnFloating(el)) return false;
	if (includeHidden && _hiddenVidEls.size > 0) {
		for (const v of _hiddenVidEls) {
			if (v.tagName === "VIDEO" && v.isConnected && isPreviewVideoCoveringImg(v, el, true)) return true;
		}
	}
	const r = el.getBoundingClientRect();
	if (r.width < 20 || r.height < 20) return false;
	const px = typeof x === "number" ? x : r.left + r.width / 2;
	const py = typeof y === "number" ? y : r.top + r.height / 2;
	for (const v of findPreviewVideos(px, py, stack)) {
		if (isPreviewVideoCoveringImg(v, el, false)) return true;
	}
	return false;
}

function hasOverlappingPreviewVideo(el) {
	if (!el || el.tagName !== "IMG" || !el.isConnected || isOwnElement(el) || isOwnFloating(el)) return false;
	if (_hiddenVidEls.size > 0) {
		for (const v of _hiddenVidEls) {
			if (v.tagName === "VIDEO" && v.isConnected && isPreviewVideoCoveringImg(v, el, true)) return true;
		}
	}
	const r = getBaseLayoutRect(el);
	if (r.width < 20 || r.height < 20) return false;
	const px = r.left + r.width / 2;
	const py = r.top + r.height / 2;
	return findPreviewVideos(px, py).some((v) => isPreviewVideoOverlay(v, el));
}

function isHiddenForPreviewThumb(cand, video) {
	if (cand.closest?.(_inactiveOrInertSlideSel) || isInactiveSwiperSlide(cand.closest?.(".swiper-slide"))) return true;
	const cRect = cand.getBoundingClientRect();
	const candHiddenVis = window.getComputedStyle(cand).visibility === "hidden";
	for (let p = cand; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const pcs = window.getComputedStyle(p);
		if (pcs.display === "none" || isBackfaceHidden(p, pcs)) return true;
		if (p !== cand && (parseFloat(pcs.opacity) < 0.05 || (candHiddenVis && pcs.visibility === "hidden"))) {
			if (composedContains(p, video) || !sameBounds(p.getBoundingClientRect(), cRect)) return true;
		}
	}
	return !getVisibleRect(cand);
}

function findThumbUnderPreview(x, y, stack) {
	const pointStack = stack || deepElementsFromPoint(x, y);

	for (const o of pointStack) {
		if (!isAnimatedPreviewImg(o)) continue;
		const oRect = o.getBoundingClientRect();
		const scope = o.closest("article, figure, li, ytd-rich-item-renderer, ytd-video-renderer, a") || document;
		const animImgs = scope.querySelectorAll("img");
		for (let i = 0; i < animImgs.length; i++) {
			const cand = animImgs[i];
			if (cand === o || isOwnElement(cand) || isAnimatedPreviewImg(cand) || (!cand.src && !cand.currentSrc)) continue;
			const cRect = cand.getBoundingClientRect();
			if (cRect.width > 20 && cRect.height > 20 && x >= cRect.left && x <= cRect.right && y >= cRect.top && y <= cRect.bottom) {
				if (sameBounds(oRect, cRect) || rectsOverlap(oRect, cRect)) return cand;
			}
		}
	}

	const isUsableThumb = (cand, video) => {
		if (
			isOwnElement(cand) ||
			isOwnFloating(cand) ||
			cand.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(cand) ||
			isAnimatedPreviewImg(cand) ||
			isSpacerImg(cand) ||
			(!cand.src && !cand.currentSrc) ||
			cand.contains(video)
		) {
			return false;
		}
		const cRect = cand.getBoundingClientRect();
		if (cRect.width <= 20 || cRect.height <= 20 || x < cRect.left || x > cRect.right || y < cRect.top || y > cRect.bottom) {
			return false;
		}
		return isPreviewVideoOverlay(video, cand) && !isHiddenForPreviewThumb(cand, video);
	};

	for (const video of findPreviewVideos(x, y, pointStack)) {
		if (isPlayerVideo(video)) continue;
		const vcs = window.getComputedStyle(video);
		if ((parseFloat(vcs.opacity) < 0.05 && video.paused && video.currentTime === 0) || !isVideoAncestorVisible(video)) {
			continue;
		}
		let explicitRoot = null;
		for (let p = video.parentElement; p && p !== document.body; p = p.parentElement) {
			if (p.matches(_previewRootSel)) explicitRoot = p;
		}
		if (!explicitRoot && video.parentElement) {
			for (const cand of video.parentElement.querySelectorAll("img")) {
				if (isUsableThumb(cand, video)) return cand;
			}
		}
		const root = explicitRoot || video.parentElement || video;
		const allImgs = document.querySelectorAll("img");
		let fallbackCand = null;
		for (let i = 0; i < allImgs.length; i++) {
			const cand = allImgs[i];
			if (!isUsableThumb(cand, video)) continue;
			if (!root.contains(cand)) return cand;
			if (!fallbackCand) fallbackCand = cand;
		}
		if (fallbackCand) return fallbackCand;
	}
	return null;
}

function findMediaCardRoot(el) {
	if (!el || !el.parentElement) return null;
	const lightboxRoot = el.closest("hmg-theme, app-image-gallery-lightbox, .lightbox-inner, .storyline-image");
	if (lightboxRoot) return lightboxRoot;

	const data = getElData(el, _firstkey);
	const iRect = el.getBoundingClientRect();
	const baseW = data && data.sw > 0 ? data.sw : iRect.width;
	const baseH = data && data.sh > 0 ? data.sh : iRect.height;
	let card = null;
	let p = el.parentElement;

	for (let i = 0; i < 8 && p && p !== document.body && p !== document.documentElement; i++) {
		if (p.matches(_scrollSnapGallerySel)) break;
		const pRect = p.getBoundingClientRect();
		if (pRect.width > window.innerWidth * 0.85 && pRect.height > window.innerHeight * 0.85) break;
		if (baseH > 0 && pRect.height > baseH * 6) break;

		if (p.matches("article, figure, li, [role='article'], [role='listitem']") || p.tagName.includes("-")) {
			if (p.querySelector(_clickHostSel)) {
				card = p;
				const isLargerThanThumb = baseW > 0 && (pRect.width > baseW * 1.15 || pRect.height > baseH * 1.15);
				const hasMultipleLinks = p.querySelectorAll("a[href]").length >= 2;
				if (
					(isLargerThanThumb || hasMultipleLinks) &&
					(baseW === 0 || (pRect.width <= baseW * 5 && pRect.height <= baseH * 5))
				) {
					break;
				}
			}
		}
		p = p.parentElement;
	}
	return card;
}

function getInertOverlay(root) {
	const cached = _inertOverlayMap.get(root);
	if (cached && cached.isConnected && (!root.isConnected || cached.parentElement === root.parentElement)) {
		return cached;
	}
	return findInertClickOverlay(root);
}

function restoreInertAttr(el) {
	if (!el || !_lockedInertEls.has(el)) return null;
	_lockedInertEls.delete(el);
	const overlay = getInertOverlay(el);
	_inertOverlayMap.delete(el);
	if (el.hasAttribute("data-zd-inert")) {
		el.setAttribute("inert", "");
		el.removeAttribute("data-zd-inert");
	}
	if (!overlay || !_lockedPeEls.has(overlay)) return null;

	const parent = overlay.parentElement;
	const stillUsedByInert =
		parent &&
		Array.from(parent.children).some(
			(sib) => sib !== el && _lockedInertEls.has(sib) && getInertOverlay(sib) === overlay
		);
	if (stillUsedByInert) return null;

	restorePointerEventsAttr(overlay);
	return parent;
}

function restorePointerEventsAttr(el) {
	if (!el) return;
	if (_lockedOvfEls.has(el)) {
		_lockedOvfEls.delete(el);
		if (el.hasAttribute("data-zd-ovf")) {
			const [origX, origY] = (el.getAttribute("data-zd-ovf") || "|").split("|");
			el.style.removeProperty("overflow");
			if (origX) el.style.overflowX = origX;
			if (origY) el.style.overflowY = origY;
			el.removeAttribute("data-zd-ovf");
		}
	}
	if (!_lockedPeEls.has(el)) return;
	_lockedPeEls.delete(el);
	if (!el.hasAttribute("data-zd-pe")) return;
	const origPe = el.getAttribute("data-zd-pe");
	if (origPe === "empty") el.style.removeProperty("pointer-events");
	else el.style.setProperty("pointer-events", origPe, "important");
	el.removeAttribute("data-zd-pe");
}

function releaseLockedCard(card) {
	if (!card || !_lockedCards.has(card)) return;
	_lockedCards.delete(card);
	card.removeAttribute("data-zd-card-lock");
	const focused = document.activeElement;
	if (focused && focused !== document.body && !isOwnElement(focused) && !isEditableTarget(focused) && card.contains(focused)) {
		focused.blur();
	}
	for (const anc of Array.from(_lockedAncVisEls)) {
		if (!anc.isConnected || card.contains(anc)) {
			_lockedAncVisEls.delete(anc);
			if (anc.hasAttribute("data-zd-anc-vis")) {
				const parts = (anc.getAttribute("data-zd-anc-vis") || "|").split("|");
				if (parts[0]) anc.style.opacity = parts[0];
				else anc.style.removeProperty("opacity");
				if (parts[1]) anc.style.visibility = parts[1];
				else anc.style.removeProperty("visibility");
				anc.removeAttribute("data-zd-anc-vis");
			}
		}
	}
	restorePointerEventsAttr(card);
	restoreInertAttr(card);
	for (const el of Array.from(_lockedPeEls)) {
		if (!el.isConnected || card.contains(el)) restorePointerEventsAttr(el);
	}
	for (const el of Array.from(_lockedOvfEls)) {
		if (!el.isConnected || card.contains(el)) restorePointerEventsAttr(el);
	}
	for (const el of Array.from(_lockedInertEls)) {
		if (!el.isConnected || card.contains(el)) restoreInertAttr(el);
	}
}

function restoreHiddenVidWrapper(el) {
	if (!el || !_hiddenVidEls.has(el)) return;
	_hiddenVidEls.delete(el);
	if (!el.hasAttribute("data-zd-vid-hide")) return;
	const parts = (el.getAttribute("data-zd-vid-hide") || "empty|empty").split("|");
	if (parts[0] === "empty") el.style.removeProperty("pointer-events");
	else el.style.pointerEvents = parts[0];
	if (!parts[1] || parts[1] === "empty") el.style.removeProperty("visibility");
	else el.style.visibility = parts[1];
	el.removeAttribute("data-zd-vid-hide");
}

function restoreHiddenVideoPreview(v) {
	if (!v) return;
	if (_hiddenVidEls.has(v)) {
		_hiddenVidEls.delete(v);
		if (v.hasAttribute("data-zd-vid-hide")) {
			const origDisp = v.getAttribute("data-zd-vid-hide");
			if (origDisp === "empty") v.style.removeProperty("display");
			else v.style.display = origDisp;
			v.style.removeProperty("visibility");
			v.removeAttribute("data-zd-vid-hide");
		}
	}
	let p = v.parentElement;
	for (let i = 0; i < 12 && p && p !== document.body; i++) {
		if (_hiddenVidEls.has(p)) restoreHiddenVidWrapper(p);
		p = p.parentElement;
	}
}

function ensurePreviewImgVisible(el) {
	if (!el || !el.isConnected || el.hasAttribute("data-zd-float-hidden") || getElData(el, _srckey)) return;
	if (getOpacityPct(el) !== 100) return;
	if (!_previewVisImgs.has(el)) {
		_previewVisImgs.add(el);
		el.setAttribute("data-zd-preview-vis", `${el.style.opacity || "empty"}|${el.style.visibility || "empty"}`);
	}
	if (el.style.getPropertyValue("opacity") !== "1" || el.style.getPropertyPriority("opacity") !== "important") {
		el.style.setProperty("opacity", "1", "important");
	}
	if (el.style.getPropertyValue("visibility") !== "visible" || el.style.getPropertyPriority("visibility") !== "important") {
		el.style.setProperty("visibility", "visible", "important");
	}
}

function restorePreviewImgVisible(el) {
	if (!el || !_previewVisImgs.has(el)) return;
	_previewVisImgs.delete(el);
	if (!el.hasAttribute("data-zd-preview-vis")) return;
	const parts = (el.getAttribute("data-zd-preview-vis") || "empty|empty").split("|");
	el.removeAttribute("data-zd-preview-vis");
	if (getOpacityPct(el) === 100) {
		if (parts[0] === "empty") el.style.removeProperty("opacity");
		else el.style.opacity = parts[0];
	}
	if (!el.hasAttribute("data-zd-float-hidden")) {
		if (!parts[1] || parts[1] === "empty") el.style.removeProperty("visibility");
		else el.style.visibility = parts[1];
	}
}

function restoreAllVideoPreviews(keepActive = false) {
	for (const el of Array.from(_hiddenAnimEls)) {
		_hiddenAnimEls.delete(el);
		el.removeAttribute("data-zd-anim-hide");
	}
	for (const zc of Array.from(_hiddenZoomOverlays)) {
		restoreHiddenZoomOverlay(zc);
	}
	if (keepActive) {
		syncHoverPreviewPopovers();
	} else {
		for (const pop of Array.from(_hiddenHoverPopovers)) restoreHoverPreviewPopover(pop);
	}
	restoreImgDuplicates(null, keepActive);
	for (const el of Array.from(_hiddenVidEls)) {
		if (el.tagName === "VIDEO") restoreHiddenVideoPreview(el);
	}
	for (const el of Array.from(_hiddenVidEls)) {
		restoreHiddenVidWrapper(el);
	}
	for (const el of Array.from(_previewVisImgs)) {
		if (!keepActive || !el.isConnected || !_lockedPeImgs.has(el) || el.hasAttribute("data-zd-float-hidden")) {
			restorePreviewImgVisible(el);
		}
	}
}

function restoreIdleVideoPreviews() {
	if (hasOwnedSetEntry(_lockedPeImgs)) return;
	if (
		_hiddenImgDups.size > 0 ||
		_hzLockedScopes.size > 0 ||
		_hiddenVidEls.size > 0 ||
		_previewVisImgs.size > 0 ||
		_hiddenAnimEls.size > 0 ||
		_hiddenZoomOverlays.size > 0 ||
		_hiddenHoverPopovers.size > 0
	) {
		restoreAllVideoPreviews(true);
	}
}

const _watchedVideoRoots = new WeakSet();
const _videoWatchTime = new WeakMap();
const _shadowVideoCache = new WeakMap();
const _shadowVideoScanTtlMs = 500;
let _lastVideoInteractionTime = -Infinity;

function composedClosest(el, selector) {
	const seen = new Set();
	const queue = [el];
	for (let i = 0; i < queue.length; i++) {
		const n = queue[i];
		if (!n || seen.has(n)) continue;
		seen.add(n);
		if (n.nodeType === 1 && n.matches?.(selector)) return n;
		if (n.assignedSlot) queue.push(n.assignedSlot);
		const p = composedParent(n);
		if (p) queue.push(p);
	}
	return null;
}

function ensureVideoPlayWatch(sr) {
	if (!sr || _watchedVideoRoots.has(sr)) return;
	_watchedVideoRoots.add(sr);
	sr.addEventListener("play", onPlayerVideoStart, true);
}

function collectVideosDeep(root, outSet = new Set(), seen = new Set(), watch = false) {
	if (!root || seen.has(root)) return outSet;
	seen.add(root);

	if (root.nodeType === 1 && root.tagName === "VIDEO") {
		outSet.add(root);
	}
	const rootSr = root.nodeType === 1 ? getShadowRoot(root) : null;
	if (rootSr) {
		if (watch) ensureVideoPlayWatch(rootSr);
		collectVideosDeep(rootSr, outSet, seen, watch);
	}

	if (root.querySelectorAll) {
		for (const el of root.querySelectorAll("*")) {
			if (el.tagName === "VIDEO") outSet.add(el);
			const sr = getShadowRoot(el);
			if (sr) {
				if (watch) ensureVideoPlayWatch(sr);
				collectVideosDeep(sr, outSet, seen, watch);
			}
		}
	}
	return outSet;
}

function getBaseLayoutRect(el) {
	const r = el.getBoundingClientRect();
	const data = !getElData(el, _srckey) ? getElData(el, _firstkey) : null;
	if (data && data.sw > 0 && data.sh > 0 && isElementModified(el)) {
		const origRect = docRectToViewportRect({ x: data.origSx, y: data.origSy, w: data.sw, h: data.sh });
		if (r.width === 0 || r.height === 0 || rectsOverlap(r, origRect)) return origRect;
		const cx = r.left + r.width / 2;
		const cy = r.top + r.height / 2;
		return {
			left: cx - data.sw / 2,
			top: cy - data.sh / 2,
			right: cx + data.sw / 2,
			bottom: cy + data.sh / 2,
			width: data.sw,
			height: data.sh
		};
	}
	return r;
}

function findPlayerContainerAround(el, ref = null) {
	if (!el || !el.isConnected) return null;
	const baseRect = ref || getBaseLayoutRect(el);
	if (baseRect.width < 20 || baseRect.height < 20) return null;

	const maxW = Math.max(baseRect.width * 2, 120);
	const maxH = Math.max(baseRect.height * 2, 120);
	let root = el;
	let steps = 0;
	for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement && steps < 20; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		steps++;
		const r = p.getBoundingClientRect();
		if (r.width === 0 || r.height === 0) continue;
		if (r.width > maxW || r.height > maxH || !rectsOverlap(r, baseRect)) break;
		root = p;
	}
	return root;
}

function watchPlayerVideos(el) {
	if (!el || !el.isConnected) return;
	const now = performance.now();
	const lastWatch = _videoWatchTime.get(el);
	if (
		lastWatch !== undefined &&
		now - _lastVideoInteractionTime >= _shadowVideoScanTtlMs &&
		now - lastWatch < _shadowVideoScanTtlMs
	) {
		return;
	}
	_videoWatchTime.set(el, now);
	const root = findPlayerContainerAround(el);
	if (!root) return;
	collectVideosDeep(root, new Set(), new Set(), true);
}

function getCandidateVideosForRect(ref, anchorEl = null) {
	const out = new Set(document.getElementsByTagName("video"));
	const now = performance.now();
	const cacheKey = anchorEl?.isConnected ? anchorEl : null;
	const cached = cacheKey ? _shadowVideoCache.get(cacheKey) : null;
	if (
		cached &&
		now - _lastVideoInteractionTime >= _shadowVideoScanTtlMs &&
		now - cached.time < _shadowVideoScanTtlMs
	) {
		let allConnected = true;
		for (const v of cached.videos) {
			if (v.isConnected) out.add(v);
			else allConnected = false;
		}
		if (allConnected) return out;
	}

	const shadowVideos = new Set();
	const seen = new Set();
	if (cacheKey) {
		const container = findPlayerContainerAround(cacheKey, ref);
		if (container) collectVideosDeep(container, shadowVideos, seen, true);
	}

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	if (ref.right > 0 && ref.left < winW && ref.bottom > 0 && ref.top < winH) {
		const cx = Math.min(Math.max((Math.max(ref.left, 0) + Math.min(ref.right, winW)) / 2, 1), winW - 1);
		const cy = Math.min(Math.max((Math.max(ref.top, 0) + Math.min(ref.bottom, winH)) / 2, 1), winH - 1);
		const stack = deepElementsFromPoint(cx, cy);
		const checkedHosts = new Set();
		for (const node of stack) {
			if (!node || node.nodeType !== 1 || isOwnElement(node) || isOwnFloating(node)) continue;
			if (node.tagName === "VIDEO") shadowVideos.add(node);
			let cur = node;
			for (let i = 0; i < 6 && cur; i++) {
				const r = cur.getRootNode?.();
				const host = r instanceof ShadowRoot ? r.host : getShadowRoot(cur) ? cur : null;
				if (!host || host === document.body || host === document.documentElement) break;
				if (!checkedHosts.has(host)) {
					checkedHosts.add(host);
					const hr = host.getBoundingClientRect();
					if (
						hr.width > 0 &&
						hr.height > 0 &&
						hr.width <= Math.max(ref.width * 2, 120) &&
						hr.height <= Math.max(ref.height * 2, 120) &&
						rectsOverlap(hr, ref)
					) {
						collectVideosDeep(host, shadowVideos, seen, true);
					}
				}
				cur = host.parentNode || host.getRootNode?.()?.host || null;
			}
		}
	}

	if (cacheKey) _shadowVideoCache.set(cacheKey, { time: now, videos: Array.from(shadowVideos) });
	for (const v of shadowVideos) out.add(v);
	return out;
}

function isStartedPlayerVideoOverRect(v, ref) {
	if (!isVideoStarted(v) || isDecorativeVideo(v) || isIdleVideo(v)) return false;
	if (isActiveVideoPosterTarget(v)) {
		if (v.paused || (isHoverAutoplayPosterVideo(v) && performance.now() - _lastVideoInteractionTime >= 600)) {
			return false;
		}
	} else if (!isPlayerVideo(v) && !isEmbeddedPlayerVideo(v)) {
		return false;
	}
	const r = getVideoLayoutRect(v);
	return r.width >= ref.width * 0.5 && r.height >= ref.height * 0.5 && rectsOverlap(r, ref);
}

function hasStartedVideoOverDocRect(docRect, anchorEl = null) {
	if (!docRect) return false;
	const ref = docRectToViewportRect(docRect);
	for (const v of getCandidateVideosForRect(ref, anchorEl)) {
		if (isStartedPlayerVideoOverRect(v, ref)) return true;
	}
	return false;
}

function doesVideoOverlapLockedCard(v, curr, card) {
	if (!curr || !curr.isConnected) return false;
	if (card && composedContains(card, v)) return true;

	const baseRect = getBaseLayoutRect(curr);
	const visRect = getVisibleRect(curr);
	let cRect = baseRect;
	if (visRect) {
		const left = Math.max(baseRect.left, visRect.left);
		const top = Math.max(baseRect.top, visRect.top);
		const right = Math.min(baseRect.right, visRect.right);
		const bottom = Math.min(baseRect.bottom, visRect.bottom);
		if (right > left && bottom > top) {
			cRect = { left, top, right, bottom, width: right - left, height: bottom - top };
		} else {
			return false;
		}
	}
	const thumbBox = curr.closest("a[href], picture, figure") || curr.parentElement;
	let tRect = thumbBox ? getVisibleRect(thumbBox) || thumbBox.getBoundingClientRect() : cRect;
	if (
		tRect !== cRect &&
		baseRect.width > 0 &&
		baseRect.height > 0 &&
		(tRect.width > Math.max(baseRect.width * 2, baseRect.width + 64) ||
			tRect.height > Math.max(baseRect.height * 2, baseRect.height + 64))
	) {
		tRect = cRect;
	}

	const probeRect = getVideoLayoutRect(v);
	if (probeRect.width === 0 || probeRect.height === 0) return false;
	return sameBounds(probeRect, cRect) || sameBounds(probeRect, tRect) || rectsOverlap(probeRect, tRect);
}

function hasRecentPlayerStart(galleryRoot, docRect) {
	if (!_playingFrames.size) return false;
	const now = performance.now();
	const ref = docRect ? docRectToViewportRect(docRect) : null;
	for (const [frame, info] of _playingFrames) {
		if (now - info.startedAt > _playerSignalTtlMs || !frame.isConnected) {
			_playingFrames.delete(frame);
			continue;
		}
		if (info.exact && galleryRoot && composedContains(galleryRoot, frame)) return true;
		if (ref && rectsOverlap(frame.getBoundingClientRect(), ref)) return true;
	}
	return false;
}

function hasPlayerOverDocRect(docRect, galleryRoot = null, anchorEl = null) {
	if (hasRecentPlayerStart(galleryRoot, docRect)) return true;
	if (!docRect) return false;
	const ref = docRectToViewportRect(docRect);
	const isTakeover = (el) => {
		if (isOwnElement(el)) return false;
		const r = el.getBoundingClientRect();
		if (r.width < ref.width * 0.5 || r.height < ref.height * 0.5 || !rectsOverlap(r, ref)) return false;
		const cs = window.getComputedStyle(el);
		return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) >= 0.05;
	};
	for (const frame of document.getElementsByTagName("iframe")) {
		if (isTakeover(frame)) return true;
	}
	for (const v of getCandidateVideosForRect(ref, anchorEl)) {
		if (isStartedPlayerVideoOverRect(v, ref)) return true;
	}
	return false;
}

function isCoveredByStartedPlayer(img, origRect = null) {
	if (!img) return false;
	const rect = origRect || (img.isConnected && getNonZeroDocRect(img));
	if (rect && hasStartedVideoOverDocRect(rect, img)) return true;
	if (!img.isConnected) return false;
	const card = findOwnedLockedCard(img);
	for (const v of document.getElementsByTagName("video")) {
		if (isPlayerVideo(v) && !isIdleVideo(v) && doesVideoOverlapLockedCard(v, img, card)) return true;
	}
	return false;
}

function suppressActivePreviewsForCard(curr, card, scan = null) {
	if (!curr || !curr.isConnected) return;

	if (!curr.hasAttribute("data-zd-float-hidden") && curr.style.visibility === "hidden") {
		curr.style.removeProperty("visibility");
	}

	const videos = scan ? scan.videos : document.getElementsByTagName("video");
	const ytPreviews = scan ? scan.ytPreviews : document.querySelectorAll(_ytVideoPreviewSel);
	if (videos.length === 0 && ytPreviews.length === 0) return;

	const lockedImgs = scan
		? scan.lockedImgs
		: Array.from(_lockedPeImgs).filter((el) => el.isConnected && el.tagName === "IMG");

	let hidForCurr = false;

	for (const v of videos) {
		if (v === curr || isActiveVideoPosterTarget(v)) continue;
		if (isFullscreenVideo(v) || isPlayerCandidate(v)) {
			if (_hiddenVidEls.has(v)) restoreHiddenVideoPreview(v);
			continue;
		}
		const overlapsCurrent = doesVideoOverlapLockedCard(v, curr, card);
		const overlapsAnyLocked =
			overlapsCurrent ||
			lockedImgs.some(
				(img) =>
					img !== curr &&
					_lockedPeImgs.has(img) &&
					doesVideoOverlapLockedCard(v, img, findOwnedLockedCard(img))
			);

		if (overlapsAnyLocked) {
			if (overlapsCurrent) hidForCurr = true;
			try {
				if (!v.paused) v.pause();
			} catch (err) {}
			if (!_hiddenVidEls.has(v)) {
				_hiddenVidEls.add(v);
				v.setAttribute("data-zd-vid-hide", v.style.display || "empty");
			}
			v.style.setProperty("display", "none", "important");
			v.style.setProperty("visibility", "hidden", "important");

			const vRect = getVideoLayoutRect(v);
			let p = v.parentElement;
			for (let i = 0; i < 12 && p && p !== document.body && (!card || !p.contains(card)); i++) {
				const pRect = p.getBoundingClientRect();
				if (pRect.width > window.innerWidth * 0.8 || pRect.height > window.innerHeight * 0.8) break;
				if (
					vRect.width > 0 &&
					vRect.height > 0 &&
					(pRect.width > Math.max(vRect.width * 1.5, vRect.width + 80) ||
						pRect.height > Math.max(vRect.height * 2, vRect.height + 160))
				) {
					break;
				}
				const pBg = window.getComputedStyle(p).backgroundImage;
				if (pBg && pBg !== "none") break;
				if (p.contains(curr)) break;
				if (
					Array.from(p.getElementsByTagName("img")).some(
						(img) => !isOwnElement(img) && !isAnimatedPreviewImg(img) && !isSpacerImg(img)
					)
				) {
					break;
				}
				if (!_hiddenVidEls.has(p)) {
					_hiddenVidEls.add(p);
					p.setAttribute("data-zd-vid-hide", `${p.style.pointerEvents || "empty"}|${p.style.visibility || "empty"}`);
				}
				p.style.setProperty("pointer-events", "none", "important");
				p.style.setProperty("visibility", "hidden", "important");
				p = p.parentElement;
			}
		} else if (_hiddenVidEls.has(v)) {
			restoreHiddenVideoPreview(v);
		}
	}

	ytPreviews.forEach((vp) => {
		const overlapsCurrent = doesVideoOverlapLockedCard(vp, curr, card);
		const overlapsAnyLocked =
			overlapsCurrent ||
			lockedImgs.some(
				(img) =>
					img !== curr &&
					_lockedPeImgs.has(img) &&
					doesVideoOverlapLockedCard(vp, img, findOwnedLockedCard(img))
			);

		if (overlapsAnyLocked) {
			if (overlapsCurrent) hidForCurr = true;
			if (!_hiddenVidEls.has(vp)) {
				_hiddenVidEls.add(vp);
				vp.setAttribute("data-zd-vid-hide", `${vp.style.pointerEvents || "empty"}|${vp.style.visibility || "empty"}`);
			}
			vp.style.setProperty("pointer-events", "none", "important");
			vp.style.setProperty("visibility", "hidden", "important");
		} else if (_hiddenVidEls.has(vp)) {
			restoreHiddenVidWrapper(vp);
		}
	});

	if (hidForCurr) ensurePreviewImgVisible(curr);
}

function suppressAnimatedPreviewsForCard(curr, card, scan = null) {
	if (!curr || !curr.isConnected) return;
	const animImgs = scan ? scan.animImgs : document.querySelectorAll("img[src*='an_webp']");
	if (animImgs.length === 0) return;

	const cRect = getBaseLayoutRect(curr);
	const thumbBox = curr.closest("a[href], picture, figure") || curr.parentElement;
	let tRect = thumbBox ? thumbBox.getBoundingClientRect() : cRect;
	if (
		tRect !== cRect &&
		cRect.width > 0 &&
		cRect.height > 0 &&
		(tRect.width > Math.max(cRect.width * 2, cRect.width + 64) ||
			tRect.height > Math.max(cRect.height * 2, cRect.height + 64))
	) {
		tRect = cRect;
	}

	animImgs.forEach((a) => {
		if (a === curr || isOwnElement(a) || _hiddenAnimEls.has(a)) return;
		const aRect = a.getBoundingClientRect();
		if ((card && card.contains(a)) || sameBounds(aRect, cRect) || sameBounds(aRect, tRect) || rectsOverlap(aRect, tRect)) {
			_hiddenAnimEls.add(a);
			a.setAttribute("data-zd-anim-hide", "");
		}
	});
}

function handleSwappedInlineImage(img) {
	if (!isInlineImageSwapped(img)) return false;
	const isCurrent = img === _img_element;
	resetInlineElement(img);
	if (isCurrent) {
		if (getPanelHost()) {
			if (rebindPanelImage(img)) {
				const activeFrame = getPanelFrame();
				if (
					isInGalleryContext(img) ||
					isPanelHovered() ||
					panelHasFocus() ||
					(activeFrame && activeFrame.style.display !== "none")
				) {
					applyPanelBorder();
				}
			}
		} else {
			setZoom(img, null, true);
		}
	}
	return true;
}

function stopInlineSrcObserver() {
	if (_inlineSrcObserver) {
		_inlineSrcObserver.disconnect();
		_inlineSrcObserver = null;
	}
}

function watchLockedImgSrc(img) {
	if (_isExcludedHost || !img || img.tagName !== "IMG") return;
	if (!_inlineSrcObserver) {
		_inlineSrcObserver = new MutationObserver((records) => {
			let handled = false;
			const seen = new Set();
			for (const rec of records) {
				const t = rec.target;
				if (!t || t.tagName !== "IMG" || seen.has(t)) continue;
				seen.add(t);
				if (_lockedPeImgs.has(t) && handleSwappedInlineImage(t)) handled = true;
			}
			if (handled && _lockedPeImgs.size === 0) stopInlineSrcObserver();
		});
	}
	_inlineSrcObserver.observe(img, { attributes: true, attributeFilter: ["src", "srcset"] });
}

function startPreviewNavGuard() {
	if (_isExcludedHost || _previewNavGuardTimer) return;
	_previewNavGuardUrl = getPageKey();
	_previewNavGuardTimer = setInterval(() => {
		_openPopoverCache = { list: null };
		try {
			if (_isExcludedHost) {
				clearInterval(_previewNavGuardTimer);
				_previewNavGuardTimer = null;
				stopInlineSrcObserver();
				return;
			}
			const lockedEls = Array.from(_lockedPeImgs).filter((el) => {
				if (el.isConnected && el.hasAttribute("data-zd-pe-img")) return true;
				_lockedPeImgs.delete(el);
				return false;
			});
			if (lockedEls.length === 0) {
				restoreAllVideoPreviews(true);
				Array.from(_lockedCards).forEach(releaseLockedCard);
				clearInterval(_previewNavGuardTimer);
				_previewNavGuardTimer = null;
				stopInlineSrcObserver();
				return;
			}
			if (checkNavigationReset()) return;
			removeOrphanedFloats(getPanelHost() ? _img_element : null);
			syncZoomOverlays();
			syncHoverPreviewPopovers();
			enforceHiddenImgDuplicates();
			const scan = {
				lockedImgs: Array.from(lockedEls).filter((el) => el.tagName === "IMG"),
				videos: document.getElementsByTagName("video"),
				ytPreviews: document.querySelectorAll(_ytVideoPreviewSel),
				animImgs: document.querySelectorAll("img[src*='an_webp']")
			};
			lockedEls.forEach((img) => {
				if (img.tagName !== "IMG") {
					const bgCard = findOwnedLockedCard(img);
					suppressActivePreviewsForCard(img, bgCard, scan);
					suppressAnimatedPreviewsForCard(img, bgCard, scan);
					return;
				}
				if (handleSwappedInlineImage(img)) return;
				if (img !== _img_element && isInlineImageSlidAway(img)) {
					resetInlineElement(img);
					return;
				}
				const card = findOwnedLockedCard(img);
				suppressActivePreviewsForCard(img, card, scan);
				suppressAnimatedPreviewsForCard(img, card, scan);
				if (img.hasAttribute("data-zd-hz-main") || img.hasAttribute("data-zd-zoom-neutral")) {
					hideOverlappingImgDuplicates(img);
				}
				if (!img.hasAttribute("data-zd-float-hidden") && isElementModified(img) && !img.style.width) {
					const dt = getElData(img, _firstkey);
					const sz = getElData(img, _sizekey);
					const rt = getElData(img, _rotkey) || 0;
					if (sz && dt && (Math.abs(sz.w - dt.sw) > 2 || Math.abs(sz.h - dt.sh) > 2)) {
						setImageRect(sz, img);
					}
					if (rt) imgRotate(rt, img);
				}
			});
		} finally {
			_openPopoverCache = null;
		}
	}, 200);
}

const _sliderNavSel = [
	'button[aria-controls]',
	'[role="button"][aria-controls]',
	'[aria-label*="slide" i]',
	'[aria-label*="next" i]',
	'[aria-label*="prev" i]',
	'[data-testid*="arrow" i]',
	'[data-testid*="next" i]',
	'[data-testid*="prev" i]',
	'button[data-testid="left-button"]',
	'button[data-testid="right-button"]',
	'button[class*="prevBtn" i]',
	'button[class*="nextBtn" i]',
	'[slot="prevButton"]',
	'[slot="nextButton"]',
	'slot[name="prevButton"]',
	'slot[name="nextButton"]',
	'.content-nav-buttons',
	'.media-navigation button',
	'.media-navigation [role="button"]',
	'.swiper-button-next',
	'.swiper-button-prev',
	'.swiper-pagination-bullet',
	'.slick-next',
	'.slick-prev',
	'.slick-dots button',
	'.listing-carousel-arrow',
	'.dot-pagination-container button',
	'.splide__arrow',
	'.splide-arrow',
	'.splide__pagination__page',
	'.carousel__control',
	'.carousel__playback',
	'.carousel__back-button',
	'.carousel__next-button',
	'.a-carousel-goto-prevpage',
	'.a-carousel-goto-nextpage',
	'.ux-image-carousel-buttons .btn-prev',
	'.ux-image-carousel-buttons .btn-next',
	'[data-mix-operations="leftClickHandler"]',
	'[data-mix-operations="rightClickHandler"]',
	'sn-feed-carousel button[class*="carouselBtn" i]',
	'button[class*="bv-rnr__"].left',
	'button[class*="bv-rnr__"].right',
	'.carousel_container > .arrow',
	'.carousel_container > .carousel_thumbs > div',
	'.gamehighlight_desktopcarousel [data-keepcontrols="true"]'
].join(", ");

const _sliderNavStrictSel =
	'[data-mix-operations="leftClickHandler"], [data-mix-operations="rightClickHandler"], [slot="prevButton"], [slot="nextButton"], slot[name="prevButton"], slot[name="nextButton"], .ux-image-carousel-buttons .btn-prev, .ux-image-carousel-buttons .btn-next, .dot-pagination-container button, sn-feed-carousel button[class*="carouselBtn" i]';

function isSliderNavControl(el) {
	if (!el || el.nodeType !== 1 || isOwnElement(el)) return false;
	const btn = composedClosest(el, _sliderNavSel);
	if (!btn || !(findGalleryRoot(btn) || btn.matches(_sliderNavStrictSel))) return false;
	const hasNavSize = (node) => {
		const r = node.getBoundingClientRect();
		if (!(r.width > 0 && r.height > 0)) return false;
		if (r.width <= 120 && r.height <= 120) return true;
		return (
			r.width <= 120 &&
			node.getAttribute("data-keepcontrols") === "true" &&
			!node.querySelector("img, canvas, video")
		);
	};
	if (hasNavSize(btn)) return true;
	let innerBtn = el !== btn ? composedClosest(el, "button, [role='button']") : null;
	if (!innerBtn && el === btn && btn.matches('slot, [slot="prevButton"], [slot="nextButton"]')) {
		innerBtn =
			(btn.tagName === "SLOT"
				? btn.assignedElements?.({ flatten: true })?.find((n) => n.matches?.("button, [role='button']")) ||
					btn.assignedElements?.({ flatten: true })?.map((n) => n.querySelector?.("button, [role='button']")).find(Boolean)
				: null) || btn.querySelector?.("button, [role='button']");
	}
	return Boolean(innerBtn && innerBtn !== btn && composedContains(btn, innerBtn) && hasNavSize(innerBtn));
}

function hasPeerSibling(node) {
	const parent = node.parentElement;
	if (!parent || !node.classList.length) return false;
	return Array.from(parent.children).some((s) => s !== node && s.tagName === node.tagName && Array.from(node.classList).some((c) => s.classList.contains(c)));
}

function hasDistinctSiblingMedia(sibling, curr, currRect) {
	if (!sibling || sibling.nodeType !== 1 || isOwnElement(sibling)) return false;
	const check = (el) => {
		if (el === curr || isOwnElement(el) || isOwnFloating(el) || isAnimatedPreviewImg(el) || isSpacerImg(el)) return false;
		const isOwnedLocked = el.hasAttribute?.("data-zd-float-hidden") || isLockedOriginal(el) || _lockedPeImgs.has(el);
		const r = el.getBoundingClientRect();
		if (r.width < 20 || r.height < 20) return false;
		if (!isOwnedLocked) {
			if (el.closest?.(_inactiveOrInertSlideSel) || isInactiveSwiperSlide(el.closest?.(".swiper-slide"))) return false;
			for (let p = el; p && p !== sibling.parentElement; p = p.parentElement) {
				if (p.getAttribute("aria-hidden") === "true" && !isDecorativeAriaHiddenWrapper(p)) return false;
				const pcs = window.getComputedStyle(p);
				if (pcs.display === "none" || (p === el && pcs.visibility === "hidden") || parseFloat(pcs.opacity) < 0.05) {
					return false;
				}
			}
			if (!getVisibleRect(el)) return false;
		}
		return currRect.width < 20 || currRect.height < 20 || !rectsOverlap(r, currRect);
	};
	if ((sibling.tagName === "IMG" || sibling.tagName === "CANVAS" || Boolean(extractBgUrl(sibling))) && check(sibling)) return true;
	if (sibling.querySelectorAll) {
		const media = sibling.querySelectorAll("img, canvas");
		for (let i = 0; i < media.length; i++) {
			if (check(media[i])) return true;
		}
	}
	return false;
}

function lockContainers(curr) {
	if (_isExcludedHost || !curr || curr.tagName === "BODY" || curr.classList.contains("fullscreen") || isInsideVideoPlayer(curr)) return;
	ensureStylesLoaded();
	registerSwitcherImage(curr);

	const inertRoot = curr.closest("[inert]") || findOwnedInertRoot(curr);
	if (inertRoot && (_lockedInertEls.has(inertRoot) || isInertTargetUnderClickOverlay(curr))) {
		const inertOverlay = getInertOverlay(inertRoot);
		if (inertRoot.hasAttribute("inert")) {
			_lockedInertEls.add(inertRoot);
			inertRoot.setAttribute("data-zd-inert", "");
			inertRoot.removeAttribute("inert");
		}
		if (inertOverlay) {
			_inertOverlayMap.set(inertRoot, inertOverlay);
			if (!_lockedPeEls.has(inertOverlay)) {
				_lockedPeEls.add(inertOverlay);
				inertOverlay.setAttribute("data-zd-pe", inertOverlay.style.pointerEvents || "empty");
				inertOverlay.style.setProperty("pointer-events", "none", "important");
			}
		}
	}

	const isFloatHidden = curr.hasAttribute("data-zd-float-hidden");
	const hadPeImg = _lockedPeImgs.has(curr);
	_lockedPeImgs.add(curr);
	if (!hadPeImg) {
		curr.setAttribute("data-zd-pe-img", curr.style.pointerEvents || "empty");
		_lockedSrcMap.set(curr, curr.getAttribute("src") || curr.getAttribute("srcset") || "");
	}
	if (!isFloatHidden && curr.tagName === "IMG") watchLockedImgSrc(curr);
	const desiredPe = isFloatHidden ? "none" : "auto";
	if (curr.style.getPropertyValue("pointer-events") !== desiredPe || curr.style.getPropertyPriority("pointer-events") !== "important") {
		curr.style.setProperty("pointer-events", desiredPe, "important");
	}

	const foundCard = findMediaCardRoot(curr);
	const thumbHost = curr.closest(_clickHostSel);

	const isGalleryItem = Boolean(findGalleryRoot(curr));
	const isBg = Boolean(getElData(curr, _bgsrckey));
	const currRect = getBaseLayoutRect(curr);
	let node = curr;
	let stopAfterTrack = false;
	for (let i = 0; i < 3 && node.parentElement && node.parentElement.tagName !== "BODY"; i++) {
		if (stopAfterTrack) break;
		if (foundCard && node === foundCard) break;
		if (thumbHost && node === thumbHost && (!isBg || i > 0)) break;
		const nodeHasPeer = i > 0 && hasPeerSibling(node);
		if (nodeHasPeer && !isGalleryItem) break;
		if (nodeHasPeer && isGalleryItem) stopAfterTrack = true;
		const p = node.parentElement;
		if (foundCard && p === foundCard) break;
		if (isOwnElement(p) || p.matches(_panelModalMountSel) || p.matches(_modalGalleryRootSel)) break;
		if (isGalleryItem && getShadowRoot(p)) break;
		if (Array.from(p.children).some((s) => s !== node && hasDistinctSiblingMedia(s, curr, currRect))) break;
		if (isBg && !isGalleryItem && !curr.hasAttribute("data-zd-float-hidden") && !_lockedOvfEls.has(p) && !hasPeerSibling(node)) {
			const cs = window.getComputedStyle(p);
			if (cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.overflowY === "hidden") {
				const pRect = p.getBoundingClientRect();
				const fitsCurr =
					pRect.width > 0 &&
					pRect.height > 0 &&
					currRect.width > 0 &&
					currRect.height > 0 &&
					pRect.width <= Math.max(currRect.width * 1.5, currRect.width + 64) &&
					pRect.height <= Math.max(currRect.height * 1.5, currRect.height + 64) &&
					currRect.left >= pRect.left - 8 &&
					currRect.right <= pRect.right + 8 &&
					currRect.top >= pRect.top - 8 &&
					currRect.bottom <= pRect.bottom + 8;
				if (fitsCurr) {
					_lockedOvfEls.add(p);
					p.setAttribute("data-zd-ovf", `${p.style.overflowX}|${p.style.overflowY}`);
					p.style.setProperty("overflow", "visible", "important");
				}
			}
		}
		if (!_lockedPeEls.has(p)) {
			_lockedPeEls.add(p);
			p.setAttribute("data-zd-pe", p.style.pointerEvents || "empty");
			p.style.setProperty("pointer-events", p.matches(_clickHostSel) ? "auto" : "none", "important");
		}
		for (const sibling of p.children) {
			if (sibling !== node && !isOwnElement(sibling) && !_lockedPeEls.has(sibling) && !_hiddenImgDups.has(sibling)) {
				if (isSliderNavControl(sibling)) {
					_lockedPeEls.add(sibling);
					sibling.setAttribute("data-zd-pe", sibling.style.pointerEvents || "empty");
					sibling.style.setProperty("pointer-events", "auto", "important");
					continue;
				}
				_lockedPeEls.add(sibling);
				sibling.setAttribute("data-zd-pe", sibling.style.pointerEvents || "empty");
				sibling.style.setProperty("pointer-events", "none", "important");
				if (sibling.querySelectorAll) {
					sibling.querySelectorAll(_sliderNavSel).forEach((navBtn) => {
						if (isSliderNavControl(navBtn) && !_lockedPeEls.has(navBtn)) {
							_lockedPeEls.add(navBtn);
							navBtn.setAttribute("data-zd-pe", navBtn.style.pointerEvents || "empty");
							navBtn.style.setProperty("pointer-events", "auto", "important");
						}
					});
				}
			}
		}
		node = p;
	}

	const card = foundCard || node;
	if (card && card !== document.body) {
		const wasLocked = _lockedCards.has(card) && card.hasAttribute("data-zd-card-lock");
		_lockedCards.add(card);
		if (!card.hasAttribute("data-zd-card-lock")) card.setAttribute("data-zd-card-lock", "");
		if (card !== curr && card.contains(curr)) {
			for (let anc = curr.parentElement; anc && anc !== card && anc !== document.body; anc = anc.parentElement) {
				if (!_lockedAncVisEls.has(anc)) {
					_lockedAncVisEls.add(anc);
					anc.setAttribute("data-zd-anc-vis", `${anc.style.opacity}|${anc.style.visibility}`);
				}
				if (anc.style.getPropertyValue("opacity") !== "1" || anc.style.getPropertyPriority("opacity") !== "important") {
					anc.style.setProperty("opacity", "1", "important");
				}
				if (anc.style.getPropertyValue("visibility") !== "visible" || anc.style.getPropertyPriority("visibility") !== "important") {
					anc.style.setProperty("visibility", "visible", "important");
				}
			}
		}
		if (!wasLocked) {
			const hostRenderer = card.parentElement && card.parentElement.tagName.includes("-") ? card.parentElement : null;
			const ytPreview = document.querySelector("ytd-video-preview");
			const leaveTargets = [curr, thumbHost, curr.closest("ytd-thumbnail"), card, hostRenderer, ytPreview].filter(Boolean);
			leaveTargets.forEach((t) => {
				t.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, cancelable: true, relatedTarget: document.body }));
				t.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false, cancelable: false, relatedTarget: document.body }));
				t.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, cancelable: true, relatedTarget: document.body }));
				t.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false, cancelable: false, relatedTarget: document.body }));
			});
		}
	}

	suppressActivePreviewsForCard(curr, card);
	suppressAnimatedPreviewsForCard(curr, card);
	syncZoomOverlays(curr);
	syncHoverPreviewPopovers(curr);
	startPreviewNavGuard();
}

function unlockContainers(curr) {
	if (!curr) return;

	restorePreviewImgVisible(curr);
	const wasPeImg = _lockedPeImgs.delete(curr);
	if (wasPeImg && curr.hasAttribute("data-zd-pe-img")) {
		const origPe = curr.getAttribute("data-zd-pe-img");
		if (origPe === "empty") curr.style.removeProperty("pointer-events");
		else curr.style.setProperty("pointer-events", origPe, "important");
		curr.removeAttribute("data-zd-pe-img");
	}
	if (curr.hasAttribute("data-zd-float-hidden")) curr.removeAttribute("data-zd-float-hidden");

	let topParent = curr.parentElement;
	for (let i = 0; i < 4 && topParent && topParent.parentElement && topParent.parentElement.tagName !== "BODY"; i++) {
		topParent = topParent.parentElement;
	}
	if (topParent) {
		restorePointerEventsAttr(topParent);
		for (const el of Array.from(_lockedPeEls)) {
			if (!el.isConnected || el === topParent || topParent.contains(el)) restorePointerEventsAttr(el);
		}
		for (const el of Array.from(_lockedOvfEls)) {
			if (!el.isConnected || el === topParent || topParent.contains(el)) restorePointerEventsAttr(el);
		}
	}

	for (const card of Array.from(_lockedCards)) {
		if ((!card.isConnected || card === curr || card.contains(curr)) && !hasOwnedPeImgIn(card)) {
			releaseLockedCard(card);
		}
	}

	const restoredParents = new Set();
	for (const el of Array.from(_lockedInertEls)) {
		if ((!el.isConnected || el === curr || el.contains(curr)) && !hasOwnedPeImgIn(el)) {
			const restoredParent = restoreInertAttr(el);
			if (restoredParent) restoredParents.add(restoredParent);
		}
	}

	if (!_isExcludedHost && _lockedPeImgs.size > 0) {
		const otherImgs = new Set();
		for (const otherImg of Array.from(_lockedPeImgs)) {
			if (!otherImg.isConnected) {
				_lockedPeImgs.delete(otherImg);
				continue;
			}
			if (otherImg === curr) continue;
			if (topParent && (otherImg === topParent || topParent.contains(otherImg))) {
				otherImgs.add(otherImg);
				continue;
			}
			for (const parent of restoredParents) {
				if (topParent && (topParent === parent || topParent.contains(parent))) continue;
				for (let p = otherImg.parentElement, i = 0; i < 3 && p; i++, p = p.parentElement) {
					if (p === parent) {
						otherImgs.add(otherImg);
						break;
					}
				}
			}
		}
		otherImgs.forEach((otherImg) => lockContainers(otherImg));
	}

	if (!curr.isConnected && !hasOwnedSetEntry(_lockedPeImgs)) {
		Array.from(_lockedPeEls).forEach(restorePointerEventsAttr);
		Array.from(_lockedOvfEls).forEach(restorePointerEventsAttr);
		Array.from(_lockedInertEls).forEach(restoreInertAttr);
	}

	if (!hasOwnedSetEntry(_lockedCards)) {
		restoreAllVideoPreviews(true);
	} else {
		syncZoomOverlays();
		syncHoverPreviewPopovers();
	}
	syncSwitcherPins();
}

function checkIsExcluded(excludedStr) {
	const host = ZDShared.hostFromUrl(location.href);
	return Boolean(host && ZDShared.isExcluded(host, excludedStr)) || Boolean(_topHost && ZDShared.isExcluded(_topHost, excludedStr));
}

function updateExcludedState() {
	const wasExcluded = _isExcludedHost;
	_isExcludedHost = _isPaused || checkIsExcluded(_zoom_excludedDomains);
	if (_isExcludedHost && !wasExcluded) {
		resetAllChanges();
	} else if (!_isExcludedHost && wasExcluded && _singleImgPage && _zoom_ivpDrag && !getSrcViewImg()) {
		singlePageAltImg();
	}
}

function requestPausedState() {
	browser.runtime
		.sendMessage({ id: "get-paused" })
		.then((res) => {
			if (res?.paused !== true || _isPaused) return;
			_isPaused = true;
			updateExcludedState();
		})
		.catch(() => {});
}

function requestTopHost() {
	if (window === window.top) return;

	browser.runtime
		.sendMessage({ id: "get-top-host" })
		.then((res) => {
			if (res?.log === true && !_logOutput) {
				_logOutput = true;
				d("Log Start (iframe)", location.href);
			}
			const host = typeof res?.host === "string" ? res.host : "";
			if (host === _topHost) return;
			_topHost = host;
			updateExcludedState();
		})
		.catch(() => {});
}

const _playerMinWidth = 320;
const _playerMinHeight = 180;
const _playerMinRatio = 0.4;
const _playerFrameRatio = 0.5;
const _playerSignalTtlMs = 2000;
const _playingFrames = new Map();
const _playerExcludeSel =
	"[id*='preview' i], [class*='preview' i], [id*='mouseover' i], [class*='mouseover' i], ytd-video-preview, a[href]";
const _carouselSlideSel = 'li[style*="translateX"]';

function isCarouselSlideVideo(video) {
	return Boolean(video && video.tagName === "VIDEO" && !isOwnElement(video) && video.closest(_carouselSlideSel) && findGalleryRoot(video));
}

function hasSlideVideoPoster(video) {
	const slide = video.closest(_carouselSlideSel);
	if (!slide) return true;
	const vRect = video.getBoundingClientRect();
	for (const img of slide.getElementsByTagName("img")) {
		if (!isOwnElement(img) && rectsOverlap(img.getBoundingClientRect(), vRect)) return true;
	}
	return false;
}

function isStaleNextToPosterlessSlideVideo(orig, galleryRoot) {
	if (!galleryRoot || !galleryRoot.isConnected) return false;
	const r = galleryRoot.getBoundingClientRect();
	if (r.width < 40 || r.height < 40) return false;

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const cx = Math.min(Math.max(r.left + r.width / 2, 1), winW - 1);
	const cy = Math.min(Math.max(r.top + r.height / 2, 1), winH - 1);

	for (const v of document.getElementsByTagName("video")) {
		if (!isCarouselSlideVideo(v) || !inRect(v, cx, cy) || hasSlideVideoPoster(v)) continue;
		const slide = v.closest(_carouselSlideSel);
		if (!orig.isConnected || !slide.contains(orig)) return true;
	}
	return false;
}

function getVideoLayoutRect(video) {
	let r = video.getBoundingClientRect();
	if (r.width > 0 && r.height > 0) return r;
	let steps = 0;
	for (let p = composedParent(video); steps < 6 && p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		steps++;
		const pr = p.getBoundingClientRect();
		if (pr.width > 0 && pr.height > 0) return pr;
	}
	return r;
}

function hasPlayerMinSize(video) {
	const r = getVideoLayoutRect(video);
	if (r.width >= _playerMinWidth && r.height >= _playerMinHeight) return true;
	return r.height > r.width && r.width >= _playerMinHeight && r.height >= _playerMinWidth;
}

function isEmbeddedPlayerVideo(video) {
	if (isOwnElement(video) || isDecorativeVideo(video)) return false;
	if (isFullscreenVideo(video)) return true;
	if (_hiddenVidEls.has(video)) return false;
	if (!hasPlayerMinSize(video) || composedClosest(video, _playerExcludeSel)) return false;
	if (video.muted && !video.controls && findOwnedLockedCard(video)) return false;
	return true;
}

function isLargeVideo(video) {
	if (!hasPlayerMinSize(video)) return false;
	const r = getVideoLayoutRect(video);
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	if (r.width >= _playerMinWidth && r.height >= _playerMinHeight && r.width >= winW * _playerMinRatio) {
		return true;
	}
	return r.height > r.width && r.height >= winH * _playerMinRatio;
}

function isDecorativeVideo(video) {
	return video.loop && video.muted && !video.controls;
}

function isVideoStarted(video) {
	return !video.paused || video.currentTime > 0 || video.played.length > 0;
}

function isIdleVideo(video) {
	if (isFullscreenVideo(video)) return false;
	if (video.ended) return true;
	if (_hiddenImgDups.has(video)) return !isVideoStarted(video);
	if (video.getClientRects().length === 0 || window.getComputedStyle(video).visibility === "hidden") return true;
	let steps = 0;
	for (let p = video; p && steps < 8 && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		steps++;
		if (parseFloat(window.getComputedStyle(p).opacity) < 0.01) return true;
	}
	return false;
}

function isPlayerCandidate(video) {
	if (isOwnElement(video)) return false;
	if (composedClosest(video, "sn-feed")) return true;
	if (!isLargeVideo(video) || isDecorativeVideo(video)) return false;
	return isFullscreenVideo(video) || !composedClosest(video, _playerExcludeSel);
}

function isPlayerVideo(video) {
	return isPlayerCandidate(video) && (isFullscreenVideo(video) || isVideoStarted(video));
}

function findPlayerRoot(video) {
	const feedRoot = composedClosest(video, "sn-feed");
	if (feedRoot) return feedRoot;

	const vRect = getVideoLayoutRect(video);
	let root = video;
	let steps = 0;
	for (let p = composedParent(video); steps < 20 && p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		steps++;
		const pRect = p.getBoundingClientRect();
		if (pRect.width === 0 || pRect.height === 0) {
			root = p;
			continue;
		}
		if (pRect.width > vRect.width * 1.1 || pRect.height > vRect.height * 1.25) break;
		root = p;
	}
	return root;
}

function isInPlayerZone(target) {
	if (target && target.closest && target.closest("sn-feed")) return true;

	const videos = document.getElementsByTagName("video");
	if (!videos.length) return false;

	const inFrame = window !== window.top;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;

	for (let i = 0; i < videos.length; i++) {
		const v = videos[i];
		if (isIdleVideo(v)) continue;
		if (inFrame && !isOwnElement(v) && isLargeVideo(v) && !isDecorativeVideo(v) && (isVideoStarted(v) || isFullscreenVideo(v))) {
			const r = getVideoLayoutRect(v);
			if (r.width * r.height >= winW * winH * _playerFrameRatio) return true;
		}
		if (isPlayerVideo(v) && composedContains(findPlayerRoot(v), target)) return true;
	}
	return false;
}

function onPlayerVideoStart(e) {
	const v = e.target;
	if (!e.isTrusted || _isExcludedHost || !v || v.tagName !== "VIDEO") return;

	const isLocalActive = hasActiveExtensionState();
	if (!isLocalActive && window === window.top) return;

	const isPosterTarget = isActiveVideoPosterTarget(v);
	if (isPosterTarget && isHoverAutoplayPosterVideo(v) && performance.now() - _lastVideoInteractionTime >= 600) {
		pauseHoverPosterVideo(v);
		return;
	}

	const isHiddenDup = _hiddenImgDups.has(v);
	const dupOwner = isHiddenDup ? _imgDupOwners.get(v) || null : null;
	const isFullPlayer = isPlayerVideo(v);
	const isEmbeddedPlayer = !isFullPlayer && isEmbeddedPlayerVideo(v) && isVideoStarted(v);
	if (!isFullPlayer && !isEmbeddedPlayer && !isHiddenDup && !isPosterTarget) return;

	if (!isLocalActive) {
		if (isFullPlayer && window !== window.top) {
			browser.runtime
				.sendMessage({
					id: "player-frame-start",
					token: _frameToken,
					w: Math.round(window.innerWidth || 0),
					h: Math.round(window.innerHeight || 0)
				})
				.catch(() => {});
		}
		return;
	}

	const activeOrig = _img_element ? getElData(_img_element, _srckey) || _img_element : null;
	const firstData = activeOrig ? getElData(activeOrig, _firstkey) : null;
	const activeRect =
		(_img_element && getElData(_img_element, _origRectkey)) ||
		(firstData && firstData.sw > 0 && firstData.sh > 0
			? { x: firstData.origSx, y: firstData.origSy, w: firstData.sw, h: firstData.sh }
			: null);
	const playerRoot = findPlayerRoot(v);
	const isVideoOverImg = (img, docRect = null) => {
		if (!img) return false;
		if (isPosterTarget && isSameImageGroup(img, v)) return true;
		if (dupOwner && isSameImageGroup(img, dupOwner)) return true;
		if (playerRoot && !playerRoot.matches("sn-feed") && composedContains(playerRoot, img)) return true;
		if (doesVideoOverlapLockedCard(v, img, findOwnedLockedCard(img))) return true;
		return Boolean(docRect && isStartedPlayerVideoOverRect(v, docRectToViewportRect(docRect)));
	};
	const overlapsActive = isVideoOverImg(activeOrig, activeRect);
	const exWrapper = getExImgWrapper();
	const overlapsAnyFloat = Boolean(
		exWrapper &&
			Array.from(exWrapper.getElementsByTagName("img")).some((f) =>
				isVideoOverImg(getElData(f, _srckey), getElData(f, _origRectkey))
			)
	);
	const overlapsAnyInline = Array.from(_modifiedElements).some((el) => {
		if (!el || !el.isConnected || getElData(el, _srckey) || isOwnFloating(el) || !isElementModified(el)) {
			return false;
		}
		const d = getElData(el, _firstkey);
		const rect = d && d.sw > 0 && d.sh > 0 ? { x: d.origSx, y: d.origSy, w: d.sw, h: d.sh } : getNonZeroDocRect(el);
		return isVideoOverImg(el, rect);
	});
	if (!isFullPlayer && !overlapsActive && !overlapsAnyFloat && !overlapsAnyInline && !isHiddenDup && !isPosterTarget) return;

	if (window !== window.top) {
		browser.runtime
			.sendMessage({
				id: "player-frame-start",
				token: _frameToken,
				w: Math.round(window.innerWidth || 0),
				h: Math.round(window.innerHeight || 0)
			})
			.catch(() => {});
	}

	if (isFullPlayer && _hiddenVidEls.has(v)) {
		restoreHiddenVideoPreview(v);
	}
	if (isHiddenDup) {
		restoreImgDuplicates(dupOwner);
	}

	const isLockedImgInPlayerZone = (img, docRect = null) =>
		isInPlayerZone(img) ||
		doesVideoOverlapLockedCard(v, img, findOwnedLockedCard(img)) ||
		(img === activeOrig && overlapsActive) ||
		isVideoOverImg(img, docRect);
	resetImagesForPlayer(isLockedImgInPlayerZone, Boolean(findOwnedLockedCard(v)));
}

function onFullscreenChange() {
	const fs = document.fullscreenElement;
	if (_isExcludedHost || !fs || isOwnElement(fs) || !hasActiveExtensionState()) return;
	if (fs.tagName !== "VIDEO" && !fs.querySelector("video")) {
		if (destroyPanel()) setZoom();
		return;
	}

	const isInFullscreen = (img) => fs.contains(img) || img.contains(fs);
	const hasLockedCard = Array.from(_lockedCards).some((c) => c.isConnected && (c === fs || c.contains(fs) || fs.contains(c)));
	resetImagesForPlayer(isInFullscreen, hasLockedCard);
}

function resetImagesForPlayer(isRelated, hasLockedCard) {
	let panelClosed = false;
	const activeImg = _img_element;
	const activeOrig = activeImg ? getElData(activeImg, _srckey) || activeImg : null;
	const activeRelated = Boolean(activeImg && (!activeOrig || !activeOrig.isConnected || isRelated(activeOrig)));
	const resetRelatedTargets = (skipActive = false) => {
		const exWrapper = getExImgWrapper();
		if (exWrapper) {
			for (const f of Array.from(exWrapper.getElementsByTagName("img"))) {
				if (skipActive && isSameImageGroup(f, activeImg)) continue;
				const orig = getElData(f, _srckey);
				if (orig && isRelated(orig, getElData(f, _origRectkey))) {
					removeFloatImage(f, orig);
				}
			}
		}
		for (const el of Array.from(_modifiedElements)) {
			if (!el || !el.isConnected || getElData(el, _srckey) || isOwnFloating(el)) continue;
			if (skipActive && isSameImageGroup(el, activeOrig)) continue;
			if (!isElementModified(el)) continue;
			const d = getElData(el, _firstkey);
			const rect = d && d.sw > 0 && d.sh > 0 ? { x: d.origSx, y: d.origSy, w: d.sw, h: d.sh } : getNonZeroDocRect(el);
			if (isRelated(el, rect)) resetInlineElement(el);
		}
	};
	if (getPanelHost()) {
		if (!activeOrig || !activeOrig.isConnected || isRelated(activeOrig)) {
			panelClosed = destroyPanel();
		} else {
			resetRelatedTargets(true);
			return;
		}
	}

	const lockedImgs = Array.from(_lockedPeImgs).filter((el) => {
		if (el.isConnected && el.hasAttribute("data-zd-pe-img")) return el.tagName === "IMG";
		_lockedPeImgs.delete(el);
		return false;
	});
	if (!hasLockedCard && lockedImgs.length > 0 && !lockedImgs.some((img) => isRelated(img))) {
		resetRelatedTargets(false);
		if (activeRelated) {
			if (activeImg && getElData(activeImg, _srckey) && activeImg.isConnected) removeFloatImage(activeImg, activeOrig);
			else if (activeOrig && isElementModified(activeOrig)) resetInlineElement(activeOrig);
			_hoverTarget = null;
			_current_element = null;
			_img_element = null;
			setZoom();
		} else if (panelClosed) {
			_current_element = null;
			setZoom();
		}
		return;
	}

	restoreOriginalDOM(false);
	_hoverTarget = null;
	_current_element = null;
	_img_element = null;
	setZoom();
}

const _galleryBaseline = new WeakMap();
let _handOffWait = { orig: null, since: 0 };
let _handOffAdopted = false;
let _handOffGraceUntil = 0;
let _openGalleryCache = { time: -Infinity, roots: [] };

function shouldWaitForHandOff(orig, graceStart = 0) {
	const now = performance.now();
	if (_handOffWait.orig !== orig) {
		_handOffWait = { orig, since: graceStart || now };
		d("Hand-off wait", `grace=${_gallerySwitchGraceMs}ms shared=${Boolean(graceStart)}`);
	}
	return now - _handOffWait.since < _gallerySwitchGraceMs;
}

function isWithinHandOffGrace(orig, graceStart = 0) {
	const since = _handOffWait.orig === orig ? _handOffWait.since : graceStart;
	return !since || performance.now() - since < _gallerySwitchGraceMs;
}

function canHandOffPanelTo(img) {
	if (!img || !img.isConnected) return false;
	if (isElementModified(img)) {
		const r = img.getBoundingClientRect();
		return r.width >= 20 && r.height >= 20;
	}
	return canRebindPanelImage(img);
}

function findHandOffTarget(orig, resolveByRoot, directOnly = false, options = null) {
	const preferBase = options?.preferBase || "";
	const canWait = Boolean(options?.canWait);
	const allowUnrelated = options?.allowUnrelated !== false;
	let visibleFallback = null;
	const getVisibleFallback = () => visibleFallback || (visibleFallback = findVisibleFallbackImages(orig, preferBase, !directOnly));
	const sources = directOnly
		? [["directTarget", resolveByRoot]]
		: [
				["newGallery", () => findActiveImageInNewGallery(orig, preferBase)],
				["openModalGallery", () => findActiveImageInOpenGallery(orig, true, preferBase)],
				["replacementRoot", resolveByRoot ? () => resolveByRoot(false) : null],
				...(allowUnrelated ? [["modifiedImage", () => findModifiedImage(orig), true]] : []),
				["sameImage", () => getVisibleFallback().same],
				...(allowUnrelated
					? [
							["fallbackReplacementRoot", resolveByRoot ? () => resolveByRoot(true) : null, false, true],
							["openGallery", () => findActiveImageInOpenGallery(orig, false, preferBase), false, true],
							["largestImage", () => getVisibleFallback().largest, false, true]
						]
					: [])
			];
	const exWrapper = getExImgWrapper();
	const prevDisplay = exWrapper ? exWrapper.style.getPropertyValue("display") : "";
	const prevPriority = exWrapper ? exWrapper.style.getPropertyPriority("display") : "";
	const restoreDisplay = () => {
		if (!exWrapper) return;
		if (prevDisplay) exWrapper.style.setProperty("display", prevDisplay, prevPriority);
		else exWrapper.style.removeProperty("display");
	};
	const lockedPe = Array.from(_lockedPeEls).filter(
		(el) => el.isConnected && el.hasAttribute("data-zd-pe") && el.style.getPropertyValue("pointer-events") === "none"
	);
	const savedPe = lockedPe.map((el) => [
		el,
		el.style.getPropertyValue("pointer-events"),
		el.style.getPropertyPriority("pointer-events")
	]);
	try {
		for (const el of lockedPe) {
			const origPe = el.getAttribute("data-zd-pe");
			if (origPe && origPe !== "empty") el.style.setProperty("pointer-events", origPe);
			else el.style.removeProperty("pointer-events");
		}
		for (const [name, find, showFloats, deferIfPendingSame] of sources) {
			if (exWrapper) {
				if (showFloats) restoreDisplay();
				else exWrapper.style.setProperty("display", "none", "important");
			}
			if (
				deferIfPendingSame &&
				canWait &&
				(getVisibleFallback().hasPendingSame || (name === "largestImage" && Boolean(preferBase)))
			) {
				return null;
			}
			const img = find ? find() : null;
			if (img && img !== orig && canHandOffPanelTo(img)) {
				d("Hand-off target", name);
				return img;
			}
		}
		return null;
	} finally {
		for (const [el, value, priority] of savedPe) {
			if (value) el.style.setProperty("pointer-events", value, priority);
			else el.style.removeProperty("pointer-events");
		}
		restoreDisplay();
	}
}

function isFloatSourceGone(orig) {
	if (!orig || !orig.isConnected) return true;

	const r = orig.getBoundingClientRect();
	if (r.width === 0 && r.height === 0) return true;

	let isDirectParent = true;
	for (let p = composedParent(orig); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const cs = window.getComputedStyle(p);
		if (cs.display === "none" || (isDirectParent && cs.visibility === "hidden") || Number(cs.opacity) === 0) return true;
		isDirectParent = false;
	}
	return false;
}

function handOffPanelTo(nextImg) {
	if (!nextImg || !nextImg.isConnected) return false;
	attachEvent(nextImg);
	const ok = isElementModified(nextImg) ? bindPanelToModifiedImage(nextImg) : rebindPanelImage(nextImg);
	if (ok) {
		_handOffAdopted = true;
		_handOffGraceUntil = performance.now() + _gallerySwitchGraceMs * _gallerySwitchGraceStaleFactor;
		_galleryBaseline.delete(getElData(nextImg, _srckey) || nextImg);
		syncPanelMountHost(nextImg);
		applyPanelBorder();
	}
	return ok;
}

function removeFloatImage(img, orig, keepBaseline = false) {
	destroyFloatFrame(img);
	resetInlineElement(orig, keepBaseline);
	const exWrapper = getExImgWrapper();
	const pnt = img.closest("a");
	if (pnt && exWrapper && pnt.parentNode === exWrapper) pnt.remove();
	else img.remove();
	_modifiedElements.delete(img);
	elementDataMap.delete(img);
	if (!cleanupEmptyExImgWrapper()) {
		syncMaskedFloatDuplicates();
	}
}

const _floatOrphanSince = new WeakMap();
const _floatOrphanDelayMs = 300;

function isHiddenWithinContainer(el, container) {
	if (!el || !container || !el.isConnected) return false;
	for (let p = el; p && p !== container && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		if (p.hidden || window.getComputedStyle(p).display === "none") return true;
	}
	return false;
}

function findSameSlideViewReplacement(orig) {
	if (!orig || !orig.isConnected || getSwitcherHost(orig)) return null;
	const gRoot = findGalleryRoot(orig);
	const container = orig.closest?.("figure") || (gRoot ? orig.closest?.("li, [role='listitem']") : null);
	if (!container || (gRoot && !composedContains(gRoot, container))) return null;
	if (!isHiddenWithinContainer(orig, container) || !isGalleryRootShown(container)) return null;

	let best = null;
	let bestArea = 0;
	for (const cand of collectGalleryImagesDeep(container)) {
		if (
			!cand ||
			cand === orig ||
			isOwnElement(cand) ||
			isOwnFloating(cand) ||
			getElData(cand, _srckey) ||
			cand.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(cand) ||
			cand.classList?.contains("post-background-image-filter") ||
			cand.getAttribute("data-testid") === "cdp-medias-preview-print-image" ||
			cand.closest?.('[role="tab"], [role="tablist"]') ||
			(cand.tagName === "IMG" && isPlaceholderImg(cand)) ||
			isSpacerImg(cand) ||
			isInactiveImageTarget(cand)
		) {
			continue;
		}
		const vis = getVisibleRect(cand, 4);
		if (!vis || vis.width < 20 || vis.height < 20) continue;
		const area = vis.width * vis.height;
		if (area > bestArea) {
			best = cand;
			bestArea = area;
		}
	}
	return best;
}

function hasSlideViewSwitched(orig) {
	if (findSameSlideViewReplacement(orig)) return true;
	if (!orig || !orig.isConnected || getSwitcherHost(orig)) return false;
	const gRoot = findGalleryRoot(orig);
	if (!gRoot || !isGalleryRootShown(gRoot)) return false;
	const container = orig.closest?.("figure") || orig.closest?.("li, [role='listitem']");
	if (!container || !composedContains(gRoot, container)) return false;
	if (!isHiddenWithinContainer(orig, container)) return false;

	const isFigure = container.tagName === "FIGURE";
	const origBase = isFigure ? "" : getBaseMediaUrl(orig);
	for (const cand of collectGalleryImagesDeep(container)) {
		if (
			!cand ||
			cand === orig ||
			isOwnElement(cand) ||
			isOwnFloating(cand) ||
			getElData(cand, _srckey) ||
			cand.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(cand) ||
			cand.classList?.contains("post-background-image-filter") ||
			cand.getAttribute("data-testid") === "cdp-medias-preview-print-image" ||
			cand.closest?.('[role="tab"], [role="tablist"]') ||
			(cand.tagName === "IMG" && isPlaceholderImg(cand)) ||
			isSpacerImg(cand)
		) {
			continue;
		}
		if (isHiddenWithinContainer(cand, container)) continue;
		if (isFigure || (origBase && getBaseMediaUrl(cand) === origBase)) return true;
	}
	return false;
}

function getFloatViewGoneState(img) {
	const orig = getElData(img, _srckey);
	if (!orig) return 0;
	const savedTopLayer = getElData(img, _topLayerRootkey) || null;
	const liveTopLayer = orig.isConnected ? findOpenTopLayerAncestor(orig) : null;
	if (savedTopLayer !== liveTopLayer) return 2;
	const fixedOverlay = getElData(img, _fixedOverlaykey);
	if (
		fixedOverlay &&
		(!isFixedOverlayShown(fixedOverlay) || (orig.isConnected && !composedContains(fixedOverlay, orig)))
	) {
		return 2;
	}
	if (hasSlideViewSwitched(orig)) return 2;
	const root = getElData(img, _galleryRootkey);
	const outer = getElData(img, _outerGalleryRootkey);
	if (
		outer &&
		outer !== root &&
		(!(outer.isConnected && isGalleryRootShown(outer)) || (orig.isConnected && !composedContains(outer, orig)))
	) {
		return 2;
	}
	if (outer && outer.isConnected && isGalleryRootShown(outer)) return 0;
	return root && !(root.isConnected && isGalleryRootShown(root)) ? 1 : 0;
}

function isFloatViewGone(img) {
	return getFloatViewGoneState(img) > 0;
}

function removeOrphanedFloats(activeImg) {
	const exWrapper = getExImgWrapper();
	if (!exWrapper) return;

	const now = performance.now();
	for (const img of Array.from(exWrapper.getElementsByTagName("img"))) {
		const orig = getElData(img, _srckey);
		const goneState = orig && img !== activeImg ? getFloatViewGoneState(img) : 0;
		if (!goneState) {
			_floatOrphanSince.delete(img);
			continue;
		}
		if (goneState === 1) {
			if (!_floatOrphanSince.has(img)) _floatOrphanSince.set(img, now);
			if (now - _floatOrphanSince.get(img) < _floatOrphanDelayMs) continue;
		}

		d("Float orphan removed", goneState === 2 ? "view switched" : "view closed");
		const wasActive = img === _img_element;
		removeFloatImage(img, orig);
		_galleryBaseline.delete(orig);
		_floatOrphanSince.delete(img);
		if (wasActive) {
			_img_element = null;
			if (_current_element === img) _current_element = null;
			setZoom();
		}
	}
}

function handOffInlinePanel(orig, resolveByRoot, graceStart = 0, directOnly = false, preferBase = "", allowUnrelated = true) {
	if (!getPanelHost() || !orig) return false;

	const canWait = !directOnly && isWithinHandOffGrace(orig, graceStart);
	let nextImg = findHandOffTarget(orig, resolveByRoot, directOnly, {
		preferBase,
		canWait,
		allowUnrelated
	});
	if (!nextImg || nextImg === orig) {
		if (shouldWaitForHandOff(orig, graceStart)) return null;
		if (canWait) {
			nextImg = findHandOffTarget(orig, resolveByRoot, directOnly, {
				preferBase,
				canWait: false,
				allowUnrelated
			});
		}
	}
	if (!nextImg || nextImg === orig) return false;
	_handOffWait.orig = null;

	if (isElementModified(orig) || orig.hasAttribute("data-zd-pe-img")) {
		resetInlineElement(orig);
	} else {
		unlockContainers(orig);
		_modifiedElements.delete(orig);
		elementDataMap.delete(orig);
	}
	_galleryBaseline.delete(orig);

	const ok = handOffPanelTo(nextImg);
	d("Inline hand-off", `target=true ok=${ok}`, "warn");
	return ok;
}

function resetActiveFloatAndHandOff(resolveByRoot, preferBase = "", allowUnrelated = true) {
	const floatImg = _img_element;
	const orig = floatImg ? getElData(floatImg, _srckey) : null;
	if (!orig) return false;

	const panel = getPanelHost();
	const canWait = Boolean(panel) && isWithinHandOffGrace(orig);
	let nextImg = panel
		? findHandOffTarget(orig, resolveByRoot, false, {
				preferBase,
				canWait,
				allowUnrelated
			})
		: null;
	if (panel && !nextImg) {
		if (shouldWaitForHandOff(orig)) return null;
		if (canWait) {
			nextImg = findHandOffTarget(orig, resolveByRoot, false, {
				preferBase,
				canWait: false,
				allowUnrelated
			});
		}
	}
	_handOffWait.orig = null;

	if (panel) removePanelBorder();
	removeFloatImage(floatImg, orig);
	_hoverTarget = null;
	_current_element = null;
	_img_element = null;
	setZoom();
	hideBadgeImmediate();
	_galleryBaseline.delete(orig);

	const handedOff = panel ? handOffPanelTo(nextImg) : false;
	if (panel && !handedOff) destroyPanel();
	d("Float hand-off", `panel=${Boolean(panel)} target=${Boolean(nextImg)} ok=${handedOff}`, "warn");
	return handedOff;
}

function isInGalleryContext(el) {
	const gRoot = findGalleryRoot(getElData(el, _srckey) || el);
	return Boolean(gRoot && gRoot.isConnected);
}

function isModalOrOverlayGallery(root) {
	if (!root || root.nodeType !== 1) return false;
	if (root.matches?.(_modalGalleryRootSel) || root.closest?.(_modalGalleryRootSel)) return true;
	if ((isNativeTopLayer(root) && !isPassThroughTopLayer(root) && !findTileImgForHoverPopover(root)) || findOpenTopLayerAncestor(root)) return true;
	if (root.isConnected && window.getComputedStyle(root).position === "fixed") return true;
	return Boolean(findFixedOverlayRoot(root));
}

function galleryHasSameMedia(root, orig) {
	const base = getBaseMediaUrl(orig);
	if (!base || !root || !root.isConnected) return false;
	return collectGalleryImagesDeep(root).some((img) => img !== orig && getBaseMediaUrl(img) === base);
}

const _galleryRouteKwRe =
	/^(?:medias?|images?|photos?|gallery|galerie|bilder?|floorplans?|grundrisse?|lightbox|fullscreen|viewer|slides?|zoom|videos?)$/i;
const _galleryRouteSegRe =
	/^(?:medias?|images?|photos?|gallery|galerie|bilder?|floorplans?|grundrisse?|lightbox|fullscreen|viewer|slides?|zoom|videos?|\d+)$/i;

function isRelatedGalleryRoute(prevKey, nextKey) {
	if (!prevKey || !nextKey || prevKey === nextKey) return false;
	try {
		const a = new URL(prevKey);
		const b = new URL(nextKey);
		if (a.origin !== b.origin) return false;
		if (a.pathname === b.pathname) return true;

		const segA = a.pathname.split("/").filter(Boolean);
		const segB = b.pathname.split("/").filter(Boolean);
		let common = 0;
		while (common < segA.length && common < segB.length && segA[common] === segB[common]) {
			common++;
		}
		if (common === 0) return false;

		const inGalleryPath = _galleryRouteKwRe.test(segA[common - 1]);
		const tailA = segA.slice(common);
		const tailB = segB.slice(common);
		const isGalleryTail = (tail) =>
			tail.length > 0 &&
			tail.every((s) => _galleryRouteSegRe.test(s)) &&
			(inGalleryPath || tail.some((s) => _galleryRouteKwRe.test(s)));

		if (tailA.length === 0) return isGalleryTail(tailB);
		if (tailB.length === 0) return isGalleryTail(tailA);
		return isGalleryTail(tailA) && isGalleryTail(tailB);
	} catch (e) {
		return false;
	}
}

function isNewGalleryForOrig(root, orig, baseline) {
	if (baseline.roots.has(root) || composedContains(root, orig)) return false;
	if (isModalOrOverlayGallery(root)) return true;
	if (!orig.isConnected) {
		if (getPageKey() === baseline.pageKey) return true;
		return galleryHasSameMedia(root, orig) || isRelatedGalleryRoute(baseline.pageKey, getPageKey());
	}
	if (isRelatedGalleryRoute(baseline.pageKey, getPageKey())) return true;
	const origRect = orig.getBoundingClientRect();
	if (origRect.width === 0 || origRect.height === 0) return galleryHasSameMedia(root, orig);
	const r = root.getBoundingClientRect();
	const cx = origRect.left + origRect.width / 2;
	const cy = origRect.top + origRect.height / 2;
	return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom && isPaintedAbove(root, orig);
}

function getOpenGalleryRoots() {
	const now = performance.now();
	if (now - _openGalleryCache.time < _openGalleryCacheMs) return _openGalleryCache.roots;

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const rootSet = new Set(document.querySelectorAll(_galleryRootSel));
	for (const el of getOpenForeignPopovers()) {
		if (isBlockingTopLayerOverlay(el)) rootSet.add(el);
	}
	if (winW > 2 && winH > 2) {
		const seen = new Set();
		for (const node of deepElementsFromPoint(winW / 2, winH / 2)) {
			for (let p = node; p && p !== document.body && p !== document.documentElement && !seen.has(p); p = composedParent(p)) {
				seen.add(p);
				if (p.nodeType === 1 && p.matches?.(_galleryRootSel)) rootSet.add(p);
			}
		}
	}
	const roots = Array.from(rootSet).filter((root) => {
		if (isOwnElement(root) || root.matches?.(_scrollSnapGallerySel) || !isGalleryRootShown(root)) return false;
		if (isNativeTopLayer(root) && (isPassThroughTopLayer(root) || findTileImgForHoverPopover(root))) return false;
		const r = root.getBoundingClientRect();
		return r.width >= winW * _galleryViewRatio && r.height >= winH * _galleryViewRatio;
	});
	_openGalleryCache = { time: now, roots };
	return roots;
}

function isGalleryOpenedOver(orig) {
	if (!orig) return false;

	const roots = getOpenGalleryRoots();
	const baseline = _galleryBaseline.get(orig);
	if (!baseline) {
		const inView = roots.some((root) => composedContains(root, orig));
		const innerRoot = findGalleryRoot(orig);
		const innerRect = innerRoot ? innerRoot.getBoundingClientRect() : null;
		_galleryBaseline.set(orig, {
			roots: new WeakSet(roots),
			inView,
			outer: findOuterGalleryRoot(orig),
			innerArea: innerRect ? innerRect.width * innerRect.height : 0,
			pageKey: getPageKey(),
			logged: false
		});
		d("Gallery baseline", `roots=${roots.length} inView=${inView}`);
		return false;
	}

	const newRoots = roots.filter((root) => isNewGalleryForOrig(root, orig, baseline));
	if (newRoots.length === 0) return false;

	const origRect = orig.isConnected ? orig.getBoundingClientRect() : null;
	const covered = Boolean(
		origRect &&
			origRect.width > 0 &&
			newRoots.some((root) => {
				const r = root.getBoundingClientRect();
				const cx = origRect.left + origRect.width / 2;
				const cy = origRect.top + origRect.height / 2;
				return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
			})
	);
	const detachedViewChange =
		!orig.isConnected &&
		newRoots.some((root) => {
			if (baseline.outer && !composedContains(baseline.outer, root)) return true;
			const r = root.getBoundingClientRect();
			return baseline.innerArea > 0 && Math.abs(r.width * r.height - baseline.innerArea) / baseline.innerArea > _galleryResizeRatio;
		});
	const sameGalleryTabSwitch =
		baseline.inView &&
		Boolean(baseline.outer && baseline.outer.isConnected) &&
		!detachedViewChange &&
		isRelatedGalleryRoute(baseline.pageKey, getPageKey());
	const detachedPageChange = !orig.isConnected && getPageKey() !== baseline.pageKey && !sameGalleryTabSwitch;
	const opened = covered || detachedPageChange || detachedViewChange || !baseline.inView;
	if (!baseline.logged) {
		baseline.logged = true;
		d(
			"Gallery opened over",
			`new=${newRoots.length} covered=${covered} detached=${!orig.isConnected} view=${detachedViewChange} inView=${baseline.inView} -> ${opened}`,
			"warn"
		);
	}
	return opened;
}

function findActiveImageInGalleryRoots(accept, preferBaseUrl = "") {
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	let best = null;
	let bestArea = 0;
	for (const root of getOpenGalleryRoots()) {
		if (!accept(root)) continue;
		const r = root.getBoundingClientRect();
		const visW = Math.min(r.right, winW) - Math.max(r.left, 0);
		const visH = Math.min(r.bottom, winH) - Math.max(r.top, 0);
		if (visW < 20 || visH < 20) continue;
		const img = findActiveGalleryImage(root, null, false, preferBaseUrl);
		if (!img || !canHandOffPanelTo(img)) continue;
		const area = visW * visH;
		if (area > bestArea) {
			best = img;
			bestArea = area;
		}
	}
	return best;
}

function findActiveImageInOpenGallery(excludeEl, modalOnly = false, preferBaseUrl = "") {
	return findActiveImageInGalleryRoots(
		(root) => (!excludeEl || !composedContains(root, excludeEl)) && (!modalOnly || isModalOrOverlayGallery(root)),
		preferBaseUrl || getBaseMediaUrl(excludeEl)
	);
}

function findOuterGalleryRoot(el) {
	const seen = new Set();
	let outer = null;
	for (let n = el; n && !seen.has(n); n = composedParent(n)) {
		if (n.nodeType === 1 && n.matches(_galleryRootSel)) outer = n;
		seen.add(n);
	}
	return outer;
}

const _mediaResizeParamRe = /^(?:w|width|h|height|q|quality|fit|crop|auto|format|fm|dpr|name|size|imwidth|impolicy|resize)$/i;

function isPageSelfUrl(raw) {
	if (!raw || _singleImgPage) return false;
	try {
		const u = new URL(raw, location.href);
		return u.origin === location.origin && u.pathname === location.pathname && u.search === location.search;
	} catch (e) {
		return false;
	}
}

function normalizeMediaUrl(raw, stripQuery = false) {
	if (!raw || /^(?:data|blob):/i.test(raw)) return "";
	try {
		const u = new URL(raw, location.href);
		const host = u.hostname.replace(/^www\./i, "");
		const origin = `${u.protocol}//${host}${u.port ? `:${u.port}` : ""}`;
		const path = u.pathname
			.replace(/\/(?:fit-in|resize|crop)\/(?:\d+x\d*|\d*x\d+)(?:%[0-9a-f]{2}|[<>!^#])*(?=\/)/gi, "")
			.replace(_resVariantRe, "");
		if (host === "preview.redd.it" || host === "i.redd.it") {
			const m = path.match(/^\/(?:[^/]+-v\d+-)?([a-z0-9]+\.[a-z0-9]{2,5})$/i);
			if (m) return `${u.protocol}//i.redd.it/${m[1].toLowerCase()}`;
		}
		if (/(?:^|\.)(?:media-amazon|ssl-images-amazon)\.com$/i.test(host)) {
			const m = path.match(/^(\/images\/[A-Z]\/[^/.]+)(?:\._[^/]+_)?\.([a-z0-9]{2,5})$/i);
			if (m) return `${origin}${m[1]}.${m[2]}`;
		}
		if (stripQuery || /(^|\.)twimg\.com$/.test(u.hostname)) return origin + path;
		const rawQs = u.search.slice(1);
		if (!rawQs) return origin + path;
		const kept = [];
		for (const part of rawQs.split("&")) {
			if (!part) continue;
			const eq = part.indexOf("=");
			const rawKey = eq === -1 ? part : part.slice(0, eq);
			let key = rawKey;
			try {
				key = decodeURIComponent(rawKey.replace(/\+/g, " "));
			} catch (e) {}
			if (!_mediaResizeParamRe.test(key)) kept.push(part);
		}
		return kept.length ? `${origin}${path}?${kept.join("&")}` : origin + path;
	} catch (e) {
		return raw;
	}
}

function getBaseMediaUrl(el, stripQuery = false) {
	if (!el) return "";
	let raw = getElData(el, _bgsrckey);
	if (!raw) {
		if (el.tagName === "IMG") {
			const attr = (el.getAttribute("src") || "").trim();
			const plain = !el.hasAttribute("srcset") && el.parentElement?.tagName !== "PICTURE";
			const cur = (plain && attr ? el.src : el.currentSrc) || "";
			if (cur && !/^(?:data|blob):/i.test(cur) && !isPageSelfUrl(cur)) raw = cur;
			else if (attr && !/^(?:data|blob):/i.test(attr) && !isPageSelfUrl(attr)) raw = attr;
			else raw = "";
		} else if (el.tagName === "VIDEO") {
			raw = getVideoPosterUrl(el);
		} else {
			raw = extractBgUrl(el);
		}
	}
	return normalizeMediaUrl(raw, stripQuery);
}

function findVisibleFallbackImages(excludeEl, preferBaseUrl = "", preferLargest = false) {
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const liveBase = excludeEl && excludeEl.isConnected ? getBaseMediaUrl(excludeEl) : "";
	const preferBase = liveBase || preferBaseUrl || getBaseMediaUrl(excludeEl);
	const rawPreferPath = preferBase ? normalizeMediaUrl(preferBase, true) : "";
	const preferPath = /\.[a-z0-9]{2,5}$/i.test(rawPreferPath) ? rawPreferPath : "";
	const excludeOuter = excludeEl && excludeEl.isConnected ? findOuterGalleryRoot(excludeEl) : null;
	const excludeModal =
		excludeEl && excludeEl.isConnected
			? findFixedOverlayRoot(excludeEl) || (isModalOrOverlayGallery(excludeOuter) ? excludeOuter : null)
			: null;
	const excludeModalShown = Boolean(excludeModal && isGalleryRootShown(excludeModal));
	let best = null;
	let bestArea = 0;
	let matched = null;
	let matchedArea = 0;
	let matchedW = 0;
	let matchedH = 0;
	let pathMatched = null;
	let pathMatchedArea = 0;
	let pathMatchedW = 0;
	let pathMatchedH = 0;
	let hasQualifyingSame = false;
	let hasPendingSame = false;
	const galleryMainCache = new WeakMap();
	const hasGalleryMain = (root) => {
		if (!root) return false;
		if (!galleryMainCache.has(root)) galleryMainCache.set(root, Boolean(root.querySelector?.(_galleryMainSel)));
		return galleryMainCache.get(root);
	};
	const isGallerySideThumb = (el) => {
		if (
			el.closest?.(_galleryThumbSel) ||
			el.getAttribute?.("data-testid") === "cdp-medias-preview-print-image"
		) {
			return true;
		}
		if (el.closest?.(_galleryMainSel)) return false;
		return hasGalleryMain(findGalleryRoot(el));
	};
	const isPendingSameCandidate = (el) =>
		!getSwitcherMainImage(el) &&
		!el.closest(
			_inactiveOrInertSlideSel
		) &&
		!isInactiveSwiperSlide(el.closest(".swiper-slide"));
	const isDecorativeFallbackImg = (el) => {
		if (el.tagName !== "IMG") return false;
		if (el.getAttribute("aria-hidden") !== "true" && el.getAttribute("role") !== "presentation") return false;
		return window.getComputedStyle(el).pointerEvents === "none";
	};

	for (const img of collectGalleryImagesDeep(document.body || document.documentElement)) {
		if (
			img === excludeEl ||
			isOwnElement(img) ||
			isOwnFloating(img) ||
			getElData(img, _srckey) ||
			img.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(img) ||
			img.classList?.contains("post-background-image-filter")
		) {
			continue;
		}
		if (excludeModal && composedContains(excludeModal, img)) {
			if (
				excludeModalShown &&
				!hasQualifyingSame &&
				preferBase &&
				img.tagName === "IMG" &&
				!isPlaceholderImg(img) &&
				!isDecorativeFallbackImg(img) &&
				(!preferLargest || (!isGallerySideThumb(img) && !img.closest?.('[role="tab"], [role="tablist"]'))) &&
				isPendingSameCandidate(img) &&
				(getBaseMediaUrl(img) === preferBase || (preferPath && getBaseMediaUrl(img, true) === preferPath))
			) {
				hasPendingSame = true;
			}
			continue;
		}
		const r = img.getBoundingClientRect();
		const w = Math.min(r.right, winW) - Math.max(r.left, 0);
		const h = Math.min(r.bottom, winH) - Math.max(r.top, 0);
		const area = w * h;
		const imgBase = preferBase ? getBaseMediaUrl(img) : "";
		const isExactMatch = Boolean(preferBase && imgBase === preferBase);
		const isPathMatch = Boolean(!isExactMatch && preferPath && getBaseMediaUrl(img, true) === preferPath);
		const isMatch = isExactMatch || isPathMatch;
		if (!isMatch && (w < _largestImageMinWidth || h < _largestImageMinHeight || isDecorativeFallbackImg(img))) continue;
		if (preferLargest && isGallerySideThumb(img)) continue;
		if (w < 20 || h < 20) {
			if (
				!hasQualifyingSame &&
				img.tagName === "IMG" &&
				!isPlaceholderImg(img) &&
				!isDecorativeFallbackImg(img) &&
				(!preferLargest || !img.closest?.('[role="tab"], [role="tablist"]')) &&
				isPendingSameCandidate(img) &&
				((!img.complete &&
					r.right >= 0 &&
					r.left <= winW &&
					r.bottom >= 0 &&
					r.top <= winH &&
					window.getComputedStyle(img).display !== "none" &&
					isGalleryRootShown(composedParent(img))) ||
					(img.complete && (r.width < 20 || r.height < 20)))
			) {
				hasPendingSame = true;
			}
			continue;
		}
		if (
			isExactMatch
				? area <= matchedArea
				: isPathMatch
					? (!preferLargest && matched) || area <= pathMatchedArea
					: (!preferLargest && (matched || pathMatched)) || area <= bestArea
		) {
			continue;
		}
		const isQualifyingSame =
			isMatch &&
			(!preferLargest || (w >= _largestImageMinWidth && h >= _largestImageMinHeight && !img.closest?.('[role="tab"], [role="tablist"]')));
		if (!isImageShownInViewport(img, true) || isBlockedBySiteOverlay(img)) {
			if (isQualifyingSame && !hasQualifyingSame && isPendingSameCandidate(img)) {
				hasPendingSame = true;
			}
			continue;
		}
		if (isQualifyingSame) hasQualifyingSame = true;
		if (isExactMatch) {
			matched = img;
			matchedArea = area;
			matchedW = w;
			matchedH = h;
		} else if (isPathMatch) {
			pathMatched = img;
			pathMatchedArea = area;
			pathMatchedW = w;
			pathMatchedH = h;
		} else {
			best = img;
			bestArea = area;
		}
	}
	hasPendingSame = hasPendingSame && !hasQualifyingSame;
	const matchedIsTab = Boolean(preferLargest && matched?.closest?.('[role="tab"], [role="tablist"]'));
	const usePathMatch = Boolean(
		pathMatched &&
			(!matched ||
				(preferLargest &&
					(matchedW < _largestImageMinWidth ||
						matchedH < _largestImageMinHeight ||
						matchedIsTab ||
						matchedArea < pathMatchedArea * _sameImageMinAreaRatio)))
	);
	let same = usePathMatch ? pathMatched : matched;
	const sameArea = usePathMatch ? pathMatchedArea : matchedArea;
	const sameW = usePathMatch ? pathMatchedW : matchedW;
	const sameH = usePathMatch ? pathMatchedH : matchedH;
	let sameSkipped = false;
	if (preferLargest && same) {
		const isTabThumb = Boolean(same.closest?.('[role="tab"], [role="tablist"]'));
		if (
			sameW < _largestImageMinWidth ||
			sameH < _largestImageMinHeight ||
			(best && sameArea < bestArea * _sameImageMinAreaRatio) ||
			(isTabThumb && (best ? sameArea < bestArea : hasPendingSame))
		) {
			d(
				"Hand-off same skipped",
				`same=${Math.round(sameW)}x${Math.round(sameH)} (${Math.round(sameArea)}) best=${Math.round(bestArea)} ratio=${bestArea ? (sameArea / bestArea).toFixed(2) : "0.00"} pending=${hasPendingSame} tab=${isTabThumb}`
			);
			same = null;
			sameSkipped = true;
		}
	}
	if (!same && !sameSkipped && best) {
		d(
			"Hand-off same miss",
			`prefer=${preferBase || "(none)"} live=${liveBase || "(none)"} saved=${preferBaseUrl || "(none)"} conn=${Boolean(excludeEl?.isConnected)} pending=${hasPendingSame} best=${getBaseMediaUrl(best) || "(none)"}`
		);
	}
	return { same, largest: best, hasPendingSame };
}

function findModifiedImage(excludeEl) {
	let best = null;
	for (const el of _modifiedElements) {
		if (
			!el.isConnected ||
			(el.tagName !== "IMG" && el.tagName !== "CANVAS" && !getElData(el, _bgsrckey)) ||
			isSameImageGroup(el, excludeEl) ||
			isSameImageGroup(el, _img_element) ||
			el.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(el) ||
			isFloatViewGone(el) ||
			(getElData(el, _srckey) && !isFloatHandOffSafe(el)) ||
			!isElementModified(el) ||
			!isImageShownInViewport(el, true) ||
			isBlockedBySiteOverlay(el) ||
			isBgTargetBlocked(el)
		) {
			continue;
		}
		best = el;
	}
	return best;
}

function isFloatHandOffSafe(el) {
	const orig = getElData(el, _srckey);
	const gRoot = getElData(el, _galleryRootkey);
	const slot = getElData(el, _swapSlotkey);
	const playerRect = getNonZeroDocRect(orig) || getNonZeroDocRect(slot) || getElData(el, _origRectkey);
	if (isCoveredByStartedPlayer(orig, playerRect)) return false;
	if (gRoot) return isGalleryRootShown(gRoot);
	if (isImageShownInViewport(orig) && isBlockedBySiteOverlay(orig)) return false;
	return !isFloatSourceGone(orig) || isSwapSlotAlive(slot);
}

function findPanelFloatTarget() {
	const exWrapper = getExImgWrapper();
	if (!exWrapper) return null;
	let best = null;
	for (const el of _modifiedElements) {
		if (
			exWrapper.contains(el) &&
			getElData(el, _srckey) &&
			!isFloatViewGone(el) &&
			isFloatHandOffSafe(el) &&
			!isBgTargetBlocked(el) &&
			isImageShownInViewport(el, true)
		) {
			best = el;
		}
	}
	return best;
}

function hasKeptImages(excludeEl) {
	return (
		Boolean(getExImgWrapper()?.querySelector("img")) ||
		Array.from(_modifiedElements).some(
			(el) => el !== excludeEl && el.isConnected && isElementModified(el)
		)
	);
}

function closePanelLocally(orig, hiddenInPlace, canHandOff, closeReason = "scrolled away, images kept") {
	const isDirty = (el) => isElementModified(el) || el.hasAttribute("data-zd-pe-img");
	const keepOrig = orig.isConnected && !hiddenInPlace && !isInlineImageSlidAway(orig) && isElementModified(orig);
	if (!keepOrig && !hasKeptImages(orig)) return false;

	const nextImg = canHandOff ? findPanelFloatTarget() || findModifiedImage(orig) : null;
	removePanelBorder();
	if (!keepOrig) {
		if (!orig.isConnected || isDirty(orig)) {
			resetInlineElement(orig);
		} else {
			unlockContainers(orig);
			restoreElementZIndex(orig);
			_modifiedElements.delete(orig);
			elementDataMap.delete(orig);
			_galleryBaseline.delete(orig);
		}
	}
	if (nextImg && handOffPanelTo(nextImg)) {
		d("Inline hand-off", `target=${getElData(nextImg, _srckey) ? "float" : "modifiedImage"} ok=true`, "warn");
		return true;
	}
	d("Panel close", closeReason, "warn");
	destroyPanel();
	_hoverTarget = null;
	_current_element = null;
	_img_element = null;
	if (!keepOrig) resumePosterVideo(orig);
	setZoom();
	return true;
}

function findActiveImageInNewGallery(orig, preferBaseUrl = "") {
	const baseline = orig ? _galleryBaseline.get(orig) : null;
	if (!baseline) return null;
	return findActiveImageInGalleryRoots(
		(root) => isNewGalleryForOrig(root, orig, baseline),
		preferBaseUrl || getBaseMediaUrl(orig)
	);
}

function resetAllForNavigation() {
	if (_isExcludedHost) return;

	_ctxMenuCtrl = null;
	destroyPanel();
	restoreOriginalDOM(false);
	_hoverTarget = null;
	_current_element = null;
	_img_element = null;

	removeBadgeImmediate();
	setZoom();
}

function resetImagesOutsideGallery(urlChanged, skipActive = false) {
	const activeImg = _img_element;
	const activeOrig = activeImg ? getElData(activeImg, _srckey) || activeImg : null;
	const resetOrigs = [];
	let resetActive = false;
	let resetAny = false;
	let handedOff = false;

	const isResetDue = (el, orig) => {
		if (isGalleryOpenedOver(orig)) return true;
		if (!orig.isConnected || isInGalleryContext(el)) return false;
		if (urlChanged) {
			if (!isScrollUrlChangeFor(orig)) return true;
			const baseline = _galleryBaseline.get(orig);
			if (baseline) baseline.pageKey = getPageKey();
		}
		return isBlockedBySiteOverlay(orig);
	};

	const exWrapper = getExImgWrapper();
	if (exWrapper) {
		for (const img of Array.from(exWrapper.getElementsByTagName("img"))) {
			if (skipActive && img === activeImg) continue;
			const orig = getElData(img, _srckey);
			if (!orig || !isResetDue(img, orig)) continue;

			if (img === activeImg) resetActive = true;
			resetAny = true;
			resetOrigs.push(orig);
			removeFloatImage(img, orig, img === activeImg);
		}
	}

	for (const el of Array.from(_modifiedElements)) {
		if (!el || el.nodeType !== 1 || isOwnFloating(el) || isOwnSrcView(el)) continue;
		if (getElData(el, _srckey) || el.hasAttribute("data-zd-float-hidden")) continue;
		if (skipActive && el === activeOrig) continue;
		if (!isElementModified(el) && !el.hasAttribute("data-zd-pe-img")) continue;
		if (!isResetDue(el, el)) continue;

		if (el === activeOrig) resetActive = true;
		resetAny = true;
		resetOrigs.push(el);
		resetInlineElement(el, el === activeOrig);
	}

	if (resetActive) {
		const panel = getPanelHost();
		const nextImg = panel ? findActiveImageInNewGallery(activeOrig) : null;
		if (panel) removePanelBorder();
		_hoverTarget = null;
		_current_element = null;
		_img_element = null;
		setZoom();

		if (panel) handedOff = handOffPanelTo(nextImg);
		if (panel && !handedOff) destroyPanel();
	}
	resetOrigs.forEach((orig) => _galleryBaseline.delete(orig));
	if (resetAny) hideBadgeImmediate();
	return { any: resetAny, handedOff, resetActive };
}

const _navIntentWindowMs = 1500;
const _navKeyActionSel = 'a[href], button, [role="link"], [role="button"], input[type="button"], input[type="submit"], summary';
let _lastNavIntentTime = -Infinity;
let _lastUserScrollTime = -Infinity;

function hasRecentNavigationIntent() {
	const now = performance.now();
	return now - _lastNavIntentTime < _navIntentWindowMs && _lastNavIntentTime >= _lastUserScrollTime;
}

function isScrollUrlChangeFor(orig) {
	return Boolean(orig && orig.isConnected && !isFloatSourceGone(orig) && !hasRecentNavigationIntent());
}

function getPageKey() {
	return location.origin + location.pathname + location.search;
}

function checkNavigationReset() {
	const pageKey = getPageKey();
	const urlChanged = pageKey !== _previewNavGuardUrl;
	_previewNavGuardUrl = pageKey;
	return resetImagesOutsideGallery(urlChanged, Boolean(getPanelHost())).any;
}

function onPlayerFrameSignal(frameUrl, senderW = 0, senderH = 0) {
	if (_isExcludedHost) return;
	if (!getExImgWrapper() && !getPanelHost() && _modifiedElements.size === 0) return;

	const frames = Array.from(document.getElementsByTagName("iframe"));
	if (!frames.length) return;

	const now = performance.now();
	let matched = false;
	if (frameUrl) {
		const parseHttpUrl = (raw) => {
			if (!raw) return null;
			try {
				const u = new URL(raw, location.href);
				return u.protocol === "http:" || u.protocol === "https:" ? u : null;
			} catch {
				return null;
			}
		};
		const senderUrl = parseHttpUrl(frameUrl);
		const exactMatches = [];
		const pathMatches = [];
		for (const frame of frames) {
			if (isOwnElement(frame)) continue;
			const src = frame.src || frame.getAttribute("src") || "";
			if (!src) continue;
			const parsed = parseHttpUrl(src);
			if (src === frameUrl || (senderUrl && parsed && parsed.href === senderUrl.href)) {
				exactMatches.push(frame);
			} else if (senderUrl && parsed && parsed.origin === senderUrl.origin && parsed.pathname === senderUrl.pathname) {
				pathMatches.push(frame);
			}
		}
		const urlMatches = exactMatches.length > 0 ? exactMatches : pathMatches;
		if (urlMatches.length > 0) {
			const isExact = urlMatches.length === 1;
			for (const frame of urlMatches) {
				if (!isExact) {
					const prev = _playingFrames.get(frame);
					if (prev && prev.exact && now - prev.startedAt <= _playerSignalTtlMs) continue;
				}
				_playingFrames.set(frame, { startedAt: now, exact: isExact });
			}
			matched = true;
		}
	}
	if (!matched) {
		const hasSenderSize = senderW > 0 && senderH > 0;
		const sameSizeMatches = [];
		const fallbackCandidates = [];
		for (const frame of frames) {
			if (isOwnElement(frame)) continue;
			const r = frame.getBoundingClientRect();
			if (r.width < 80 || r.height < 80) continue;
			const cs = window.getComputedStyle(frame);
			if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) continue;
			if (hasSenderSize) {
				const fw = frame.clientWidth || r.width;
				const fh = frame.clientHeight || r.height;
				const sameSize = Math.abs(fw - senderW) <= 16 && Math.abs(fh - senderH) <= 16;
				const containsNested = fw + 4 >= senderW && fh + 4 >= senderH;
				if (!sameSize && !containsNested) continue;
				if (sameSize) sameSizeMatches.push(frame);
			}
			fallbackCandidates.push(frame);
		}
		if (sameSizeMatches.length === 1) {
			_playingFrames.set(sameSizeMatches[0], { startedAt: now, exact: true });
		} else {
			for (const frame of fallbackCandidates) {
				const prev = _playingFrames.get(frame);
				if (prev && prev.exact && now - prev.startedAt <= _playerSignalTtlMs) continue;
				_playingFrames.set(frame, { startedAt: now, exact: false });
			}
		}
	}
	if (!_exImgCheckRafId) _exImgCheckRafId = requestAnimationFrame(checkExImgWrapper);
}

function isBlockedBySiteOverlay(target) {
	if (!target || !location.hostname) return false;

	const panel = getPanelHost();
	const wrapper = getExImgWrapper();
	if (
		(panel && (target === panel || panel.contains(target))) ||
		(wrapper && wrapper.contains(target)) ||
		isOwnFloating(target)
	) {
		return false;
	}

	if (location.hostname.includes("bing.com")) {
		const overlay = document.getElementById("OverlayMask");
		if (overlay && window.getComputedStyle(overlay).display !== "none" && !target.closest(".idp-refresh-page-main-line")) {
			return true;
		}
	}

	return isInPlayerZone(target) || isCoveredByModalOverlay(target);
}

function findCoveringModalOverlay(el) {
	if (!el || !el.isConnected) return null;
	if (el.classList && el.classList.contains("fullscreen")) return null;

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const rect = el.getBoundingClientRect();
	if (rect.width === 0 || rect.height === 0) return null;

	const cx = Math.min(Math.max(rect.left + rect.width / 2, 1), winW - 1);
	const cy = Math.min(Math.max(rect.top + rect.height / 2, 1), winH - 1);
	const m = _stackMemo;
	let stack;
	if (m && m.x === cx && m.y === cy && m.stack) {
		stack = m.stack;
		if (stack.length === 0 || stack[0] === el) return null;
	} else {
		const docEls = document.elementsFromPoint(cx, cy);
		if (docEls.length === 0) return null;
		if (docEls[0] === el && !getShadowRoot(el)) return null;
		stack = collectElementsFromPoint(cx, cy, document, null, null, null, docEls);
		if (stack[0] === el) return null;
	}
	let refIdx = stack.indexOf(el);
	if (refIdx === -1) {
		for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
			const idx = stack.indexOf(p);
			if (idx !== -1) {
				refIdx = idx;
				break;
			}
		}
	}

	const stackLimit = refIdx === -1 ? stack.length : refIdx;
	let hasForeignInFront = false;
	for (let i = 0; i < stackLimit; i++) {
		if (!isOwnElement(stack[i])) {
			hasForeignInFront = true;
			break;
		}
	}
	if (!hasForeignInFront) return null;

	const isFloatHidden = el.hasAttribute("data-zd-float-hidden") || isLockedOriginal(el);
	const frontAncestors = new Set();
	for (let i = 0; i < stackLimit; i++) {
		const node = stack[i];
		if (isOwnElement(node)) continue;
		for (let n = node; n && !frontAncestors.has(n); n = n.assignedSlot || n.parentNode || n.host || null) {
			frontAncestors.add(n);
		}
	}

	const elAncestors = new Set();
	for (let n = el; n && !elAncestors.has(n); n = n.assignedSlot || n.parentNode || n.host || null) {
		elAncestors.add(n);
	}

	const mediaSel = '[data-testid="media-gallery-modal"]';
	const foundModals = new Set();
	for (const n of frontAncestors) {
		if (n.nodeType !== 1 || elAncestors.has(n) || n.getRootNode() !== document || isOwnElement(n)) continue;
		if (n.matches(_modalSimpleSel)) foundModals.add(n);
		if (frontAncestors.has(n.parentNode) && !elAncestors.has(n.parentNode)) continue;
		if (n.matches(mediaSel)) foundModals.add(n);
		for (const m of n.querySelectorAll(mediaSel)) foundModals.add(m);
	}
	for (const top of getForeignTopLayerOverlays()) {
		if (elAncestors.has(top)) continue;
		foundModals.add(top);
		for (const m of top.querySelectorAll(mediaSel)) foundModals.add(m);
	}
	const snFeeds = document.getElementsByTagName("sn-feed");
	for (let i = 0; i < snFeeds.length; i++) foundModals.add(snFeeds[i]);
	const modals = Array.from(foundModals);
	if (modals.length > 1) {
		modals.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
	}
	if (modals.length === 0 && isFloatHidden) return null;

	if (modals.length > 0) {
		for (let i = 0; i < modals.length; i++) {
			const modal = modals[i];
			const dialogRoot =
				modal.tagName === "SN-FEED"
					? modal.querySelector('[class*="EnterDone"], [class*="feedRootWrapper"]') || modal
					: modal.getAttribute("data-testid") === "media-gallery-modal"
						? modal.closest(".fixed, [style*='fixed']") || modal.parentElement || modal
						: modal;

			const isTopLayerModal = isNativeTopLayer(dialogRoot);
			if (isOwnElement(dialogRoot) || elAncestors.has(dialogRoot)) continue;
			if (isTopLayerModal && (isPassThroughTopLayer(dialogRoot) || findTileImgForHoverPopover(dialogRoot))) continue;
			if (!frontAncestors.has(dialogRoot) && !isTopLayerModal) continue;

			if (
				dialogRoot.hasAttribute("inert") ||
				dialogRoot.closest?.("[inert]") ||
				(dialogRoot.getAttribute("aria-hidden") === "true" && !isVisibleAriaHiddenModal(dialogRoot))
			) {
				continue;
			}

			const mStyle = window.getComputedStyle(dialogRoot);
			if (
				mStyle.display === "none" ||
				mStyle.visibility === "hidden" ||
				parseFloat(mStyle.opacity) < 0.01
			) {
				continue;
			}

			const mRect = dialogRoot.getBoundingClientRect();
			const minRatio = !frontAncestors.has(dialogRoot) && isTopLayerModal && dialogRoot.localName !== "dialog" ? 0.45 : 0.3;
			if (mRect.width >= winW * minRatio && mRect.height >= winH * minRatio) {
				return dialogRoot;
			}
		}
	}

	if (isFloatHidden) return null;

	const visited = new Set();
	for (let i = 0; i < stackLimit; i++) {
		const o = stack[i];
		if (
			isOwnElement(o) ||
			isDecorativeLayer(o) ||
			isZoomLensOverlay(o) ||
			isOwnFloating(o) ||
			elAncestors.has(o) ||
			(el.tagName !== "IMG" && composedContains(el, o))
		) {
			continue;
		}

		let matched = null;
		for (let p = o; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
			if (p.nodeType !== 1) continue;
			if (visited.has(p) || isOwnElement(p) || elAncestors.has(p)) break;
			visited.add(p);
			if (p.hasAttribute?.("inert") || (p.getAttribute?.("aria-hidden") === "true" && !isVisibleAriaHiddenModal(p))) break;
			const cs = window.getComputedStyle(p);
			if (cs.pointerEvents === "none") continue;
			if (
				cs.position === "fixed" ||
				p.getAttribute?.("role") === "dialog" ||
				p.getAttribute?.("aria-modal") === "true" ||
				(p.localName === "dialog" && p.hasAttribute("open"))
			) {
				const r = p.getBoundingClientRect();
				if (r.width >= winW * 0.45 && r.height >= winH * 0.45) matched = p;
			}
		}
		if (matched) return matched;
	}

	return null;
}

function isCoveredByModalOverlay(el) {
	return Boolean(findCoveringModalOverlay(el));
}

function isOccludedByStickyChrome(el) {
	const vis = getVisibleRect(el, 4);
	if (!vis || vis.width < 8 || vis.height < 8) return false;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const cx = Math.min(Math.max(vis.left + vis.width * 0.5, 1), winW - 1);
	const cy = Math.min(Math.max(vis.top + vis.height * 0.5, 1), winH - 1);
	const stack = deepElementsFromPoint(cx, cy);
	const elRect = el.getBoundingClientRect();
	for (const o of stack) {
		if (o === el || composedContains(o, el) || composedContains(el, o)) break;
		if (isOwnElement(o) || isOwnFloating(o) || isInsidePanel(o) || isDecorativeLayer(o) || isZoomLensOverlay(o)) continue;
		if (!isOpaqueCover(o, elRect, cx, cy)) continue;
		for (let p = o; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
			if (p.nodeType !== 1 || composedContains(p, el)) break;
			const cs = window.getComputedStyle(p);
			if (cs.position === "fixed" || cs.position === "sticky") {
				const pr = p.getBoundingClientRect();
				if (pr.height < winH * _galleryViewRatio || pr.width < winW * _galleryViewRatio) return true;
			}
		}
		break;
	}
	return false;
}

function findCoveringOverlayForHandOff(el) {
	if (!el || !el.isConnected) return null;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const rect = el.getBoundingClientRect();
	if (rect.width === 0 || rect.height === 0) return null;
	if (rect.right <= 20 || rect.left >= winW - 20 || rect.bottom <= 20 || rect.top >= winH - 20) return null;

	const modal = findCoveringModalOverlay(el);
	if (modal) return modal;

	if (!isInlineTargetOccluded(el) || isOccludedByStickyChrome(el)) return null;

	const baselineRoots = _galleryBaseline.get(el)?.roots || null;
	const visCx = Math.min(Math.max((Math.max(rect.left, 0) + Math.min(rect.right, winW)) / 2, 1), winW - 1);
	const visCy = Math.min(Math.max((Math.max(rect.top, 0) + Math.min(rect.bottom, winH)) / 2, 1), winH - 1);
	const stack = deepElementsFromPoint(visCx, visCy);

	let refIdx = stack.indexOf(el);
	if (refIdx === -1) {
		for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
			const idx = stack.indexOf(p);
			if (idx !== -1) {
				refIdx = idx;
				break;
			}
		}
	}

	const previewVideos = findPreviewVideos(visCx, visCy, stack).filter((v) => isPreviewVideoOverlay(v, el));
	const limit = refIdx === -1 ? stack.length : refIdx;
	for (let i = 0; i < limit; i++) {
		const o = stack[i];
		if (
			isOwnElement(o) ||
			isZoomLensOverlay(o) ||
			isOwnFloating(o) ||
			composedContains(o, el) ||
			composedContains(el, o) ||
			isPreviewVideoOverlay(o, el) ||
			previewVideos.some((v) => o.contains(v) || findPreviewRoot(v).contains(o))
		) {
			continue;
		}
		if (!isOpaqueCover(o, rect, visCx, visCy)) continue;

		let matched = null;
		let inBaselineRoot = false;
		for (let p = o; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
			if (p.nodeType !== 1) continue;
			if (isOwnElement(p) || composedContains(p, el)) break;
			if (p.hasAttribute?.("inert") || (p.getAttribute?.("aria-hidden") === "true" && !isVisibleAriaHiddenModal(p))) break;
			if (baselineRoots?.has(p)) inBaselineRoot = true;
			const cs = window.getComputedStyle(p);
			if (cs.pointerEvents === "none") continue;
			const r = p.getBoundingClientRect();
			if (
				(cs.position === "fixed" || cs.position === "sticky") &&
				(r.height < winH * _galleryViewRatio || r.width < winW * _galleryViewRatio)
			) {
				matched = null;
				break;
			}
			if (
				r.width >= winW * _galleryViewRatio &&
				r.height >= winH * _galleryViewRatio &&
				(cs.position === "fixed" || cs.position === "absolute" || (cs.position !== "static" && isOpaqueCover(p, rect, visCx, visCy)))
			) {
				matched = p;
			}
		}
		if (matched && !inBaselineRoot && !isPreviewVideoOverlay(matched, el)) return matched;
	}

	return null;
}

function findFixedOverlayRoot(el) {
	if (!el || !el.isConnected) return null;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	let overlay = null;
	const seen = new Set();
	for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement && !seen.has(p); p = composedParent(p)) {
		seen.add(p);
		if (p.nodeType !== 1 || isOwnElement(p)) continue;
		const cs = window.getComputedStyle(p);
		if ((cs.position !== "fixed" && !isNativeTopLayer(p)) || (cs.pointerEvents === "none" && !p.hasAttribute("data-zd-pe"))) continue;
		if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && p.scrollHeight > p.clientHeight + 40) continue;
		const r = p.getBoundingClientRect();
		if (r.width >= winW * _galleryViewRatio && r.height >= winH * _galleryViewRatio) {
			overlay = p;
		}
	}
	return overlay;
}

function isFixedOverlayShown(overlay) {
	if (!overlay || !isGalleryRootShown(overlay)) return false;
	if (overlay.hasAttribute("inert") || (overlay.getAttribute("aria-hidden") === "true" && !isVisibleAriaHiddenModal(overlay))) return false;
	const cs = window.getComputedStyle(overlay);
	if ((cs.position !== "fixed" && !isNativeTopLayer(overlay)) || (cs.pointerEvents === "none" && !overlay.hasAttribute("data-zd-pe"))) return false;
	const r = overlay.getBoundingClientRect();
	return r.width >= 40 && r.height >= 40;
}

function isSingleImgPage() {
	if (window !== window.top) return false;
	if (document.contentType && document.contentType.startsWith("image/")) return true;

	if (document.body) {
		let imgCount = 0;
		let nonImgCount = 0;

		for (let i = 0; i < document.body.childNodes.length; i++) {
			const node = document.body.childNodes[i];
			if (node.nodeType === 1) {
				if (node.tagName === "SCRIPT" || node.tagName === "STYLE" || node.tagName === "LINK") continue;
				if (node.tagName === "IMG") imgCount++;
				else nonImgCount++;
			}
		}
		if (imgCount === 1 && nonImgCount === 0) return true;
	}
	return false;
}

const _switcherSel =
	'[class*="image-switcher" i], [class*="imageswitcher" i], [class*="img-switcher" i], [class*="multiple-images" i], [class*="media--hover-effect" i], [class*="image-swap" i], [class*="img-swap" i], [class*="hover-swap" i]';
const _switcherMainSel =
	'[class*="main-image" i], [class*="primary-image" i], [class*="image--one" i], [class*="image--first" i], [class*="first-image" i], [class*="default-image" i]';
const _switcherExtraSel =
	'[class*="additional-image" i], [class*="secondary-image" i], [class*="hover-image" i], [class*="image--two" i], [class*="image--second" i], [class*="second-image" i], [class*="alt-image" i], [class*="image--alternate" i]';

function matchesSwitcherPart(img, host, sel) {
	for (let n = img; n && n !== host && n !== document.body && n !== document.documentElement; n = n.parentElement) {
		if (n.matches(sel)) return true;
	}
	return false;
}

function getSwitcherHost(el) {
	if (!el || el.nodeType !== 1) return null;
	let host = null;
	let p = el.parentElement;
	for (let i = 0; i < 6 && p && p !== document.body && p !== document.documentElement; i++) {
		if (p.matches(_switcherSel)) host = p;
		p = p.parentElement;
	}
	if (host) return host;
	if (el.tagName !== "IMG") return null;

	let part = el;
	for (let i = 0; i < 3 && part && part !== document.body && part !== document.documentElement; i++, part = part.parentElement) {
		if (!part.matches(_switcherMainSel) && !part.matches(_switcherExtraSel)) continue;
		const parent = part.parentElement;
		if (!parent || parent.matches("body, html, main, section, ul, ol") || findGalleryRoot(parent)) return null;
		const imgs = Array.from(parent.querySelectorAll("img")).filter((img) => !isOwnElement(img) && !getElData(img, _srckey));
		if (imgs.length >= 2 && imgs.some((img) => matchesSwitcherPart(img, parent, _switcherExtraSel))) return parent;
		return null;
	}
	return null;
}

function getSwitcherMainImage(el) {
	if (!el || el.tagName !== "IMG" || isOwnElement(el) || getElData(el, _srckey)) return null;
	const host = getSwitcherHost(el);
	if (!host) return null;
	const imgs = Array.from(host.querySelectorAll("img")).filter((i) => !isOwnElement(i) && !getElData(i, _srckey));
	if (imgs.length < 2) return null;
	const main =
		imgs.find((i) => matchesSwitcherPart(i, host, _switcherMainSel)) ||
		imgs.find((i) => !matchesSwitcherPart(i, host, _switcherExtraSel));
	if (!main || main === el) return null;
	if (matchesSwitcherPart(el, host, _switcherExtraSel)) return main;
	if (!host.matches(_switcherSel)) return null;
	const mainRect = main.getBoundingClientRect();
	const elRect = el.getBoundingClientRect();
	return mainRect.width === 0 || mainRect.height === 0 || sameBounds(mainRect, elRect, 16) || rectsOverlap(mainRect, elRect)
		? main
		: null;
}

const _ownSrcAttrRe = /^data-(?:lazy-)?src(?:-|$)/i;
const _resVariantRe = /(?:[-_@]at\d+|[-_@]\d+x\d+|[-_@]\d+[wp]|[-_@]\d+x)(?=\.[a-z0-9]+(?:[?#]|$))/gi;

function isSameAssetResolutionSwitch(prevSrc, nextSrc) {
	const strip = (s) => s.split(/[?#]/)[0].replace(_resVariantRe, "");
	const a = strip(prevSrc);
	const b = strip(nextSrc);
	return Boolean(a && a === b);
}

function isOwnSrcSwitch(img, prevSrc, nextSrc) {
	if (!img || img.tagName !== "IMG" || !prevSrc || !nextSrc) return false;
	if (isSameAssetResolutionSwitch(prevSrc, nextSrc)) return true;
	const own = new Set();
	for (const attr of img.attributes) {
		if (attr.value && _ownSrcAttrRe.test(attr.name)) own.add(attr.value);
	}
	return own.has(prevSrc) && own.has(nextSrc);
}

function getSwitcherLayoutRect(el) {
	const rect = el.getBoundingClientRect();
	if (rect.width > 0 && rect.height > 0) return rect;
	const host = getSwitcherHost(el);
	return host ? host.getBoundingClientRect() : rect;
}

function isSwitcherHoverActive(img) {
	const host = getSwitcherHost(img);
	if (!host || _lockedSwHosts.has(host) || !isGalleryRootShown(host) || isInactiveImageTarget(host)) return false;
	const hRect = host.getBoundingClientRect();
	if (hRect.width < 20 || hRect.height < 20) return false;
	return Array.from(host.querySelectorAll("img")).some((other) => {
		if (other === img || isOwnElement(other) || isTransparentLayer(other)) return false;
		const r = other.getBoundingClientRect();
		return r.width >= 20 && r.height >= 20;
	});
}

function registerSwitcherImage(img) {
	if (!img || img.tagName !== "IMG") return;
	const host = getSwitcherHost(img);
	if (!host) return;
	if (_lockedSwImgs.has(img) && _lockedSwHosts.has(host) && img.hasAttribute("data-zd-sw-active") && host.hasAttribute("data-zd-sw-lock")) {
		startSwitcherTimer();
		return;
	}

	let display = window.getComputedStyle(img).display;
	if (!display || display === "none") display = "block";

	ensureStylesLoaded();
	if (!img.hasAttribute("data-zd-self-vis") && !img.hasAttribute("data-zd-float-hidden")) {
		img.setAttribute("data-zd-self-vis", img.style.visibility || "empty");
	}
	if (!_lockedSwHosts.has(host)) {
		const h = host.getBoundingClientRect().height;
		if (h > 0) host.style.setProperty("--zd-sw-h", `${h}px`);
	}

	_lockedSwImgs.add(img);
	_lockedSwHosts.add(host);
	img.setAttribute("data-zd-sw-active", display);
	host.setAttribute("data-zd-sw-lock", "");

	let anc = host;
	for (let i = 0; i < 8 && anc && anc !== document.body && anc.tagName !== "OL" && anc.tagName !== "UL"; i++) {
		_lockedSwFrames.add(anc);
		anc.setAttribute("data-zd-sw-frame", "");
		anc = anc.parentElement;
	}

	const ae = document.activeElement;
	if (ae && ae !== document.body && ae.contains && ae.contains(host)) ae.blur();

	startSwitcherTimer();
}

function isSwitcherImgActive(el) {
	if (!el.isConnected) return false;
	if (isLockedOriginal(el) || isElementModified(el)) return true;
	if (!_img_element || (_img_element !== el && getElData(_img_element, _srckey) !== el)) return false;
	return isPanelHovered() || Boolean(_rotParam || _zoomParam || _dragParam);
}

function hasOwnedSwImgIn(host) {
	for (const el of _lockedSwImgs) {
		if (!el.isConnected) {
			_lockedSwImgs.delete(el);
			continue;
		}
		if (host.contains(el)) return true;
	}
	return false;
}

function hasOwnedSwHostIn(el) {
	for (const host of _lockedSwHosts) {
		if (!host.isConnected) {
			_lockedSwHosts.delete(host);
			continue;
		}
		if (el === host || el.contains(host)) return true;
	}
	return false;
}

function syncSwitcherPins() {
	for (const el of Array.from(_lockedSwImgs)) {
		if (!isSwitcherImgActive(el)) {
			_lockedSwImgs.delete(el);
			el.removeAttribute("data-zd-sw-active");
			if (el.style.getPropertyPriority("visibility") !== "important") el.removeAttribute("data-zd-self-vis");
		}
	}
	for (const host of Array.from(_lockedSwHosts)) {
		if (!host.isConnected || !hasOwnedSwImgIn(host)) {
			_lockedSwHosts.delete(host);
			host.removeAttribute("data-zd-sw-lock");
			host.style.removeProperty("--zd-sw-h");
			if (!host.getAttribute("style")) host.removeAttribute("style");
		}
	}
	for (const el of Array.from(_lockedSwFrames)) {
		if (!el.isConnected || !hasOwnedSwHostIn(el)) {
			_lockedSwFrames.delete(el);
			el.removeAttribute("data-zd-sw-frame");
		}
	}
}

function startSwitcherTimer() {
	if (!_isExcludedHost && !_swTimer) _swTimer = setInterval(switcherTick, 250);
}

function isPassThroughClick(e) {
	if (e.type === "auxclick" && e.button !== 1) return false;
	if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return true;
	return e.type === "auxclick" && e.button === 1;
}

function inRect(el, x, y) {
	const r = el.getBoundingClientRect();
	return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && isPointInCroppedImage(el, x, y);
}

function hasStretchedPseudo(el) {
	for (const pseudo of ["::before", "::after"]) {
		const cs = window.getComputedStyle(el, pseudo);
		if (cs && cs.content && cs.content !== "none" && cs.position === "absolute") return true;
	}
	return false;
}

function inHostOrPseudoRect(host, container, x, y) {
	if (inRect(host, x, y)) return true;
	if (container && inRect(container, x, y) && hasStretchedPseudo(host)) {
		const posAncestor = host.closest("article, figure, li, [data-sctrack]") || container;
		if (inRect(posAncestor, x, y)) return true;
	}
	return false;
}

function findFloatHiddenImgAtPoint(host, x, y) {
	for (const img of host.querySelectorAll("[data-zd-float-hidden]")) {
		if (!isOwnElement(img) && (_lockedPeImgs.has(img) || _modifiedElements.has(img)) && inRect(img, x, y)) return img;
	}
	return null;
}

function findInlineModifiedTargetAtPoint(host, x, y) {
	for (const el of _modifiedElements) {
		if (!el.isConnected || el === host || isOwnElement(el) || getElData(el, _srckey) || !host.contains(el)) continue;
		if (!isElementModified(el)) continue;
		if (inRect(el, x, y)) return el;
		const container = el.parentElement;
		if (container && container !== host && host.contains(container) && inRect(container, x, y)) return container;
	}
	return null;
}

function dispatchPassThroughClick(host, e) {
	e.preventDefault();
	e.stopPropagation();
	e.stopImmediatePropagation();
	const isMid = e.type === "auxclick" && e.button === 1;
	if (!(e.ctrlKey || e.metaKey || isMid)) _lastNavIntentTime = performance.now();
	const imgTarget = host.matches("a[href]")
		? null
		: findFloatHiddenImgAtPoint(host, e.clientX, e.clientY) || findInlineModifiedTargetAtPoint(host, e.clientX, e.clientY);
	(imgTarget || host).dispatchEvent(
		new MouseEvent("click", {
			bubbles: true,
			cancelable: true,
			composed: true,
			button: 0,
			clientX: e.clientX,
			clientY: e.clientY,
			ctrlKey: e.ctrlKey || isMid,
			altKey: e.altKey,
			shiftKey: e.shiftKey,
			metaKey: e.metaKey
		})
	);
}

function findOverlayClickHost(el, x, y) {
	let node = el;
	for (let i = 0; i < 3 && node.parentElement && node.parentElement.tagName !== "BODY"; i++) {
		const p = node.parentElement;
		if (p.matches(_clickHostSel)) return p;
		for (const sib of p.children) {
			if (sib === node || isOwnElement(sib)) continue;
			if (sib.matches(_clickHostSel) && inHostOrPseudoRect(sib, p, x, y)) return sib;
			for (const h of sib.querySelectorAll(_clickHostSel)) {
				if (!isOwnElement(h) && inHostOrPseudoRect(h, p, x, y)) return h;
			}
		}
		node = p;
	}
	return null;
}

function nativeCursor(el) {
	const inl = el.style ? el.style.getPropertyValue("cursor") : "";
	const pri = inl ? el.style.getPropertyPriority("cursor") : "";
	if (inl) el.style.removeProperty("cursor");
	const c = window.getComputedStyle(el).cursor || "";
	if (inl) el.style.setProperty("cursor", inl, pri);
	return c;
}

function isPageZoomClick(host, t, x, y) {
	const cands = new Set();
	if (host && host.nodeType === 1 && !isOwnElement(host)) cands.add(host);
	if (t && t.nodeType === 1 && !isOwnElement(t)) cands.add(t);
	for (let p = t, i = 0; i < 6 && p && p !== document.body && p !== document.documentElement; i++, p = p.parentElement) {
		if (!isOwnElement(p)) cands.add(p);
		if (p === host) break;
	}
	for (const i of _lockedPeImgs) {
		if (!i.isConnected || isOwnElement(i)) continue;
		if (host && host.contains?.(i)) {
			cands.add(i);
		} else if (t && t !== host && t.nodeType === 1 && !isOwnElement(t) && t.contains?.(i) && inRect(i, x, y)) {
			cands.add(i);
		}
	}
	for (const c of cands) {
		if (nativeCursor(c).startsWith("zoom-")) return true;
	}
	return false;
}

function getClickTarget(e) {
	if (e.composedPath) {
		const path = e.composedPath();
		for (let i = 0; i < path.length; i++) {
			if (path[i]?.nodeType === 1) return path[i];
		}
	}
	return e.target?.nodeType === 1 ? e.target : e.target?.parentElement || null;
}

function findCardClickHost(card, x, y) {
	let first = null;
	for (const h of card.querySelectorAll(_clickHostSel)) {
		if (isOwnElement(h)) continue;
		if (inRect(h, x, y)) return h;
		if (!first) first = h;
	}
	return first;
}

const _ignoredClickLinks = new WeakSet();
const _videoPlayerRootCache = new WeakMap();

function findVideoPlayerRoot(el) {
	if (!el || !el.isConnected) return null;
	const now = performance.now();
	const cached = _videoPlayerRootCache.get(el);
	if (
		cached &&
		cached.interaction === _lastVideoInteractionTime &&
		now - cached.time < _shadowVideoScanTtlMs &&
		(!cached.root || cached.root.isConnected)
	) {
		return cached.root;
	}
	const baseRect = getBaseLayoutRect(el);
	if (baseRect.width < 20 || baseRect.height < 20) return null;

	const maxW = Math.max(baseRect.width * 2, 120);
	const maxH = Math.max(baseRect.height * 2, 120);
	const elGallery = findGalleryRoot(el);
	const isRealPlayerVideo = (v, scope, scopeRect) => {
		if (isOwnElement(v) || isDecorativeVideo(v) || composedClosest(v, _playerExcludeSel)) return false;
		for (let a = composedParent(v); a && a !== scope && a !== document.body && a !== document.documentElement; a = composedParent(a)) {
			if (a.nodeType !== 1) continue;
			if (a.hidden || window.getComputedStyle(a).display === "none") return false;
		}
		const vr = v.getBoundingClientRect();
		if (vr.width > 0 && vr.height > 0 && rectsOverlap(vr, scopeRect) && !rectsOverlap(vr, baseRect)) return false;
		return true;
	};
	const seen = new Set();
	let steps = 0;
	let found = null;

	for (let p = composedParent(el); !found && p && p !== document.body && p !== document.documentElement && steps < 20; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		if ((elGallery && p === elGallery) || p.tagName === "UL" || p.tagName === "OL") break;
		steps++;
		const r = p.getBoundingClientRect();
		if (r.width === 0 || r.height === 0) continue;
		if (r.width > maxW || r.height > maxH || !rectsOverlap(r, baseRect)) break;

		for (const v of p.getElementsByTagName("video")) {
			if (isRealPlayerVideo(v, p, r)) {
				found = p;
				break;
			}
		}
		if (!found) {
			for (const v of collectVideosDeep(p, new Set(), seen)) {
				if (isRealPlayerVideo(v, p, r)) {
					found = p;
					break;
				}
			}
		}
	}
	if (!found) found = el.closest?.(".ux-video--image") || null;
	_videoPlayerRootCache.set(el, { time: now, interaction: _lastVideoInteractionTime, root: found });
	return found;
}

function isInsideVideoPlayer(el) {
	return Boolean(findVideoPlayerRoot(el));
}

function findVideoPosterHost(t, x, y) {
	if (t.tagName === "IMG" || getElData(t, _bgsrckey)) return isInsideVideoPlayer(t) ? t : null;
	for (const el of _modifiedElements) {
		if (!el.isConnected || isOwnElement(el) || isOwnFloating(el)) continue;
		const base = getElData(el, _srckey) || el;
		if (!base.isConnected) continue;
		const root = findVideoPlayerRoot(base);
		if (root && inRect(root, x, y) && (composedContains(root, t) || composedContains(t, root))) return t;
	}
	for (const img of _lockedPeImgs) {
		if (!img.isConnected || isOwnElement(img) || !inRect(img, x, y)) continue;
		const root = findVideoPlayerRoot(img);
		if (root && (composedContains(root, t) || composedContains(t, root))) return img;
	}
	return null;
}

function resolvePassThrough(e) {
	const t = getClickTarget(e);
	if (!t || t.nodeType !== 1 || isOwnElement(t)) return null;
	const x = e.clientX;
	const y = e.clientY;

	let host = null;
	let kind = "";

	const path = e.composedPath ? e.composedPath() : [t];
	const panelHost = getPanelHost();
	if (panelHost && path.includes(panelHost)) return null;
	host = path.find((n) => n && n.nodeType === 1 && !isOwnElement(n) && n.matches(_clickHostSel)) || null;
	if (host) {
		kind = "path";
		const lockedCard = findOwnedLockedCard(host);
		if (lockedCard && host.getAttribute("aria-hidden") === "true" && host.hasAttribute("href")) {
			const href = host.getAttribute("href");
			const altHost = Array.from(lockedCard.querySelectorAll("a[href]")).find(
				(a) => a !== host && !isOwnElement(a) && a.getAttribute("href") === href && a.getAttribute("aria-hidden") !== "true"
			);
			if (altHost) {
				host = altHost;
				kind = "container";
			}
		}
	} else if ((t.tagName === "IMG" || t.tagName === "CANVAS") && !isOwnElement(t)) {
		host = findOverlayClickHost(t, x, y);
		if (!host && !getElData(t, _srckey) && getElData(t, _firstkey) && isElementModified(t)) {
			const restRect = getRestRect(t);
			if (restRect.width > 0 && restRect.height > 0) {
				host = findOverlayClickHost(t, restRect.left + restRect.width / 2, restRect.top + restRect.height / 2);
			}
		}
		if (!host) {
			const lockedCard = findOwnedLockedCard(t);
			if (lockedCard) host = findCardClickHost(lockedCard, x, y);
		}
		kind = "overlay";
	} else {
		host = findLockedContainerHost(t, x, y) || findModifiedContainerHost(t, x, y);
		kind = "container";
	}

	if (!host) {
		host = findCardClickTarget(x, y);
		if (host) kind = "container";
	}

	if (!host) {
		host = findVideoPosterHost(t, x, y);
		if (host) kind = host === t ? "video" : "container";
	}

	if (!host || isPageZoomClick(host, t, x, y)) return null;
	return { host, kind };
}

function findModifiedContainerHost(t, x, y) {
	for (const el of _modifiedElements) {
		if (!el.isConnected) continue;
		const src = getElData(el, _srckey);
		const base = src && src.isConnected ? src : el;
		if (base === t || isOwnElement(base) || isOwnFloating(base) || isInsideVideoPlayer(base)) continue;

		let inContainer = false;
		let container = base.parentElement;
		for (let i = 0; i < 3 && container && container.tagName !== "BODY"; i++, container = container.parentElement) {
			if (!inRect(container, x, y)) continue;
			if (composedContains(container, t) || composedContains(t, container)) {
				inContainer = true;
				break;
			}
		}
		if (!inContainer) continue;

		const rest = getRestRect(base);
		if (rest.width === 0 || rest.height === 0) continue;
		const cx = rest.left + rest.width / 2;
		const cy = rest.top + rest.height / 2;

		for (let n = base; n; n = composedParent(n)) {
			if (n.nodeType === 1 && !isOwnElement(n) && n.matches(_clickHostSel)) return n;
		}
		const overlayHost = findOverlayClickHost(base, cx, cy);
		if (overlayHost) return overlayHost;
		const card = findMediaCardRoot(base) || findOwnedLockedCard(base);
		const cardHost = card ? findCardClickHost(card, cx, cy) : null;
		if (cardHost) return cardHost;
	}
	return null;
}

function findLockedContainerHost(t, x, y) {
	if (!t || t.nodeType !== 1 || isOwnElement(t) || t.matches(_clickHostSel)) return null;
	for (const pe of _lockedPeEls) {
		if (!pe.isConnected || isOwnElement(pe) || !t.contains(pe)) continue;
		if (pe !== t && pe.matches(_clickHostSel) && inHostOrPseudoRect(pe, t, x, y)) return pe;
		for (const h of pe.querySelectorAll(_clickHostSel)) {
			if (isOwnElement(h)) continue;
			const sem = h.closest("article, figure, li, [data-sctrack]");
			const ownedCard = findOwnedLockedCard(h);
			const container =
				(sem && ownedCard ? (sem.contains(ownedCard) ? ownedCard : sem) : sem || ownedCard) ||
				pe.parentElement ||
				t;
			if (inHostOrPseudoRect(h, container, x, y)) return h;
		}
	}
	const lockedCard = findOwnedLockedCard(t);
	if (lockedCard) {
		let lockedImg = null;
		for (const img of _lockedPeImgs) {
			if (img.isConnected && lockedCard.contains(img)) {
				lockedImg = img;
				break;
			}
		}
		let imgBox = null;
		if (lockedImg) {
			for (let p = lockedImg; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
				if (_lockedPeEls.has(p)) {
					imgBox = p;
					break;
				}
			}
			if (!imgBox) imgBox = lockedImg.parentElement;
		}
		if ((lockedImg && inRect(lockedImg, x, y)) || (imgBox && inRect(imgBox, x, y))) {
			return findCardClickHost(lockedCard, x, y);
		}
	}
	return null;
}

function findUnlockedTargetAtPoint(x, y) {
	const locked = Array.from(_lockedPeEls).filter((el) => el.isConnected && el.hasAttribute("data-zd-pe"));
	const saved = locked.map((el) => [el, el.style.getPropertyValue("pointer-events"), el.style.getPropertyPriority("pointer-events")]);
	let target = null;
	try {
		for (const el of locked) {
			const orig = el.getAttribute("data-zd-pe");
			if (orig && orig !== "empty") el.style.setProperty("pointer-events", orig);
			else el.style.removeProperty("pointer-events");
		}
		target =
			deepElementsFromPoint(x, y).find(
				(n) =>
					n &&
					n.nodeType === 1 &&
					!isOwnElement(n) &&
					!isInsidePanel(n) &&
					!isOwnFloating(n) &&
					!_lockedPeImgs.has(n) &&
					!(_modifiedElements.has(n) && n.hasAttribute("data-zd-float-hidden"))
			) || null;
	} finally {
		for (const [el, value, priority] of saved) {
			if (value) el.style.setProperty("pointer-events", value, priority);
			else el.style.removeProperty("pointer-events");
		}
	}
	return target;
}

function findCardClickTarget(x, y) {
	for (const el of _modifiedElements) {
		if (!el.isConnected) continue;
		const src = getElData(el, _srckey);
		const base = src && src.isConnected ? src : el;
		if (isOwnElement(base) || isOwnFloating(base) || !getElData(base, _bgsrckey)) continue;

		const card = findOwnedLockedCard(base);
		if (!card || !(inRect(card, x, y) || inRect(el, x, y) || inRect(base, x, y))) continue;

		const points = [[x, y]];
		const rest = getRestRect(base);
		if (rest.width > 0 && rest.height > 0) points.push([rest.left + rest.width / 2, rest.top + rest.height / 2]);
		for (const [px, py] of points) {
			const target = findUnlockedTargetAtPoint(px, py);
			if (target && target !== card && card.contains(target)) return target;
		}
	}
	return null;
}

function hasPassThroughHost(e) {
	return Boolean(resolvePassThrough(e));
}

function isFreeControlClick(e, el) {
	const t = getClickTarget(e);
	const ctrl = t ? composedClosest(t, "button, [role='button']") : null;
	if (!ctrl || isOwnElement(ctrl) || composedContains(ctrl, el)) return false;

	const x = e.clientX;
	const y = e.clientY;
	const floatingCopy = getFloatCopy(el);
	if (floatingCopy && inRect(floatingCopy, x, y)) return false;
	if (!inRect(el, x, y)) return true;
	if (!floatingCopy || !el.hasAttribute("data-zd-float-hidden")) return false;
	const cRect = ctrl.getBoundingClientRect();
	const eRect = el.getBoundingClientRect();
	return !(cRect.width >= eRect.width * 0.5 && cRect.height >= eRect.height * 0.5);
}

function hasNativeLinkInPath(e) {
	const path = e.composedPath ? e.composedPath() : [e.target];
	return path.some((n) => n && n.nodeType === 1 && !isOwnElement(n) && n.matches("a[href]"));
}

function forwardPassThroughClick(e, el) {
	if ((e.type !== "click" && e.type !== "auxclick") || !e.isTrusted || !isPassThroughClick(e)) return false;
	if (isOwnFloating(el) || hasNativeLinkInPath(e)) return false;

	const r = resolvePassThrough(e);
	if (!r || (r.kind !== "overlay" && r.kind !== "container" && r.kind !== "path")) return false;
	if (r.kind === "path" && !isElementModified(el)) return false;

	dispatchPassThroughClick(r.host, e);
	return true;
}

function isContainerPassThrough(e, r) {
	if (!r) return false;
	if (r.kind === "container") return true;
	if (r.kind !== "path" || !findOwnedLockedCard(r.host) || !hasOwnedPeImgIn(r.host)) return false;
	const t = getClickTarget(e);
	return Boolean(t) && t.tagName !== "IMG" && t.tagName !== "CANVAS";
}

function onContainerPassThroughClick(e) {
	if (_isExcludedHost || !e.isTrusted || _rightBtnDown || !hasActiveExtensionState() || !isPassThroughClick(e)) return;
	if (e.type === "click" && e.button !== 0) return;
	if (e.type === "auxclick" && e.button !== 1) return;
	if (hasNativeLinkInPath(e)) return;

	const r = resolvePassThrough(e);
	if (isContainerPassThrough(e, r)) dispatchPassThroughClick(r.host, e);
}

function onMiddleDownPassThrough(e) {
	if (_isExcludedHost || !e.isTrusted || e.button !== 1 || _rightBtnDown || !hasActiveExtensionState()) return;
	if (hasNativeLinkInPath(e)) return;
	const t = getClickTarget(e);
	if (isOwnFloating(t)) return;
	const r = resolvePassThrough(e);
	const isOwnedImgTarget =
		Boolean(t) &&
		(t.tagName === "IMG" || t.tagName === "CANVAS") &&
		(_lockedPeImgs.has(t) || _modifiedElements.has(t) || Boolean(findOwnedLockedCard(t)));
	if (isContainerPassThrough(e, r) || (r && isOwnedImgTarget && (r.kind !== "path" || isElementModified(t)))) {
		e.preventDefault();
	}
}

function onSwitcherLinkClick(e) {
	if (!e.isTrusted || _isExcludedHost || !hasOwnedSetEntry(_lockedSwHosts)) return;
	if (isPassThroughClick(e) && !_rightBtnDown) return;
	const path = e.composedPath ? e.composedPath() : [e.target];
	for (const n of path) {
		if (!n || n.tagName !== "A" || isOwnElement(n)) continue;
		if (hasOwnedSwLockFor(n)) {
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
			return;
		}
	}
}

function switcherTick() {
	syncSwitcherPins();
	if ((_isExcludedHost || !hasOwnedSetEntry(_lockedSwImgs)) && _swTimer) {
		clearInterval(_swTimer);
		_swTimer = null;
	}
}

const _bgDupOwners = new WeakMap();
const _imgDupOwners = new WeakMap();
const _imgDupSaved = new WeakMap();
const _hiddenImgDups = new Set();
let _imgDupStyleObserver = null;
let _stackedDupChecked = new WeakSet();
const _hzLockOwners = new WeakMap();
const _hzLockedScopes = new Set();
const _selfFloatTrans = new WeakMap();

function getHoverZoomScope(el) {
	if (!el || !el.parentElement) return null;
	const p = el.parentElement.tagName === "PICTURE" ? el.parentElement.parentElement : el.parentElement;
	if (!p || p === document.body || p === document.documentElement) return null;
	if (p.matches?.("main, section, ul, ol, .swiper-wrapper, .slick-track, .splide__list")) return null;
	return p;
}

function hasHoverZoomOrigin(el) {
	let p = el && el.parentElement;
	for (let i = 0; i < 2 && p && p !== document.body && p !== document.documentElement; i++, p = p.parentElement) {
		const inlineStyle = p.getAttribute("style") || "";
		if (/--(?:gallery-)?zoom-origin-[xy]\s*:/i.test(inlineStyle)) return true;
	}
	return false;
}

function getHoverZoomMainImage(el) {
	if (!el || el.tagName !== "IMG" || isOwnElement(el) || getElData(el, _srckey)) return null;
	const isLikelyOverlay =
		el.getAttribute("aria-hidden") === "true" ||
		(el.parentElement?.tagName === "PICTURE" && window.getComputedStyle(el).position === "absolute");
	if (!isLikelyOverlay) return null;

	const scope = getHoverZoomScope(el);
	if (!scope) return null;
	const baseUrl = getBaseMediaUrl(el);
	const visibleCands = [];

	for (const cand of scope.querySelectorAll("img")) {
		if (cand === el || isOwnElement(cand) || isOwnFloating(cand) || getElData(cand, _srckey)) continue;
		if (cand.getAttribute("aria-hidden") === "true" || cand.closest('[aria-hidden="true"]')) continue;
		if (baseUrl && getBaseMediaUrl(cand) === baseUrl) return cand;
		visibleCands.push(cand);
	}
	if (hasHoverZoomOrigin(el) && visibleCands.length === 1) return visibleCands[0];
	return null;
}

function findOverlappingImgDuplicates(el) {
	if (!el || el.tagName !== "IMG" || !el.isConnected || getElData(el, _srckey)) return [];
	const scope = getHoverZoomScope(el);
	if (!scope) return [];
	const imgs = scope.querySelectorAll("img");
	if (imgs.length < 2) return [];
	const baseUrl = getBaseMediaUrl(el);
	const hasZoomOrigin = hasHoverZoomOrigin(el);
	if (!baseUrl && !hasZoomOrigin) return [];

	const elPic = el.closest("picture");
	const out = [];
	for (const cand of imgs) {
		if (cand === el || isOwnElement(cand) || isOwnFloating(cand) || getElData(cand, _srckey)) continue;
		const isOverlay =
			cand.getAttribute("aria-hidden") === "true" ||
			window.getComputedStyle(cand).position === "absolute" ||
			cand.closest("picture") !== elPic;
		if (!isOverlay) continue;
		if ((baseUrl && getBaseMediaUrl(cand) === baseUrl) || (hasZoomOrigin && cand.getAttribute("aria-hidden") === "true")) {
			out.push(cand);
		}
	}
	return out;
}

function findStackedImgDuplicates(el) {
	if (!el || el.tagName !== "IMG" || !el.isConnected || getElData(el, _srckey)) return [];
	const baseRect = getBaseLayoutRect(el);
	if (baseRect.width < 20 || baseRect.height < 20) return [];
	const elGallery = findGalleryRoot(el);
	const baseUrl = getBaseMediaUrl(el);
	const rawBasePath = baseUrl ? normalizeMediaUrl(baseUrl, true) : "";
	const basePath = /\.[a-z0-9]{2,5}$/i.test(rawBasePath) ? rawBasePath : "";
	if (!baseUrl && !basePath) return [];

	const cands = new Set(document.getElementsByTagName("img"));
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	if (baseRect.right > 0 && baseRect.left < winW && baseRect.bottom > 0 && baseRect.top < winH) {
		const cx = Math.min(Math.max((Math.max(baseRect.left, 0) + Math.min(baseRect.right, winW)) / 2, 1), winW - 1);
		const cy = Math.min(Math.max((Math.max(baseRect.top, 0) + Math.min(baseRect.bottom, winH)) / 2, 1), winH - 1);
		for (const node of deepElementsFromPoint(cx, cy)) {
			if (node && node.nodeType === 1) cands.add(node);
		}
	}

	const maxW = Math.max(baseRect.width * 1.5, baseRect.width + 64);
	const maxH = Math.max(baseRect.height * 1.5, baseRect.height + 64);
	let root = el;
	for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const r = p.getBoundingClientRect();
		if (r.width < 20 || r.height < 20) continue;
		if (r.width <= maxW && r.height <= maxH && rectsOverlap(r, baseRect)) {
			root = p;
		} else if (p.getRootNode?.() === document && (r.width > maxW * 2 || r.height > maxH * 2)) {
			break;
		}
	}
	if (root !== el) {
		const seen = new Set();
		const collectDeep = (node) => {
			if (!node || seen.has(node)) return;
			seen.add(node);
			if (node.querySelectorAll) {
				for (const n of node.querySelectorAll("*")) {
					if (n.tagName === "IMG" || extractBgUrl(n)) cands.add(n);
					const sr = getShadowRoot(n);
					if (sr) collectDeep(sr);
				}
			}
			const rootSr = getShadowRoot(node);
			if (rootSr) collectDeep(rootSr);
		};
		collectDeep(root);
	}

	const out = [];
	for (const cand of cands) {
		if (
			cand === el ||
			isOwnElement(cand) ||
			isOwnFloating(cand) ||
			getElData(cand, _srckey) ||
			cand.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(cand)
		) {
			continue;
		}
		if (elGallery && !composedContains(elGallery, cand)) continue;
		const cRect = cand.getBoundingClientRect();
		if (cRect.width < 20 || cRect.height < 20) continue;
		const similarSize =
			cRect.width >= baseRect.width * 0.5 &&
			cRect.height >= baseRect.height * 0.5 &&
			cRect.width <= baseRect.width * 2 &&
			cRect.height <= baseRect.height * 2;
		if (!(sameBounds(cRect, baseRect, 24) || (similarSize && rectsOverlap(cRect, baseRect)))) {
			continue;
		}
		if (composedContains(cand, el) || composedContains(el, cand)) continue;
		const candBase = getBaseMediaUrl(cand);
		if ((baseUrl && candBase === baseUrl) || (basePath && getBaseMediaUrl(cand, true) === basePath)) {
			out.push(cand);
		}
	}
	const videoCands = getCandidateVideosForRect(baseRect, el);
	if (root !== el) collectVideosDeep(root, videoCands, new Set(), true);
	for (const v of videoCands) {
		if (isOwnElement(v) || isFullscreenVideo(v) || isDecorativeVideo(v) || (isVideoStarted(v) && !v.ended) || out.includes(v)) {
			continue;
		}
		const vRect = v.getBoundingClientRect();
		if (
			sameBounds(vRect, baseRect, 24) ||
			(doesVideoPosterMatchImg(v, baseUrl, basePath) && rectsOverlap(vRect, baseRect))
		) {
			out.push(v);
		}
	}
	return out;
}

function doesVideoPosterMatchImg(v, baseUrl, basePath) {
	const poster = v?.getAttribute?.("poster")?.trim();
	if (!poster) return false;
	if (baseUrl && normalizeMediaUrl(poster) === baseUrl) return true;
	return Boolean(basePath && normalizeMediaUrl(poster, true) === basePath);
}

function findCoveringPosterVideo(el) {
	if (!el || el.tagName !== "IMG" || !el.isConnected || isOwnFloating(el) || isSvgSource(el)) return null;
	if (_hiddenImgDups.size > 0) {
		for (const dup of _hiddenImgDups) {
			if (
				dup.tagName === "VIDEO" &&
				dup.isConnected &&
				_imgDupOwners.get(dup) === el &&
				Boolean(dup.getAttribute("poster")?.trim())
			) {
				return dup;
			}
		}
	}
	const videos = document.getElementsByTagName("video");
	if (!videos.length) return null;

	const elRect = el.getBoundingClientRect();
	if (elRect.width < 20 || elRect.height < 20) return null;
	const baseRect = getBaseLayoutRect(el);
	const baseUrl = getBaseMediaUrl(el);
	const rawBasePath = baseUrl ? normalizeMediaUrl(baseUrl, true) : "";
	const basePath = /\.[a-z0-9]{2,5}$/i.test(rawBasePath) ? rawBasePath : "";

	for (let i = 0; i < videos.length; i++) {
		const v = videos[i];
		if (
			isOwnElement(v) ||
			_hiddenImgDups.has(v) ||
			isFullscreenVideo(v) ||
			isDecorativeVideo(v) ||
			(isVideoStarted(v) && !v.ended) ||
			!v.getAttribute("poster")?.trim()
		) {
			continue;
		}
		const vcs = window.getComputedStyle(v);
		if (vcs.display === "none" || vcs.visibility === "hidden" || parseFloat(vcs.opacity) < 0.05) continue;
		const vRect = v.getBoundingClientRect();
		if (vRect.width < 20 || vRect.height < 20) continue;
		const matchesBounds = sameBounds(vRect, elRect, 24) || sameBounds(vRect, baseRect, 24);
		const matchesPoster =
			doesVideoPosterMatchImg(v, baseUrl, basePath) && (rectsOverlap(vRect, elRect) || rectsOverlap(vRect, baseRect));
		if (!matchesBounds && !matchesPoster) continue;
		if (isVideoInCoveringOverlay(v, el) || !isPaintedAbove(v, el)) continue;
		return v;
	}
	return null;
}

function isInlineHoverZoomTransform(el) {
	if (!el || el.tagName !== "IMG" || getElData(el, _srckey) || el.classList.contains("fullscreen")) return false;
	if (el.closest?.(_nativeZoomHostSel)) return false;
	const t = el.style?.transform || "";
	if (!/\bscale/i.test(t)) return false;
	const hasTranslate = /\btranslate/i.test(t);
	const origin = (el.style.transformOrigin || "").trim();
	const isOriginZero = /^0(?:px|%)?(?:\s+0(?:px|%)?){1,2}$/.test(origin);
	if (hasTranslate && isOriginZero) return true;
	const isZoomCursor =
		el.style.cursor === "zoom-in" ||
		(!el.hasAttribute("data-zd-zoom-neutral") && window.getComputedStyle(el).cursor === "zoom-in");
	return isZoomCursor && (hasTranslate || Boolean(origin));
}

function getRestInlineTransform(el) {
	const t = el?.style?.transform || "";
	if (!t || !isInlineHoverZoomTransform(el)) return t;
	return t
		.replace(/\bscale(?:3d|X|Y)?\([^)]*\)/gi, "scale(1)")
		.replace(/\btranslate(?:3d|X|Y)?\([^)]*\)/gi, "translate(0px)");
}

function isAbsCenteredTranslate(el, compStyle, m) {
	if (compStyle.position !== "absolute" && compStyle.position !== "fixed") return false;
	const w = el.offsetWidth;
	const h = el.offsetHeight;
	if (!(w > 0 && h > 0)) return false;
	const rx = Math.abs(m.e / w);
	const ry = Math.abs(m.f / h);
	const sx = m.a || 1;
	const sy = m.d || 1;
	const nearHalf = (r, s) => Math.abs(r - 0.5) < 0.03 || Math.abs(r - 0.5 * s) < 0.03;
	return nearHalf(rx, sx) || nearHalf(ry, sy);
}

function hasInPlaceHoverZoom(el) {
	if (!el || el.tagName !== "IMG" || getElData(el, _srckey) || el.classList.contains("fullscreen")) return false;
	if (el.closest?.(_nativeZoomHostSel)) return false;
	if (el.hasAttribute("data-zd-zoom-neutral")) return true;
	if (isInlineHoverZoomTransform(el)) return true;
	if (findOverlappingImgDuplicates(el).length > 0) return true;
	if (hasHoverZoomOrigin(el)) return true;

	if (hasRestWrapper(el)) {
		const transform = window.getComputedStyle(el).transform;
		if (transform && transform !== "none") {
			try {
				const m = new DOMMatrix(transform);
				if (Math.hypot(m.a, m.b) >= 1.35 || Math.hypot(m.c, m.d) >= 1.35) return true;
			} catch (e) {}
		}
	}
	return false;
}

function stopImgDupStyleObserver() {
	if (_imgDupStyleObserver) {
		_imgDupStyleObserver.disconnect();
		_imgDupStyleObserver = null;
	}
}

function applyImgDupStyle(target, isVideo = target.tagName === "VIDEO") {
	if (isVideo) {
		if (
			target.style.getPropertyValue("clip-path") !== "inset(50%)" ||
			target.style.getPropertyPriority("clip-path") !== "important"
		) {
			target.style.setProperty("clip-path", "inset(50%)", "important");
		}
		return;
	}
	if (
		target.style.getPropertyValue("transition-property") !== "none" ||
		target.style.getPropertyPriority("transition-property") !== "important"
	) {
		target.style.setProperty("transition", "none", "important");
	}
	if (
		target.style.getPropertyValue("visibility") !== "hidden" ||
		target.style.getPropertyPriority("visibility") !== "important"
	) {
		target.style.setProperty("visibility", "hidden", "important");
	}
	if (
		target.style.getPropertyValue("opacity") !== "0" ||
		target.style.getPropertyPriority("opacity") !== "important"
	) {
		target.style.setProperty("opacity", "0", "important");
	}
	if (
		target.style.getPropertyValue("pointer-events") !== "none" ||
		target.style.getPropertyPriority("pointer-events") !== "important"
	) {
		target.style.setProperty("pointer-events", "none", "important");
	}
}

function watchHiddenImgDupStyle(target) {
	if (_isExcludedHost || !target || target.nodeType !== 1) return;
	if (!_imgDupStyleObserver) {
		_imgDupStyleObserver = new MutationObserver((records) => {
			if (_isExcludedHost || !_hiddenImgDups.size) {
				stopImgDupStyleObserver();
				return;
			}
			const seen = new Set();
			for (const rec of records) {
				const t = rec.target;
				if (!t || seen.has(t) || !_hiddenImgDups.has(t)) continue;
				seen.add(t);
				if (!t.isConnected) continue;
				if (isImgDupOwnerActive(_imgDupOwners.get(t))) {
					applyImgDupStyle(t, t.tagName === "VIDEO");
				}
			}
		});
	}
	_imgDupStyleObserver.observe(target, { attributes: true, attributeFilter: ["style"] });
}

function enforceHiddenImgDuplicates() {
	if (!_hiddenImgDups.size) {
		stopImgDupStyleObserver();
		return;
	}
	for (const dup of Array.from(_hiddenImgDups)) {
		if (!dup.isConnected) continue;
		if (isImgDupOwnerActive(_imgDupOwners.get(dup))) {
			applyImgDupStyle(dup, dup.tagName === "VIDEO");
		}
	}
}

function hideImgDupTarget(target, owner, useCssAttr = true) {
	const isVideo = target.tagName === "VIDEO";
	if (!_imgDupSaved.has(target)) {
		const lockedPeOrig = _lockedPeEls.has(target) ? target.getAttribute("data-zd-pe") : null;
		const savedPe =
			lockedPeOrig !== null ? (lockedPeOrig === "empty" ? "" : lockedPeOrig) : target.style.getPropertyValue("pointer-events");
		const savedPePri = lockedPeOrig !== null ? "" : target.style.getPropertyPriority("pointer-events");
		_imgDupSaved.set(
			target,
			isVideo
				? {
						isVideo: true,
						clip: target.style.getPropertyValue("clip-path"),
						clipPri: target.style.getPropertyPriority("clip-path")
					}
				: {
						trans: captureInlineTransition(target),
						vis: target.style.getPropertyValue("visibility"),
						visPri: target.style.getPropertyPriority("visibility"),
						opac: target.style.getPropertyValue("opacity"),
						opacPri: target.style.getPropertyPriority("opacity"),
						pe: savedPe,
						pePri: savedPePri,
						src: target.tagName === "IMG" ? target.getAttribute("src") || target.getAttribute("srcset") || "" : ""
					}
		);
	}
	if (useCssAttr) target.setAttribute("data-zd-img-dup", "");
	if (isVideo) {
		const sr = target.getRootNode?.();
		if (sr instanceof ShadowRoot) ensureVideoPlayWatch(sr);
	}
	const wasHidden = _hiddenImgDups.has(target);
	_hiddenImgDups.add(target);
	_imgDupOwners.set(target, owner);
	applyImgDupStyle(target, isVideo);
	if (!wasHidden || !_imgDupStyleObserver) watchHiddenImgDupStyle(target);
}

function hideOverlappingImgDuplicates(element, includeStacked = false) {
	if (!element || element.tagName !== "IMG" || !element.isConnected || getElData(element, _srckey)) return;
	const scope = getHoverZoomScope(element);
	const dups = scope ? findOverlappingImgDuplicates(element) : [];
	const hasOrigin = Boolean(scope) && dups.length === 0 && hasHoverZoomOrigin(element);
	const elPic = element.closest("picture");
	let lockHoverZoom = dups.length > 0;
	if (hasOrigin) {
		lockHoverZoom =
			Array.from(scope.querySelectorAll("picture")).some((pic) => pic !== elPic && !pic.contains(element)) ||
			Array.from(scope.querySelectorAll('img[aria-hidden="true"]')).some((img) => img !== element);
	}

	if (lockHoverZoom) {
		ensureStylesLoaded();
		_hzLockedScopes.add(scope);
		_hzLockOwners.set(scope, element);
		_hzMainEls.add(element);
		element.setAttribute("data-zd-hz-main", "");
		scope.setAttribute("data-zd-hz-lock", "");

		for (const dup of dups) {
			const targets = [dup];
			const dupPic = dup.closest("picture");
			if (dupPic && dupPic !== elPic && scope && scope.contains(dupPic)) targets.push(dupPic);
			for (const target of targets) {
				hideImgDupTarget(target, element, true);
			}
		}
	}

	if (includeStacked && !_stackedDupChecked.has(element)) {
		_stackedDupChecked.add(element);
		const stacked = findStackedImgDuplicates(element).filter((dup) => !dups.includes(dup));
		let added = 0;
		for (const dup of stacked) {
			if (!_hiddenImgDups.has(dup)) added++;
			hideImgDupTarget(dup, element, false);
		}
		if (added) d("Stacked img dups hidden", String(added));
	}
}

function isImgDupOwnerActive(owner) {
	return Boolean(
		owner &&
			owner.isConnected &&
			(owner.hasAttribute("data-zd-float-hidden") || isLockedOriginal(owner) || isElementModified(owner))
	);
}

function restoreImgDuplicates(owner, keepActive = false, skipDeferred = false) {
	if (owner) _stackedDupChecked.delete(owner);
	else if (!keepActive && !skipDeferred) _stackedDupChecked = new WeakSet();
	const scopes = Array.from(_hzLockedScopes);
	scopes.forEach((scope) => {
		const main = _hzLockOwners.get(scope);
		if (owner && main !== owner) return;
		if (!owner && skipDeferred && main && _deferredDupRestore.has(main)) return;
		if (!owner && keepActive && scope.isConnected && isImgDupOwnerActive(main)) return;
		scope.removeAttribute("data-zd-hz-lock");
		_hzLockedScopes.delete(scope);
		_hzLockOwners.delete(scope);
		if (main) {
			_hzMainEls.delete(main);
			main.removeAttribute("data-zd-hz-main");
		}
	});
	if (owner) {
		_hzMainEls.delete(owner);
		owner.removeAttribute("data-zd-hz-main");
	} else if (!keepActive) {
		for (const el of Array.from(_hzMainEls)) {
			if (skipDeferred && _deferredDupRestore.has(el)) continue;
			_hzMainEls.delete(el);
			el.removeAttribute("data-zd-hz-main");
		}
	}
	const toRestore = [];
	const dups = Array.from(_hiddenImgDups);
	dups.forEach((dup) => {
		const dupOwner = _imgDupOwners.get(dup);
		if (owner && dupOwner !== owner) return;
		if (!owner && skipDeferred && dupOwner && _deferredDupRestore.has(dupOwner)) return;
		if (!owner && keepActive && dup.isConnected && isImgDupOwnerActive(dupOwner)) return;
		const saved = _imgDupSaved.get(dup);
		dup.removeAttribute("data-zd-img-dup");
		_hiddenImgDups.delete(dup);
		_imgDupOwners.delete(dup);
		_imgDupSaved.delete(dup);
		if (dupOwner && !isImgDupOwnerActive(dupOwner)) _stackedDupChecked.delete(dupOwner);

		const restoreProp = (prop, val, pri) => {
			if (val) dup.style.setProperty(prop, val, pri);
			else dup.style.removeProperty(prop);
		};
		if (saved?.isVideo) {
			restoreProp("clip-path", saved.clip || "", saved.clipPri || "");
		} else {
			restoreProp("visibility", saved?.vis || "", saved?.visPri || "");
			restoreProp("opacity", saved?.opac || "", saved?.opacPri || "");
			restoreProp("pointer-events", saved?.pe || "", saved?.pePri || "");
			if (dup.isConnected) toRestore.push({ dup, trans: saved ? saved.trans : [] });
			else restoreInlineTransition(dup, saved ? saved.trans : []);
		}
	});
	if (!_hiddenImgDups.size) stopImgDupStyleObserver();
	if (!toRestore.length) return;
	document.documentElement.getBoundingClientRect();
	for (const { dup, trans } of toRestore) {
		restoreInlineTransition(dup, trans);
	}
}

function releaseRecycledImgDuplicates() {
	if (!_hiddenImgDups.size) return;
	const toRestore = [];
	for (const dup of Array.from(_hiddenImgDups)) {
		if (!dup.isConnected || dup.tagName !== "IMG") continue;
		const saved = _imgDupSaved.get(dup);
		if (!saved || !saved.src) continue;
		const curSrc = dup.getAttribute("src") || dup.getAttribute("srcset") || "";
		if (curSrc === saved.src) continue;
		if (isOwnSrcSwitch(dup, saved.src, curSrc)) {
			saved.src = curSrc;
			continue;
		}
		const dupOwner = _imgDupOwners.get(dup);
		dup.removeAttribute("data-zd-img-dup");
		_hiddenImgDups.delete(dup);
		_imgDupOwners.delete(dup);
		_imgDupSaved.delete(dup);
		if (dupOwner) _stackedDupChecked.delete(dupOwner);

		const restoreProp = (prop, val, pri) => {
			if (val) dup.style.setProperty(prop, val, pri);
			else dup.style.removeProperty(prop);
		};
		restoreProp("visibility", saved.vis || "", saved.visPri || "");
		restoreProp("opacity", saved.opac || "", saved.opacPri || "");
		restoreProp("pointer-events", saved.pe || "", saved.pePri || "");
		toRestore.push({ dup, trans: saved.trans || [] });
	}
	if (!_hiddenImgDups.size) stopImgDupStyleObserver();
	if (!toRestore.length) return;
	document.documentElement.getBoundingClientRect();
	for (const { dup, trans } of toRestore) {
		restoreInlineTransition(dup, trans);
	}
}

function hideOriginalImmediate(el, isBg) {
	if (!el) return;
	restorePreviewImgVisible(el);
	if (!_selfFloatTrans.has(el)) {
		_selfFloatTrans.set(el, captureInlineTransition(el));
	}
	el.style.setProperty("transition", "none", "important");
	el.setAttribute("data-zd-float-hidden", isBg ? "bg" : "");
	if (isBg && el.tagName !== "VIDEO") {
		el.style.setProperty("background-image", "none", "important");
		if (isSvgImageElement(el)) {
			el.style.setProperty("visibility", "hidden", "important");
		}
	} else {
		el.style.setProperty("visibility", "hidden", "important");
	}
}

function restoreBgDuplicates(owner, skipDeferred = false) {
	for (const dup of Array.from(_hiddenOrigBgEls)) {
		const dupOwner = _bgDupOwners.get(dup);
		if (owner && dupOwner !== owner) continue;
		if (!owner && skipDeferred && dupOwner && _deferredDupRestore.has(dupOwner)) continue;
		_hiddenOrigBgEls.delete(dup);
		_bgDupOwners.delete(dup);
		if (!dup.hasAttribute("data-zd-orig-bg")) continue;
		const origBg = dup.getAttribute("data-zd-orig-bg");
		dup.removeAttribute("data-zd-orig-bg");
		if (origBg === "empty") dup.style.removeProperty("background-image");
		else dup.style.backgroundImage = origBg;
	}
}

function restoreSelfVisibility(el) {
	if (!el) return;
	el.removeAttribute("data-zd-float-hidden");
	resumePosterVideo(el);
	const deferDups = el.isConnected && el.classList.contains("zdImgCls_animated");
	if (getElData(el, _bgsrckey)) {
		const srcData = getElData(el, _firstkey);
		if (el.style.getPropertyValue("background-image") === "none") {
			el.style.removeProperty("background-image");
			if (srcData?.origStyle?.backgroundImage !== undefined) {
				el.style.backgroundImage = srcData.origStyle.backgroundImage;
			}
		}
		if (deferDups) scheduleDeferredDupRestore(el, el.closest(_imgHostContainerSel));
		else restoreBgDuplicates(el);
	} else {
		if (deferDups) scheduleDeferredDupRestore(el, el.closest(_imgHostContainerSel));
		else restoreImgDuplicates(el);
	}
	const saved = el.getAttribute("data-zd-self-vis");
	if (saved === null) {
		el.style.removeProperty("visibility");
	} else {
		el.removeAttribute("data-zd-self-vis");
		if (saved === "empty") el.style.removeProperty("visibility");
		else el.style.visibility = saved;
	}
	if (_selfFloatTrans.has(el)) {
		const savedTrans = _selfFloatTrans.get(el);
		_selfFloatTrans.delete(el);
		if (el.isConnected) el.getBoundingClientRect();
		restoreInlineTransition(el, savedTrans);
	}
}

function touchModified(el) {
	if (!el) return;
	_modifiedElements.delete(el);
	_modifiedElements.add(el);
}

function getBaseData(el) {
	if (!el) return null;
	return getElData(getElData(el, _srckey) || el, _firstkey) || null;
}

function getBaseFilter(el) {
	return getBaseData(el)?.baseFilter || "";
}

function getBaseOpacity(el) {
	const base = getBaseData(el)?.baseOpacity;
	return base > 0 ? base : 1;
}

function normalizeEffects(fx) {
	const effects = { invert: Boolean(fx?.invert), gray: Boolean(fx?.gray) };
	for (const key of _fxNumKeys) {
		effects[key] = typeof fx?.[key] === "number" && Number.isFinite(fx[key]) ? fx[key] : _fxDefaults[key];
	}
	return effects;
}

function getFilterEffects(el) {
	return normalizeEffects(getElData(el, _fxkey));
}

function hasFxAdjustments(fx) {
	return _fxNumKeys.some((key) => fx[key] !== _fxDefaults[key]);
}

function countActiveFilters(fx) {
	return Number(fx.invert) + Number(fx.gray) + _fxNumKeys.filter((key) => fx[key] !== _fxDefaults[key]).length;
}

function isPixelMode(el) {
	return Boolean(getElData(el, _pixelkey));
}

function getCrop(el) {
	const crop = getElData(el, _cropkey);
	return { l: crop?.l || 0, t: crop?.t || 0, r: crop?.r || 0, b: crop?.b || 0 };
}

function hasCrop(el) {
	const crop = getCrop(el);
	return crop.l > 0 || crop.t > 0 || crop.r > 0 || crop.b > 0;
}

function getCropAspectRatio(el) {
	const ratio = getElData(el, _cropLockKey);
	return typeof ratio === "number" && Number.isFinite(ratio) && ratio > 0 ? ratio : 0;
}

const _cropTfState = new WeakMap();

function isCropClipped(el) {
	return Boolean(el && hasCrop(el) && _cropModeImg !== el);
}

function getCropScale(el) {
	if (!el || !hasCrop(el)) return { x: 1, y: 1 };
	const c = getCrop(el);
	return {
		x: Math.max(0.001, 1 - c.l - c.r),
		y: Math.max(0.001, 1 - c.t - c.b)
	};
}

function getDisplayWidth(el, fullW) {
	return fullW * getCropScale(el).x;
}

function getFullWidth(el, displayW) {
	return displayW / getCropScale(el).x;
}

function getCropPixelBounds(el) {
	if (!el) return null;
	const size = getElData(el, _sizekey);
	const fullW = size?.w || el.offsetWidth || 0;
	const fullH = size?.h || el.offsetHeight || 0;
	if (!(fullW > 0 && fullH > 0)) return null;

	const scale = getCropScale(el);
	const curW = fullW * scale.x;
	const curH = fullH * scale.y;
	const minBaseW = Math.max(1, Math.min(_cropMinPx, Math.round(fullW)));
	const minBaseH = Math.max(1, Math.min(_cropMinPx, Math.round(fullH)));

	const r = getCropAspectRatio(el);
	if (r > 0) {
		const maxW = Math.max(1, Math.floor(Math.min(fullW, fullH * r)));
		const maxH = Math.max(1, Math.floor(Math.min(fullH, fullW / r)));
		const minW = Math.min(maxW, Math.max(1, Math.ceil(Math.max(minBaseW, minBaseH * r))));
		const minH = Math.min(maxH, Math.max(1, Math.ceil(Math.max(minBaseH, minBaseW / r))));
		return { fullW, fullH, curW, curH, minW, maxW, minH, maxH };
	}

	const maxW = Math.max(1, Math.round(fullW));
	const maxH = Math.max(1, Math.round(fullH));
	return { fullW, fullH, curW, curH, minW: minBaseW, maxW, minH: minBaseH, maxH };
}

function fitCropAxis(startFrac, endFrac, spanFrac) {
	const span = Math.min(1, Math.max(0.001, spanFrac));
	if (span >= 1 - 1e-6) return { start: 0, end: 0 };
	const center = (startFrac + (1 - endFrac)) / 2;
	let a = center - span / 2;
	let b = center + span / 2;
	if (a < 0) {
		b -= a;
		a = 0;
	}
	if (b > 1) {
		a -= b - 1;
		b = 1;
	}
	a = Math.max(0, a);
	b = Math.min(1, b);
	return {
		start: a < 1e-6 ? 0 : a,
		end: 1 - b < 1e-6 ? 0 : 1 - b
	};
}

function recordCropTransform(el) {
	if (!el) return;
	_cropTfState.set(el, {
		rot: getElData(el, _rotkey) || 0,
		flipX: getElData(el, _flipXkey) || 1,
		flipY: getElData(el, _flipYkey) || 1
	});
}

function getVisibleBoxMetrics(
	el,
	w,
	h,
	rot = getElData(el, _rotkey) || 0,
	flipX = getElData(el, _flipXkey) || 1,
	flipY = getElData(el, _flipYkey) || 1
) {
	const rad = (rot * Math.PI) / 180;
	const cosR = Math.cos(rad);
	const sinR = Math.sin(rad);
	const cosA = Math.abs(cosR);
	const sinA = Math.abs(sinR);

	if (!isCropClipped(el)) {
		return { cw: w, ch: h, dx: 0, dy: 0, visW: w * cosA + h * sinA, visH: w * sinA + h * cosA, cropped: false };
	}

	const c = getCrop(el);
	const cw = w * Math.max(0.001, 1 - c.l - c.r);
	const ch = h * Math.max(0.001, 1 - c.t - c.b);
	const sx = (w * (c.l - c.r) * flipX) / 2;
	const sy = (h * (c.t - c.b) * flipY) / 2;
	return {
		cw,
		ch,
		dx: sx * cosR - sy * sinR,
		dy: sx * sinR + sy * cosR,
		visW: cw * cosA + ch * sinA,
		visH: cw * sinA + ch * cosA,
		cropped: true
	};
}

function getVisibleBoxInDoc(el) {
	const scrollOfs = getScrollOffset(el);
	const isFloating = Boolean(getElData(el, _srckey)) || isOwnSrcView(el);
	const sizeData = getElData(el, _sizekey);
	if (isFloating && sizeData) {
		const rawLeft = parseFloat(el.style.left);
		const rawTop = parseFloat(el.style.top);
		if (!isNaN(rawLeft) && !isNaN(rawTop)) {
			const rot = getElData(el, _rotkey) || 0;
			const m = getVisibleBoxMetrics(el, sizeData.w, sizeData.h, rot);
			const cx = rawLeft + sizeData.w / 2 + m.dx;
			const cy = rawTop + sizeData.h / 2 + m.dy;
			return { cx, cy, left: cx - m.visW / 2, top: cy - m.visH / 2, w: m.visW, h: m.visH };
		}
	}

	const rect = getSwitcherLayoutRect(el);
	const cx = rect.left + scrollOfs.x + rect.width / 2;
	const cy = rect.top + scrollOfs.y + rect.height / 2;
	return { cx, cy, left: rect.left + scrollOfs.x, top: rect.top + scrollOfs.y, w: rect.width, h: rect.height };
}

function getVisibleViewportBox(el) {
	const docBox = getVisibleBoxInDoc(el);
	const scrollOfs = getScrollOffset(el);
	return {
		cx: docBox.cx - scrollOfs.x,
		cy: docBox.cy - scrollOfs.y,
		left: docBox.left - scrollOfs.x,
		top: docBox.top - scrollOfs.y,
		w: docBox.w,
		h: docBox.h
	};
}

function isPointInCroppedImage(el, clientX, clientY) {
	if (!isCropClipped(el) || typeof clientX !== "number" || typeof clientY !== "number") return true;
	const rect = el.getBoundingClientRect();
	if (rect.width <= 0 || rect.height <= 0) return false;
	const sizeData = getElData(el, _sizekey);
	const w = el.offsetWidth || sizeData?.w || rect.width;
	const h = el.offsetHeight || sizeData?.h || rect.height;
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;
	const rad = (-(getElData(el, _rotkey) || 0) * Math.PI) / 180;
	const flipX = getElData(el, _flipXkey) || 1;
	const flipY = getElData(el, _flipYkey) || 1;
	const vx = clientX - cx;
	const vy = clientY - cy;
	const u = 0.5 + (vx * Math.cos(rad) - vy * Math.sin(rad)) / flipX / w;
	const v = 0.5 + (vx * Math.sin(rad) + vy * Math.cos(rad)) / flipY / h;
	const c = getCrop(el);
	return u >= c.l && u <= 1 - c.r && v >= c.t && v <= 1 - c.b;
}

function getMinDisplayWidth(el) {
	const data = el ? getElData(el, _firstkey) : null;
	return data && data.sw > 0 ? Math.max(1, Math.min(20, Math.round(data.sw))) : 20;
}

function getMinImageWidth(el) {
	const data = el ? getElData(el, _firstkey) : null;
	const baseMin = data && data.sw > 0 ? Math.min(20, data.sw) : 20;
	if (!el || !hasCrop(el)) return baseMin;
	const c = getCrop(el);
	return Math.min(_maxExportSide, baseMin / Math.max(0.01, 1 - c.l - c.r));
}

function hasEffectMods(el) {
	const fx = getFilterEffects(el);
	return fx.invert || fx.gray || hasFxAdjustments(fx) || isPixelMode(el) || hasCrop(el) || _cropModeImg === el;
}

function setPixelMode(el, on) {
	if (!el) return;
	if (on) {
		setElData(el, _pixelkey, true);
		el.style.setProperty("image-rendering", "pixelated", "important");
	} else {
		restoreBaseRendering(el);
	}
}

function getBrightnessPct(el) {
	const val = getElData(el, _brightkey);
	return typeof val === "number" ? val : 100;
}

function getOpacityPct(el) {
	const val = getElData(el, _opackey);
	return typeof val === "number" ? val : 100;
}

function getZoomPct(w, sw) {
	return sw > 0 ? Math.max(1, Math.round((w / sw) * 100)) : 100;
}

function restoreBaseFilter(el) {
	if (!el) return;
	const isFloat = Boolean(getElData(el, _srckey));
	const fx = getFilterEffects(el);
	const hadOwn = getBrightnessPct(el) !== 100 || fx.invert || fx.gray || hasFxAdjustments(fx);
	clearElData(el, _brightkey);
	clearElData(el, _fxkey);
	if (!isFloat && !hadOwn) return;

	const data = getBaseData(el);
	const val = (isFloat ? data?.baseFilter : data?.origStyle?.filter) || "";

	if (val) el.style.setProperty("filter", val, isFloat ? "important" : "");
	else el.style.removeProperty("filter");
}

function restoreBaseOpacity(el) {
	if (!el) return;
	const isFloat = Boolean(getElData(el, _srckey));
	const hadOwn = getOpacityPct(el) !== 100;
	clearElData(el, _opackey);
	if (!isFloat && !hadOwn) return;

	const data = getBaseData(el);
	const base = getBaseOpacity(el);
	const val = (isFloat ? (base !== 1 ? String(base) : "") : data?.origStyle?.opacity) || "";

	if (!isFloat && _previewVisImgs.has(el) && !el.hasAttribute("data-zd-float-hidden")) {
		el.style.setProperty("opacity", "1", "important");
	} else if (val) {
		el.style.setProperty("opacity", val, isFloat ? "important" : "");
	} else {
		el.style.removeProperty("opacity");
	}
}

function restoreBaseRendering(el) {
	if (!el) return;
	const isFloat = Boolean(getElData(el, _srckey));
	const hadOwn = isPixelMode(el);
	clearElData(el, _pixelkey);
	if (!isFloat && !hadOwn) return;

	const val = (isFloat ? "" : getBaseData(el)?.origStyle?.imageRendering) || "";

	if (val) el.style.imageRendering = val;
	else el.style.removeProperty("image-rendering");
}

function restoreFilterAndOpacity(el) {
	restoreBaseOpacity(el);
	restoreBaseFilter(el);
	restoreBaseRendering(el);
	clearElData(el, _cropLockKey);
	const wasCropping = _cropModeImg === el;
	if (wasCropping) _cropModeImg = null;
	if (wasCropping || hasCrop(el) || el.style.getPropertyValue("clip-path")) setCrop(el, null);
}

function applyFilterAndOpacity(el, opac, bright, fx = getFilterEffects(el)) {
	if (!el) return;
	if (opac === 100) {
		restoreBaseOpacity(el);
	} else {
		setElData(el, _opackey, opac);
		const val = Math.round(getBaseOpacity(el) * opac * 100) / 10000;
		el.style.setProperty("opacity", String(val), "important");
	}

	const effects = normalizeEffects(fx);
	const parts = [];
	if (bright !== 100) parts.push(`brightness(${bright}%)`);
	if (effects.contrast !== 100) parts.push(`contrast(${effects.contrast}%)`);
	if (effects.saturate !== 100) parts.push(`saturate(${effects.saturate}%)`);
	if (effects.sepia !== 0) parts.push(`sepia(${effects.sepia}%)`);
	if (effects.hue !== 0) parts.push(`hue-rotate(${effects.hue}deg)`);
	if (effects.invert) parts.push("invert(1)");
	if (effects.gray) parts.push("grayscale(1)");
	if (effects.blur > 0) parts.push(`blur(${effects.blur}px)`);
	if (effects.sharpen > 0) parts.push(`url(#${ensureSharpenFilter(effects.sharpen)})`);

	if (!parts.length) {
		restoreBaseFilter(el);
	} else {
		setElData(el, _brightkey, bright);
		setElData(el, _fxkey, effects);
		el.style.setProperty("filter", `${getBaseFilter(el)} ${parts.join(" ")}`.trim(), "important");
	}
}

function removeFxFilterSvg() {
	if (_fxFilterSvg) {
		_fxFilterSvg.remove();
		_fxFilterSvg = null;
	}
	_fxFilterIds.clear();
}

function buildSharpenFilter(svg, key, id) {
	const k = key / 100;
	const filter = document.createElementNS(_svgNs, "filter");
	filter.id = id;
	filter.setAttribute("color-interpolation-filters", "sRGB");
	_ownNodes.add(filter);
	const matrix = document.createElementNS(_svgNs, "feConvolveMatrix");
	matrix.setAttribute("order", "3");
	matrix.setAttribute("kernelMatrix", `0 ${-k} 0 ${-k} ${1 + 4 * k} ${-k} 0 ${-k} 0`);
	matrix.setAttribute("divisor", "1");
	matrix.setAttribute("preserveAlpha", "true");
	matrix.setAttribute("edgeMode", "duplicate");
	_ownNodes.add(matrix);
	filter.appendChild(matrix);
	svg.appendChild(filter);
}

function ensureSharpenFilter(amount) {
	const key = Math.round(amount);
	let svg = getFxFilterSvg();
	if (!svg) {
		svg = document.createElementNS(_svgNs, "svg");
		svg.setAttribute("aria-hidden", "true");
		svg.style.cssText =
			"position: absolute !important; width: 0 !important; height: 0 !important; overflow: hidden !important; pointer-events: none !important;";
		_ownNodes.add(svg);
		_fxFilterSvg = svg;
		for (const [k, existingId] of _fxFilterIds) buildSharpenFilter(svg, k, existingId);
		document.body.appendChild(svg);
	}
	const existingId = _fxFilterIds.get(key);
	if (existingId) return existingId;

	const id = `f${_randHex(6)}`;
	buildSharpenFilter(svg, key, id);
	_fxFilterIds.set(key, id);
	return id;
}

function applySharpenToCanvas(canvas, amount) {
	const w = canvas.width;
	const h = canvas.height;
	if (w < 3 || h < 3 || w * h > _maxSharpenPixels) return;

	const ctx = canvas.getContext("2d");
	const src = ctx.getImageData(0, 0, w, h).data;
	const out = new Uint8ClampedArray(src.length);
	const k = amount / 100;
	const center = 1 + 4 * k;

	for (let y = 0; y < h; y++) {
		const up = Math.max(0, y - 1) * w;
		const row = y * w;
		const down = Math.min(h - 1, y + 1) * w;
		for (let x = 0; x < w; x++) {
			const i = (row + x) * 4;
			const u = (up + x) * 4;
			const d = (down + x) * 4;
			const l = (row + Math.max(0, x - 1)) * 4;
			const r = (row + Math.min(w - 1, x + 1)) * 4;
			out[i] = center * src[i] - k * (src[u] + src[d] + src[l] + src[r]);
			out[i + 1] = center * src[i + 1] - k * (src[u + 1] + src[d + 1] + src[l + 1] + src[r + 1]);
			out[i + 2] = center * src[i + 2] - k * (src[u + 2] + src[d + 2] + src[l + 2] + src[r + 2]);
			out[i + 3] = src[i + 3];
		}
	}
	ctx.putImageData(new ImageData(out, w, h), 0, 0);
}

function getExportEffectsFilter(el, scale = 1) {
	const fx = getFilterEffects(el);
	return [
		fx.contrast !== 100 ? `contrast(${fx.contrast}%)` : "",
		fx.saturate !== 100 ? `saturate(${fx.saturate}%)` : "",
		fx.sepia !== 0 ? `sepia(${fx.sepia}%)` : "",
		fx.hue !== 0 ? `hue-rotate(${fx.hue}deg)` : "",
		fx.invert ? "invert(1)" : "",
		fx.gray ? "grayscale(1)" : "",
		fx.blur > 0 ? `blur(${fx.blur * scale}px)` : ""
	]
		.filter(Boolean)
		.join(" ");
}

function getImageUrlInfo(el) {
	if (!el) return { url: "", original: "", hiRes: "" };

	const srcImg = getElData(el, _srckey) || el;
	const bgUrl = getElData(srcImg, _bgsrckey) || getVideoPosterUrl(srcImg);
	const original =
		bgUrl ||
		(srcImg.tagName === "VIDEO" ? "" : srcImg.currentSrc || srcImg.src) ||
		(el.tagName === "VIDEO" ? "" : el.currentSrc || el.src) ||
		"";
	const upgraded =
		!bgUrl && _srcsetState.get(el)?.upgraded && el.currentSrc && el.currentSrc !== original ? el.currentSrc : "";
	const hiRes = (el.getAttribute && el.getAttribute(_hiResAttr)) || upgraded;
	return { url: hiRes || original, original, hiRes };
}

function getHiResCandidateUrl(el) {
	if (!_zoom_hiResUpgrade || !el) return "";

	const srcEl = getElData(el, _srckey) || el;
	const bgUrl = getElData(srcEl, _bgsrckey);
	if (!bgUrl && srcEl.tagName !== "IMG") return "";
	return (bgUrl ? getPlatformHiResUrl(bgUrl) : findHiResUrl(srcEl)) || "";
}

function dataUrlToBlob(dataUrl) {
	const comma = dataUrl.indexOf(",");
	const meta = dataUrl.slice(5, comma);
	const isBase64 = /;base64$/i.test(meta);
	const mime = meta.replace(/;base64$/i, "").split(";")[0] || "application/octet-stream";
	const payload = dataUrl.slice(comma + 1);
	if (!isBase64) return new Blob([decodeURIComponent(payload)], { type: mime });

	const binary = atob(payload);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return new Blob([bytes], { type: mime });
}

async function sniffImageMime(blob) {
	if (blob.type && blob.type.startsWith("image/")) return blob.type.split(";")[0].trim().toLowerCase();
	try {
		const b = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
		if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
		if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
		if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif";
		if (
			b.length >= 12 &&
			b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
			b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
		) {
			return "image/webp";
		}
		if (b.length >= 2 && b[0] === 0x42 && b[1] === 0x4d) return "image/bmp";
		if (b.length >= 4 && b[0] === 0x00 && b[1] === 0x00 && b[2] === 0x01 && b[3] === 0x00) return "image/x-icon";
		if (b.length >= 12 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
			const brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
			if (brand === "avif" || brand === "avis") return "image/avif";
			if (brand === "heic" || brand === "heix" || brand === "mif1") return "image/heic";
		}
		const head = (await blob.slice(0, 256).text()).trimStart();
		if (/^(?:<\?xml[\s\S]*?)?<svg[\s>]/i.test(head)) return "image/svg+xml";
	} catch {
	}
	return "";
}

function blobToDataUrl(blob, mime = "") {
	const src = mime && blob.type !== mime ? new Blob([blob], { type: mime }) : blob;
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(src);
	});
}

function drawElementToDataUrl(el) {
	if (!el) return "";
	const w = el.tagName === "CANVAS" ? el.width : el.naturalWidth;
	const h = el.tagName === "CANVAS" ? el.height : el.naturalHeight;
	if (!(w > 0 && h > 0)) return "";
	const scale = Math.min(1, _maxExportSide / Math.max(w, h), Math.sqrt(_maxExportPixels / (w * h)));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(w * scale));
	canvas.height = Math.max(1, Math.round(h * scale));
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	try {
		ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
		const png = canvas.toDataURL("image/png");
		if (png.length <= _maxViewerDataUrlChars) return png;
		const webp = canvas.toDataURL("image/webp", 0.92);
		return webp.startsWith("data:image/webp") && webp.length <= _maxViewerDataUrlChars ? webp : "";
	} catch {
		return "";
	}
}

async function resolveOpenTabData(el) {
	if (!el) return { url: "" };
	const { url } = getImageUrlInfo(el);
	if (url && !/^(?:blob|data):/i.test(url)) return { url };
	if (/^data:image\//i.test(url)) {
		return url.length <= _maxViewerDataUrlChars ? { url: "", dataUrl: url } : { url: "" };
	}

	const srcEl = getElData(el, _srckey) || el;
	if (/^blob:/i.test(url)) {
		try {
			const response = await fetch(url);
			if (response.ok) {
				const blob = await response.blob();
				if (blob.size > 0 && blob.size <= _maxViewerBlobBytes) {
					const mime = await sniffImageMime(blob);
					if (mime) {
						const dataUrl = await blobToDataUrl(blob, mime);
						if (dataUrl.length <= _maxViewerDataUrlChars) return { url: "", dataUrl };
					}
				}
			}
		} catch {
		}
		const liveImg =
			srcEl.tagName === "IMG" && srcEl.complete && srcEl.naturalWidth > 0
				? srcEl
				: el.tagName === "IMG" && el.complete && el.naturalWidth > 0
					? el
					: null;
		const fallback = drawElementToDataUrl(liveImg);
		return fallback ? { url: "", dataUrl: fallback } : { url: "" };
	}

	if (srcEl.tagName === "CANVAS") {
		const dataUrl = drawElementToDataUrl(srcEl);
		return dataUrl ? { url: "", dataUrl } : { url: "" };
	}

	return { url };
}

async function copyTextToClipboard(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
	}

	const area = document.createElement("textarea");
	area.value = text;
	area.setAttribute("readonly", "");
	area.style.cssText = "position: fixed !important; top: -1000px !important; opacity: 0 !important;";
	document.documentElement.appendChild(area);
	area.select();
	try {
		return document.execCommand("copy");
	} catch {
		return false;
	} finally {
		area.remove();
	}
}

function getFileNameFromUrl(url) {
	if (!url || /^(?:data|blob):/i.test(url)) return { base: "", ext: "" };
	try {
		const last = new URL(url, location.href).pathname.split("/").filter(Boolean).pop() || "";
		let name = last;
		try {
			name = decodeURIComponent(last);
		} catch {
		}
		name = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim();
		const dot = name.lastIndexOf(".");
		const ext = dot > 0 && /^[a-z0-9]{2,5}$/i.test(name.slice(dot + 1)) ? name.slice(dot + 1).toLowerCase() : "";
		const base = (ext ? name.slice(0, dot) : name).replace(/^\.+/, "").slice(0, 120);
		return { base, ext };
	} catch {
		return { base: "", ext: "" };
	}
}

function formatFileSize(bytes) {
	if (!(bytes > 0)) return "";
	const units = ["B", "KB", "MB", "GB"];
	let value = bytes;
	let unit = 0;
	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit++;
	}
	const digits = unit === 0 || value >= 100 ? 0 : 1;
	let text = value.toFixed(digits);
	try {
		text = new Intl.NumberFormat(browser.i18n.getUILanguage().replace(/_/g, "-"), {
			maximumFractionDigits: digits,
			minimumFractionDigits: digits
		}).format(value);
	} catch {
	}
	return `${text} ${units[unit]}`;
}

function formatImageType(mime, url) {
	if (_imageTypeNames[mime]) return _imageTypeNames[mime];
	const ext = getFileNameFromUrl(url).ext;
	if (ext) return ext === "jpg" || ext === "jpeg" ? "JPEG" : ext === "webp" ? "WebP" : ext.toUpperCase();
	const sub = (mime || "").split("/")[1];
	return mime.startsWith("image/") && sub ? sub.replace(/^x-/, "").toUpperCase() : "";
}

function loadImageInfo(url) {
	if (/^data:/i.test(url)) {
		const comma = url.indexOf(",");
		const meta = url.slice(5, comma);
		const isBase64 = /;base64$/i.test(meta);
		const payload = url.slice(comma + 1);
		const size = isBase64
			? Math.floor((payload.length * 3) / 4) - (payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0)
			: payload.length;
		return Promise.resolve({ type: meta.replace(/;base64$/i, "").split(";")[0].toLowerCase(), size });
	}
	if (/^blob:/i.test(url)) {
		return fetch(url)
			.then((response) => response.blob())
			.then(async (blob) => ({ type: await sniffImageMime(blob), size: blob.size }));
	}
	return browser.runtime.sendMessage({ id: "image-info", url }).then((res) => {
		if (!res?.ok) throw new Error(res?.error || "image-info failed");
		return { type: res.type, size: res.size };
	});
}

function getImageInfoText(url) {
	if (!url) return "";
	const cached = _imgInfoCache.get(url);
	if (cached !== undefined) return cached;
	if (_imgInfoPending.has(url)) return "";

	_imgInfoPending.add(url);
	const finish = (info) => {
		const text = [formatImageType(info?.type || "", url), formatFileSize(info?.size)].filter(Boolean).join(" \u00B7 ");
		if (!_imgInfoCache.has(url) && _imgInfoCache.size >= _imgInfoCacheLimit) {
			_imgInfoCache.delete(_imgInfoCache.keys().next().value);
		}
		_imgInfoCache.set(url, text);
		_imgInfoPending.delete(url);
		const shadow = getPanelShadow();
		if (shadow) updatePanelMeta(shadow);
	};
	loadImageInfo(url).then(finish, () => finish(null));
	return "";
}

function getDisplayedImageUrl(el) {
	if (!el) return "";
	const src = getElData(el, _srckey) || el;
	const bgUrl = getElData(el, _bgsrckey) || getElData(src, _bgsrckey) || getVideoPosterUrl(src);
	return (
		bgUrl ||
		(el.tagName === "VIDEO" ? "" : el.currentSrc || el.src) ||
		(src.tagName === "VIDEO" ? "" : src.currentSrc || src.src) ||
		""
	);
}

function getExportFilter(filter, scale) {
	if (!filter || filter.includes("url(")) return "";
	if (scale === 1) return filter;
	return filter.replace(/(-?[\d.]+)px/g, (m, num) => `${parseFloat(num) * scale}px`);
}

function getCoverCropRect(fit, objPos, natW, natH, boxW, boxH) {
	if (fit !== "cover" || !(natW > 0 && natH > 0)) return null;

	const scale = Math.max(boxW / natW, boxH / natH);
	const sw = boxW / scale;
	const sh = boxH / scale;
	const pos = (objPos || "50% 50%").trim().split(/\s+(?![^(]*\))/);
	const left = resolveObjectPos(pos[0], boxW - natW * scale, 1);
	const top = resolveObjectPos(pos[1] ?? "50%", boxH - natH * scale, 1);

	return {
		sx: Math.max(0, Math.min(natW - sw, -left / scale)),
		sy: Math.max(0, Math.min(natH - sh, -top / scale)),
		sw,
		sh
	};
}

function getContainDrawRect(fit, objPos, natW, natH, boxW, boxH) {
	if (fit !== "contain" || !(natW > 0 && natH > 0)) return null;
	const natRatio = natW / natH;
	const boxRatio = boxW / boxH;
	if (Math.abs(natRatio - boxRatio) / Math.max(natRatio, boxRatio) <= 0.005) return null;

	let dw = boxW;
	let dh = boxH;
	if (natRatio > boxRatio) dh = boxW / natRatio;
	else dw = boxH * natRatio;
	const pos = (objPos || "50% 50%").trim().split(/\s+(?![^(]*\))/);
	const left = resolveObjectPos(pos[0], boxW - dw, 1);
	const top = resolveObjectPos(pos[1] ?? "50%", boxH - dh, 1);
	return { dx: left - boxW / 2, dy: top - boxH / 2, dw, dh };
}

const _svgUnitPx = { px: 1, pt: 96 / 72, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, q: 96 / 101.6 };

function decodeSvgBytes(bytes, contentType = "") {
	let enc = "";
	const ctMatch = contentType.match(/charset\s*=\s*["']?([^;\s"']+)/i);
	if (ctMatch) {
		enc = ctMatch[1];
	} else {
		let head = "";
		const len = Math.min(bytes.length, 256);
		for (let i = 0; i < len; i++) head += String.fromCharCode(bytes[i]);
		const xmlMatch = head.match(/<\?xml\b[^>]*\bencoding\s*=\s*["']([^"']+)["']/i);
		if (xmlMatch) enc = xmlMatch[1];
	}
	if (enc) {
		try {
			return new TextDecoder(enc).decode(bytes);
		} catch {}
	}
	return new TextDecoder("utf-8").decode(bytes);
}

function decodeSvgDataUrl(dataUrl) {
	if (!/^data:image\/svg\+xml/i.test(dataUrl)) return "";
	const comma = dataUrl.indexOf(",");
	if (comma === -1) return "";
	const meta = dataUrl.slice(5, comma);
	const payload = dataUrl.slice(comma + 1);
	try {
		if (/;base64(?:;|$)/i.test(meta)) {
			const bin = atob(payload);
			const bytes = new Uint8Array(bin.length);
			for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
			return decodeSvgBytes(bytes, meta);
		}
		try {
			return decodeURIComponent(payload);
		} catch {
			return payload;
		}
	} catch {
		return "";
	}
}

function encodeSvgDataUrl(svgText) {
	const bytes = new TextEncoder().encode(svgText);
	let bin = "";
	for (let i = 0; i < bytes.length; i += 0x4000) {
		bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x4000));
	}
	return `data:image/svg+xml;base64,${btoa(bin)}`;
}

function parseSvgLengthPx(raw) {
	if (!raw) return 0;
	const m = raw.trim().match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(px|pt|pc|in|cm|mm|q)?$/i);
	if (!m) return 0;
	const val = parseFloat(m[1]);
	if (!(val > 0)) return 0;
	return val * (_svgUnitPx[(m[2] || "px").toLowerCase()] || 1);
}

function parseSvgInfo(svgText) {
	if (!svgText) return null;
	try {
		const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
		const svg = doc.documentElement;
		if (!svg || svg.localName !== "svg" || doc.querySelector("parsererror")) return null;
		const par = svg.getAttribute("preserveAspectRatio") || "";
		const none = /^\s*none\b/i.test(par);
		const vb = (svg.getAttribute("viewBox") || "")
			.trim()
			.match(
				/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?[\s,]+[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?[\s,]+([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)[\s,]+([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)$/i
			);
		const vbW = vb ? parseFloat(vb[1]) : 0;
		const vbH = vb ? parseFloat(vb[2]) : 0;
		const hasViewBox = vbW > 0 && vbH > 0;
		const attrW = parseSvgLengthPx(svg.getAttribute("width"));
		const attrH = parseSvgLengthPx(svg.getAttribute("height"));
		let w = 0;
		let h = 0;
		if (attrW > 0 && attrH > 0) {
			w = attrW;
			h = attrH;
		} else if (hasViewBox) {
			if (attrW > 0) {
				w = attrW;
				h = attrW * (vbH / vbW);
			} else if (attrH > 0) {
				w = attrH * (vbW / vbH);
				h = attrH;
			} else {
				w = vbW;
				h = vbH;
			}
		}
		return { svg, w, h, attrW, attrH, hasViewBox, none, canResize: hasViewBox || (attrW > 0 && attrH > 0) };
	} catch {
		return null;
	}
}

function buildResizedSvgDataUrl(svgInfo, rasterW, rasterH) {
	if (!svgInfo?.canResize || !(rasterW > 0 && rasterH > 0)) return "";
	try {
		const svg = svgInfo.svg;
		if (!svg.getAttribute("xmlns")) svg.setAttribute("xmlns", _svgNs);
		if (!svgInfo.hasViewBox) svg.setAttribute("viewBox", `0 0 ${svgInfo.attrW} ${svgInfo.attrH}`);
		svg.setAttribute("width", String(rasterW));
		svg.setAttribute("height", String(rasterH));
		if (svg.style) {
			svg.style.removeProperty("width");
			svg.style.removeProperty("height");
		}
		return encodeSvgDataUrl(new XMLSerializer().serializeToString(svg));
	} catch {
		return "";
	}
}

function isElementModified(el) {
	if (!el || !el.isConnected) return false;
	if (getElData(el, _srckey) || isPinned(el) || isOwnFloating(el) || el.classList.contains(_draggedCls)) return true;

	const d = getElData(el, _firstkey);
	const s = getElData(el, _sizekey);
	const r = getElData(el, _rotkey) || 0;
	const fx = getElData(el, _flipXkey) || 1;
	const fy = getElData(el, _flipYkey) || 1;
	const hasOpac = getOpacityPct(el) !== 100;
	const hasBright = getBrightnessPct(el) !== 100;

	if (d && s && (Math.abs(s.w - d.sw) > 2 || Math.abs(s.h - d.sh) > 2)) return true;
	return r !== 0 || fx !== 1 || fy !== 1 || hasOpac || hasBright || hasEffectMods(el);
}

function getRedirectedTarget(el) {
	if (!el) return el;
	const host = el.closest ? el.closest(".imgContainer, .richImage") : null;
	if (host) {
		const ovrr = host.querySelector("img.ovrr");
		if (ovrr && ovrr !== el && !isInactiveImageTarget(ovrr)) {
			el = ovrr;
		}
	}
	const swMain = getSwitcherMainImage(el);
	if (swMain) el = swMain;
	const hzMain = getHoverZoomMainImage(el);
	if (hzMain) el = hzMain;
	const floatingCopy = getFloatCopy(el);
	if (isOwnFloating(floatingCopy)) {
		return floatingCopy;
	}
	return el;
}

function findNextModifiedImage(excludeImg, visibleOnly = false) {
	const isExcluded = (target) => {
		if (!target) return true;
		if (excludeImg) {
			if (target === excludeImg || getElData(target, _srckey) === excludeImg) return true;
			const excSrc = getElData(excludeImg, _srckey);
			if (excSrc && (target === excSrc || getElData(target, _srckey) === excSrc)) return true;
		}
		return false;
	};
	const isPanelSafe = (target) =>
		!isFloatViewGone(target) &&
		(!getElData(target, _srckey) || isFloatHandOffSafe(target)) &&
		!isBlockedBySiteOverlay(target) &&
		!isBgTargetBlocked(target);

	const seen = new Set();
	let fallback = null;
	const modArr = Array.from(_modifiedElements);
	for (let i = modArr.length - 1; i >= 0; i--) {
		const el = getRedirectedTarget(modArr[i]);
		if (!el || seen.has(el)) continue;
		seen.add(el);
		if (
			el.isConnected &&
			!isExcluded(el) &&
			isElementModified(el) &&
			!isInlineTargetOccluded(el) &&
			(!visibleOnly || isPanelSafe(el))
		) {
			if (isImageShownInViewport(el, true)) return el;
			if (!visibleOnly && !fallback) fallback = el;
		}
	}

	const exImgWrapper = getExImgWrapper();
	if (exImgWrapper) {
		const floatImgs = Array.from(exImgWrapper.querySelectorAll(`img.${_zdImgCls}`));
		for (let i = floatImgs.length - 1; i >= 0; i--) {
			const fImg = floatImgs[i];
			if (!fImg || seen.has(fImg)) continue;
			seen.add(fImg);
			if (fImg.isConnected && !isExcluded(fImg) && isElementModified(fImg) && (!visibleOnly || isPanelSafe(fImg))) {
				if (isImageShownInViewport(fImg, true)) return fImg;
				if (!visibleOnly && !fallback) fallback = fImg;
			}
		}
	}

	return fallback;
}

function getTargetForPanel() {
	const next = findNextModifiedImage(null);
	if (next && !isBgTargetBlocked(next)) return next;
	if (
		_lastResetElement &&
		_lastResetElement.isConnected &&
		!isBgTargetBlocked(_lastResetElement) &&
		!isInlineTargetOccluded(_lastResetElement)
	) {
		return _lastResetElement;
	}
	return null;
}

function getElData(el, key) {
	if (!el || !elementDataMap.has(el)) return undefined;
	return elementDataMap.get(el)[key];
}

function setElData(el, key, value) {
	if (!el) return;
	if (key !== _bgsrckey && key !== _bgsizekey) touchModified(el);
	if (!elementDataMap.has(el)) {
		elementDataMap.set(el, {});
	}
	elementDataMap.get(el)[key] = value;
}

function clearElData(el, key) {
	const rec = el && elementDataMap.get(el);
	if (rec) delete rec[key];
}

function getFloatCopy(el) {
	if (!el || getElData(el, _srckey)) return null;
	const data = getElData(el, _firstkey);
	const copy = data?.floatEl;
	if (copy && copy.isConnected) return copy;
	if (data && copy) data.floatEl = null;
	return null;
}

function isLockedOriginal(el) {
	if (!el) return false;
	return isOwnFloating(getFloatCopy(el));
}

function detachGlobalPointerListeners(force = false) {
	if (!force && (_rotParam || _zoomParam || _dragParam)) return;
	window.removeEventListener("pointermove", onGlobalMouseMove, true);
	window.removeEventListener("pointerup", onGlobalMouseUp, true);
	window.removeEventListener("pointercancel", onGlobalMouseUp, true);
}

function cancelDrag() {
	if (!_dragParam) return;
	if (_dragParam.obj) _dragParam.obj.classList.remove("zdImgCls_draggingCur");
	_dragParam = null;
	_dragMoved = false;
	detachGlobalPointerListeners();
}

function isSameImageGroup(a, b) {
	if (!a || !b) return false;
	return a === b || getElData(a, _srckey) === b || getElData(b, _srckey) === a;
}

function startRotation(e, targetEl) {
	if (_isExcludedHost) return;

	const el = targetEl || _img_element || _current_element;
	if (!el) return;

	cancelDrag();

	if (!_img_element || (getPanelHost() && !isSameImageGroup(_img_element, el))) {
		setZoom(el, null, true);
		syncPanelValues();
	}

	if (_rclickTimer) {
		clearTimeout(_rclickTimer);
		_rclickTimer = null;
	}
	if (_badgeTimer) {
		clearTimeout(_badgeTimer);
		_badgeTimer = null;
	}

	const target = _img_element || el;
	disableAnim(target);
	syncBaseRect(target);
	ensureStylesLoaded();
	ensureElevatedZIndex(target);
	target.classList.add("zdImgCls_actionActive");

	const vBox = getVisibleViewportBox(target);
	const cx = vBox.cx;
	const cy = vBox.cy;
	const startAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
	const baseRot = getElData(target, _rotkey) || 0;

	_rotParam = {
		obj: target,
		cx,
		cy,
		startAngle,
		baseRot,
		hasRotated: false
	};

	_ctx_show = false;
	showZoomBadge();

	window.addEventListener("pointermove", onGlobalMouseMove, true);
	window.addEventListener("pointerup", onGlobalMouseUp, true);
	window.addEventListener("pointercancel", onGlobalMouseUp, true);
	d("Rotation Start", `deg: ${baseRot}`);
}

function handleRotationMove(e) {
	if (!_rotParam || !_rotParam.obj) return;

	const curAngle = Math.atan2(e.clientY - _rotParam.cy, e.clientX - _rotParam.cx) * (180 / Math.PI);
	const delta = curAngle - _rotParam.startAngle;
	const newDeg = normalizeRot(Math.round(_rotParam.baseRot + delta));

	imgRotate(newDeg, _rotParam.obj);
	showZoomBadge();

	_rotParam.hasRotated = true;
	markRcModified(_rotParam.obj);
	_ctx_show = false;

	e.preventDefault();
	e.stopPropagation();
}

function removeBadgeImmediate() {
	if (_badgeTimer) {
		clearTimeout(_badgeTimer);
		_badgeTimer = null;
	}
	if (_badgeRemoveTimer) {
		clearTimeout(_badgeRemoveTimer);
		_badgeRemoveTimer = null;
	}
	if (_badgeEl) {
		_badgeEl.remove();
		_badgeEl = null;
	}
}

function fadeOutBadge() {
	const b = getBadgeEl();
	if (!b) return;
	b.style.opacity = "0";
	if (_badgeRemoveTimer) clearTimeout(_badgeRemoveTimer);
	const delay = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 20 : 220;
	_badgeRemoveTimer = setTimeout(() => {
		_badgeRemoveTimer = null;
		if (_badgeEl === b && b.style.opacity === "0") {
			b.remove();
			_badgeEl = null;
		}
	}, delay);
}

function scheduleBadgeFadeOut() {
	if (_rightBtnDown) return;
	if (_badgeTimer) clearTimeout(_badgeTimer);
	_badgeTimer = setTimeout(() => {
		if (!_rightBtnDown && !_rotParam && !_zoomParam) {
			fadeOutBadge();
		}
	}, 800);
}

function stopRotation() {
	if (!_rotParam) return;
	if (_rotParam.obj) _rotParam.obj.classList.remove("zdImgCls_actionActive");
	if (_rotParam.hasRotated) {
		_cancelNextClick = true;
		_ctx_show = false;
	}
	_rotParam = null;
	syncSwitcherPins();
	detachGlobalPointerListeners();
	d("Rotation End", "");

	scheduleBadgeFadeOut();
	refreshShortcutTimeout();
}

function startQuickZoom(e, targetEl) {
	if (_isExcludedHost) return;

	const el = targetEl || _img_element || _current_element;
	if (!el) return;

	cancelDrag();

	if (!_img_element || (getPanelHost() && !isSameImageGroup(_img_element, el))) {
		setZoom(el, null, true);
		syncPanelValues();
	}

	if (_rclickTimer) {
		clearTimeout(_rclickTimer);
		_rclickTimer = null;
	}
	if (_badgeTimer) {
		clearTimeout(_badgeTimer);
		_badgeTimer = null;
	}

	let target = _img_element || el;
	disableAnim(target);
	syncBaseRect(target);
	const currentSize = getElData(target, _sizekey) || { w: target.offsetWidth, h: target.offsetHeight };
	const src_elem = getElData(target, _srckey);
	const isSinglePageImg = isOwnSrcView(target);

	if (!src_elem && !isSinglePageImg && target.tagName.toUpperCase() !== "CANVAS") {
		generateImgEx({ w: currentSize.w, h: currentSize.h });
		target = _img_element;
	}

	const freshSize = getElData(target, _sizekey) || currentSize;

	disableAnim(target);
	ensureStylesLoaded();
	ensureElevatedZIndex(target);
	target.classList.add("zdImgCls_actionActive");

	_zoomParam = {
		obj: target,
		startY: e.clientY,
		startW: freshSize.w,
		startH: freshSize.h,
		hasZoomed: false
	};

	_ctx_show = false;
	showZoomBadge();

	window.addEventListener("pointermove", onGlobalMouseMove, true);
	window.addEventListener("pointerup", onGlobalMouseUp, true);
	window.addEventListener("pointercancel", onGlobalMouseUp, true);
	d("QuickZoom Start", `W: ${_zoomParam.startW}`);
}

function handleQuickZoomMove(e) {
	if (!_zoomParam || !_zoomParam.obj) return;

	const deltaY = e.clientY - _zoomParam.startY;
	const scale = Math.exp(deltaY * 0.01);

	let newW = _zoomParam.startW * scale;
	let newH = _zoomParam.startH * scale;

	const data = getElData(_zoomParam.obj, _firstkey);
	const minW = getMinImageWidth(_zoomParam.obj);
	if (data && newW < minW) {
		newW = minW;
		newH = (data.sh / data.sw) * minW;
	}

	const limSize = clampMaxSide(newW, newH);
	setImageRect({ w: limSize.w, h: limSize.h });
	showZoomBadge();

	_zoomParam.hasZoomed = true;
	markRcModified(_zoomParam.obj);
	_ctx_show = false;

	e.preventDefault();
	e.stopPropagation();
}

function stopQuickZoom() {
	if (!_zoomParam) return;
	if (_zoomParam.obj) _zoomParam.obj.classList.remove("zdImgCls_actionActive");
	if (_zoomParam.hasZoomed) {
		_cancelNextClick = true;
		_ctx_show = false;
	}
	_zoomParam = null;
	detachGlobalPointerListeners();
	d("QuickZoom End", "");

	scheduleBadgeFadeOut();
	refreshShortcutTimeout();
}

function onGlobalMouseMove(e) {
	if (_rotParam) {
		handleRotationMove(e);
	} else if (_zoomParam) {
		handleQuickZoomMove(e);
	} else if (_dragParam) {
		imgDrag(e.clientX, e.clientY);
		e.preventDefault();
		e.stopPropagation();
		e.stopImmediatePropagation();
	}
}

function onGlobalMouseUp(e) {
	let stoppedAction = false;
	if (_rotParam) {
		stopRotation();
		stoppedAction = true;
	}
	if (_zoomParam) {
		stopQuickZoom();
		stoppedAction = true;
	}
	if (_dragParam) {
		const draggedObj = _dragParam.obj;
		if (draggedObj) draggedObj.classList.remove("zdImgCls_draggingCur");
		if (_dragMoved) _cancelNextClick = true;
		_dragParam = null;
		const panelHost = getPanelHost();
		if (draggedObj && panelHost && !panelHost.matches(":hover") && !panelHasFocus()) clearBorderStyles(draggedObj);
		d("Drag End", "");
		stoppedAction = true;
	}

	if (stoppedAction) {
		e.preventDefault();
		e.stopPropagation();
		e.stopImmediatePropagation();
	}

	detachGlobalPointerListeners();
}

const _nonEditableInputTypes = new Set(["button", "submit", "reset", "image"]);

function isEditableTarget(el) {
	if (!el) return false;
	const tag = el.tagName ? el.tagName.toUpperCase() : "";
	if (tag === "INPUT") return !_nonEditableInputTypes.has((el.type || "").toLowerCase());
	if (tag === "TEXTAREA" || tag === "SELECT") return true;
	if (el.isContentEditable) return true;
	return Boolean(el.getAttribute && el.getAttribute("role") === "textbox");
}

function updateHoverTarget(data) {
	_stackMemo = {
		x: data.x,
		y: data.y,
		stack: null,
		inactiveStack: null,
		inactive: null,
		previewVideos: null,
		decorative: null,
		noZoomLens: null
	};
	try {
		updateHoverTargetCore(data);
	} finally {
		_stackMemo = null;
	}
}

function updateHoverTargetCore(data) {
	const { x, y, path } = data;

	let t = data.target;
	if (path.length > 0) {
		t = path.find((el) => el.tagName === "IMG" || el.tagName === "CANVAS") || path[0];
	}

	const visualImg = getVisualTarget(x, y, t, false);
	if (visualImg && (visualImg.tagName === "IMG" || visualImg.tagName === "CANVAS" || isVideoPosterElement(visualImg, x, y))) {
		t = visualImg;
	}

	if (!t) {
		_hoverTarget = null;
		return;
	}

	const panel = getPanelHost();
	if (panel && (t === panel || panel.contains(t) || path.includes(panel))) {
		_hoverTarget = null;
		return;
	}

	let isBlocked;
	const blocked = () => (isBlocked ??= isBlockedBySiteOverlay(t));

	if (isInactiveImageTarget(t, x, y)) {
		const bgThumb = findBgThumbUnderPoint(x, y, null, false) || findVideoPosterUnderPoint(x, y, null, false);
		if (bgThumb && !blocked()) {
			extractBgUrlIfEnabled(bgThumb, false);
			_hoverTarget = bgThumb;
		} else {
			_hoverTarget = null;
		}
		return;
	}

	if (t.tagName === "IMG" || t.tagName === "CANVAS" || isOwnFloating(t)) {
		const rect = t.getBoundingClientRect();
		if (!isTooSmallTarget(t, rect) && isPointInCroppedImage(t, x, y)) {
			_hoverTarget = blocked() ? null : t;
			return;
		}
	}

	if (_hoverTarget && _hoverTarget !== t && _hoverTarget.tagName === "IMG" && !isTooSmallTarget(_hoverTarget) && hitCheck(_hoverTarget, x, y)) {
		if (blocked()) _hoverTarget = null;
		return;
	}

	if (t.tagName !== "BODY" && t.tagName !== "HTML") {
		const imgs = t.getElementsByTagName("img");
		for (let i = 0; i < imgs.length && i < 3; i++) {
			const img = imgs[i];
			const rect = img.getBoundingClientRect();
			if (!isTooSmallTarget(img, rect) && hitCheck(img, x, y)) {
				_hoverTarget = blocked() ? null : img;
				return;
			}
		}
	}

	const wrapper = t.closest("a, button, picture, figure") || t.parentNode;
	if (wrapper && wrapper.querySelector) {
		const img = wrapper.querySelector("img, canvas");
		if (img) {
			const rect = img.getBoundingClientRect();
			if (!isTooSmallTarget(img, rect) && hitCheck(img, x, y)) {
				_hoverTarget = blocked() ? null : img;
				return;
			}
		}
	}

	if (!isPointInVideoControls(t, x, y) && hasEnabledBgUrl(t)) {
		const rect = t.getBoundingClientRect();
		if (!isTooSmallTarget(t, rect)) {
			if (blocked()) {
				_hoverTarget = null;
				return;
			}
			extractBgUrlIfEnabled(t, false);
			_hoverTarget = t;
			return;
		}
	}

	const bgThumb = findBgThumbUnderPoint(x, y, null, false) || findVideoPosterUnderPoint(x, y, null, false);
	if (bgThumb) {
		if (blocked()) {
			_hoverTarget = null;
			return;
		}
		extractBgUrlIfEnabled(bgThumb, false);
		_hoverTarget = bgThumb;
		return;
	}

	_hoverTarget = null;
}

function ensureKeyboardFocus() {
	if (!_zoom_enableKeyShortcuts) return;

	const now = Date.now();
	if (now - _lastFocusAttempt < 300) return;

	const ae = document.activeElement;
	if (isEditableTarget(ae)) return;

	const focusInChildFrame = Boolean(ae && (ae.tagName === "IFRAME" || ae.tagName === "FRAME"));
	if (document.hasFocus() && !focusInChildFrame) return;

	_lastFocusAttempt = now;
	try {
		if (focusInChildFrame) ae.blur();
		window.focus();
	} catch (err) {}
}

function syncHoverContextMenu() {
	if (_isFirefox || !_zoom_enableCxt) return;
	const hasTarget = Boolean(_hoverTarget && _hoverTarget.isConnected && !isLockedOriginal(_hoverTarget));
	if (hasTarget === _hoverCxtState) return;
	enableContextMenus(hasTarget);
}

function flushHoverUpdate(syncCxt = false) {
	if (_hoverTimer) {
		clearTimeout(_hoverTimer);
		_hoverTimer = 0;
	}
	const data = _hoverEventData;
	_hoverEventData = null;
	if (!data || _isExcludedHost) return;
	if ((_rightBtnDown && _img_element) || _rotParam || _zoomParam || _dragParam) return;
	updateHoverTarget(data);
	if (syncCxt) syncHoverContextMenu();
	if (_hoverTarget && _hoverTarget.isConnected) ensureKeyboardFocus();
}

const _bgProbeCache = new WeakMap();

function preloadBgNaturalSize(el, url) {
	if (!el || !url) return;
	const cached = getElData(el, _bgsizekey);
	if (cached && cached.url === url) return;

	const probeRec = _bgProbeCache.get(el);
	if (probeRec && probeRec.url === url) {
		if (probeRec.status === "ok") {
			setElData(el, _bgsizekey, { url, w: probeRec.w, h: probeRec.h });
		}
		return;
	}

	const entry = { url, status: "loading", w: 0, h: 0 };
	_bgProbeCache.set(el, entry);

	const probe = new Image();
	const save = () => {
		if (entry.status !== "loading") return;
		if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
			entry.status = "ok";
			entry.w = probe.naturalWidth;
			entry.h = probe.naturalHeight;
			setElData(el, _bgsizekey, { url, w: entry.w, h: entry.h });
			if (getElData(el, _firstkey) && !isElementModified(el)) {
				syncBaseRect(el);
			}
			if (getPanelHost() && (_img_element === el || getElData(_img_element, _srckey) === el)) {
				syncPanelValues();
				if (isPanelHovered() || panelHasFocus()) applyPanelBorder();
			}
		} else {
			entry.status = "error";
		}
	};
	probe.onload = save;
	probe.onerror = () => {
		entry.status = "error";
	};
	probe.src = url;
	if (probe.complete && probe.naturalWidth > 0) save();
}

const _blurPosterBgSel = '[class*="blur-bg-image" i]';
const _mediaThumbBgSel = `.vjs-poster, [class*="poster" i], ${_blurPosterBgSel}, [class*="thumbnail" i], [class*="thumbimage" i], [class*="thumb-image" i], [class*="screenshot" i], [class*="videowall-still-image" i], .ytp-ce-covering-image, ytd-default-promo-panel-renderer #hero, [role="img"], image, [data-testid*="video" i] *`;
const _blurBgCanvasSel = 'canvas[class*="blur" i]';
const _svgNs = "http://www.w3.org/2000/svg";
const _svgAlignPct = { Min: "0%", Mid: "50%", Max: "100%" };

function extractBgUrl(el) {
	const bg = window.getComputedStyle(el).backgroundImage;
	if (!bg || bg === "none" || !bg.includes("url")) return "";
	const match = bg.match(/url\(['"]?(.*?)['"]?\)/i);
	return match ? match[1] : "";
}

function findHiddenImgSibling(el) {
	const parent = el && el.nodeType === 1 ? el.parentElement : null;
	if (!parent || el.tagName === "IMG" || el.tagName === "CANVAS" || el.tagName === "VIDEO") return null;

	let bgUrl = null;
	for (const sib of parent.children) {
		if (sib === el || sib.tagName !== "IMG" || isOwnElement(sib)) continue;
		const imgSrc = sib.currentSrc || sib.src;
		if (!imgSrc || parseFloat(window.getComputedStyle(sib).opacity) >= 0.05) continue;
		if (bgUrl === null) bgUrl = extractBgUrl(el) || getElData(el, _bgsrckey) || "";
		if (bgUrl && (bgUrl === sib.currentSrc || bgUrl === sib.src)) return sib;
	}
	return null;
}

function findBgSiblingForHiddenImg(img) {
	const parent = img && img.tagName === "IMG" ? img.parentElement : null;
	if (!parent || isOwnElement(img)) return null;
	const imgSrc = img.currentSrc || img.src;
	if (!imgSrc || parseFloat(window.getComputedStyle(img).opacity) >= 0.05) return null;

	for (const sib of parent.children) {
		if (sib === img || sib.tagName === "IMG" || sib.tagName === "CANVAS" || sib.tagName === "VIDEO" || isOwnElement(sib)) continue;
		const bgUrl = extractBgUrl(sib);
		if (bgUrl && (bgUrl === img.currentSrc || bgUrl === img.src)) return sib;
	}
	return null;
}

const _nonImageBgLeafTags = new Set([
	"IMG",
	"CANVAS",
	"VIDEO",
	"AUDIO",
	"BODY",
	"HTML",
	"MAIN",
	"HEADER",
	"FOOTER",
	"NAV",
	"INPUT",
	"TEXTAREA",
	"SELECT",
	"IFRAME",
	"HR",
	"BR",
	"SCRIPT",
	"STYLE",
	"LINK",
	"META"
]);

function isImageLikeBgLeaf(el) {
	if (!el || el.nodeType !== 1 || !el.isConnected || isOwnElement(el) || isOwnFloating(el) || _hiddenImgDups.has(el)) return false;
	if (_nonImageBgLeafTags.has(el.tagName) || el instanceof SVGElement) return false;
	if (el.childElementCount > 0) return false;
	if (el.firstChild && (el.textContent || "").trim()) return false;

	const cs = window.getComputedStyle(el);
	const isFloatHidden = el.hasAttribute("data-zd-float-hidden");
	if (!isFloatHidden && (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05)) {
		return false;
	}
	if (cs.position === "fixed") return false;

	const bgImg = cs.backgroundImage;
	const hasUrl = Boolean(bgImg && bgImg !== "none" && bgImg.includes("url("));
	if (!hasUrl && !(isFloatHidden && getElData(el, _bgsrckey))) return false;

	let urlIdx = 0;
	if (hasUrl) {
		const bgLayers = splitTopLevelCss(bgImg);
		let urlCount = 0;
		for (let i = 0; i < bgLayers.length; i++) {
			if (/url\(/i.test(bgLayers[i])) {
				urlIdx = i;
				urlCount++;
			}
		}
		if (urlCount !== 1) return false;
	}

	const pickLayer = (str, def) => {
		const parts = splitTopLevelCss(str || def);
		return (parts[urlIdx % parts.length] || def).trim().toLowerCase();
	};
	if (pickLayer(cs.backgroundAttachment, "scroll") === "fixed") return false;

	const data = getElData(el, _firstkey);
	const rawBgSize =
		el.style.getPropertyPriority("background-size") === "important" && data?.origBgSize
			? data.origBgSize
			: cs.backgroundSize;
	const rawBgRepeat =
		el.style.getPropertyPriority("background-repeat") === "important" && data?.origBgRepeat
			? data.origBgRepeat
			: cs.backgroundRepeat;
	const bgSize = pickLayer(rawBgSize, "auto");
	const bgRepeat = pickLayer(rawBgRepeat, "repeat");
	const fillsBox = bgSize === "cover" || bgSize === "100% 100%";
	const fitsBox = bgSize === "contain" || bgSize === "100%" || bgSize === "100% auto" || bgSize === "auto 100%";
	if (fillsBox) {
		if (bgRepeat.includes("space") || bgRepeat.includes("round")) return false;
	} else if (!(fitsBox && !isBgRepeating(bgRepeat))) {
		return false;
	}

	if (!isElementModified(el) && /\bblur\(/i.test(cs.filter)) {
		if (/\bblur\(/i.test(el.style.filter || "") || !isTargetHovered(el)) return false;
		const blurMatch = cs.filter.match(/\bblur\(\s*([\d.]+)px\s*\)/i);
		if (blurMatch && parseFloat(blurMatch[1]) >= 12) return false;
	}

	const r = getBaseLayoutRect(el);
	if (r.width < 64 || r.height < 64) return false;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const checkW = isElementModified(el) && data?.boxW > 0 ? data.boxW * (data.scaleX || 1) : r.width;
	const checkH = isElementModified(el) && data?.boxH > 0 ? data.boxH * (data.scaleY || 1) : r.height;
	if (checkW >= winW * 0.85 && checkH >= winH * 0.85) return false;
	if (Math.max(r.width / r.height, r.height / r.width) > 6) return false;

	const parent = el.parentElement;
	const isAbs = cs.position === "absolute";
	if (parent && (isAbs || (parent !== document.body && parent !== document.documentElement && parent.children.length <= 24))) {
		const elArea = r.width * r.height;
		let elBaseUrl;
		const getElBase = () => (elBaseUrl ??= getBaseMediaUrl(el));
		for (const sib of parent.children) {
			if (sib === el || isOwnElement(sib) || isOwnFloating(sib)) continue;
			const sibFloatHidden = sib.hasAttribute?.("data-zd-float-hidden") || isLockedOriginal(sib);
			const sr = sibFloatHidden ? getBaseLayoutRect(sib) : sib.getBoundingClientRect();
			const ovW = Math.min(r.right, sr.right) - Math.max(r.left, sr.left);
			const ovH = Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top);
			if (ovW <= 0 || ovH <= 0) continue;
			const scs = window.getComputedStyle(sib);
			if (!sibFloatHidden && (scs.display === "none" || scs.visibility === "hidden" || parseFloat(scs.opacity) < 0.05)) {
				continue;
			}
			const ovArea = ovW * ovH;
			if (
				(sib.tagName === "IMG" || sib.tagName === "CANVAS" || (sib.tagName === "VIDEO" && !isPreviewVideoOverlay(sib, el))) &&
				!isSpacerImg(sib)
			) {
				if (isAbs || ovArea >= elArea * 0.25 || (getElBase() && getBaseMediaUrl(sib) === getElBase())) {
					return false;
				}
			}
			if (sib.querySelectorAll) {
				const media = sib.querySelectorAll("img, canvas, video");
				for (let i = 0; i < media.length; i++) {
					const m = media[i];
					if (isOwnElement(m) || isOwnFloating(m) || isSpacerImg(m)) continue;
					if (m.tagName === "VIDEO" && isPreviewVideoOverlay(m, el)) continue;
					const mFloatHidden = m.hasAttribute?.("data-zd-float-hidden") || isLockedOriginal(m);
					const mcs = window.getComputedStyle(m);
					if (!mFloatHidden && (mcs.display === "none" || mcs.visibility === "hidden" || parseFloat(mcs.opacity) < 0.05)) {
						continue;
					}
					const mr = mFloatHidden ? getBaseLayoutRect(m) : m.getBoundingClientRect();
					if (isAbs) {
						if (rectsOverlap(r, mr)) return false;
					} else {
						const mOvW = Math.min(r.right, mr.right) - Math.max(r.left, mr.left);
						const mOvH = Math.min(r.bottom, mr.bottom) - Math.max(r.top, mr.top);
						if (mOvW > 0 && mOvH > 0 && (mOvW * mOvH >= elArea * 0.25 || (getElBase() && getBaseMediaUrl(m) === getElBase()))) {
							return false;
						}
					}
				}
			}
			if (isAbs && ovArea >= elArea * 0.3 && (sib.textContent || "").trim()) return false;
		}
	}

	return true;
}

function isMediaThumbBgElement(el) {
	return Boolean(el && ((el.matches && el.matches(_mediaThumbBgSel)) || findHiddenImgSibling(el) || isImageLikeBgLeaf(el)));
}

function isBlurBgCanvas(el) {
	if (!el || el.tagName !== "CANVAS" || !el.matches(_blurBgCanvasSel)) return false;
	return Boolean(el.parentElement && el.parentElement.querySelector(_blurPosterBgSel) && findVideoPlayerRoot(el));
}

function isSpacerImg(el) {
	if (!el || el.tagName !== "IMG" || _singleImgPage || isOwnSrcView(el) || isOwnFloating(el)) return false;
	const src = el.currentSrc || el.getAttribute("src") || "";
	if (src && (!el.complete || (el.naturalWidth > 0 && el.naturalHeight > 0 && (el.naturalWidth > 2 || el.naturalHeight > 2)))) {
		return false;
	}
	if (el.getAttribute("srcset")) return false;
	for (const attr of _hiResLazyAttrs) {
		if (el.getAttribute(attr)) return false;
	}
	for (const attr of _hiResDataAttrs) {
		if (el.getAttribute(attr)) return false;
	}
	const bg = window.getComputedStyle(el).backgroundImage;
	if (bg && bg !== "none") return false;
	return !src || el.naturalWidth === 0 || el.naturalHeight === 0 || (el.naturalWidth <= 2 && el.naturalHeight <= 2);
}

function isTooSmallTarget(el, rect = null) {
	if (!el || _singleImgPage || isOwnSrcView(el) || isOwnFloating(el)) return false;
	const r = rect || el.getBoundingClientRect();
	if (r.width > 0 && r.height > 0 && (r.width >= _targetMinSidePx || r.height >= _targetMinSidePx)) return false;
	return !isElementModified(el) && !isSwitcherHoverActive(el);
}

function isSvgImageElement(el) {
	return Boolean(el && el.nodeType === 1 && el.namespaceURI === _svgNs && el.localName === "image");
}

function getSvgImageUrl(el) {
	const raw = (el.getAttribute("href") || el.getAttribute("xlink:href") || "").trim();
	if (!raw) return "";
	try {
		return new URL(raw, el.baseURI || document.baseURI).href;
	} catch (e) {
		return "";
	}
}

function getSvgImageFit(el) {
	const [align = "xMidYMid", mode = "meet"] = (el.getAttribute("preserveAspectRatio") || "").trim().split(/\s+/);
	if (align === "none") return { size: "100% 100%", pos: "50% 50%" };
	const m = align.match(/^x(Min|Mid|Max)Y(Min|Mid|Max)$/);
	return {
		size: mode === "slice" ? "cover" : "contain",
		pos: m ? `${_svgAlignPct[m[1]]} ${_svgAlignPct[m[2]]}` : "50% 50%"
	};
}

function extractSvgImageUrl(el, preload = true) {
	const url = getSvgImageUrl(el);
	if (!url) return false;
	setElData(el, _bgsrckey, url);
	if (preload) preloadBgNaturalSize(el, url);
	return true;
}

function getVideoPosterUrl(el) {
	if (!el || el.tagName !== "VIDEO" || isOwnElement(el) || isFullscreenVideo(el)) return "";
	const raw = (el.getAttribute("poster") || "").trim();
	if (!raw) return "";
	try {
		return new URL(raw, el.baseURI || document.baseURI).href;
	} catch (e) {
		return "";
	}
}

function isPointInVideoControls(video, x, y) {
	if (!video || video.tagName !== "VIDEO" || !video.controls) return false;
	if (typeof x !== "number" || typeof y !== "number") return false;
	const r = video.getBoundingClientRect();
	if (r.height <= 0) return false;
	return y >= r.bottom - Math.min(48, r.height * 0.3);
}

function isHoverAutoplayPosterVideo(v) {
	if (!v || v.tagName !== "VIDEO" || isOwnElement(v) || isFullscreenVideo(v)) return false;
	if (v.controls || !v.muted || isPlayerCandidate(v)) return false;
	return !composedClosest(v, _previewRootSel);
}

const _posterPausedVideos = new WeakSet();

function isActiveVideoPosterTarget(v) {
	if (!v || v.tagName !== "VIDEO") return false;
	return Boolean(
		v.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(v) ||
			(_modifiedElements.has(v) && isElementModified(v)) ||
			(_img_element && isSameImageGroup(_img_element, v))
	);
}

function isVideoPosterElement(el, x, y) {
	if (!el || el.nodeType !== 1 || el.tagName !== "VIDEO" || !el.isConnected) return false;
	if (isOwnElement(el) || isFullscreenVideo(el)) return false;
	if (!getVideoPosterUrl(el)) return false;
	if (composedClosest(el, _previewRootSel)) return false;

	const isActive = isActiveVideoPosterTarget(el);
	if (!isActive && isVideoStarted(el) && (el.ended || el.autoplay || !isHoverAutoplayPosterVideo(el))) {
		return false;
	}
	if (isPointInVideoControls(el, x, y)) return false;
	return true;
}

function extractVideoPosterUrl(el, preload = true) {
	const url = getVideoPosterUrl(el);
	if (!url) return false;
	setElData(el, _bgsrckey, url);
	const root = el.getRootNode?.();
	if (root instanceof ShadowRoot) ensureVideoPlayWatch(root);
	if (preload) preloadBgNaturalSize(el, url);
	return true;
}

function pauseHoverPosterVideo(el) {
	const orig = el ? getElData(el, _srckey) || el : null;
	if (!orig || !isHoverAutoplayPosterVideo(orig)) return;
	const root = orig.getRootNode?.();
	if (root instanceof ShadowRoot) ensureVideoPlayWatch(root);
	try {
		if (!orig.paused) {
			if (orig.autoplay) _posterPausedVideos.add(orig);
			orig.pause();
		}
	} catch {}
}

function resumePosterVideo(el) {
	if (!el?.isConnected || !_posterPausedVideos.has(el)) return;
	if ((getPanelHost() || _rightBtnDown) && isSameImageGroup(_img_element, el)) return;
	_posterPausedVideos.delete(el);
	if (!isElementModified(el)) _modifiedElements.delete(el);
	el.play()?.catch?.(() => {});
}

function isSmallOverlayControl(node, videoEl) {
	const ctrl = node?.closest?.("button, [role='button']");
	if (!ctrl || isOwnElement(ctrl) || composedContains(ctrl, videoEl)) return false;
	const r = ctrl.getBoundingClientRect();
	if (!(r.width > 0 && r.height > 0 && r.width <= 64 && r.height <= 64)) return false;
	if (ctrl.querySelector("img, svg")) return true;
	const cs = window.getComputedStyle(ctrl);
	return !isTransparentBg(cs) || (cs.backgroundImage && cs.backgroundImage !== "none");
}

function findVideoPosterUnderPoint(x, y, stack, preload = true) {
	if (typeof x !== "number" || typeof y !== "number") return null;
	const pointStack = (stack || deepElementsFromPoint(x, y)).filter(
		(o) => o && o.nodeType === 1 && !isOwnElement(o) && !isInsidePanel(o) && !isDecorativeLayer(o) && !isZoomLensOverlay(o)
	);
	for (let i = 0; i < pointStack.length; i++) {
		const cand = pointStack[i];
		if (cand.tagName !== "VIDEO" || !isVideoPosterElement(cand, x, y)) continue;
		const rect = cand.getBoundingClientRect();
		if (rect.width < 20 || rect.height < 20 || !hitCheck(cand, x, y)) continue;

		let blockedByAbove = false;
		for (let j = 0; j < i; j++) {
			const o = pointStack[j];
			if (composedContains(o, cand) || composedContains(cand, o) || isBlurBgCanvas(o)) continue;
			if (isSmallOverlayControl(o, cand)) {
				blockedByAbove = true;
				break;
			}
			if (o.tagName === "IMG" && isSvgOverlayOverImage(o, cand, rect)) continue;
			if (o.tagName === "IMG" || o.tagName === "CANVAS") {
				if (!isTransparentLayer(o)) {
					blockedByAbove = true;
					break;
				}
			} else if (o.tagName !== "VIDEO" && hasEnabledBgUrl(o) && !isTransparentLayer(o)) {
				blockedByAbove = true;
				break;
			} else if (isOpaqueCover(o, rect, x, y)) {
				blockedByAbove = true;
				break;
			}
		}
		if (blockedByAbove) continue;
		if (preload) extractVideoPosterUrl(cand, true);
		return cand;
	}
	return null;
}

function extractBgUrlIfEnabled(el, preload = true) {
	if (!el || el.tagName === "BODY" || el.tagName === "HTML" || _hiddenImgDups.has(el)) return false;
	if (isSvgImageElement(el)) return extractSvgImageUrl(el, preload);
	if (isVideoPosterElement(el)) return extractVideoPosterUrl(el, preload);
	const imgSibling = findHiddenImgSibling(el);
	if (!_zoom_bgImg && !imgSibling && !(el.matches && el.matches(_mediaThumbBgSel)) && !isImageLikeBgLeaf(el)) return false;
	const url = extractBgUrl(el);
	if (url) {
		setElData(el, _bgsrckey, url);
		if (imgSibling && !isSvgSource(imgSibling) && imgSibling.naturalWidth > 0 && imgSibling.naturalHeight > 0) {
			setElData(el, _bgsizekey, { url, w: imgSibling.naturalWidth, h: imgSibling.naturalHeight });
		} else if (preload) {
			preloadBgNaturalSize(el, url);
		}
		return true;
	}
	return false;
}

const _mediaTags = new Set(["IMG", "CANVAS", "VIDEO"]);

function isBgTargetBlocked(el) {
	if (_zoom_bgImg || !el || el.nodeType !== 1) return false;
	const target = getElData(el, _srckey) || el;
	if (_mediaTags.has(target.tagName) || isSvgImageElement(target) || isMediaThumbBgElement(target)) return false;
	if (getElData(target, _bgsrckey)) return true;
	const bg = window.getComputedStyle(target).backgroundImage;
	return bg !== "none" && bg.includes("url");
}

const _bgThumbCandSel = '[style*="background-image"], [class*="poster" i], [class*="thumbnail" i], [class*="thumbimage" i], [class*="thumb-image" i], [class*="screenshot" i], ytd-default-promo-panel-renderer #hero, [role="img"], image';

function findBgThumbUnderPoint(x, y, stack, preload = true) {
	if (typeof x !== "number" || typeof y !== "number") return null;
	const pointStack = (stack || deepElementsFromPoint(x, y)).filter(
		(o) => o && o.nodeType === 1 && !isOwnElement(o) && !isInsidePanel(o) && !isDecorativeLayer(o) && !isZoomLensOverlay(o)
	);
	const seen = new Set();

	const pick = (list) => {
		for (const cand of list) {
			if (seen.has(cand)) continue;
			seen.add(cand);
			if (
				cand.tagName === "BODY" ||
				cand.tagName === "HTML" ||
				_mediaTags.has(cand.tagName) ||
				isOwnElement(cand) ||
				isInsidePanel(cand) ||
				_hiddenImgDups.has(cand) ||
				(!_zoom_bgImg && !isSvgImageElement(cand) && !isMediaThumbBgElement(cand))
			) {
				continue;
			}
			const hasUrl = isSvgImageElement(cand) ? Boolean(getSvgImageUrl(cand)) : Boolean(extractBgUrl(cand));
			if (!hasUrl) continue;
			const rect = cand.getBoundingClientRect();
			if (rect.width < 20 || rect.height < 20 || !hitCheck(cand, x, y)) continue;

			let idx = pointStack.indexOf(cand);
			if (idx === -1) {
				for (let p = composedParent(cand); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
					const pIdx = pointStack.indexOf(p);
					if (pIdx !== -1) {
						idx = pIdx;
						break;
					}
				}
			}
			const above = idx === -1 ? pointStack : pointStack.slice(0, idx);
			const isCovered = above.some((o) => {
				if (composedContains(o, cand) || composedContains(cand, o) || isBlurBgCanvas(o)) return false;
				if (idx === -1 && !isPaintedAbove(o, cand, pointStack)) return false;
				if (o.tagName === "IMG" || o.tagName === "CANVAS") return !isTransparentLayer(o);
				if (o.tagName === "VIDEO") return !isPreviewVideoOverlay(o, cand);
				return isOpaqueCover(o, rect, x, y);
			});
			if (!isCovered) {
				if (preload) extractBgUrlIfEnabled(cand, true);
				return cand;
			}
		}
		return null;
	};

	const found = pick(pointStack);
	const top = pointStack[0];
	if (found || !top) return found;
	if (
		top !== document.body &&
		top !== document.documentElement &&
		top.querySelectorAll &&
		(top.matches?.("a, button, [role='button'], picture, figure") || top.childElementCount <= 5)
	) {
		const innerBg = pick(top.querySelectorAll(_bgThumbCandSel));
		if (innerBg) return innerBg;
	}
	if (top.tagName === "IMG" && top.parentElement && isTransparentLayer(top)) {
		const siblingBg = pick(top.parentElement.children);
		if (siblingBg) return siblingBg;
	}

	const checkedImgs = new Set();
	const findHiddenImgBg = (scope) => {
		if (!scope || !scope.getElementsByTagName) return null;
		const imgs = scope.getElementsByTagName("img");
		if (imgs.length > 30) return null;
		const cands = [];
		for (let i = 0; i < imgs.length; i++) {
			const img = imgs[i];
			if (checkedImgs.has(img)) continue;
			checkedImgs.add(img);
			if (isOwnElement(img) || !img.parentElement || !inRect(img.parentElement, x, y)) continue;
			const bg = findBgSiblingForHiddenImg(img);
			if (bg) cands.push(bg);
		}
		return cands.length ? pick(cands) : null;
	};

	const overlay = top.closest ? top.closest(_clickHostSel) : null;
	if (overlay && !isOwnElement(overlay) && overlay.parentElement) {
		const children = overlay.parentElement.children;
		for (let i = children.length - 1; i >= 0; i--) {
			const sib = children[i];
			if (sib === overlay || !sib.hasAttribute("inert") || !inRect(sib, x, y)) continue;
			const inertBg = pick([sib, ...sib.querySelectorAll(_bgThumbCandSel)].reverse());
			if (inertBg) return inertBg;
			const inertImgs = sib.getElementsByTagName("img");
			const cands = [];
			for (let j = inertImgs.length - 1; j >= 0; j--) {
				const img = inertImgs[j];
				if (checkedImgs.has(img)) continue;
				checkedImgs.add(img);
				if (isOwnElement(img) || !img.parentElement || !inRect(img.parentElement, x, y)) continue;
				const bg = findBgSiblingForHiddenImg(img);
				if (bg) cands.push(bg);
			}
			if (cands.length) {
				const foundBg = pick(cands);
				if (foundBg) return foundBg;
			}
		}
	}

	const promoPanel =
		top.closest?.("ytd-default-promo-panel-renderer") ||
		(!top.closest?.("#pagination-thumbnails, #menu") &&
			top.closest?.("ytd-carousel-item-renderer")?.querySelector?.("ytd-default-promo-panel-renderer"));
	if (promoPanel) {
		const heroBg = pick(promoPanel.querySelectorAll(":scope > #hero"));
		if (heroBg) return heroBg;
	}

	const host = top.closest ? top.closest("a, button, picture, figure") : null;
	const hostBg = findHiddenImgBg(host);
	if (hostBg) return hostBg;

	const inMediaThumb = Boolean(top.closest && top.closest(_mediaThumbBgSel));
	const maxDepth = inMediaThumb ? 6 : 2;
	let p = top.parentElement;
	for (let i = 0; i < maxDepth && p && p !== document.body && p !== document.documentElement; i++, p = p.parentElement) {
		if (i < 2 && p !== host) {
			const hiddenBg = findHiddenImgBg(p);
			if (hiddenBg) return hiddenBg;
		}
		if (inMediaThumb) {
			const walked = pick(p.querySelectorAll(_bgThumbCandSel));
			if (walked) return walked;
		}
	}
	return null;
}

function getActiveImageTarget(isActivationKey = true, isReset = false) {
	flushHoverUpdate();

	if (isReset) return getTargetForPanel();

	if (isActivationKey) {
		if (
			_hoverTarget &&
			(isInactiveImageTarget(_hoverTarget, _lastMouseX, _lastMouseY) ||
				isBgTargetBlocked(_hoverTarget) ||
				(_hoverTarget.tagName === "VIDEO" && !isVideoPosterElement(_hoverTarget, _lastMouseX, _lastMouseY)) ||
				!isPointInCroppedImage(_hoverTarget, _lastMouseX, _lastMouseY))
		) {
			_hoverTarget = null;
		}

		const visualTop = getVisualTarget(_lastMouseX, _lastMouseY, null);
		if (visualTop && visualTop.isConnected && !isTooSmallTarget(visualTop) && !isInactiveImageTarget(visualTop, _lastMouseX, _lastMouseY)) {
			_hoverTarget = visualTop;
			return getRedirectedTarget(visualTop);
		}

		if (_hoverTarget && _hoverTarget.isConnected) {
			const rect = _hoverTarget.getBoundingClientRect();
			if (!isTooSmallTarget(_hoverTarget, rect)) return getRedirectedTarget(_hoverTarget);
		}

		let elFromPoint = deepElementFromPoint(_lastMouseX, _lastMouseY);
		if (elFromPoint && isInactiveImageTarget(elFromPoint, _lastMouseX, _lastMouseY)) {
			elFromPoint = null;
		}

		if (elFromPoint) {
			if (
				(elFromPoint.tagName === "IMG" || elFromPoint.tagName === "CANVAS") &&
				!isTooSmallTarget(elFromPoint) &&
				isPointInCroppedImage(elFromPoint, _lastMouseX, _lastMouseY)
			) {
				return getRedirectedTarget(elFromPoint);
			}
			const wrapper = elFromPoint.closest("a, button, picture, figure");
			if (wrapper) {
				const img = wrapper.querySelector("img, canvas");
				if (img) {
					const rect = img.getBoundingClientRect();
					if (!isTooSmallTarget(img, rect) && hitCheck(img, _lastMouseX, _lastMouseY)) {
						return getRedirectedTarget(img);
					}
				}
			}
			if (!isTooSmallTarget(elFromPoint) && !isPointInVideoControls(elFromPoint, _lastMouseX, _lastMouseY) && extractBgUrlIfEnabled(elFromPoint)) {
				return getRedirectedTarget(elFromPoint);
			}
		}

		const bgThumb = findBgThumbUnderPoint(_lastMouseX, _lastMouseY) || findVideoPosterUnderPoint(_lastMouseX, _lastMouseY);
		if (bgThumb) return getRedirectedTarget(bgThumb);

		const hovers = document.querySelectorAll(":hover");
		if (hovers.length > 0) {
			const target = hovers[hovers.length - 1];
			if (
				!isTooSmallTarget(target) &&
				!isInactiveImageTarget(target, _lastMouseX, _lastMouseY) &&
				isPointInCroppedImage(target, _lastMouseX, _lastMouseY)
			) {
				if (target.tagName === "IMG" || target.tagName === "CANVAS" || (!isPointInVideoControls(target, _lastMouseX, _lastMouseY) && extractBgUrlIfEnabled(target))) {
					return getRedirectedTarget(target);
				}
			}
		}
	}

	if (_hoverTarget && _hoverTarget.isConnected && !isBgTargetBlocked(_hoverTarget) && !isInlineTargetOccluded(_hoverTarget)) {
		return getRedirectedTarget(_hoverTarget);
	}
	if (_img_element && _img_element.isConnected && !isBgTargetBlocked(_img_element) && !isInlineTargetOccluded(_img_element)) {
		return getRedirectedTarget(_img_element);
	}

	const modArr = Array.from(_modifiedElements);
	for (let i = modArr.length - 1; i >= 0; i--) {
		const el = getRedirectedTarget(modArr[i]);
		if (el && el.isConnected && isElementModified(el) && !isBgTargetBlocked(el) && !isInlineTargetOccluded(el)) return el;
	}

	if (_singleImgPage) {
		if (_current_element && _current_element.isConnected) return getRedirectedTarget(_current_element);
		const onlyImg = document.querySelector("img");
		if (onlyImg) return getRedirectedTarget(onlyImg);
	}

	return null;
}

function ensureTargetReady(target, skipBadge = false) {
	if (!target || _isExcludedHost) return null;
	if (isBgTargetBlocked(target)) {
		discardBlockedBgTarget(target);
		return null;
	}
	if (!getElData(target, _firstkey)) attachEvent(target);
	if (_img_element !== target) setZoom(target, null, skipBadge);
	return _img_element;
}

function refreshShortcutTimeout() {
	if (_zoom_rcCancel > 0) {
		if (_rclickTimer) clearTimeout(_rclickTimer);
		_rclickTimer = setTimeout(() => {
			if (_rotParam || _zoomParam || _dragParam) return;
			setZoom();
		}, _zoom_rcCancel);
	}
}

function handleZoomKey(zoomIn, shiftPressed, isActKey) {
	let target = getActiveImageTarget(isActKey);
	if (!target) return false;

	target = ensureTargetReady(target);
	if (!target) return false;

	disableAnim(target);
	syncBaseRect(target);

	const dim = _zoom_dim * 0.01 * (shiftPressed ? 2 : 1);
	zoom(zoomIn ? 1 + dim : 1 - dim);
	refreshShortcutTimeout();
	return true;
}

function getActiveFloatingImage() {
	if (_img_element && _img_element.isConnected) {
		const isFloating = Boolean(getElData(_img_element, _srckey)) || isOwnSrcView(_img_element);
		if (isFloating) return _img_element;
	}

	const modArr = Array.from(_modifiedElements);
	for (let i = modArr.length - 1; i >= 0; i--) {
		const el = modArr[i];
		if (el && el.isConnected) {
			const redirected = getRedirectedTarget(el);
			if (redirected && getElData(redirected, _srckey)) {
				return redirected;
			}
		}
	}

	return null;
}

function handleArrowKey(dx, dy) {
	const target = getActiveFloatingImage();
	if (!target) return false;
	if (_img_element !== target) setZoom(target, null, true);

	ensureElevatedZIndex(target);

	const rawLeft = parseFloat(target.style.left);
	const rawTop = parseFloat(target.style.top);
	const curLeft = isNaN(rawLeft) ? getOffset(target).left : rawLeft;
	const curTop = isNaN(rawTop) ? getOffset(target).top : rawTop;

	enableAnim(target);
	target.style.setProperty("left", `${curLeft + dx}px`, "important");
	target.style.setProperty("top", `${curTop + dy}px`, "important");
	target.classList.add(_draggedCls);
	if (isPinned(target)) keepPinnedVisible(target);

	if (isOwnSrcView(target)) {
		const size = getElData(target, _sizekey);
		if (size) checkSingleImgActivation(target, size.w, size.h);
	}

	refreshShortcutTimeout();
	return true;
}

function handleRotationKey(deg, isActKey) {
	let target = getActiveImageTarget(isActKey);
	if (!target) return false;

	target = ensureTargetReady(target);
	if (!target) return false;

	disableAnim(target);
	syncBaseRect(target);

	rotateWithAnim(target, deg);
	showZoomBadge();
	refreshShortcutTimeout();
	return true;
}

function handleFitWindowKey(isActKey) {
	let target = getActiveImageTarget(isActKey);
	if (!target) return false;

	target = ensureTargetReady(target);
	if (!target) return false;

	disableAnim(target);
	syncBaseRect(target);

	enableAnim(target);
	windowFitting();
	refreshShortcutTimeout();
	return true;
}

function handlePanelKey(isActKey) {
	if (destroyPanel()) {
		setZoom();
		return true;
	}

	const validImg = getActiveImageTarget(isActKey);
	if (!validImg) return false;

	const rect = getSwitcherLayoutRect(validImg);
	if (rect.width === 0 || rect.height === 0 || isTooSmallTarget(validImg, rect)) return false;

	_current_element = validImg;
	if (!ensureTargetReady(validImg)) return false;

	ctxZoomCustom();
	refreshShortcutTimeout();
	return true;
}

function restoreSiblingVisibilitiesImmediate(container, owner, skipDeferred = false) {
	if (container) {
		for (const sib of Array.from(_hiddenSibVisEls)) {
			if (!sib.isConnected || container === document || container.contains(sib)) {
				_hiddenSibVisEls.delete(sib);
				if (!sib.hasAttribute("data-zd-orig-vis")) continue;
				const origVis = sib.getAttribute("data-zd-orig-vis");
				if (origVis === "empty") sib.style.removeProperty("visibility");
				else sib.style.setProperty("visibility", origVis);
				sib.removeAttribute("data-zd-orig-vis");
			}
		}
	}
	if (container === document) {
		restoreBgDuplicates(null, skipDeferred);
		restoreImgDuplicates(null, false, skipDeferred);
	} else if (owner) {
		restoreBgDuplicates(owner);
		restoreImgDuplicates(owner);
	}
}

function restoreSiblingVisibilities(container, owner, skipDeferred = false) {
	if (
		owner &&
		container !== document &&
		owner.isConnected &&
		owner.classList.contains("zdImgCls_animated") &&
		!owner.hasAttribute("data-zd-float-hidden")
	) {
		scheduleDeferredDupRestore(owner, container);
		return;
	}
	restoreSiblingVisibilitiesImmediate(container, owner, skipDeferred);
}

function resetInlineElement(el, keepBaseline = false) {
	if (!el || el.nodeType !== 1) return;

	const data = getElData(el, _firstkey);
	disableAnim(el);
	setZoomNeutral(el, false);
	unlockContainers(el);
	_lockedSrcMap.delete(el);
	resetInlineStyles(el, data ? data.origStyle : null, true);
	restoreFilterAndOpacity(el);
	clearBorderStyles(el);
	restoreSelfVisibility(el);
	restoreSiblingVisibilities(el.closest(_imgHostContainerSel), el);
	el.classList.remove(_draggedCls, "zdImgCls_draggingCur");

	_modifiedElements.delete(el);
	elementDataMap.delete(el);
	if (!keepBaseline) _galleryBaseline.delete(el);
	syncSwitcherPins();
}

function restoreOriginalDOM(withAnimation) {
	const exWrapper = getExImgWrapper();
	if (exWrapper) {
		exWrapper.querySelectorAll("img").forEach((img) => {
			const orig = getElData(img, _srckey);
			if (orig) {
				restoreSelfVisibility(orig);
				unlockContainers(orig);
				_galleryBaseline.delete(orig);
			}
		});
		exWrapper.remove();
	}
	_exImgWrapper = null;
	updateTopLayerScrollListener();

	Array.from(_lockedCards).forEach(releaseLockedCard);
	_lockedCards.clear();
	restoreAllVideoPreviews();
	stopExImgObserver();
	stopInlineSrcObserver();

	const ownsBatch = !_resetBatch;
	if (ownsBatch) _resetBatch = [];
	try {
		for (const el of _modifiedElements) {
			if (el && el.nodeType === 1) {
				const wasModified = isElementModified(el);
				if (withAnimation && wasModified) enableAnim(el);
				else if (!withAnimation) disableAnim(el);
				unlockContainers(el);

				setZoomNeutral(el, false);
				el.removeAttribute("data-zd-origin-lock");
				if (wasModified) {
					const data = getElData(el, _firstkey);
					resetInlineStyles(el, data ? data.origStyle : null, true);
					restoreFilterAndOpacity(el);
					restoreSelfVisibility(el);
				}
				clearBorderStyles(el);
				el.classList.remove(_draggedCls, "zdImgCls_draggingCur");

				if (isOwnSrcView(el)) {
					const elData = getElData(el, _firstkey);
					_floatingImgs.delete(el);
					el.classList.remove(_zdImgCls);
					setSrcViewIdleCursor(el, elData ? elData.sw : el.offsetWidth, elData ? elData.sh : el.offsetHeight);
				}

				if (_singleImgPage && !getSrcViewImg()) {
					document.documentElement.style.removeProperty("overflow");
					document.body.style.removeProperty("overflow");
					if (_savedScrollPos !== null) {
						window.scrollTo(_savedScrollPos.x, _savedScrollPos.y);
						_savedScrollPos = null;
					}
				}
			}
			elementDataMap.delete(el);
			_galleryBaseline.delete(el);
		}
	} finally {
		if (ownsBatch) flushResetBatch();
	}
	restoreSiblingVisibilities(document, null, withAnimation && !getPanelHost());
	_modifiedElements.clear();
	_lockedPeImgs.clear();
	_zoomNeutralEls.clear();
	Array.from(_lockedPeEls).forEach(restorePointerEventsAttr);
	Array.from(_lockedOvfEls).forEach(restorePointerEventsAttr);
	Array.from(_lockedInertEls).forEach(restoreInertAttr);
	removeFxFilterSvg();
	syncSwitcherPins();
}

function hideBadgeImmediate() {
	if (_badgeHoldTimer) {
		clearTimeout(_badgeHoldTimer);
		_badgeHoldTimer = null;
	}
	_badgeHoldTarget = null;
	if (_badgeTimer) {
		clearTimeout(_badgeTimer);
		_badgeTimer = null;
	}
	fadeOutBadge();
}

function handleShiftEscapeKey() {
	let didSomething = false;
	if (_rotParam) {
		stopRotation();
		didSomething = true;
	}
	if (_zoomParam) {
		stopQuickZoom();
		didSomething = true;
	}
	if (_dragParam) {
		cancelDrag();
		didSomething = true;
	}

	const panel = getPanelHost();
	if (panel) didSomething = true;

	let anyModified = false;
	for (const el of _modifiedElements) {
		if (el && el.isConnected && isElementModified(el)) {
			anyModified = true;
			break;
		}
	}

	if (_singleImgPage && _zoom_ivpDrag) {
		const nimg = getSrcViewImg();
		if (isElementModified(nimg)) anyModified = true;
	}

	if (!anyModified && !didSomething) return false;

	if (_singleImgPage && _zoom_ivpDrag) {
		const nimg = getSrcViewImg();
		if (nimg) {
			unpinImage(nimg);
			nimg.classList.remove(_draggedCls);
			restoreFilterAndOpacity(nimg);
			setElData(nimg, _flipXkey, 1);
			setElData(nimg, _flipYkey, 1);
			imgRotate(0, nimg);
			setImageRect(null, nimg);
			setZoom();

			if (panel) {
				setZoom(nimg, null, true);
				syncPanelValues();
				applyPanelBorder();
			}
			hideBadgeImmediate();
			return true;
		}
	}

	let activeImg = _img_element ? getElData(_img_element, _srckey) || _img_element : null;
	const activeData = activeImg ? getElData(activeImg, _firstkey) : null;

	restoreOriginalDOM(true);

	if (panel && activeImg && activeImg.isConnected) {
		if (activeData) {
			setElData(activeImg, _firstkey, activeData);
			setElData(activeImg, _sizekey, { w: activeData.sw, h: activeData.sh });
			setElData(activeImg, _rotkey, 0);
			setElData(activeImg, _flipXkey, 1);
			setElData(activeImg, _flipYkey, 1);
		}

		setZoom(activeImg, null, true);
		syncPanelValues();

		if (panel.matches(":hover") || panelHasFocus()) {
			applyPanelBorder();
		}
	} else {
		setZoom();
	}

	hideBadgeImmediate();
	return true;
}

function handleEscapeKey(isActKey = false) {
	let didSomething = false;
	if (destroyPanel()) {
		setZoom();
		didSomething = true;
	}

	let target = getActiveImageTarget(isActKey, true);
	if (!target || !isElementModified(target)) return didSomething;

	target = ensureTargetReady(target, true);
	if (!target) return didSomething;

	unpinImage(target);
	enableAnim(target);
	target.classList.remove(_draggedCls);
	restoreFilterAndOpacity(target);
	clearBorderStyles(target);
	target.style.removeProperty("cursor");

	setElData(target, _flipXkey, 1);
	setElData(target, _flipYkey, 1);
	restoreElementZIndex(target);

	const src_elem = getElData(target, _srckey);
	const origTarget = src_elem || target;
	if (src_elem) {
		imgRotate(0, target);
		_zdSuppressBadge = true;
		clearImgEx(src_elem);
		_zdSuppressBadge = false;
	} else {
		setImageRect(undefined, target);
		imgRotate(0, target);
		unlockContainers(origTarget);
	}

	_modifiedElements.delete(origTarget);
	elementDataMap.delete(origTarget);
	_galleryBaseline.delete(origTarget);
	if (!origTarget.isConnected || isInactiveImageTarget(origTarget)) {
		_lastResetElement = null;
	} else {
		_lastResetElement = origTarget;
	}

	setZoom();
	hideBadgeImmediate();
	return true;
}

function init() {
	d("Init Start", "");

	if (!document.body) {
		window.addEventListener(
			"mousedown",
			(e) => {
				if (e.button === 2) enableContextMenus(false);
			},
			true
		);
		d("Init Aborted", "document.body is not ready", "warn");
		return;
	}

	_singleImgPage = isSingleImgPage();
	if (_singleImgPage && !_isExcludedHost) {
		singlePageAltImg();
	}

	updateClickFunctions();

	let _lastChordTime = 0;

	const captureShield = (e) => {
		try {
			if (_isExcludedHost || !e.isTrusted || !hasActiveExtensionState()) return;
			if (e.type === "mousedown" || e.type === "pointerdown" || e.type === "touchstart") {
				_cancelNextClick = false;
			}

			const panelHost = getPanelHost();
			if (panelHost && (e.target === panelHost || (e.composedPath && e.composedPath().includes(panelHost)))) {
				return;
			}

			if (_rightBtnDown && (e.button === 0 || e.type.startsWith("touch")) && _img_element) {
				if (e.altKey || _accKeyState.alt) {
					if (e.type === "mousedown" || e.type === "pointerdown" || e.type === "touchstart") return;
					e.preventDefault();
					e.stopPropagation();
					e.stopImmediatePropagation();
					return;
				}

				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();

				if (e.type === "mouseup" || e.type === "touchend") {
					const now = Date.now();
					if (now - _lastChordTime > 50) {
						_lastChordTime = now;
						_cancelNextClick = true;
						_clickFunc();
						_dragMoved = false;
					}
				}
				return;
			}

			const isClickEvent = [
				"click",
				"dblclick",
				"mousedown",
				"pointerdown",
				"mouseup",
				"pointerup",
				"touchstart",
				"touchend"
			].includes(e.type);

			if (isClickEvent && (e.button === 0 || e.button === undefined)) {
				if ((e.target && _ignoredClickLinks.has(e.target)) || (e.composedPath && _ignoredClickLinks.has(e.composedPath()[0]))) return;

				if (_cancelNextClick && (e.type === "click" || e.type === "dblclick")) {
					e.preventDefault();
					e.stopPropagation();
					e.stopImmediatePropagation();
					if (e.type === "click") _cancelNextClick = false;
					return;
				}

				const clickTarget = getClickTarget(e);
				if (isSliderNavControl(clickTarget)) return;

				const isExtClass = isOwnFloating(e.target) || isOwnElement(clickTarget);
				if (e.target && !(isPassThroughClick(e) && (e.type !== "click" || hasPassThroughHost(e))) && !isExtClass) {
					let shouldBlock = false;

					const checkInlineMod = (el) => {
						if (!el || !el.isConnected) return false;
						if (isLockedOriginal(el)) return true;
						if (!_modifiedElements.has(el) && !getElData(el, _firstkey)) return false;
						if (el.style?.getPropertyValue("cursor") === "default") return true;
						if (!getElData(el, _firstkey) || !getElData(el, _sizekey) || getElData(el, _srckey)) return false;
						return isElementModified(el);
					};

					const clickPath = e.composedPath ? e.composedPath() : [e.target];
					const strictMod = isPassThroughClick(e);

					if ((e.target.tagName === "IMG" || e.target.tagName === "CANVAS") && checkInlineMod(e.target)) {
						shouldBlock = true;
					}

					if (!shouldBlock) {
						for (const el of _modifiedElements) {
							if (!el.isConnected || !checkInlineMod(el)) continue;

							if (clickPath.includes(el) || el.contains(e.target)) {
								shouldBlock = true;
								break;
							}
							if (strictMod) {
								const pathHost = clickPath.find((n) => n && n.nodeType === 1 && !isOwnElement(n) && n.matches(_clickHostSel));
								if (
									(pathHost && pathHost.contains(el)) ||
									(_lockedPeImgs.has(el) && el.hasAttribute("data-zd-pe-img") && e.target.contains(el) && inRect(el, e.clientX, e.clientY))
								) {
									shouldBlock = true;
									break;
								}
								continue;
							}
							if (isFreeControlClick(e, el)) continue;
							const parent = el.parentElement;
							const wrapper =
								(parent && parent !== document.body && parent !== document.documentElement ? parent : null) ||
								el.closest("a, button, picture, figure, [class*='expandable'], [class*='image'], [class*='lightbox']");
							if (wrapper && (clickPath.includes(wrapper) || wrapper.contains(e.target))) {
								shouldBlock = true;
								break;
							}

							const sharedHosts = [
								el.closest(".imgpt, .iusc, .isv-r, article, [data-sctrack]"),
								findOwnedLockedCard(el),
								el.closest("hmg-theme, app-image-gallery-lightbox, .lightbox-inner, swiper-container, .storyline-image")
							];
							for (let h = el.closest(_clickHostSel); h; h = h.parentElement ? h.parentElement.closest(_clickHostSel) : null) {
								sharedHosts.push(h);
							}
							if (sharedHosts.some((h) => h && (clickPath.includes(h) || h.contains(e.target)))) {
								shouldBlock = true;
								break;
							}
						}
					}

					if (shouldBlock) {
						e.preventDefault();
						e.stopPropagation();
						e.stopImmediatePropagation();
						return;
					}
				}
			}
		} catch (err) {
			console.debug("[Zoom & Drag] Block-Shield Error:", err);
		}
	};

	["pointerdown", "mousedown", "pointerup", "mouseup", "click", "dblclick"].forEach((type) => {
		window.addEventListener(type, captureShield, true);
	});

	const midChordShield = (e) => {
		try {
			if (!e.isTrusted || _isExcludedHost || e.button !== 1) return;

			const panelHost = getPanelHost();
			if (panelHost && e.composedPath && e.composedPath().includes(panelHost)) return;

			if (e.type === "mousedown") {
				_midChord = _rightBtnDown && Boolean(_img_element);
			}
			if (!_midChord) return;

			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();

			if (e.type === "mouseup") {
				_mdownFunc();
			} else if (e.type === "auxclick") {
				_midChord = false;
			}
		} catch (err) {
			console.debug("[Zoom & Drag] Middle-Chord Error:", err);
		}
	};

	["mousedown", "mouseup", "auxclick"].forEach((type) => {
		window.addEventListener(type, midChordShield, true);
	});

	["click", "auxclick"].forEach((type) => {
		window.addEventListener(type, onSwitcherLinkClick, true);
		window.addEventListener(type, onContainerPassThroughClick, true);
	});
	window.addEventListener("mousedown", onMiddleDownPassThrough, true);

	const isOwnUiEvent = (e) => {
		const path = e.composedPath?.();
		const panel = getPanelHost();
		if (panel && (e.target === panel || path?.includes(panel))) return true;
		const exWrapper = getExImgWrapper();
		if (exWrapper && (e.target === exWrapper || path?.includes(exWrapper))) return true;
		const t = getClickTarget(e);
		return Boolean(t && (isOwnElement(t) || isOwnFloating(t) || isOwnSrcView(t)));
	};
	const isViewportScrollbarEvent = (e) =>
		(e.target === document.documentElement || e.target === document.body) &&
		(e.clientX >= document.documentElement.clientWidth || e.clientY >= document.documentElement.clientHeight);

	window.addEventListener(
		"click",
		(e) => {
			if (!e.isTrusted || _isExcludedHost || e.button !== 0 || e.ctrlKey || e.metaKey || _rightBtnDown) return;
			if (isOwnUiEvent(e) || isViewportScrollbarEvent(e)) return;
			_lastNavIntentTime = performance.now();
		},
		true
	);
	window.addEventListener("popstate", () => {
		if (!_isExcludedHost) _lastNavIntentTime = performance.now();
	});
	window.addEventListener(
		"submit",
		(e) => {
			if (!e.isTrusted || _isExcludedHost || isOwnUiEvent(e)) return;
			_lastNavIntentTime = performance.now();
		},
		true
	);
	window.addEventListener(
		"wheel",
		(e) => {
			if (!e.isTrusted || _isExcludedHost || (_rightBtnDown && _img_element) || isOwnUiEvent(e)) return;
			_lastUserScrollTime = performance.now();
		},
		{ passive: true, capture: true }
	);
	window.addEventListener(
		"touchmove",
		(e) => {
			if (!e.isTrusted || _isExcludedHost || _dragParam || _rotParam || _zoomParam || _rightBtnDown || isOwnUiEvent(e)) return;
			_lastUserScrollTime = performance.now();
		},
		{ passive: true, capture: true }
	);

	const blockLockedCardHover = (e) => {
		if (!e.isTrusted || _isExcludedHost || !hasOwnedSetEntry(_lockedCards)) return;
		if (!e.target || e.target.nodeType !== 1 || isOwnElement(e.target)) return;
		const lockedCard = findOwnedLockedCard(e.target);
		if (lockedCard) {
			if (!hasOwnedPeImgIn(lockedCard)) {
				_lockedCards.delete(lockedCard);
				lockedCard.removeAttribute("data-zd-card-lock");
				return;
			}
			e.stopPropagation();
			e.stopImmediatePropagation();
		}
	};

	["mouseenter", "mouseover", "pointerenter", "pointerover"].forEach((type) => {
		window.addEventListener(type, blockLockedCardHover, true);
	});

	const blockLockedCardMove = (e) => {
		if (!e.isTrusted || _isExcludedHost || _dragParam || _rotParam || _zoomParam || !hasOwnedSetEntry(_lockedCards)) return;
		if (!e.target || e.target.nodeType !== 1 || isOwnElement(e.target)) return;
		const lockedCard = findOwnedLockedCard(e.target);
		if (
			lockedCard &&
			(hasOwnedHoverLockIn(lockedCard) ||
				Boolean(lockedCard.closest?.("#main-image-container")) ||
				hasActivePanZoomImg(lockedCard))
		) {
			e.stopPropagation();
			e.stopImmediatePropagation();
			return;
		}
		if (!lockedCard && !e.target.closest?.(_clickHostSel)) {
			const panHost = e.target.closest?.(_pagePanZoomHostSel);
			if (panHost && hasActivePanZoomImg(panHost)) {
				e.stopPropagation();
				e.stopImmediatePropagation();
			}
		}
	};

	["mousemove", "pointermove"].forEach((type) => {
		document.body.addEventListener(type, blockLockedCardMove, true);
	});

	window.addEventListener("play", onPlayerVideoStart, true);
	window.addEventListener(
		"beforetoggle",
		(e) => {
			if (_isExcludedHost || e.newState !== "open" || !hasActiveExtensionState()) return;
			const t = e.target;
			if (!t || t.nodeType !== 1 || isOwnElement(t) || t.localName === "dialog") return;
			const tileImg = findTileImgForHoverPopover(t, true);
			if (tileImg && isHoverPopoverSuppressTarget(tileImg)) {
				e.preventDefault();
				hideHoverPreviewPopover(t, tileImg);
			}
		},
		true
	);
	window.addEventListener(
		"toggle",
		(e) => {
			if (_isExcludedHost) return;
			const t = e.target;
			if (!t || t.nodeType !== 1 || isOwnElement(t) || !hasActiveExtensionState()) return;
			if (e.newState === "open") {
				const tileImg = findTileImgForHoverPopover(t);
				if (tileImg) {
					if (isHoverPopoverSuppressTarget(tileImg)) hideHoverPreviewPopover(t, tileImg);
					return;
				}
				if (!isBlockingTopLayerOverlay(t)) return;
			}
			if (e.newState === "closed" && !_activeForeignTopLayers.has(t)) return;
			syncOwnTopLayer(e.newState === "open");
			if (getPanelHost() && _img_element) {
				requestAnimationFrame(() => {
					if (!getPanelHost() || !_img_element) return;
					syncOwnTopLayer();
					syncBaseRect(_img_element);
					syncPanelValues();
					if (getPanelFrame()) applyPanelBorder();
				});
			}
			if (getExImgWrapper() && !_exImgCheckRafId) {
				_exImgCheckRafId = requestAnimationFrame(checkExImgWrapper);
			}
		},
		true
	);
	window.addEventListener(
		"pointerup",
		(e) => {
			if (!e.isTrusted || _isExcludedHost || (e.pointerType === "mouse" && e.button !== 0)) return;
			const path = e.composedPath?.();
			const panel = getPanelHost();
			if (panel && path?.includes(panel)) return;
			const exWrapper = getExImgWrapper();
			if (exWrapper && path?.includes(exWrapper)) return;
			_lastVideoInteractionTime = performance.now();
		},
		{ passive: true, capture: true }
	);
	document.addEventListener("fullscreenchange", onFullscreenChange);

	window.addEventListener(
		"dragstart",
		(e) => {
			if (!e.isTrusted || _isExcludedHost || !hasActiveExtensionState()) return;
			if (_img_element || _dragParam || _rightBtnDown || isOwnFloating(e.target)) {
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
			}
		},
		true
	);

	window.addEventListener(
		"mousedown",
		(e) => {
			if (!e.isTrusted || _isExcludedHost) return;
			_accKeyState.ctrl = e.ctrlKey;
			_accKeyState.alt = e.altKey;
			_ctxMenuCtrl = null;

			const panel = getPanelHost();
			if (panel && (e.target === panel || panel.contains(e.target) || (e.composedPath && e.composedPath().includes(panel)))) {
				return;
			}

			if (e.button === 0 && isViewportScrollbarEvent(e)) {
				_lastUserScrollTime = performance.now();
			}

			const isAlt = e.altKey || _accKeyState.alt;

			if (e.button === 2) {
				flushHoverUpdate();
				_rightBtnDown = true;
				_ctx_show = true;
				let t =
					e.composedPath && e.composedPath().length > 0
						? e.composedPath()[0]
						: document.elementFromPoint(e.clientX, e.clientY);

				const visualImg = getVisualTarget(e.clientX, e.clientY, t);
				if (visualImg && (visualImg.tagName === "IMG" || visualImg.tagName === "CANVAS" || isVideoPosterElement(visualImg, e.clientX, e.clientY))) {
					t = visualImg;
				}

				const hasTarget = checkTarget(t, e, true);
				const badgeTarget = hasTarget ? (getPanelHost() ? _current_element : _img_element) : null;
				_badgeHoldTarget = badgeTarget;

				if (_badgeHoldTimer) {
					clearTimeout(_badgeHoldTimer);
					_badgeHoldTimer = null;
				}
				if (badgeTarget) {
					_badgeHoldTimer = setTimeout(() => {
						_badgeHoldTimer = null;
						const target =
							_img_element && isSameImageGroup(_img_element, badgeTarget) ? _img_element : badgeTarget;
						if (_rightBtnDown && target && target.isConnected && !_rotParam && !_zoomParam && !_dragParam) {
							if (_zoom_showZoomBadge && !_zdSuppressBadge) _ctx_show = false;
							showZoomBadge(target);
						}
					}, _zdBadgeHoldDelay);
				}

				const activeTarget = _current_element || _img_element;
				if (isAlt && e.buttons & 1 && activeTarget) {
					_ctx_show = false;
					if (e.ctrlKey || _accKeyState.ctrl) startQuickZoom(e, activeTarget);
					else startRotation(e, activeTarget);
					e.preventDefault();
					e.stopPropagation();
				}
			} else if (e.button === 0 && isAlt && (_rightBtnDown || e.buttons & 2)) {
				let t =
					e.composedPath && e.composedPath().length > 0
						? e.composedPath()[0]
						: document.elementFromPoint(e.clientX, e.clientY);

				const visualImg = getVisualTarget(e.clientX, e.clientY, t);
				if (visualImg && (visualImg.tagName === "IMG" || visualImg.tagName === "CANVAS" || isVideoPosterElement(visualImg, e.clientX, e.clientY))) {
					t = visualImg;
				}

				if (!_img_element && !_current_element) {
					checkTarget(t, e);
				}
				const activeTarget = _current_element || _img_element;
				if (activeTarget) {
					_ctx_show = false;
					if (e.ctrlKey || _accKeyState.ctrl) startQuickZoom(e, activeTarget);
					else startRotation(e, activeTarget);
					e.preventDefault();
					e.stopPropagation();
				}
			}
		},
		true
	);

	window.addEventListener(
		"mouseup",
		(e) => {
			if (!e.isTrusted) return;
			_accKeyState.ctrl = e.ctrlKey;
			_accKeyState.alt = e.altKey;
			if (_isExcludedHost) {
				if (_rotParam || _img_element) resetAllChanges();
				return;
			}

			const panel = getPanelHost();
			if (panel && (e.target === panel || panel.contains(e.target) || (e.composedPath && e.composedPath().includes(panel)))) {
				return;
			}

			if (_rotParam) stopRotation();

			if (e.button === 2) {
				if (_rclickHoldTimer) {
					clearTimeout(_rclickHoldTimer);
					_rclickHoldTimer = null;
				}
				if (_badgeHoldTimer) {
					clearTimeout(_badgeHoldTimer);
					_badgeHoldTimer = null;
				}
				const holdTarget = _badgeHoldTarget;
				_badgeHoldTarget = null;
				_rightBtnDown = false;

				if (_img_element) {
					const panelOpen = getPanelHost();
					const willAutoReset = _zoom_autoRtn && isRcModified(_img_element);
					const badgeTarget =
						holdTarget && !isSameImageGroup(_img_element, holdTarget) ? holdTarget : _img_element;

					const badgeEl = getBadgeEl();
					if (willAutoReset) {
						if (badgeEl) fadeOutBadge();
					} else if (!_blockWheelZoom && badgeEl && badgeEl.style.opacity === "1") {
						showZoomBadge(badgeTarget);
					}

					if (panelOpen) {
						if (willAutoReset) {
							autoResetImage();
							removePanelBorder();
							syncPanelValues();
						}
						setTimeout(() => {
							const b = getBadgeEl();
							if (b && !_rightBtnDown) {
								fadeOutBadge();
								_ctx_show = true;
							}
						}, 100);
						return;
					}

					setTimeout(() => setZoom(), 100);
				}
			}
		},
		true
	);

	document.addEventListener(
		"mousemove",
		(e) => {
			if (!e.isTrusted || _isExcludedHost) return;
			_accKeyState.ctrl = e.ctrlKey;
			_accKeyState.alt = e.altKey;
			if ((_rightBtnDown && _img_element) || _rotParam || _zoomParam || _dragParam) return;

			_lastMouseX = e.clientX;
			_lastMouseY = e.clientY;

			_hoverEventData = {
				x: e.clientX,
				y: e.clientY,
				target: e.target,
				path: e.target?.shadowRoot && e.composedPath ? e.composedPath() : e.target ? [e.target] : []
			};
			if (!_hoverTimer) {
				_hoverTimer = setTimeout(() => flushHoverUpdate(true), _hoverThrottleMs);
			}
		},
		{ passive: true, capture: true }
	);

	window.addEventListener(
		"keydown",
		(e) => {
			if (!e.isTrusted) return;
			_accKeyState.ctrl = e.ctrlKey;
			_accKeyState.alt = e.altKey;
			_ctxMenuCtrl = null;

			if (!_isExcludedHost && !e.repeat) {
				const kt = getClickTarget(e);
				const editable = isEditableTarget(kt) || isEditableTarget(document.activeElement);
				if ((e.key === " " || e.key === "Enter" || e.key === "k" || e.key === "K") && !isEditableTarget(kt)) {
					_lastVideoInteractionTime = performance.now();
				}
				if (!isOwnUiEvent(e)) {
					if (e.key === "Enter") {
						if (!editable || kt?.tagName === "INPUT") _lastNavIntentTime = performance.now();
					} else if (!editable && !e.ctrlKey && !e.metaKey && !e.altKey) {
						if (e.key === " ") {
							if (kt && composedClosest(kt, _navKeyActionSel)) _lastNavIntentTime = performance.now();
							else _lastUserScrollTime = performance.now();
						} else if (
							e.key === "PageDown" ||
							e.key === "PageUp" ||
							e.key === "Home" ||
							e.key === "End" ||
							((e.key === "ArrowDown" || e.key === "ArrowUp") && !(_zoom_enableKeyShortcuts && getActiveFloatingImage()))
						) {
							_lastUserScrollTime = performance.now();
						}
					}
				}
			}

			if (e.key === "Alt" && _img_element) e.preventDefault();
			if (!_zoom_enableKeyShortcuts || _isExcludedHost) return;

			const panel = getPanelHost();
			const panelShadowEl = getPanelShadow();
			const panelActiveEl = panelShadowEl && panelShadowEl.activeElement;
			const inPanelInput = Boolean(panelActiveEl && panelActiveEl.tagName === "INPUT");

			if (inPanelInput && e.key !== "Escape") {
				return;
			}

			const saveMenu = panelShadowEl && panelShadowEl.getElementById("zd-save-menu");
			const isSaveMenuOpen = Boolean(saveMenu && !saveMenu.hidden);
			const isOnSaveMenuBtn = Boolean(panelActiveEl && panelActiveEl.id === "zd-btn-save-menu");
			if (isSaveMenuOpen || (isOnSaveMenuBtn && (e.key === "ArrowDown" || e.key === "ArrowUp"))) {
				if (isSaveMenuOpen && e.key === "Escape") {
					closeSaveMenu();
					e.preventDefault();
					e.stopPropagation();
					e.stopImmediatePropagation();
				}
				return;
			}

			if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) {
				return;
			}

			if (e.ctrlKey || e.metaKey || e.altKey) return;

			const key = getShortcutKey(e);

			if (panel && (panel.matches(":hover") || inPanelInput)) {
				const deadZoneKeys = [
					"+", "=", "*", "-", "_", "l", "L", "r", "R", "0",
					"ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"
				];
				if (deadZoneKeys.includes(key) || e.code === "NumpadAdd" || e.code === "NumpadSubtract") {
					if (inPanelInput && key.startsWith("Arrow")) return;
					e.preventDefault();
					e.stopPropagation();
					return;
				}
			}

			let handled = false;
			const isZoomInKey = key === "+" || (key === "=" && !e.shiftKey) || key === "*" || e.code === "NumpadAdd";
			const isActKey =
				isZoomInKey ||
				key === "-" || key === "_" || e.code === "NumpadSubtract" ||
				key === "0" || key === "r" || key === "R" || key === "l" || key === "L" || key === "p" || key === "P" ||
				key === "f" || key === "F";

			if (key === "Escape") {
				handled = e.shiftKey ? handleShiftEscapeKey() : handleEscapeKey(false);
				if (handled) {
					_blockNextEscKeyup = true;
					e.preventDefault();
					e.stopPropagation();
					e.stopImmediatePropagation();
				}
				return;
			}

			if (key.startsWith("Arrow")) {
				let dx = 0;
				let dy = 0;
				const step = e.shiftKey ? 60 : 20;
				if (key === "ArrowUp") dy = -step;
				else if (key === "ArrowDown") dy = step;
				else if (key === "ArrowLeft") dx = -step;
				else if (key === "ArrowRight") dx = step;

				if (handleArrowKey(dx, dy)) {
					if (document.activeElement && document.activeElement !== document.body) {
						document.activeElement.blur();
					}
					e.preventDefault();
					e.stopPropagation();
					e.stopImmediatePropagation();
				}
				return;
			}

			if (isBlockedBySiteOverlay(deepElementFromPoint(_lastMouseX, _lastMouseY))) return;

			if (isZoomInKey) {
				handled = handleZoomKey(true, e.shiftKey, isActKey);
			} else if (key === "-" || key === "_" || e.code === "NumpadSubtract") {
				handled = handleZoomKey(false, e.shiftKey, isActKey);
			} else if (key === "0") {
				handled = handleFitWindowKey(isActKey);
			} else if (key === "r" || key === "R") {
				handled = handleRotationKey(e.shiftKey ? 45 : 90, isActKey);
			} else if (key === "l" || key === "L") {
				handled = handleRotationKey(e.shiftKey ? -45 : -90, isActKey);
			} else if (key === "p" || key === "P") {
				handled = handlePanelKey(isActKey);
			} else if (key === "f" || key === "F") {
				handled = e.shiftKey ? handleShiftPinKey() : handlePinKey(isActKey);
			}

			if (handled) {
				if (document.activeElement && document.activeElement !== document.body) {
					document.activeElement.blur();
				}
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
			}
		},
		true
	);

	window.addEventListener(
		"keyup",
		(e) => {
			if (!e.isTrusted) return;
			_accKeyState.ctrl = e.ctrlKey;
			_accKeyState.alt = e.altKey;

			if (e.key === "Escape" && _blockNextEscKeyup) {
				_blockNextEscKeyup = false;
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
				return;
			}

			if (
				_zoom_enableKeyShortcuts &&
				!_isExcludedHost &&
				!isEditableTarget(e.target) &&
				!isEditableTarget(document.activeElement) &&
				e.key &&
				e.key.startsWith("Arrow") &&
				getActiveFloatingImage()
			) {
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
				return;
			}

			if (e.key === "Alt") {
				if (_rotParam) stopRotation();
				if (_zoomParam) stopQuickZoom();
				if (_img_element) e.preventDefault();
			}
		},
		true
	);

	window.addEventListener(
		"contextmenu",
		(e) => {
			if (!e.isTrusted) return;
			_accKeyState.ctrl = e.ctrlKey;
			_accKeyState.alt = e.altKey;
			if (!_ctx_show) {
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
				_ctx_show = true;
				_ctxMenuCtrl = null;
			} else {
				_ctxMenuCtrl = e.ctrlKey;
			}
		},
		true
	);

	const releaseInputState = () => {
		_accKeyState.ctrl = _accKeyState.alt = false;
		_rightBtnDown = false;
		_hoverCxtState = null;
		if (_badgeHoldTimer) {
			clearTimeout(_badgeHoldTimer);
			_badgeHoldTimer = null;
		}
		_badgeHoldTarget = null;
		if (_rotParam) stopRotation();
		if (_zoomParam) stopQuickZoom();
		cancelDrag();
		if (_img_element) setZoom();
	};

	if (!_isFirefox) {
		document.documentElement.addEventListener("mouseleave", () => {
			_hoverCxtState = null;
		});
	}

	window.addEventListener("blur", releaseInputState);
	window.addEventListener("pagehide", () => {
		releaseInputState();
		resetAllForNavigation();
		if (window === window.top && _isPaused) {
			browser.runtime.sendMessage({ id: "clear-paused" }).catch(() => {});
		}
	});
	window.addEventListener("pageshow", (e) => {
		if (!e.persisted) return;
		_lastNavIntentTime = -Infinity;
		_lastUserScrollTime = -Infinity;
		releaseInputState();
		resetAllForNavigation();
		if (_isPaused) {
			_isPaused = false;
			updateExcludedState();
		}
	});
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") {
			_ctxMenuCtrl = null;
			releaseInputState();
		}
	});

	window.addEventListener("resize", keepAllPinnedVisible, { passive: true });

	_endInit = true;
	d("Init End", "");
}

function updateClickFunctions() {
	if (_zoom_clickSwap) {
		_clickFunc = windowFitting;
		_mdownFunc = sizeFit;
	} else {
		_clickFunc = sizeFit;
		_mdownFunc = windowFitting;
	}
}

function canSrcViewExpand(el, curW, curH) {
	if (!el || isSvgSource(el)) return false;
	const nw = el.naturalWidth || 0;
	const nh = el.naturalHeight || 0;
	return nw > 0 && nh > 0 && (nw - curW >= 2 || nh - curH >= 2);
}

function setSrcViewIdleCursor(el, curW, curH) {
	const canExpand = canSrcViewExpand(el, curW, curH);
	el.classList.toggle("zdImgCls_modeFit", canExpand);
	el.style.setProperty("cursor", canExpand ? "zoom-in" : "default", "important");
}

function detachSinglePageWheel() {
	if (!_singlePageWheelHandler) return;
	window.removeEventListener("wheel", _singlePageWheelHandler, { capture: true });
	_singlePageWheelHandler = null;
}

function singlePageAltImg() {
	if (!_zoom_ivpDrag || _isExcludedHost || !document.body || getSrcViewImg()) return;

	const img = document.querySelector(`img:not(.${_zdImgCls})`);
	if (!img) return;

	ensureStylesLoaded();
	d("ImageView Source Page", "");
	const imgSrc = img.src || img.currentSrc;

	_srcViewOrig = img;
	_srcViewOrigSrc = imgSrc;
	img.style.setProperty("display", "none", "important");
	img.style.setProperty("opacity", "0", "important");
	img.style.setProperty("pointer-events", "none", "important");
	img.removeAttribute("src");

	document.body.style.setProperty("overflow", "hidden", "important");
	document.documentElement.style.setProperty("overflow", "hidden", "important");
	document.body.style.setProperty("margin", "0", "important");
	window.scrollTo(0, 0);

	const nimg = document.createElement("img");
	_srcViewImg = nimg;
	nimg.className = _imgSrcViewCls;
	nimg.src = imgSrc;
	applyFrameVarsToElement(nimg);
	_current_element = nimg;

	document.body.appendChild(nimg);
	attachEvent(nimg);

	const onLoadSetup = () => {
		if (_isExcludedHost || !_zoom_ivpDrag || nimg !== _srcViewImg || !nimg.isConnected) return;
		const w = nimg.naturalWidth || 100;
		const h = nimg.naturalHeight || 100;
		const sw = window.innerWidth;
		const sh = window.innerHeight;
		const size = calcLimit(w, h, sw, sh);

		const nLeft = (sw - size.w) / 2;
		const nTop = (sh - size.h) / 2;

		nimg.style.setProperty("position", "absolute", "important");
		nimg.style.setProperty("display", "inline", "important");
		nimg.style.setProperty("left", `${nLeft}px`, "important");
		nimg.style.setProperty("top", `${nTop}px`, "important");
		nimg.style.setProperty("width", `${size.w}px`, "important");
		nimg.style.setProperty("height", `${size.h}px`, "important");
		nimg.style.setProperty("min-width", `${size.w}px`, "important");
		nimg.style.setProperty("min-height", `${size.h}px`, "important");
		nimg.style.setProperty("max-width", "none", "important");
		nimg.style.setProperty("max-height", "none", "important");
		nimg.style.setProperty("transform-origin", "50% 50%", "important");
		setSrcViewIdleCursor(nimg, size.w, size.h);

		checkTarget(nimg, null, true);
	};

	if (nimg.complete && nimg.naturalWidth > 0) {
		onLoadSetup();
	} else {
		nimg.addEventListener("load", onLoadSetup, { once: true });
	}

	nimg.addEventListener(
		"click",
		function (e) {
			if (!e.isTrusted) return;
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
			if (this.classList.contains(_draggedCls) || _cropModeImg === this) return;
			_current_element = this;
			ctxFit();
		},
		true
	);

	detachSinglePageWheel();
	_singlePageWheelHandler = function singlePageWheel(e) {
		if (!e.isTrusted) return;
		if (_isExcludedHost || !_zoom_ivpDrag || !nimg.isConnected) {
			detachSinglePageWheel();
			return;
		}

		const panel = getPanelHost();
		if (panel && panel.contains(e.target)) return;

		if (!_img_element || _img_element !== nimg) {
			setZoom(nimg, null, true);
			zoomEvent(e);
			e.preventDefault();
			e.stopPropagation();
		}
	};
	window.addEventListener("wheel", _singlePageWheelHandler, { passive: false, capture: true });
}

function resetAllChanges() {
	if (_hoverTimer) {
		clearTimeout(_hoverTimer);
		_hoverTimer = 0;
	}
	_hoverEventData = null;
	_hoverTarget = null;
	d("Reset All Changes for Excluded Domain", "Script disabled", "warn");

	detachWheelListeners();
	detachSinglePageWheel();
	detachGlobalPointerListeners(true);

	stopRotation();
	stopQuickZoom();
	cancelDrag();

	if (_badgeTimer) {
		clearTimeout(_badgeTimer);
		_badgeTimer = null;
	}
	if (_rclickTimer) {
		clearTimeout(_rclickTimer);
		_rclickTimer = null;
	}
	if (_rclickHoldTimer) {
		clearTimeout(_rclickHoldTimer);
		_rclickHoldTimer = null;
	}
	if (_badgeHoldTimer) {
		clearTimeout(_badgeHoldTimer);
		_badgeHoldTimer = null;
	}
	_badgeHoldTarget = null;
	if (_previewNavGuardTimer) {
		clearInterval(_previewNavGuardTimer);
		_previewNavGuardTimer = null;
	}
	if (_swTimer) {
		clearInterval(_swTimer);
		_swTimer = null;
	}

	destroyPanel();

	_rightBtnDown = false;
	stopExImgObserver();
	stopInlineSrcObserver();
	restoreOriginalDOM(false);
	if (_previewNavGuardTimer) {
		clearInterval(_previewNavGuardTimer);
		_previewNavGuardTimer = null;
	}
	if (_swTimer) {
		clearInterval(_swTimer);
		_swTimer = null;
	}

	const nimg = getSrcViewImg();
	if (nimg) {
		_floatingImgs.delete(nimg);
		nimg.remove();
		const origImg = _srcViewOrig?.isConnected ? _srcViewOrig : null;
		if (origImg) {
			if (_srcViewOrigSrc) origImg.setAttribute("src", _srcViewOrigSrc);
			origImg.style.removeProperty("display");
			origImg.style.removeProperty("opacity");
			origImg.style.removeProperty("pointer-events");
		}
		document.body.style.removeProperty("overflow");
		document.documentElement.style.removeProperty("overflow");
		document.body.style.removeProperty("margin");
	}
	_srcViewImg = null;
	_srcViewOrig = null;
	_srcViewOrigSrc = "";

	removeBadgeImmediate();

	_img_element = null;
	_current_element = null;
	_lastResetElement = null;
	_accKeyState.ctrl = _accKeyState.alt = false;
	_ctxMenuCtrl = null;
	_ctx_show = true;
	enableContextMenus(false);
}

function discardBlockedBgTarget(el) {
	if (!el) return;
	const orig = getElData(el, _srckey);
	if (orig || isOwnFloating(el)) {
		if (orig) {
			removeFloatImage(el, orig);
			_galleryBaseline.delete(orig);
		} else {
			destroyFloatFrame(el);
			el.remove();
			_modifiedElements.delete(el);
			elementDataMap.delete(el);
			cleanupEmptyExImgWrapper();
		}
		_floatingImgs.delete(el);
		_floatOrphanSince.delete(el);
		return;
	}
	if (isElementModified(el) || el.hasAttribute("data-zd-pe-img") || el.hasAttribute("data-zd-float-hidden")) {
		resetInlineElement(el);
	} else {
		_modifiedElements.delete(el);
		elementDataMap.delete(el);
	}
	_galleryBaseline.delete(el);
}

function resetBlockedBgChanges() {
	if (_compareState?.img && isBgTargetBlocked(_compareState.img)) endCompare();
	if (_cropModeImg && isBgTargetBlocked(_cropModeImg)) exitCropMode();
	if (_dragParam?.obj && isBgTargetBlocked(_dragParam.obj)) cancelDrag();
	if (_rotParam?.obj && isBgTargetBlocked(_rotParam.obj)) stopRotation();
	if (_zoomParam?.obj && isBgTargetBlocked(_zoomParam.obj)) stopQuickZoom();

	const activeImg = _img_element;
	const activeOrig = activeImg ? getElData(activeImg, _srckey) || activeImg : null;
	let resetActive = Boolean(activeImg && isBgTargetBlocked(activeImg));
	let resetAny = false;
	let clearedHover = false;

	const exWrapper = getExImgWrapper();
	if (exWrapper) {
		for (const img of Array.from(exWrapper.getElementsByTagName("img"))) {
			const orig = getElData(img, _srckey);
			if (!orig || !isBgTargetBlocked(orig)) continue;
			if (img === activeImg || orig === activeOrig) resetActive = true;
			if (_current_element === img || _current_element === orig) _current_element = null;
			if (_hoverTarget === img || _hoverTarget === orig) {
				_hoverTarget = null;
				clearedHover = true;
			}
			resetAny = true;
			removeFloatImage(img, orig);
			_floatingImgs.delete(img);
			_galleryBaseline.delete(orig);
			_floatOrphanSince.delete(img);
		}
		cleanupEmptyExImgWrapper();
	}

	for (const el of Array.from(_modifiedElements)) {
		if (!el || el.nodeType !== 1 || isOwnFloating(el) || isOwnSrcView(el) || getElData(el, _srckey)) continue;
		if (!isBgTargetBlocked(el)) continue;
		if (el === activeImg || el === activeOrig) resetActive = true;
		if (_current_element === el) _current_element = null;
		if (_hoverTarget === el) {
			_hoverTarget = null;
			clearedHover = true;
		}
		resetAny = true;
		if (isElementModified(el) || el.hasAttribute("data-zd-pe-img") || el.hasAttribute("data-zd-float-hidden")) {
			resetInlineElement(el);
		} else {
			unlockContainers(el);
			clearBorderStyles(el);
			_modifiedElements.delete(el);
			elementDataMap.delete(el);
		}
		_galleryBaseline.delete(el);
	}

	if (_hoverTarget && isBgTargetBlocked(_hoverTarget)) {
		const prevHover = _hoverTarget;
		_hoverTarget = null;
		if (!isOwnFloating(prevHover) && !_modifiedElements.has(prevHover)) elementDataMap.delete(prevHover);
		clearedHover = true;
	}
	if (_badgeHoldTarget && isBgTargetBlocked(_badgeHoldTarget)) {
		_badgeHoldTarget = null;
		if (_badgeHoldTimer) {
			clearTimeout(_badgeHoldTimer);
			_badgeHoldTimer = null;
		}
	}
	if (_lastResetElement && isBgTargetBlocked(_lastResetElement)) {
		elementDataMap.delete(_lastResetElement);
		_lastResetElement = null;
	}
	if (_current_element && isBgTargetBlocked(_current_element)) {
		const curOrig = getElData(_current_element, _srckey);
		if (!curOrig && !isOwnFloating(_current_element)) elementDataMap.delete(_current_element);
		_current_element = null;
	}

	if (resetActive) {
		if (activeOrig && !isOwnFloating(activeOrig) && elementDataMap.has(activeOrig)) {
			elementDataMap.delete(activeOrig);
		}
		const panel = getPanelHost();
		const nextTarget = panel ? findNextModifiedImage(activeImg, true) : null;
		if (panel) removePanelBorder();
		_img_element = null;
		if (_current_element === activeImg || _current_element === activeOrig) _current_element = null;
		if (panel && nextTarget && !isBgTargetBlocked(nextTarget)) {
			attachEvent(nextTarget);
			setZoom(nextTarget, null, true);
			syncPanelValues();
			if (isPanelHovered() || panelHasFocus()) applyPanelBorder();
		} else {
			if (panel) destroyPanel();
			setZoom();
		}
	}

	if (!getExImgWrapper() && _modifiedElements.size === 0) removeFxFilterSvg();
	if (resetAny || resetActive) hideBadgeImmediate();
	if (clearedHover || resetActive) enableContextMenus(false);
}

function settingData(setting) {
	if (!setting) return;
	if (setting.dim != null) _zoom_dim = setting.dim;
	if (setting.rotd != null) _zoom_rotd = setting.rotd;
	if (setting.rcCancel != null) _zoom_rcCancel = setting.rcCancel;
	if (setting.reverse != null) _zoom_reverse = setting.reverse;

	if (setting.bgImg != null) {
		const wasBgImg = _zoom_bgImg;
		_zoom_bgImg = setting.bgImg;
		if (wasBgImg && !_zoom_bgImg) resetBlockedBgChanges();
	}

	if (setting.autoRtn != null) _zoom_autoRtn = setting.autoRtn;
	if (setting.ctrlRvs != null) _zoom_ctrlRvs = setting.ctrlRvs;
	if (setting.enableCxt != null) {
		_zoom_enableCxt = setting.enableCxt;
		_hoverCxtState = null;
	}

	if (setting.ivpDrag != null) {
		const wasIvpDrag = _zoom_ivpDrag;
		const isFirstApply = !_settingsLoaded;
		_zoom_ivpDrag = setting.ivpDrag;
		if (_zoom_ivpDrag && _singleImgPage && !_isExcludedHost) {
			if (!getSrcViewImg()) {
				if (!wasIvpDrag && (getExImgWrapper() || _modifiedElements.size > 0 || getPanelHost())) {
					resetAllChanges();
				}
				singlePageAltImg();
			}
		} else if (!_zoom_ivpDrag && _singleImgPage && (wasIvpDrag || isFirstApply)) {
			resetAllChanges();
		}
		_settingsLoaded = true;
	}

	if (setting.showZoomBadge != null) _zoom_showZoomBadge = setting.showZoomBadge;
	if (setting.enableKeyShortcuts != null) _zoom_enableKeyShortcuts = setting.enableKeyShortcuts;
	if (setting.hiResUpgrade != null) _zoom_hiResUpgrade = setting.hiResUpgrade;
	if (setting.frameColor != null || setting.pinColor != null || setting.frameOff != null || setting.pinFrameOff != null) {
		applyFrameColors(
			setting.frameColor ?? _zoom_frameColor,
			setting.pinColor ?? _zoom_pinColor,
			setting.frameOff ?? _zoom_frameOff,
			setting.pinFrameOff ?? _zoom_pinFrameOff
		);
	}
	if (setting.excludedDomains != null) {
		_zoom_excludedDomains = setting.excludedDomains;
		updateExcludedState();
	}

	if (setting.trackCursor != null) _zoom_trackCursor = setting.trackCursor;
	if (setting.clickSwap != null) {
		_zoom_clickSwap = setting.clickSwap;
		updateClickFunctions();
	}
}

function checkTarget(t, e, skipBadge = false) {
	flushHoverUpdate();
	if (_isExcludedHost) {
		enableContextMenus(false);
		_blockWheelZoom = true;
		return false;
	}

	if (isBlockedBySiteOverlay(t)) {
		enableContextMenus(false);
		_blockWheelZoom = true;
		if (!getPanelHost()) setZoom();
		return false;
	}

	const px = typeof e?.clientX === "number" ? e.clientX : _lastMouseX;
	const py = typeof e?.clientY === "number" ? e.clientY : _lastMouseY;

	if (t && isInactiveImageTarget(t, px, py)) {
		t = e ? findBgThumbUnderPoint(px, py) || findVideoPosterUnderPoint(px, py) : null;
	}

	if (t) {
		const attach = (o, imgObj) => {
			let target = imgObj || o;
			const swMain = getSwitcherMainImage(target);
			if (swMain) {
				o = swMain;
				target = swMain;
			}
			const hzMain = getHoverZoomMainImage(target);
			if (hzMain) {
				o = hzMain;
				target = hzMain;
			}

			if (isLockedOriginal(target) || isTooSmallTarget(target)) {
				enableContextMenus(false);
				_blockWheelZoom = true;
				return false;
			}

			attachEvent(o, target);

			if (getPanelHost()) {
				_current_element = target;
			} else {
				setZoom(target, null, skipBadge);
			}
			enableContextMenus(true);
			_blockWheelZoom = false;
			return true;
		};

		if (!getElData(t, _firstkey)) {
			const host = t.closest ? t.closest(".imgContainer, .richImage") : null;
			if (host) {
				const mainImg = host.querySelector("img.ovrr") || host.querySelector(`img:not(.${_zdImgCls})`);
				if (mainImg) t = mainImg;
			}

			if ((t.tagName === "IMG" || t.tagName === "CANVAS") && !isTooSmallTarget(t)) {
				d("Image Type", t.tagName);
				return attach(t);
			}

			if (!isTooSmallTarget(t) && !isPointInVideoControls(t, px, py) && extractBgUrlIfEnabled(t)) {
				d("Image Type", t.tagName === "VIDEO" ? "VIDEO-POSTER" : "BG");
				return attach(t);
			}

			const bgThumb = e ? findBgThumbUnderPoint(px, py) || findVideoPosterUnderPoint(px, py) : null;
			if (bgThumb) {
				d("Image Type", bgThumb.tagName === "VIDEO" ? "VIDEO-POSTER-Under-Overlay" : "BG-Under-Overlay");
				return attach(bgThumb);
			}

			if (
				_hoverTarget &&
				_hoverTarget.isConnected &&
				!isTooSmallTarget(_hoverTarget) &&
				!isInactiveImageTarget(_hoverTarget, px, py) &&
				!isBgTargetBlocked(_hoverTarget) &&
				(_hoverTarget.tagName !== "VIDEO" || isVideoPosterElement(_hoverTarget, px, py)) &&
				isPointInCroppedImage(_hoverTarget, px, py)
			) {
				d("Image Type", "HoverTarget-Fallback");
				return attach(_hoverTarget);
			}

			enableContextMenus(false);
			_blockWheelZoom = true;
			if (!getPanelHost()) {
				_current_element = null;
				setZoom();
			}
			return false;
		} else {
			const imgObj = t.tagName.toUpperCase() === "IMG" ? t : t.getElementsByTagName("img")[0] || t;
			const bgBlocked = isBgTargetBlocked(imgObj);
			const videoUnavailable = imgObj.tagName === "VIDEO" && !isVideoPosterElement(imgObj, px, py);
			if (isLockedOriginal(imgObj) || bgBlocked || videoUnavailable || isTooSmallTarget(imgObj)) {
				if (bgBlocked) {
					discardBlockedBgTarget(imgObj);
					if (t !== imgObj) discardBlockedBgTarget(t);
				}
				enableContextMenus(false);
				_blockWheelZoom = true;
				if (!getPanelHost()) {
					_current_element = null;
					setZoom();
				}
				return false;
			}

			enableContextMenus(true);
			if (getPanelHost()) _current_element = imgObj;
			else setZoom(imgObj, null, skipBadge);
			_blockWheelZoom = false;
			return true;
		}
	} else {
		enableContextMenus(false);
		_blockWheelZoom = true;
		if (!getPanelHost()) {
			_current_element = null;
			setZoom();
		}
		return false;
	}
}

function applyFrameColors(frameColor, pinColor, frameOff, pinFrameOff) {
	const frame = ZDShared.isHexColor(frameColor) ? frameColor.toLowerCase() : _frameColorDefault;
	const pin = ZDShared.isHexColor(pinColor) ? pinColor.toLowerCase() : _pinColorDefault;
	const noFrame = Boolean(frameOff);
	const noPinFrame = Boolean(pinFrameOff);
	if (
		frame === _zoom_frameColor &&
		pin === _zoom_pinColor &&
		noFrame === _zoom_frameOff &&
		noPinFrame === _zoom_pinFrameOff
	) {
		return;
	}

	_zoom_frameColor = frame;
	_zoom_pinColor = pin;
	_zoom_frameOff = noFrame;
	_zoom_pinFrameOff = noPinFrame;
	_floatFrameVisuals = noFrame ? _noFrameVisuals : buildFrameVisuals(frame, _floatIdleShadow);
	_pinFrameVisuals = noPinFrame ? _noFrameVisuals : buildFrameVisuals(pin, `0px 0px 4px 0px ${pin}`);

	applyFrameVarsToElement(getExImgWrapper());
	applyFrameVarsToElement(getSrcViewImg());

	for (const img of _floatFrames.keys()) {
		if (img && img.isConnected) refreshFloatFrameVisual(img);
	}
	if (_img_element && getPanelHost()) {
		applyPanelBorder();
		const panelShadow = getPanelShadow();
		if (panelShadow) updateEffectButtons(panelShadow);
	}
}

function applyFrameVarsToElement(el) {
	if (!el) return;
	const frameVar = _zoom_frameColor === _frameColorDefault ? "" : _zoom_frameColor;
	const pinVar = _zoom_pinColor === _pinColorDefault ? "" : _zoom_pinColor;
	const style = el.style;
	const setVar = (name, value) => (value ? style.setProperty(name, value) : style.removeProperty(name));
	setVar("--zd-frame-color", _zoom_frameOff ? "transparent" : frameVar);
	setVar("--zd-frame-idle", _zoom_frameOff ? "transparent" : "");
	setVar("--zd-pin-color", _zoom_pinFrameOff ? "transparent" : pinVar);
}

function isPinned(el) {
	return Boolean(el && getElData(el, _pinkey));
}

function getScrollOffset(el) {
	return isPinned(el) ? { x: 0, y: 0 } : { x: window.scrollX, y: window.scrollY };
}

function getOffset(el) {
	const rect = el.getBoundingClientRect();
	const scrollOfs = getScrollOffset(el);
	return {
		left: rect.left + scrollOfs.x,
		top: rect.top + scrollOfs.y
	};
}

function keepPinnedVisible(img) {
	if (!isPinned(img) || !img.isConnected) return;

	const size = getElData(img, _sizekey);
	const left = parseFloat(img.style.left);
	const top = parseFloat(img.style.top);
	if (!size || isNaN(left) || isNaN(top)) return;

	const m = getVisibleBoxMetrics(img, size.w, size.h);
	const visW = m.visW;
	const visH = m.visH;
	const visLeft = left + size.w / 2 + m.dx - visW / 2;
	const visTop = top + size.h / 2 + m.dy - visH / 2;

	const winW = document.documentElement.clientWidth;
	const winH = document.documentElement.clientHeight;
	const gripW = Math.min(_pinGrip, visW, winW);
	const gripH = Math.min(_pinGrip, visH, winH);

	let dx = 0;
	let dy = 0;
	if (visLeft + visW < gripW) dx = gripW - (visLeft + visW);
	else if (visLeft > winW - gripW) dx = winW - gripW - visLeft;
	if (visTop + visH < gripH) dy = gripH - (visTop + visH);
	else if (visTop > winH - gripH) dy = winH - gripH - visTop;
	if (dx === 0 && dy === 0) return;

	img.style.setProperty("left", `${left + dx}px`, "important");
	img.style.setProperty("top", `${top + dy}px`, "important");
	img.classList.add(_draggedCls);
}

function keepAllPinnedVisible() {
	if (!getExImgWrapper() && !_modifiedElements.size && !_hiddenImgDups.size) return;
	if (_pinResizeRaf) return;
	_pinResizeRaf = requestAnimationFrame(() => {
		_pinResizeRaf = 0;
		document.querySelectorAll(`img[${_pinnedAttr}]`).forEach(keepPinnedVisible);
		enforceHiddenImgDuplicates();
	});
}

function refreshPinVisuals(img) {
	syncFloatFrame(img);
	if (img === _img_element && getPanelHost()) applyPanelBorder();
}

function pinImage(img) {
	const isSinglePageImg = isOwnSrcView(img);
	if (!img || isPinned(img) || (!getElData(img, _srckey) && !isSinglePageImg)) return false;

	const data = getElData(img, _firstkey);
	const scrX = window.scrollX;
	const scrY = window.scrollY;
	const rawLeft = parseFloat(img.style.left);
	const rawTop = parseFloat(img.style.top);
	const docPos = getOffset(img);

	disableAnim(img);
	img.style.setProperty("left", `${(isNaN(rawLeft) ? docPos.left : rawLeft) - scrX}px`, "important");
	img.style.setProperty("top", `${(isNaN(rawTop) ? docPos.top : rawTop) - scrY}px`, "important");
	if (data) {
		data.sx -= scrX;
		data.sy -= scrY;
	}

	setElData(img, _pinkey, true);
	img.setAttribute(_pinnedAttr, "");
	img.style.setProperty("position", "fixed", "important");
	img.getBoundingClientRect();

	keepPinnedVisible(img);
	refreshPinVisuals(img);
	return true;
}

function unpinImage(img) {
	if (!isPinned(img)) return false;

	const data = getElData(img, _firstkey);
	const src_elem = getElData(img, _srckey);
	const scrX = window.scrollX;
	const scrY = window.scrollY;
	const rawLeft = parseFloat(img.style.left);
	const rawTop = parseFloat(img.style.top);
	const newLeft = isNaN(rawLeft) ? NaN : rawLeft + scrX;
	const newTop = isNaN(rawTop) ? NaN : rawTop + scrY;

	disableAnim(img);
	if (!isNaN(newLeft)) img.style.setProperty("left", `${newLeft}px`, "important");
	if (!isNaN(newTop)) img.style.setProperty("top", `${newTop}px`, "important");
	if (data) {
		data.sx += scrX;
		data.sy += scrY;
	}

	if (src_elem && src_elem.isConnected && !isNaN(newLeft) && !isNaN(newTop)) {
		const srcOfs = getOffset(src_elem);
		if (Math.abs(newLeft - srcOfs.left) > 1 || Math.abs(newTop - srcOfs.top) > 1) {
			img.classList.add(_draggedCls);
		}
	}

	setElData(img, _pinkey, false);
	img.removeAttribute(_pinnedAttr);
	img.style.setProperty("position", "absolute", "important");
	img.getBoundingClientRect();

	refreshPinVisuals(img);
	return true;
}

function togglePinned(target) {
	_zdSuppressBadge = true;
	try {
		let el = ensureTargetReady(target);
		if (!el) return false;

		const isSinglePageImg = isOwnSrcView(el);
		if (!getElData(el, _srckey) && !isSinglePageImg) {
			if (el.tagName.toUpperCase() === "CANVAS") {
				return false;
			}

			ensureFloating();
			el = _img_element;
			if (!el || !getElData(el, _srckey)) return false;
		}

		if (isPinned(el)) {
			unpinImage(el);
			removePanelBorder();
			el = _img_element;
		} else {
			pinImage(el);
		}

		if (isSinglePageImg && el) {
			const size = getElData(el, _sizekey);
			if (size) checkSingleImgActivation(el, size.w, size.h);
		}

		if (isElementModified(el)) ensureElevatedZIndex(el);
		if (getPanelHost()) {
			syncPanelValues();
			applyPanelBorder();
		}
		return true;
	} finally {
		_zdSuppressBadge = false;
		hideBadgeImmediate();
	}
}

function handleShiftPinKey() {
	const pinnedImgs = document.querySelectorAll(`img[${_pinnedAttr}]`);
	if (!pinnedImgs.length) return false;

	_zdSuppressBadge = true;
	try {
		const prevActive = _img_element;
		const prevActiveSrc = prevActive ? getElData(prevActive, _srckey) || prevActive : null;
		const prevActiveSlot = prevActive ? getElData(prevActive, _swapSlotkey) : null;
		pinnedImgs.forEach((img) => {
			unpinImage(img);
			if (isOwnSrcView(img)) {
				const size = getElData(img, _sizekey);
				if (size) checkSingleImgActivation(img, size.w, size.h);
				return;
			}
			const src_elem = getElData(img, _srckey);
			const data = getElData(img, _firstkey);
			const size = getElData(img, _sizekey);
			const isUnmodified =
				src_elem &&
				!img.classList.contains(_draggedCls) &&
				(getElData(img, _rotkey) || 0) === 0 &&
				(getElData(img, _flipXkey) || 1) === 1 &&
				(getElData(img, _flipYkey) || 1) === 1 &&
				getOpacityPct(img) === 100 &&
				getBrightnessPct(img) === 100 &&
				!hasEffectMods(img) &&
				data &&
				size &&
				Math.abs(size.w - data.sw) < 2 &&
				Math.abs(size.h - data.sh) < 2;

			if (isUnmodified) {
				_img_element = img;
				clearImgEx(src_elem);
				_modifiedElements.delete(src_elem);
			}
		});
		if (prevActive && prevActive.isConnected) {
			_img_element = prevActive;
		} else if (getPanelHost() && !_img_element && prevActiveSrc) {
			if (!rebindPanelOrActiveGalleryImg(prevActiveSrc, null, prevActiveSlot)) {
				if (destroyPanel()) setZoom();
			}
		}
		if (getPanelHost()) {
			syncPanelValues();
			applyPanelBorder();
		}
	} finally {
		_zdSuppressBadge = false;
		hideBadgeImmediate();
	}

	refreshShortcutTimeout();
	return true;
}

function handlePinKey(isActKey) {
	const target = getActiveImageTarget(isActKey);
	if (!target) return false;
	if (!togglePinned(target)) return false;

	refreshShortcutTimeout();
	return true;
}

function canHostShadow(el) {
	const n = el.localName;
	return _shadowHostTags.has(n) || n.includes("-");
}

function getShadowRoot(el) {
	if (!el || el.nodeType !== 1 || el === _panelHost) return null;
	if (el.shadowRoot) return el.shadowRoot;
	if (el.openOrClosedShadowRoot) return el.openOrClosedShadowRoot;
	if (el instanceof HTMLElement && canHostShadow(el) && typeof browser.dom?.openOrClosedShadowRoot === "function") {
		try {
			return browser.dom.openOrClosedShadowRoot(el) || null;
		} catch {
			return null;
		}
	}
	return null;
}

function deepElementFromPoint(x, y) {
	const m = _stackMemo;
	if (m && m.x === x && m.y === y && m.stack) {
		return m.stack[0] || null;
	}
	let el = document.elementFromPoint(x, y);
	while (el) {
		const sr = getShadowRoot(el);
		if (!sr || typeof sr.elementFromPoint !== "function") break;
		const sel = sr.elementFromPoint(x, y);
		if (!sel || sel === el) break;
		el = sel;
	}
	return el;
}

function isVerticalSlider(root) {
	if (!root || root.nodeType !== 1) return false;
	return (
		root.classList.contains("swiper-vertical") ||
		root.classList.contains("slick-vertical") ||
		root.classList.contains("splide--ttb") ||
		root.getAttribute("direction") === "vertical" ||
		Boolean(root.closest?.(".vse-vertical-scroll")) ||
		Boolean(getShadowRoot(root)?.querySelector(".swiper-vertical"))
	);
}

function isInactiveSwiperSlide(slide) {
	if (!slide || slide.classList.contains("swiper-slide-active") || slide.classList.contains("slick-active")) return false;
	const swiper = slide.closest(".swiper, swiper-container");
	if (!swiper) return true;

	const cRect = swiper.getBoundingClientRect();
	const sRect = slide.getBoundingClientRect();
	if (cRect.width < 20 || cRect.height < 20 || sRect.width < 20 || sRect.height < 20) return true;

	const isVertical = isVerticalSlider(swiper);
	const isMultiSlide = isVertical ? sRect.height < cRect.height * 0.85 : sRect.width < cRect.width * 0.85;
	if (!isMultiSlide && !slide.classList.contains("swiper-slide-visible")) return true;

	const visW = Math.min(sRect.right, cRect.right) - Math.max(sRect.left, cRect.left);
	const visH = Math.min(sRect.bottom, cRect.bottom) - Math.max(sRect.top, cRect.top);
	if (visW < 20 || visH < 20) return true;

	const wrapper = slide.parentElement;
	const activeSlide = wrapper
		? Array.from(wrapper.children).find((ch) => ch !== slide && (ch.classList.contains("swiper-slide-active") || ch.classList.contains("slick-active")))
		: null;
	if (activeSlide && rectsOverlap(sRect, activeSlide.getBoundingClientRect())) return true;

	return false;
}

function isMultiSlideCarousel(el, galleryRoot) {
	let slide = closestDeep(el, ".swiper-slide, .slick-slide, .splide__slide");
	let root = slide ? slide.closest(".swiper, swiper-container, .slick-slider, .splide") || galleryRoot : null;
	let isAriaSlide = false;
	if (!slide && galleryRoot?.matches?.(_scrollSnapGallerySel)) {
		root = galleryRoot;
		slide = Array.from(galleryRoot.children).find((ch) => ch.contains(el)) || null;
	}
	const ariaSlideSel = '[aria-roledescription="slide" i], .a-carousel-card, .carousel__list > li, .carousel__snap-point, .carousel__slide, .carousel_container > .carousel_items > .focus > *, ul[class*="bv-rnr__"] > li';
	if (!slide && galleryRoot) {
		const ariaSlide = closestDeep(el, ariaSlideSel);
		if (ariaSlide && composedContains(galleryRoot, ariaSlide)) {
			slide = ariaSlide;
			root = galleryRoot;
			isAriaSlide = true;
		}
	}
	if (!slide || !root) return false;
	if (slide.classList.contains("slick-slide") && root.querySelectorAll(".slick-slide.slick-active").length > 1) return true;
	if (slide.classList.contains("splide__slide") && root.querySelectorAll(".splide__slide.is-visible").length > 1) return true;

	const cRect = root.getBoundingClientRect();
	const sRect = slide.getBoundingClientRect();
	const isVertical = isVerticalSlider(root);
	if (!isAriaSlide) {
		const slideDim = isVertical ? sRect.height : sRect.width;
		const rootDim = isVertical ? cRect.height : cRect.width;
		return Boolean(slideDim > 0 && rootDim > 0 && slideDim < rootDim * 0.85);
	}

	const outerBound = root.closest?.('[aria-roledescription="carousel" i], .a-carousel-container') || root;
	let viewRect = cRect;
	for (let p = slide.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
		const pcs = window.getComputedStyle(p);
		if (isClippingOverflow(pcs.overflowX) || isClippingOverflow(pcs.overflowY)) {
			const pr = p.getBoundingClientRect();
			if (pr.width >= 20 && pr.height >= 20) {
				viewRect = pr;
				break;
			}
		}
		if (p === outerBound) break;
	}
	const fitsHorizontal = sRect.width > 0 && viewRect.width > 0 && sRect.width < viewRect.width * 0.85;
	const fitsVertical = sRect.height > 0 && viewRect.height > 0 && sRect.height < viewRect.height * 0.85;
	if (!fitsHorizontal && !fitsVertical) return false;

	const list = slide.parentElement;
	if (!list) return false;
	for (const sib of list.children) {
		if (sib === slide || !sib.matches?.(ariaSlideSel)) continue;
		if (sib.getAttribute("aria-hidden") === "true" || sib.getAttribute("aria-current") === "false" || sib.classList?.contains("carousel__slide--hidden")) continue;
		const scs = window.getComputedStyle(sib);
		if (scs.display === "none" || parseFloat(scs.opacity) < 0.05) continue;
		const media = sib.querySelector?.("img, canvas, video, [style*='background-image']");
		if (!media && !extractBgUrl(sib) && !getShadowRoot(sib)) continue;
		if (scs.visibility === "hidden" && (!media || window.getComputedStyle(media).visibility === "hidden")) continue;
		const r = sib.getBoundingClientRect();
		if (r.width < 20 || r.height < 20 || rectsOverlap(r, sRect)) continue;
		const visW = Math.min(r.right, viewRect.right) - Math.max(r.left, viewRect.left);
		const visH = Math.min(r.bottom, viewRect.bottom) - Math.max(r.top, viewRect.top);
		if (visW < 20 || visH < 20) continue;
		const sepH = r.left >= sRect.right - 8 || r.right <= sRect.left + 8;
		const sepV = r.top >= sRect.bottom - 8 || r.bottom <= sRect.top + 8;
		if ((fitsHorizontal && sepH) || (fitsVertical && sepV)) return true;
	}
	return false;
}

function isActiveGallerySlide(el) {
	if (!el || !el.closest) return false;
	if (
		closestDeep(
			el,
			_inactiveOrInertSlideSel
		) ||
		isInactiveSwiperSlide(closestDeep(el, ".swiper-slide"))
	) {
		return false;
	}
	const activeIdxContainer = closestDeep(el, "[data-active-index]");
	if (activeIdxContainer) {
		const activeIdx = parseInt(activeIdxContainer.getAttribute("data-active-index"), 10);
		const slide = Array.from(activeIdxContainer.children).find((ch) => composedContains(ch, el));
		return Boolean(slide && !isNaN(activeIdx) && Array.prototype.indexOf.call(activeIdxContainer.children, slide) === activeIdx);
	}
	if (closestDeep(el, _activeSlideSel)) {
		return true;
	}
	const snapSlide = closestDeep(el, '.carousel--slides .carousel__snap-point:not([aria-hidden="true"]), .a-carousel-card:not([aria-hidden="true"])');
	return Boolean(snapSlide && !isMultiSlideCarousel(el, snapSlide.closest(".carousel--slides, .a-carousel-controls, .a-carousel-row")));
}

function isAriaLabelWrapper(node) {
	const id = node.id;
	const parent = node.parentElement;
	if (!id || !parent) return false;
	for (const sib of parent.children) {
		if (sib === node) continue;
		const labelledBy = sib.getAttribute("aria-labelledby");
		if (labelledBy && labelledBy.split(/\s+/).includes(id)) return true;
	}
	return false;
}

function isVisibleAriaHiddenModal(node) {
	if (!node || node.nodeType !== 1 || node.getAttribute("aria-hidden") !== "true") return false;
	if (node.hidden || node.hasAttribute("inert") || node.closest?.("[inert]")) return false;
	if (
		node.getAttribute("aria-modal") !== "true" &&
		node.getAttribute("role") !== "dialog" &&
		node.localName !== "dialog"
	) {
		return false;
	}
	if (!isGalleryRootShown(node)) return false;
	const cs = window.getComputedStyle(node);
	if (
		parseFloat(cs.opacity) < 0.05 ||
		(cs.pointerEvents === "none" && !node.hasAttribute("data-zd-pe"))
	) {
		return false;
	}
	const z = parseInt(cs.zIndex, 10);
	if (!isNaN(z) && z < 0) return false;
	const r = node.getBoundingClientRect();
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const visW = Math.min(r.right, winW) - Math.max(r.left, 0);
	const visH = Math.min(r.bottom, winH) - Math.max(r.top, 0);
	return visW >= 40 && visH >= 40;
}

function isDecorativeAriaHiddenWrapper(node) {
	if (!node || node.nodeType !== 1 || node.getAttribute("aria-hidden") !== "true") return false;
	if (
		node.hasAttribute("inert") ||
		node.matches(`${_inertSlideSel}, [role="dialog"], [aria-modal="true"], dialog, main, [role="main"]`)
	) {
		return false;
	}
	const cs = window.getComputedStyle(node);
	return (
		(cs.pointerEvents === "none" || isAriaLabelWrapper(node) || node.getAttribute("role") === "img") &&
		cs.display !== "none" &&
		cs.visibility !== "hidden" &&
		parseFloat(cs.opacity) >= 0.05
	);
}

function isBackfaceHidden(el, cs = null) {
	if (!el || el.nodeType !== 1) return false;
	const baseCs = cs || window.getComputedStyle(el);
	if (baseCs.backfaceVisibility !== "hidden") return false;
	let matrix = null;
	let cur = el;
	while (cur && cur.nodeType === 1 && cur !== document.body && cur !== document.documentElement) {
		const ccs = cur === el ? baseCs : window.getComputedStyle(cur);
		if (cur !== el && ccs.transformStyle !== "preserve-3d") break;
		if (ccs.transform && ccs.transform !== "none") {
			try {
				const m = new DOMMatrix(ccs.transform);
				matrix = matrix ? m.multiply(matrix) : m;
			} catch {
				return false;
			}
		}
		cur = composedParent(cur);
	}
	return Boolean(matrix && matrix.m33 <= 0);
}

function getPathToAncestor(el, stop) {
	const path = [];
	for (let n = el; n && n !== stop; n = composedParent(n)) {
		if (n.nodeType === 1) path.push(n);
	}
	return path.reverse();
}

function getEffectiveZInContext(path) {
	let positioned = false;
	for (const node of path) {
		const cs = window.getComputedStyle(node);
		if (cs.position !== "static") positioned = true;
		const z = parseInt(cs.zIndex, 10);
		if (!isNaN(z)) return { z, positioned: true };
		if (
			parseFloat(cs.opacity) < 1 ||
			(cs.transform && cs.transform !== "none") ||
			(cs.perspective && cs.perspective !== "none") ||
			(cs.filter && cs.filter !== "none") ||
			cs.isolation === "isolate"
		) {
			return { z: 0, positioned: true };
		}
	}
	return { z: 0, positioned };
}

function isPaintedAbove(a, b, stack) {
	if (!a || !b || a === b) return false;
	if (composedContains(a, b)) return false;
	if (composedContains(b, a)) return true;
	if (stack && stack.length > 0) {
		const ia = stack.indexOf(a);
		const ib = stack.indexOf(b);
		if (ia !== -1 && ib !== -1) return ia < ib;
	}
	const ancA = new Set();
	for (let n = a; n; n = composedParent(n)) ancA.add(n);
	let lca = b;
	while (lca && !ancA.has(lca)) lca = composedParent(lca);
	if (!lca) return false;

	const pathA = getPathToAncestor(a, lca);
	const pathB = getPathToAncestor(b, lca);
	if (!pathA.length || !pathB.length) return false;

	if (stack && stack.length > 0) {
		const stackIdx = (path) => {
			for (let i = path.length - 1; i >= 0; i--) {
				const idx = stack.indexOf(path[i]);
				if (idx !== -1) return idx;
			}
			return -1;
		};
		const ia = stackIdx(pathA);
		const ib = stackIdx(pathB);
		if (ia !== -1 && ib !== -1 && ia !== ib) return ia < ib;
	}

	const layerA = getEffectiveZInContext(pathA);
	const layerB = getEffectiveZInContext(pathB);
	if (layerA.z !== layerB.z) return layerA.z > layerB.z;
	if (layerA.positioned !== layerB.positioned) return layerA.positioned;
	return Boolean(pathB[0].compareDocumentPosition(pathA[0]) & Node.DOCUMENT_POSITION_FOLLOWING);
}

const _vacatedSlotModalStopSel =
	'[role="dialog"], [aria-modal="true"], dialog[open], [data-testid="media-gallery-modal"], [data-testid="cdp-medias-gallery"], [data-testid="lightbox-template"]';

function getVacatedSlotScope(mod) {
	let scope = mod?.parentElement || null;
	if (!scope || scope === document.body || scope === document.documentElement) return null;
	for (
		let depth = 0;
		depth < 6 && scope.parentElement && scope.parentElement !== document.body && scope.parentElement !== document.documentElement;
		depth++
	) {
		if (scope.matches?.(_vacatedSlotModalStopSel)) break;
		const parent = scope.parentElement;
		if (depth > 0 && parent.matches?.("main, [role='main'], article")) break;
		scope = parent;
	}
	return scope;
}

function isUncoveredInVacatedSlot(el, x, y) {
	if (_modifiedElements.size === 0 || !el || el.nodeType !== 1 || (el.tagName !== "IMG" && el.tagName !== "CANVAS")) return false;
	let hasFloatHidden = false;
	for (const mod of _modifiedElements) {
		if (mod !== el && mod.isConnected && mod.hasAttribute?.("data-zd-float-hidden")) {
			hasFloatHidden = true;
			break;
		}
	}
	if (!hasFloatHidden) return false;
	if (
		!el.isConnected ||
		isOwnElement(el) ||
		isOwnFloating(el) ||
		el.hasAttribute("data-zd-float-hidden") ||
		isAnimatedPreviewImg(el) ||
		isBlurBgCanvas(el)
	) {
		return false;
	}
	if (
		el.closest?.(`${_inactiveOrInertSlideSel}, .slide[aria-hidden="true"]`) ||
		isInactiveSwiperSlide(el.closest?.(".swiper-slide"))
	) {
		return false;
	}
	const activeIdxContainer = el.closest?.("[data-active-index]");
	if (activeIdxContainer) {
		const activeIdx = parseInt(activeIdxContainer.getAttribute("data-active-index"), 10);
		const slide = Array.from(activeIdxContainer.children).find((ch) => ch.contains(el));
		if (slide && !isNaN(activeIdx) && Array.prototype.indexOf.call(activeIdxContainer.children, slide) !== activeIdx) {
			return false;
		}
	}
	if (isTransparentLayer(el)) return false;

	const hasPoint = typeof x === "number" && typeof y === "number";
	const visRect = getVisibleRect(el);
	if (!visRect || visRect.width < 20 || visRect.height < 20) return false;
	if (hasPoint && (x < visRect.left || x > visRect.right || y < visRect.top || y > visRect.bottom)) return false;

	for (const mod of _modifiedElements) {
		if (mod === el || !mod.isConnected || !mod.hasAttribute?.("data-zd-float-hidden")) continue;
		const modRect = mod.getBoundingClientRect();
		if (modRect.width < 20 || modRect.height < 20) continue;
		if (hasPoint && (x < modRect.left || x > modRect.right || y < modRect.top || y > modRect.bottom)) continue;
		if (!rectsOverlap(visRect, modRect)) continue;

		const scope = getVacatedSlotScope(mod);
		if (scope && scope.contains(el)) return true;
	}
	return false;
}

function findUncoveredSlotMedia(x, y, stack) {
	if (_modifiedElements.size === 0) return null;
	let best = null;
	let seenScopes = null;
	for (const mod of _modifiedElements) {
		if (!mod || !mod.isConnected || !mod.hasAttribute?.("data-zd-float-hidden")) continue;
		const modRect = mod.getBoundingClientRect();
		if (modRect.width < 20 || modRect.height < 20 || x < modRect.left || x > modRect.right || y < modRect.top || y > modRect.bottom) {
			continue;
		}
		const scope = getVacatedSlotScope(mod);
		if (!scope?.querySelectorAll) continue;
		if (!seenScopes) seenScopes = new Set();
		if (seenScopes.has(scope)) continue;
		seenScopes.add(scope);
		const cands = scope.querySelectorAll("img, canvas");
		for (let i = 0; i < cands.length; i++) {
			const cand = cands[i];
			if (cand === mod || !isUncoveredInVacatedSlot(cand, x, y)) continue;
			if (!best || isPaintedAbove(cand, best, stack)) best = cand;
		}
	}
	return best;
}

function filterInactiveStack(rawStack) {
	return rawStack.filter(
		(o) =>
			!isOwnElement(o) &&
			!isInsidePanel(o) &&
			!isDecorativeLayer(o) &&
			!isZoomLensOverlay(o) &&
			!isSpacerImg(o) &&
			!(o.hasAttribute && o.hasAttribute("data-zd-float-hidden"))
	);
}

function isInactiveImageTarget(el, x, y) {
	if (!el || !el.closest) return false;
	const m = _stackMemo;
	if (m && x === m.x && y === m.y) {
		const cached = m.inactive?.get(el);
		if (cached !== undefined) return cached;
		const res = checkInactiveImageTarget(el, x, y);
		(m.inactive ??= new Map()).set(el, res);
		return res;
	}
	return checkInactiveImageTarget(el, x, y);
}

function checkInactiveImageTarget(el, x, y) {
	if (isOwnFloating(el)) return false;
	if (isBlurBgCanvas(el) || isSpacerImg(el) || _hiddenImgDups.has(el)) return true;
	if (findHoverPreviewPopoverAncestor(el)) return true;
	if (closestDeep(el, _inactiveSlideSel) || isInactiveSwiperSlide(closestDeep(el, ".swiper-slide"))) {
		return true;
	}
	const inertRoot = el.closest("[inert]");
	const inertUnderOverlay = Boolean(inertRoot) && isInertTargetUnderClickOverlay(el, x, y);
	if (inertRoot && !inertUnderOverlay) return true;

	const activeIdxContainer = el.closest("[data-active-index]");
	if (activeIdxContainer) {
		const activeIdx = parseInt(activeIdxContainer.getAttribute("data-active-index"), 10);
		const slide = Array.from(activeIdxContainer.children).find((ch) => ch.contains(el));
		if (slide && !isNaN(activeIdx) && Array.prototype.indexOf.call(activeIdxContainer.children, slide) !== activeIdx) {
			return true;
		}
	}

	if (!((_lockedPeImgs.has(el) || _modifiedElements.has(el)) && el.hasAttribute?.("data-zd-float-hidden")) && !findOwnedLockedCard(el)) {
		let previewVids;
		const isHiddenByPreview = (node) => {
			if (el.tagName !== "IMG") return false;
			if (previewVids === undefined) {
				const er = el.getBoundingClientRect();
				const px = typeof x === "number" ? x : er.left + er.width / 2;
				const py = typeof y === "number" ? y : er.top + er.height / 2;
				previewVids = findPreviewVideos(px, py).filter((v) => isPreviewVideoCoveringImg(v, el, false));
			}
			if (previewVids.length === 0) return false;
			if (node !== el && !sameBounds(node.getBoundingClientRect(), el.getBoundingClientRect())) return false;
			return previewVids.some((v) => !composedContains(node, v));
		};
		for (let p = el; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
			if (p.nodeType !== 1) continue;
			const pcs = window.getComputedStyle(p);
			if (pcs.display === "none" || isBackfaceHidden(p, pcs)) {
				return true;
			}
			if ((p === el && pcs.visibility === "hidden") || parseFloat(pcs.opacity) < 0.05) {
				if (!isHiddenByPreview(p)) return true;
			}
		}
	}

	const hasPoint = typeof x === "number" && typeof y === "number";
	const getVacatedModalRoot = (target) => {
		const modal = closestDeep(target, _modalGalleryRootSel);
		return modal?.matches("#slider.reader-view")
			? closestDeep(composedParent(modal), _modalGalleryRootSel) || modal
			: modal;
	};
	const isVacatedFloatSlot = (node) => {
		if (_modifiedElements.size === 0 || !node || node.nodeType !== 1 || !node.contains) return false;
		let elModal;
		for (const mod of _modifiedElements) {
			if (mod === el || !mod.isConnected || !mod.hasAttribute("data-zd-float-hidden") || !node.contains(mod)) continue;
			if (elModal === undefined) elModal = getVacatedModalRoot(el);
			if (getVacatedModalRoot(mod) !== elModal || !isNearRelated(el, mod)) continue;
			if (hasPoint) {
				const mr = mod.getBoundingClientRect();
				if (mr.width < 20 || mr.height < 20 || x < mr.left || x > mr.right || y < mr.top || y > mr.bottom) continue;
			}
			return true;
		}
		return false;
	};
	const isMediaEl = el.tagName === "IMG" || el.tagName === "CANVAS";
	const findHiddenAncestor = (start) => {
		for (let p = start; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
			if (p.nodeType === 1 && p.getAttribute("aria-hidden") === "true") {
				if (isVisibleAriaHiddenModal(p) || (isMediaEl && isDecorativeAriaHiddenWrapper(p))) continue;
				return p;
			}
		}
		return null;
	};
	const hiddenRoot = findHiddenAncestor(isMediaEl ? composedParent(el) : el);
	const ignoreHiddenRoot = Boolean(
		hiddenRoot && ((inertUnderOverlay && hiddenRoot === inertRoot) || _lockedInertEls.has(hiddenRoot))
	);
	const uncoveredInSlot = isMediaEl && isUncoveredInVacatedSlot(el, hasPoint ? x : undefined, hasPoint ? y : undefined);
	if (hiddenRoot && !ignoreHiddenRoot) {
		const isLinkThumb = hiddenRoot.matches(_clickHostSel) || Boolean(el.closest && el.closest(_clickHostSel));
		const isSlideHidden = hiddenRoot.classList.contains("slide") || hiddenRoot.matches('[aria-roledescription="slide" i]');
		const isCurrentlyActive = el === _img_element || isElementModified(el);
		if (!hasPoint) {
			if ((!isLinkThumb || isSlideHidden) && !isCurrentlyActive && !uncoveredInSlot) return true;
		} else {
			let top = deepElementFromPoint(x, y);
			if (isInsidePanel(top)) top = deepElementsFromPoint(x, y).find((o) => !isInsidePanel(o)) || null;
			const isInsideHiddenRoot = Boolean(top && composedContains(hiddenRoot, top));
			const isUnderVacatedSlot = Boolean(
				!isSlideHidden && (uncoveredInSlot || (top && isVacatedFloatSlot(top) && inRect(el, x, y)))
			);
			const isNearOrInside =
				isUnderVacatedSlot ||
				(top &&
					(isInsideHiddenRoot ||
						(!hiddenRoot.contains(el) && isNearRelated(el, top)) ||
						isPreviewVideoOverlay(top, el)));
			if (!isNearOrInside && !(isLinkThumb && !isSlideHidden && inRect(hiddenRoot, x, y))) return true;
		}
	}

	if (hasPoint && (el.tagName === "IMG" || el.tagName === "CANVAS")) {
		const m = _stackMemo;
		const stack =
			m && x === m.x && y === m.y
				? (m.inactiveStack ??= filterInactiveStack(deepElementsFromPoint(x, y)))
				: filterInactiveStack(deepElementsFromPoint(x, y));
		if (stack.length > 0) {
			if (stack[0].closest?.("[popover]")) {
				const ownHoverPopover = findHoverPreviewPopoverForImg(el);
				if (ownHoverPopover?.contains(stack[0])) return false;
			}
			const previewVideos = findPreviewVideos(x, y, stack).filter((v) => isPreviewVideoOverlay(v, el));
			const elRect = el.getBoundingClientRect();
			const animOverlays = stack.filter(
				(o) =>
					o !== el &&
					isAnimatedPreviewImg(o) &&
					(sameBounds(o.getBoundingClientRect(), elRect) || rectsOverlap(o.getBoundingClientRect(), elRect))
			);
			const hasPreviewVideo = previewVideos.length > 0 || animOverlays.length > 0;
			const idx = stack.indexOf(el);
			const cs = window.getComputedStyle(el);
			const isPeNone = cs.pointerEvents === "none" || Boolean(inertRoot);
			const underVacatedSlot = uncoveredInSlot || (isVacatedFloatSlot(stack[0]) && inRect(el, x, y));
			const noPointerEvents =
				isPeNone || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05 || hasPreviewVideo || underVacatedSlot;

			if (idx === -1 && !noPointerEvents) return true;

			const limit = idx === -1 ? stack.length : idx;
			for (let i = 0; i < limit; i++) {
				const o = stack[i];
				if (idx === -1 && isPeNone && composedContains(o, el) && !(parseInt(cs.zIndex, 10) < 0)) break;
				if (composedContains(o, el) || composedContains(el, o)) continue;
				if (idx === -1 && isPeNone && o.contains && o.contains(el)) continue;
				if (idx === -1 && !isPaintedAbove(o, el, stack)) continue;
				if (isPreviewVideoOverlay(o, el) || animOverlays.includes(o)) continue;
				if (previewVideos.some((v) => o.contains(v) || findPreviewRoot(v).contains(o))) continue;
				if (
					(o.tagName === "IMG" || o.tagName === "CANVAS") &&
					(o.closest(`${_inactiveSlideSel}, .slide[aria-hidden="true"]`) ||
						isInactiveSwiperSlide(o.closest(".swiper-slide")))
				) {
					continue;
				}
				if (
					(o.tagName === "IMG" || o.tagName === "CANVAS") &&
					hasPreviewVideo &&
					sameBounds(o.getBoundingClientRect(), elRect)
				) {
					continue;
				}
				if (idx === -1 && isPeNone && isNearRelated(el, stack[0]) && !isNearRelated(o, stack[0])) {
					continue;
				}
				if (o.tagName === "IMG" && isSvgOverlayOverImage(o, el, elRect)) continue;
				if (o.tagName === "IMG" || o.tagName === "CANVAS" || o.tagName === "VIDEO" || isOpaqueCover(o, elRect, x, y)) {
					if (isTransparentLayer(o)) continue;
					return true;
				}
			}

			if (!hasPreviewVideo && !underVacatedSlot && stack[0]) {
				if (hiddenRoot && !ignoreHiddenRoot && !composedContains(hiddenRoot, stack[0])) {
					return true;
				}
				const gRoot = findGalleryRoot(el);
				if (gRoot && !composedContains(gRoot, stack[0]) && !composedContains(stack[0], gRoot)) {
					return true;
				}
				if (!inertUnderOverlay && !isNearRelated(el, stack[0])) return true;
			}

			const uncoveredTop = findUncoveredSlotMedia(x, y, stack);
			if (
				uncoveredTop &&
				uncoveredTop !== el &&
				!composedContains(el, uncoveredTop) &&
				!composedContains(uncoveredTop, el) &&
				isPaintedAbove(uncoveredTop, el, stack)
			) {
				return true;
			}
		}
	}

	return false;
}

function isPointOccludedForInlineTarget(el, elRect, x, y) {
	const exWrapper = getExImgWrapper();
	const stack = deepElementsFromPoint(x, y).filter(
		(o) =>
			!isOwnElement(o) &&
			!isOwnFloating(o) &&
			!(exWrapper && exWrapper.contains(o)) &&
			!isInsidePanel(o) &&
			!isDecorativeLayer(o) &&
			!isZoomLensOverlay(o) &&
			!isSpacerImg(o) &&
			!(o.hasAttribute && o.hasAttribute("data-zd-float-hidden"))
	);
	if (stack.length === 0) return false;

	const previewVideos = findPreviewVideos(x, y, stack).filter((v) => isPreviewVideoOverlay(v, el));
	const animOverlays = stack.filter(
		(o) =>
			o !== el &&
			isAnimatedPreviewImg(o) &&
			(sameBounds(o.getBoundingClientRect(), elRect) || rectsOverlap(o.getBoundingClientRect(), elRect))
	);
	const hasPreviewVideo = previewVideos.length > 0 || animOverlays.length > 0;
	let ownHoverPopover;
	const idx = stack.indexOf(el);
	const limit = idx === -1 ? stack.length : idx;

	for (let i = 0; i < limit; i++) {
		const o = stack[i];
		if (composedContains(o, el) || composedContains(el, o)) continue;
		if (o.closest?.("[popover]")) {
			if (ownHoverPopover === undefined) ownHoverPopover = findHoverPreviewPopoverForImg(el);
			if (ownHoverPopover?.contains(o)) continue;
		}
		if (idx === -1 && !isPaintedAbove(o, el, stack)) continue;
		if (isPreviewVideoOverlay(o, el) || animOverlays.includes(o)) continue;
		if (previewVideos.some((v) => o.contains(v) || findPreviewRoot(v).contains(o))) continue;
		if (
			(o.tagName === "IMG" || o.tagName === "CANVAS") &&
			(o.closest(`${_inactiveSlideSel}, .slide[aria-hidden="true"]`) ||
				isInactiveSwiperSlide(o.closest(".swiper-slide")))
		) {
			continue;
		}
		if (
			(o.tagName === "IMG" || o.tagName === "CANVAS") &&
			hasPreviewVideo &&
			sameBounds(o.getBoundingClientRect(), elRect)
		) {
			continue;
		}
		if (o.tagName === "IMG" && isSvgOverlayOverImage(o, el, elRect)) continue;
		if (o.tagName === "IMG" || o.tagName === "CANVAS" || o.tagName === "VIDEO" || isOpaqueCover(o, elRect, x, y)) {
			if (isTransparentLayer(o)) continue;
			return true;
		}
	}

	const uncoveredTop = findUncoveredSlotMedia(x, y, stack);
	if (
		uncoveredTop &&
		uncoveredTop !== el &&
		!composedContains(el, uncoveredTop) &&
		!composedContains(uncoveredTop, el) &&
		isPaintedAbove(uncoveredTop, el, stack)
	) {
		return true;
	}

	return false;
}

function isInlineTargetOccluded(el) {
	if (!el || !el.isConnected || isOwnFloating(el) || isOwnSrcView(el) || getElData(el, _srckey)) return false;
	if (el.classList?.contains("fullscreen") || isSwitcherHoverActive(el)) return false;

	const vis = getVisibleRect(el, 4);
	if (!vis || vis.width < 8 || vis.height < 8) return false;

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const clampX = (v) => Math.min(Math.max(v, 1), winW - 1);
	const clampY = (v) => Math.min(Math.max(v, 1), winH - 1);
	const elRect = el.getBoundingClientRect();

	const points = [
		[clampX(vis.left + vis.width * 0.5), clampY(vis.top + vis.height * 0.5)],
		[clampX(vis.left + vis.width * 0.5), clampY(vis.top + vis.height * 0.25)],
		[clampX(vis.left + vis.width * 0.5), clampY(vis.top + vis.height * 0.75)],
		[clampX(vis.left + vis.width * 0.25), clampY(vis.top + vis.height * 0.5)],
		[clampX(vis.left + vis.width * 0.75), clampY(vis.top + vis.height * 0.5)],
		[clampX(vis.left + vis.width * 0.5), clampY(vis.top + vis.height * 0.12)],
		[clampX(vis.left + vis.width * 0.12), clampY(vis.top + vis.height * 0.5)]
	];

	for (const [x, y] of points) {
		if (!isPointOccludedForInlineTarget(el, elRect, x, y)) return false;
	}
	return true;
}

function deepElementsFromPoint(x, y, root = document, seen) {
	const m = _stackMemo;
	if (m && root === document && !seen && m.x === x && m.y === y) {
		return (m.stack ??= collectElementsFromPoint(x, y, root, seen));
	}
	return collectElementsFromPoint(x, y, root, seen);
}

function collectElementsFromPoint(x, y, root = document, seen = null, out = null, outSet = null, initialEls = null) {
	const els = initialEls || root.elementsFromPoint(x, y);
	if (seen) seen.add(root);
	for (let i = 0; i < els.length; i++) {
		const e = els[i];
		const sr = getShadowRoot(e);
		if (sr && sr.elementsFromPoint && (!seen || !seen.has(sr))) {
			if (!out) {
				seen ??= new Set([root]);
				out = els.slice(0, i);
				outSet = new Set(out);
			}
			collectElementsFromPoint(x, y, sr, seen, out, outSet);
		}
		if (out && !outSet.has(e)) {
			outSet.add(e);
			out.push(e);
		}
	}
	return out || els;
}

function composedParent(n) {
	return n.parentNode || n.host || null;
}

function closestDeep(el, selector) {
	for (let n = el, i = 0; n && i < 64; i++) {
		if (n.nodeType === 1) {
			const match = n.closest(selector);
			if (match) return match;
			const root = n.getRootNode();
			n = root instanceof ShadowRoot ? root.host : null;
		} else {
			n = composedParent(n);
		}
	}
	return null;
}

function findGalleryRoot(el) {
	return closestDeep(el, _galleryRootSel);
}

function composedContains(a, b) {
	if (!a || !b) return false;
	if (a === b) return true;
	if (a.contains && a.getRootNode && b.getRootNode && a.getRootNode() === b.getRootNode()) return a.contains(b);
	for (let n = b, i = 0; n && i < 512; i++, n = n.assignedSlot || n.parentNode || n.host || null) {
		if (n === a) return true;
	}
	return false;
}

function isNearRelated(el, top) {
	if (composedContains(el, top) || composedContains(top, el)) return true;
	let anc = composedParent(el);
	for (let i = 0; i < 8 && anc && anc !== document.body && anc !== document.documentElement; i++) {
		if (composedContains(anc, top)) return true;
		anc = composedParent(anc);
	}
	return false;
}

function isInsidePanel(n) {
	const host = getPanelHost();
	return Boolean(host && n && composedContains(host, n));
}

function isOwnElement(o) {
	return Boolean(o && _ownNodes.has(o));
}

function isTransparentLayer(o) {
	if (isSpacerImg(o) || _hiddenImgDups.has(o)) return true;
	for (let p = o; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
		const pcs = window.getComputedStyle(p);
		if (pcs.display === "none" || pcs.visibility === "hidden" || parseFloat(pcs.opacity) < 0.05 || isBackfaceHidden(p, pcs)) return true;
	}
	return false;
}

function parseBgNums(cs) {
	return (cs.backgroundColor.match(/[\d.]+%?/g) || []).map((n) =>
		n.endsWith("%") ? parseFloat(n) / 100 : parseFloat(n)
	);
}

function hasTransparentBgColor(cs) {
	const nums = parseBgNums(cs);
	return nums.length >= 4 && nums[3] < 0.05;
}

function isDecorativeFade(o) {
	if (!o || o.nodeType !== 1 || o.childElementCount > 0 || o.getAttribute("aria-hidden") !== "true") return false;
	if ((o.textContent || "").trim()) return false;
	const cs = window.getComputedStyle(o);
	return cs.backgroundImage.includes("gradient") && hasTransparentBgColor(cs);
}

function isDecorativeLayer(o) {
	if (!o || o.nodeType !== 1 || isOwnElement(o)) return false;
	const m = _stackMemo;
	const cached = m?.decorative?.get(o);
	if (cached !== undefined) return cached;
	let res = false;
	if (o.childElementCount === 0) {
		res = isDecorativeFade(o);
	} else {
		const cs = window.getComputedStyle(o);
		if (cs.position === "fixed" && hasTransparentBgColor(cs)) {
			for (let ch = o.firstElementChild; ch; ch = ch.nextElementSibling) {
				if (isDecorativeFade(ch)) {
					res = true;
					break;
				}
			}
		}
	}
	if (m) (m.decorative ??= new Map()).set(o, res);
	return res;
}

const _zoomLensSel =
	".zoomLens, .zoomPup, .mousetrap, .cloud-zoom-lens, .cloudzoom-lens, .cloudzoom-blank, .drift-bounding-box, .js-image-zoom__zoomed-area, #magnifierLens";
const _zoomOverlayHostSel = ".ZoomContainer, .zoomContainer";
const _zoomOverlayAnySel = `${_zoomLensSel}, ${_zoomOverlayHostSel}, .zoomWindow, .zoomWindowContainer`;
const _zoomOverlayClasses = new Set([
	"zoomLens",
	"zoomPup",
	"mousetrap",
	"cloud-zoom-lens",
	"cloudzoom-lens",
	"cloudzoom-blank",
	"drift-bounding-box",
	"js-image-zoom__zoomed-area",
	"ZoomContainer",
	"zoomContainer",
	"zoomWindow",
	"zoomWindowContainer"
]);
const _zoomOverlayIds = new Set(["magnifierLens"]);

function matchesZoomOverlayAny(p) {
	if (p.id && _zoomOverlayIds.has(p.id)) return true;
	if (!p.classList.length) return false;
	if (document.compatMode === "BackCompat") return p.matches(_zoomOverlayAnySel);
	const cl = p.classList;
	for (let i = 0; i < cl.length; i++) {
		if (_zoomOverlayClasses.has(cl[i])) return true;
	}
	return false;
}

function hasZoomOverlayAncestor(o) {
	const m = _stackMemo;
	if (!m) {
		if (document.compatMode === "BackCompat") return Boolean(o.closest?.(_zoomOverlayAnySel));
		for (let p = o; p && p.nodeType === 1; p = p.parentElement) {
			if (matchesZoomOverlayAny(p)) return true;
		}
		return false;
	}
	const noSet = (m.noZoomLens ??= new Set());
	const visited = [];
	for (let p = o; p && p.nodeType === 1; p = p.parentElement) {
		if (noSet.has(p)) {
			for (let i = 0; i < visited.length; i++) noSet.add(visited[i]);
			return false;
		}
		if (matchesZoomOverlayAny(p)) return true;
		visited.push(p);
	}
	for (let i = 0; i < visited.length; i++) noSet.add(visited[i]);
	return false;
}

function isZoomOverlayHost(el) {
	if (!el || el.nodeType !== 1 || isOwnElement(el) || !el.matches(_zoomOverlayHostSel)) return false;
	if (el.querySelector("img, canvas, video")) return false;
	return Boolean(el.querySelector(".zoomLens, .zoomWindow, .zoomWindowContainer"));
}

function isZoomLensOverlay(o) {
	if (!o || o.nodeType !== 1 || isOwnElement(o) || !hasZoomOverlayAncestor(o)) return false;
	const lens = o.closest?.(_zoomLensSel);
	if (lens && !isOwnElement(lens) && !lens.querySelector("img, canvas, video")) return true;
	if (isZoomOverlayHost(o)) return true;
	const win = o.closest?.(".zoomWindow, .zoomWindowContainer");
	if (win && !isOwnElement(win)) {
		const host = win.closest(_zoomOverlayHostSel);
		if (isZoomOverlayHost(host) && sameBounds(win.getBoundingClientRect(), host.getBoundingClientRect())) return true;
	}
	return false;
}

function getZoomOverlayViewportRect(el) {
	const r = el.getBoundingClientRect();
	if (r.width > 0 && r.height > 0) return r;
	const w = parseFloat(el.style.width);
	const h = parseFloat(el.style.height);
	const left = parseFloat(el.style.left);
	const top = parseFloat(el.style.top);
	if (!Number.isFinite(w) || !Number.isFinite(h) || w < 20 || h < 20 || !Number.isFinite(left) || !Number.isFinite(top)) {
		return r;
	}
	const vl = left - window.scrollX;
	const vt = top - window.scrollY;
	return { left: vl, top: vt, right: vl + w, bottom: vt + h, width: w, height: h };
}

function doesZoomOverlayMatchImage(zc, img) {
	if (!zc || !img || !img.isConnected) return false;
	const zRect = getZoomOverlayViewportRect(zc);
	if (zRect.width < 20 || zRect.height < 20) return false;
	const iRect = getBaseLayoutRect(img);
	return sameBounds(zRect, iRect) || rectsOverlap(zRect, iRect);
}

function restoreHiddenZoomOverlay(zc) {
	if (!zc || !_hiddenZoomOverlays.has(zc)) return;
	_hiddenZoomOverlays.delete(zc);
	if (!zc.hasAttribute("data-zd-zoom-hide")) return;
	const saved = zc.getAttribute("data-zd-zoom-hide");
	zc.removeAttribute("data-zd-zoom-hide");
	if (!saved) return;
	const parts = saved.split("|");
	if (parts[0] === "empty") zc.style.removeProperty("visibility");
	else zc.style.visibility = parts[0];
	if (!parts[1] || parts[1] === "empty") zc.style.removeProperty("pointer-events");
	else zc.style.pointerEvents = parts[1];
}

function dispatchZoomLeave(els) {
	els.filter(Boolean).forEach((t) => {
		t.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, cancelable: true, relatedTarget: document.body }));
		t.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false, cancelable: false, relatedTarget: document.body }));
		t.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, cancelable: true, relatedTarget: document.body }));
		t.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false, cancelable: false, relatedTarget: document.body }));
	});
}

function syncZoomOverlays(activeHoverImg = null) {
	const overlays = document.querySelectorAll(_zoomOverlayHostSel);
	const magLenses = Array.from(document.querySelectorAll("#magnifierLens"));
	const zoomWins = Array.from(document.querySelectorAll("#zoomWindow"));
	if (!overlays.length && !magLenses.length && !zoomWins.length) return;

	const targets = Array.from(_lockedPeImgs).filter((el) => el.isConnected);
	if (activeHoverImg && activeHoverImg.isConnected && !targets.includes(activeHoverImg)) {
		targets.push(activeHoverImg);
	}

	overlays.forEach((zc) => {
		if (!isZoomOverlayHost(zc)) return;
		const shouldHide = targets.some((img) => doesZoomOverlayMatchImage(zc, img));
		if (shouldHide) {
			ensureStylesLoaded();
			if (!_hiddenZoomOverlays.has(zc)) {
				_hiddenZoomOverlays.add(zc);
				zc.setAttribute(
					"data-zd-zoom-hide",
					`${zc.style.visibility || "empty"}|${zc.style.pointerEvents || "empty"}`
				);
				dispatchZoomLeave([zc, zc.querySelector(".zoomLens")]);
			}
			zc.style.setProperty("visibility", "hidden", "important");
			zc.style.setProperty("pointer-events", "none", "important");
		} else if (_hiddenZoomOverlays.has(zc)) {
			restoreHiddenZoomOverlay(zc);
		}
	});

	if (magLenses.length || zoomWins.length) {
		const matchedTarget = targets.find(
			(img) =>
				Boolean(img.closest?.("#main-image-container")) ||
				magLenses.some((lens) => doesZoomOverlayMatchImage(lens, img))
		);
		const amzOverlays = [...magLenses, ...zoomWins].filter((el) => el && !isOwnElement(el));
		if (matchedTarget) {
			ensureStylesLoaded();
			let newlyHidden = false;
			for (const el of amzOverlays) {
				if (!_hiddenZoomOverlays.has(el)) {
					_hiddenZoomOverlays.add(el);
					el.setAttribute("data-zd-zoom-hide", "");
					newlyHidden = true;
				}
			}
			if (newlyHidden) {
				dispatchZoomLeave([
					...magLenses,
					matchedTarget.closest?.(".imgTagWrapper"),
					matchedTarget.closest?.("#main-image-container")
				]);
			}
		} else {
			for (const el of amzOverlays) {
				if (_hiddenZoomOverlays.has(el)) restoreHiddenZoomOverlay(el);
			}
		}
	}
}

const _inertSlideSel = '.slick-slide, .swiper-slide, .splide__slide, .a-slider .slider-item, .a-carousel-card, .carousel__list > li, .carousel__snap-point, .carousel__slide, [data-testid="modal-gallery-slide"], [aria-roledescription="slide" i], .slide';

function findInertClickOverlay(inertRoot) {
	const host = inertRoot.parentElement;
	if (!host) return null;
	const ir = inertRoot.getBoundingClientRect();
	if (ir.width === 0 || ir.height === 0) return null;

	for (const sib of host.children) {
		if (sib === inertRoot || sib.hasAttribute("inert") || !sib.matches(_clickHostSel)) continue;
		if (sib.querySelector("img, canvas, video")) continue;
		const cs = window.getComputedStyle(sib);
		if (cs.display === "none" || cs.visibility === "hidden") continue;
		if (cs.pointerEvents === "none" && !sib.hasAttribute("data-zd-pe")) continue;
		if (cs.position !== "absolute" && cs.position !== "fixed") continue;
		if (isOpaqueCover(sib, ir)) continue;
		const r = sib.getBoundingClientRect();
		if (r.left <= ir.left + 4 && r.top <= ir.top + 4 && r.right >= ir.right - 4 && r.bottom >= ir.bottom - 4) return sib;
	}
	return null;
}

function isInertTargetUnderClickOverlay(el, x, y) {
	if (!el || !el.closest || el.closest(_inertSlideSel)) return false;
	const inertRoot = el.closest("[inert]");
	const overlay = inertRoot && findInertClickOverlay(inertRoot);
	if (!overlay) return false;
	if (typeof x !== "number" || typeof y !== "number") return true;
	if (!inRect(el, x, y)) return false;

	const top = deepElementsFromPoint(x, y).find(
		(o) => !isOwnElement(o) && !isInsidePanel(o) && !isDecorativeLayer(o) && !isZoomLensOverlay(o)
	);
	return Boolean(top && composedContains(overlay, top));
}

function findInertImgUnderOverlay(x, y, stack) {
	const top = stack.find((o) => !isOwnElement(o) && !isInsidePanel(o) && !isDecorativeLayer(o) && !isZoomLensOverlay(o));
	const overlay = top?.closest?.(_clickHostSel);
	const host = overlay && !isOwnElement(overlay) ? overlay.parentElement : null;
	if (!host) return null;

	const children = host.children;
	for (let i = children.length - 1; i >= 0; i--) {
		const sib = children[i];
		if (sib === overlay || !sib.hasAttribute("inert")) continue;
		const cands = sib.querySelectorAll("img, canvas");
		for (let j = cands.length - 1; j >= 0; j--) {
			const cand = cands[j];
			if (!isOwnElement(cand) && !cand.hasAttribute("data-zd-float-hidden") && hitCheck(cand, x, y)) {
				return cand;
			}
		}
	}
	return null;
}

const _svgOverlayBarrierSel = "main, [role='main'], header, nav, footer";

function getSvgOverlayInfo(svgEl, baseEl = null) {
	if (
		!svgEl ||
		svgEl.tagName !== "IMG" ||
		svgEl === baseEl ||
		isOwnElement(svgEl) ||
		isOwnFloating(svgEl) ||
		isElementModified(svgEl) ||
		!isSvgSource(svgEl)
	) {
		return null;
	}
	const svgCs = window.getComputedStyle(svgEl);
	const isPeNone = svgCs.pointerEvents === "none";
	let isAbsOverlay = false;
	let lca = null;
	let absParent = null;
	let steps = 0;
	for (let p = svgEl; p && p !== document.body && p !== document.documentElement && steps <= 5; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		if (baseEl && composedContains(p, baseEl)) {
			lca = p;
			break;
		}
		const pos = p === svgEl ? svgCs.position : window.getComputedStyle(p).position;
		if (pos === "fixed") {
			if (baseEl || !isAbsOverlay) return null;
			break;
		}
		if (pos === "absolute") {
			isAbsOverlay = true;
			absParent = composedParent(p);
		}
		steps++;
	}
	if (!isAbsOverlay) return null;
	if (baseEl) {
		if (!lca || lca.matches?.(_svgOverlayBarrierSel)) return null;
		let baseSteps = 0;
		let cur = baseEl;
		while (cur && cur !== lca && baseSteps <= 5) {
			if (cur.nodeType === 1) baseSteps++;
			cur = composedParent(cur);
		}
		if (cur !== lca) return null;
	}
	return { isPeNone, lca, absParent };
}

function isSvgOverlayOverImage(svgEl, baseEl, baseRect = null) {
	const isVidPoster = baseEl?.tagName === "VIDEO" && isVideoPosterElement(baseEl);
	if (
		!baseEl ||
		(baseEl.tagName !== "IMG" && baseEl.tagName !== "CANVAS" && !isVidPoster) ||
		isOwnElement(baseEl) ||
		isOwnFloating(baseEl) ||
		baseEl.hasAttribute?.("data-zd-float-hidden") ||
		isSvgSource(baseEl) ||
		(isVidPoster && isSmallOverlayControl(svgEl, baseEl))
	) {
		return false;
	}
	const info = getSvgOverlayInfo(svgEl, baseEl);
	if (!info) return false;

	const svgLink = svgEl.closest?.("a[href], [role='link']") || null;
	const baseLink = baseEl.closest?.("a[href], [role='link']") || null;
	if (svgLink && svgLink !== baseLink) return false;

	const sRect = svgEl.getBoundingClientRect();
	const bRect = baseRect || baseEl.getBoundingClientRect();
	if (sRect.width <= 0 || sRect.height <= 0 || bRect.width < 40 || bRect.height < 40) return false;

	const contained =
		sRect.left >= bRect.left - 4 &&
		sRect.top >= bRect.top - 4 &&
		sRect.right <= bRect.right + 4 &&
		sRect.bottom <= bRect.bottom + 4;
	if (!contained) return false;

	const sArea = sRect.width * sRect.height;
	const bArea = bRect.width * bRect.height;
	if (info.isPeNone) {
		return bArea >= sArea * 1.25;
	}
	return sArea <= bArea * 0.35 && sRect.width <= 160 && sRect.height <= 160;
}

function findBaseImageUnderSvgOverlay(svgEl, x, y, stack, startIdx = 0) {
	const info = getSvgOverlayInfo(svgEl, null);
	if (!info) return null;

	let videoFallback = null;
	for (let i = startIdx; i < stack.length; i++) {
		const cand = stack[i];
		if (
			(cand.tagName === "IMG" || cand.tagName === "CANVAS") &&
			!isOwnElement(cand) &&
			!isOwnFloating(cand) &&
			isSvgOverlayOverImage(svgEl, cand) &&
			!isInactiveImageTarget(cand, x, y) &&
			isPointInCroppedImage(cand, x, y)
		) {
			return cand;
		}
		if (
			!videoFallback &&
			cand.tagName === "VIDEO" &&
			isVideoPosterElement(cand, x, y) &&
			isSvgOverlayOverImage(svgEl, cand) &&
			hitCheck(cand, x, y)
		) {
			videoFallback = cand;
		}
	}

	const scopes = [];
	const addScope = (node) => {
		if (
			!node ||
			node.nodeType !== 1 ||
			node === document.body ||
			node === document.documentElement ||
			node.matches?.(_svgOverlayBarrierSel) ||
			scopes.includes(node)
		) {
			return;
		}
		scopes.push(node);
	};
	addScope(info.absParent);
	addScope(svgEl.closest?.("article, figure, li, a, button, picture, [role='listitem']"));

	let best = null;
	let bestArea = 0;
	for (const scope of scopes) {
		for (const cand of scope.querySelectorAll("img, canvas")) {
			if (cand === svgEl || !inRect(cand, x, y)) continue;
			const r = cand.getBoundingClientRect();
			const area = r.width * r.height;
			if (area <= bestArea) continue;
			if (isSvgOverlayOverImage(svgEl, cand, r) && hitCheck(cand, x, y)) {
				best = cand;
				bestArea = area;
			}
		}
		if (best) return best;
	}
	return videoFallback;
}

function splitTopLevelCss(str, sep = ",") {
	const parts = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < str.length; i++) {
		const ch = str[i];
		if (ch === "(") depth++;
		else if (ch === ")") depth = Math.max(0, depth - 1);
		else if (depth === 0 && ch === sep) {
			parts.push(str.slice(start, i).trim());
			start = i + 1;
		}
	}
	parts.push(str.slice(start).trim());
	return parts;
}

function parseCssColorAlpha(token) {
	if (!token) return null;
	if (/^transparent$/i.test(token)) return 0;
	const fn = token.match(/^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\((.*)\)$/i);
	if (!fn) return null;
	const body = fn[1].trim();
	const slashIdx = body.indexOf("/");
	if (slashIdx !== -1) {
		const raw = body.slice(slashIdx + 1).trim();
		const a = raw.endsWith("%") ? parseFloat(raw) / 100 : parseFloat(raw);
		return Number.isFinite(a) ? Math.min(1, Math.max(0, a)) : null;
	}
	const nums = body.split(",").map((s) => s.trim());
	if (nums.length === 4) {
		const raw = nums[3];
		const a = raw.endsWith("%") ? parseFloat(raw) / 100 : parseFloat(raw);
		return Number.isFinite(a) ? Math.min(1, Math.max(0, a)) : null;
	}
	return 1;
}

function getLinearGradientAlphaAt(bgImage, rect, x, y) {
	if (!bgImage || !bgImage.includes("linear-gradient(") || rect.width <= 0 || rect.height <= 0) return 0;
	const w = rect.width;
	const h = rect.height;
	const px = x - (rect.left + w / 2);
	const py = y - (rect.top + h / 2);
	let remaining = 1;

	for (const layer of splitTopLevelCss(bgImage)) {
		if (!/^linear-gradient\(/i.test(layer) || !layer.endsWith(")")) continue;
		const args = splitTopLevelCss(layer.slice(layer.indexOf("(") + 1, -1));
		if (args.length < 2) continue;

		let dx = 0;
		let dy = 1;
		let startIdx = 0;
		const dirArg = args[0]
			.replace(/\bin\s+[a-z0-9-]+(?:\s+(?:shorter|longer|increasing|decreasing)\s+hue)?\b/gi, "")
			.trim();
		const angMatch = dirArg.match(/^([+-]?(?:\d+\.?\d*|\.\d+))(deg|rad|grad|turn)$/i);
		if (angMatch) {
			let deg = parseFloat(angMatch[1]);
			const unit = angMatch[2].toLowerCase();
			if (unit === "rad") deg = (deg * 180) / Math.PI;
			else if (unit === "grad") deg *= 0.9;
			else if (unit === "turn") deg *= 360;
			const rad = (deg * Math.PI) / 180;
			dx = Math.sin(rad);
			dy = -Math.cos(rad);
			startIdx = 1;
		} else if (/^to\s+/i.test(dirArg)) {
			const words = dirArg.toLowerCase().split(/\s+/).slice(1);
			let sx = 0;
			let sy = 0;
			for (const word of words) {
				if (word === "left") sx = -1;
				else if (word === "right") sx = 1;
				else if (word === "top") sy = -1;
				else if (word === "bottom") sy = 1;
			}
			if (sx !== 0 && sy !== 0) {
				const len = Math.hypot(h, w) || 1;
				dx = (sx * h) / len;
				dy = (sy * w) / len;
			} else if (sx !== 0 || sy !== 0) {
				dx = sx;
				dy = sy;
			}
			startIdx = 1;
		} else if (dirArg === "" && /\bin\s+/i.test(args[0])) {
			startIdx = 1;
		}

		const lineLen = Math.abs(w * dx) + Math.abs(h * dy);
		if (lineLen <= 0) continue;

		const stops = [];
		let invalid = false;
		for (let i = startIdx; i < args.length; i++) {
			const stopStr = args[i];
			if (!stopStr || /\bcalc\(/i.test(stopStr)) {
				invalid = true;
				break;
			}
			if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:%|px)$/i.test(stopStr)) continue;
			const colorMatch = stopStr.match(/^(transparent|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\))/i);
			if (!colorMatch) {
				invalid = true;
				break;
			}
			const a = parseCssColorAlpha(colorMatch[1]);
			if (a === null) {
				invalid = true;
				break;
			}
			const rest = stopStr.slice(colorMatch[0].length).trim();
			if (!rest) {
				stops.push({ a, pos: null });
			} else {
				for (const tok of rest.split(/\s+/)) {
					if (tok.endsWith("%")) {
						const v = parseFloat(tok);
						if (!Number.isFinite(v)) {
							invalid = true;
							break;
						}
						stops.push({ a, pos: v / 100 });
					} else if (tok.endsWith("px")) {
						const v = parseFloat(tok);
						if (!Number.isFinite(v)) {
							invalid = true;
							break;
						}
						stops.push({ a, pos: v / lineLen });
					} else {
						invalid = true;
						break;
					}
				}
				if (invalid) break;
			}
		}
		if (invalid || stops.length < 2) continue;

		if (stops[0].pos === null) stops[0].pos = 0;
		if (stops[stops.length - 1].pos === null) stops[stops.length - 1].pos = 1;
		let prevPos = stops[0].pos;
		for (let i = 1; i < stops.length; i++) {
			if (stops[i].pos !== null) {
				if (stops[i].pos < prevPos) stops[i].pos = prevPos;
				prevPos = stops[i].pos;
			}
		}
		for (let i = 1; i < stops.length - 1; i++) {
			if (stops[i].pos !== null) continue;
			let nextIdx = i + 1;
			while (nextIdx < stops.length && stops[nextIdx].pos === null) nextIdx++;
			const startPos = stops[i - 1].pos;
			const endPos = stops[nextIdx].pos;
			const span = nextIdx - (i - 1);
			for (let j = i; j < nextIdx; j++) {
				stops[j].pos = startPos + ((endPos - startPos) * (j - (i - 1))) / span;
			}
		}

		const t = (px * dx + py * dy + lineLen / 2) / lineLen;
		let layerAlpha = stops[0].a;
		if (t >= stops[stops.length - 1].pos) {
			layerAlpha = stops[stops.length - 1].a;
		} else if (t > stops[0].pos) {
			for (let i = 1; i < stops.length; i++) {
				if (t <= stops[i].pos) {
					const s0 = stops[i - 1];
					const s1 = stops[i];
					layerAlpha = s1.pos > s0.pos ? s0.a + ((s1.a - s0.a) * (t - s0.pos)) / (s1.pos - s0.pos) : s1.a;
					break;
				}
			}
		}
		remaining *= 1 - layerAlpha;
		if (1 - remaining >= 0.85) return 1 - remaining;
	}
	return 1 - remaining;
}

function isOpaqueCover(o, refRect, x, y) {
	const cs = window.getComputedStyle(o);
	if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.85) return false;

	const nums = parseBgNums(cs);
	const bgAlpha = nums.length >= 3 ? (nums.length >= 4 ? nums[3] : 1) : 0;
	let alpha = bgAlpha;
	let oRect = null;
	if (alpha < 0.85 && typeof x === "number" && typeof y === "number" && cs.backgroundImage.includes("linear-gradient(")) {
		oRect = o.getBoundingClientRect();
		const gradAlpha = getLinearGradientAlphaAt(cs.backgroundImage, oRect, x, y);
		if (gradAlpha > 0) alpha = 1 - (1 - bgAlpha) * (1 - gradAlpha);
	}
	if (alpha === 0 && nums.length < 3) return false;

	let isCover = false;
	let minOpacity = 0.85;
	if (alpha >= 0.85) {
		if (refRect && refRect.width > 0 && refRect.height > 0) {
			const r = oRect || o.getBoundingClientRect();
			if (r.width < refRect.width * 0.5 && r.height < refRect.height * 0.5) return false;
		}
		isCover = true;
	} else if (alpha >= 0.3 && cs.position === "fixed") {
		const r = oRect || o.getBoundingClientRect();
		if (r.width >= window.innerWidth * 0.9 && r.height >= window.innerHeight * 0.9) {
			isCover = true;
			minOpacity = 0.05;
		}
	}
	if (!isCover) return false;
	for (let p = composedParent(o); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const pcs = window.getComputedStyle(p);
		if (
			pcs.display === "none" ||
			pcs.visibility === "hidden" ||
			parseFloat(pcs.opacity) < minOpacity ||
			isBackfaceHidden(p, pcs)
		) {
			return false;
		}
	}
	return true;
}

function hitCheck(obj, clientX, clientY) {
	const rect = obj.getBoundingClientRect();
	if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return false;
	if (!isPointInCroppedImage(obj, clientX, clientY)) return false;
	if (isInactiveImageTarget(obj, clientX, clientY)) return false;

	let videoTwin = null;

	let node = obj;
	while (node && node !== document.body && node !== document.documentElement) {
		const style = window.getComputedStyle(node);
		if (style.display === "none") return false;
		if ((node === obj && style.visibility === "hidden") || parseFloat(style.opacity) < 0.01) {
			const nodeRect = node === obj ? rect : node.getBoundingClientRect();
			if (!sameBounds(nodeRect, rect)) return false;
			videoTwin ??=
				hasActivePreviewVideo(obj, false, clientX, clientY) ||
				deepElementsFromPoint(clientX, clientY).some((el) => isPreviewVideoOverlay(el, obj));
			if (!videoTwin) return false;
		}
		if (
			node !== obj &&
			(style.overflow === "hidden" ||
				style.overflow === "scroll" ||
				style.overflow === "auto" ||
				style.overflow === "clip")
		) {
			const pRect = node.getBoundingClientRect();
			if (clientX < pRect.left || clientX > pRect.right || clientY < pRect.top || clientY > pRect.bottom) {
				return false;
			}
		}
		node = node.parentElement;
	}
	return true;
}

function getVisualTarget(x, y, fallback, allowDocFallback = true) {
	const panel = getPanelHost();
	if (panel) {
		const topEl = document.elementFromPoint(x, y);
		if (topEl && (topEl === panel || panel.contains(topEl))) return null;
	}

	const stack = deepElementsFromPoint(x, y);
	const deepEl = stack.find((o) => !isDecorativeLayer(o) && !isZoomLensOverlay(o)) || stack[0] || null;

	if (deepEl && deepEl.closest) {
		const host = deepEl.closest(".imgContainer, .richImage");
		if (host) {
			const imgs = host.querySelectorAll(`img.ovrr, img:not(.${_zdImgCls})`);
			for (const cand of imgs) {
				if (!isTooSmallTarget(cand) && !isInactiveImageTarget(cand)) return cand;
			}
		}
	}

	if (deepEl && isOwnFloating(deepEl) && isPointInCroppedImage(deepEl, x, y)) return deepEl;

	const tileUnderPopover = findTileUnderHoverPopover(x, y, stack);
	if (tileUnderPopover && !isInactiveImageTarget(tileUnderPopover, x, y)) return tileUnderPopover;

	const thumbUnderPreview = findThumbUnderPreview(x, y, stack);
	if (thumbUnderPreview && !isInactiveImageTarget(thumbUnderPreview, x, y)) return thumbUnderPreview;

	for (let i = 0; i < stack.length; i++) {
		const el = stack[i];
		if (
			(el.tagName === "IMG" || el.tagName === "CANVAS") &&
			!isOwnElement(el) &&
			!isTooSmallTarget(el) &&
			!isInactiveImageTarget(el, x, y) &&
			isPointInCroppedImage(el, x, y)
		) {
			if (el.tagName === "IMG" && isSvgSource(el)) {
				const underImg = findBaseImageUnderSvgOverlay(el, x, y, stack, i + 1);
				if (underImg) return underImg;
			}
			return el;
		}
	}

	const uncoveredImg = findUncoveredSlotMedia(x, y, stack);
	if (uncoveredImg && !isInactiveImageTarget(uncoveredImg, x, y) && isPointInCroppedImage(uncoveredImg, x, y)) {
		return uncoveredImg;
	}

	const inertImg = findInertImgUnderOverlay(x, y, stack);
	if (inertImg && !isTooSmallTarget(inertImg)) return inertImg;

	const deepRoot = deepEl?.getRootNode?.();
	const searchRoot =
		(deepEl && deepEl.closest && deepEl.closest("article, figure, li, a, button, picture, [role='listitem']")) ||
		(deepEl && deepEl.parentElement) ||
		(deepRoot instanceof ShadowRoot ? deepRoot : allowDocFallback ? document : null);
	if (!searchRoot || (!allowDocFallback && (searchRoot === document.body || searchRoot === document.documentElement))) {
		return fallback;
	}
	const hasUsableCandidate = (list) =>
		Array.from(list).some(
			(c) => !c.hasAttribute("data-zd-float-hidden") && inRect(c, x, y) && !isTooSmallTarget(c) && !isInactiveImageTarget(c, x, y)
		);
	let candidates = searchRoot.querySelectorAll("img, canvas");
	if (!hasUsableCandidate(candidates)) {
		const seenRoots = new Set([searchRoot]);
		for (const el of stack) {
			const root = el.getRootNode?.();
			if (!(root instanceof ShadowRoot) || seenRoots.has(root)) continue;
			seenRoots.add(root);
			const srCandidates = root.querySelectorAll("img, canvas");
			if (hasUsableCandidate(srCandidates)) {
				candidates = srCandidates;
				break;
			}
		}
	}
	if (allowDocFallback && !hasUsableCandidate(candidates) && searchRoot !== document) {
		candidates = document.querySelectorAll("img, canvas");
	}

	const hits = [];

	for (let i = 0; i < candidates.length; i++) {
		const img = candidates[i];
		const rect = img.getBoundingClientRect();
		if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom || isTooSmallTarget(img, rect)) {
			continue;
		}

		if (hitCheck(img, x, y)) {
			let score = i;
			let parent = img.parentElement;
			while (parent && parent !== document.body) {
				const pStyle = window.getComputedStyle(parent);
				const z = parseInt(pStyle.zIndex, 10);
				if (!isNaN(z) && z > 0) score += z * 1000;
				if (pStyle.position === "fixed") score += 100000;
				parent = parent.parentElement;
			}
			if (window.getComputedStyle(img).pointerEvents === "none" || img.closest("[inert]")) score += 500000;
			hits.push({ img, score, rect });
		}
	}

	let bestImg = null;
	let highestScore = -Infinity;
	for (const h of hits) {
		const isOverlay =
			hits.length > 1 &&
			h.img.tagName === "IMG" &&
			isSvgSource(h.img) &&
			hits.some((other) => other !== h && isSvgOverlayOverImage(h.img, other.img, other.rect));
		const effScore = isOverlay ? h.score - 1000000 : h.score;
		if (effScore > highestScore) {
			highestScore = effScore;
			bestImg = h.img;
		}
	}
	return bestImg || fallback;
}

function showZoomBadge(targetEl) {
	const target = targetEl || _img_element;
	if (_zdSuppressBadge || !_zoom_showZoomBadge || !target) return;

	if (_badgeRemoveTimer) {
		clearTimeout(_badgeRemoveTimer);
		_badgeRemoveTimer = null;
	}
	let b = getBadgeEl();
	if (!b) {
		b = document.createElement("div");
		const reducedMotion = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
		b.style.cssText = `display: block !important; visibility: visible !important; position: fixed !important; right: auto !important; bottom: auto !important; overflow: visible !important; z-index: 2147483647 !important; background: rgba(0, 0, 0, 0.15) !important; color: #fff !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8) !important; padding: 5px 14px !important; border-radius: 20px !important; font-size: 13px !important; font-family: system-ui, sans-serif !important; font-weight: 500 !important; pointer-events: none !important; transition: opacity ${reducedMotion ? "0.01ms" : "0.2s"} !important; transform: translate(-50%, -50%) !important; text-align: center !important; line-height: 1.2 !important; letter-spacing: normal !important; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15) !important; backdrop-filter: blur(12px) !important; -webkit-backdrop-filter: blur(12px) !important; width: auto !important; height: auto !important; margin: 0 !important; border: 1px solid rgba(255, 255, 255, 0.1) !important; white-space: nowrap !important; opacity: 0; user-select: none !important;`;
		_ownNodes.add(b);
		_badgeEl = b;
		document.body.appendChild(b);
	}
	syncOwnTopLayer();

	const data = getElData(target, _firstkey);
	if (!data && !targetEl) return;

	const sizeData = getElData(target, _sizekey);
	const curW = sizeData ? sizeData.w : target.offsetWidth;
	const ratio = data ? getZoomPct(curW, data.sw) : 100;
	const rot = data ? normalizeRot(getElData(target, _rotkey) || 0) : 0;

	b.textContent = rot !== 0 ? `${ratio}% \u2022 ${rot}\u00B0` : `${ratio}%`;

	const rect = getSwitcherLayoutRect(target);
	if (!target.isConnected || (rect.width === 0 && rect.height === 0)) {
		fadeOutBadge();
		return;
	}

	let boxLeft = rect.left;
	let boxTop = rect.top;
	let boxW = rect.width;

	const isFloating =
		Boolean(getElData(target, _srckey)) || isOwnSrcView(target);
	if (isFloating && sizeData) {
		const vBox = getVisibleViewportBox(target);
		boxLeft = vBox.left;
		boxTop = vBox.top;
		boxW = vBox.w;
	}

	let cx = boxLeft + boxW / 2;
	const yOffset = ratio < 100 ? 45 - (100 - ratio) * 0.8 : 45;
	let cy = boxTop + yOffset;

	cx = Math.max(45, Math.min(window.innerWidth - 45, cx));
	cy = Math.max(25, Math.min(window.innerHeight - 25, cy));

	b.style.left = `${cx}px`;
	b.style.top = `${cy}px`;
	b.style.opacity = "1";

	scheduleBadgeFadeOut();
}

function updateSliderFill(input) {
	const min = parseFloat(input.min) || 0;
	const max = parseFloat(input.max) || 100;
	const parsedVal = parseFloat(input.value);
	const val = Math.min(max, Math.max(min, isNaN(parsedVal) ? min : parsedVal));
	const percent = ((val - min) / (max - min)) * 100;
	input.style.setProperty("--val", `${percent}%`);
}

const _svgSrcRe = /^data:image\/svg|\.svg(?:[?#]|$)/i;

function isSvgSource(el) {
	if (!el) return false;
	const bgUrl = getElData(el, _bgsrckey);
	if (bgUrl) return _svgSrcRe.test(bgUrl);
	if (el.tagName === "IMG") return _svgSrcRe.test(el.currentSrc || el.getAttribute("src") || "");
	return false;
}

function getNaturalSize(el, allowSvg = false) {
	if (!el) return null;
	if (el.tagName === "CANVAS") return el.width > 0 && el.height > 0 ? { w: el.width, h: el.height } : null;
	if (el.tagName === "IMG") {
		if (!(el.naturalWidth > 0 && el.naturalHeight > 0)) {
			if (!el.complete) {
				el.addEventListener(
					"load",
					() => {
						if (getPanelHost() && (_img_element === el || getElData(_img_element, _srckey) === el)) {
							syncBaseRect(_img_element);
							syncPanelValues();
							if (getPanelFrame()) applyPanelBorder();
						}
					},
					{ once: true }
				);
			}
			return null;
		}
		return !allowSvg && isSvgSource(el) ? null : { w: el.naturalWidth, h: el.naturalHeight };
	}

	const bgUrl = getElData(el, _bgsrckey);
	if (bgUrl) {
		if (!allowSvg && isSvgSource(el)) return null;
		const bgSize = getElData(el, _bgsizekey);
		if (bgSize && bgSize.w > 0 && bgSize.h > 0) return { w: bgSize.w, h: bgSize.h };
		preloadBgNaturalSize(el, bgUrl);
	}
	return null;
}

const _imgFileSizes = new WeakMap();

function needsImgFileSize(el) {
	return Boolean(
		el &&
			el.tagName === "IMG" &&
			!isOwnFloating(el) &&
			!getElData(el, _srckey) &&
			(el.srcset || el.parentElement?.tagName === "PICTURE")
	);
}

function getImgFileSize(el, onReady = null, allowFallback = false) {
	const baseNat = getNaturalSize(el);
	if (!baseNat) return null;

	const url = el.currentSrc || el.src;
	if (!url) return baseNat;

	const cached = _imgFileSizes.get(el);
	if (cached && cached.url === url) {
		if (cached.status === "ok") return { w: cached.w, h: cached.h };
		if (cached.status === "error") return baseNat;
		if (onReady) cached.callbacks.push(onReady);
		return allowFallback ? baseNat : null;
	}

	const entry = { url, w: 0, h: 0, status: "loading", callbacks: onReady ? [onReady] : [] };
	_imgFileSizes.set(el, entry);

	const probe = new Image();
	if (el.crossOrigin) probe.crossOrigin = el.crossOrigin;
	if (el.referrerPolicy) probe.referrerPolicy = el.referrerPolicy;

	const notify = (size) => {
		const cbs = entry.callbacks;
		entry.callbacks = [];
		cbs.forEach((cb) => cb(size));
		if (getPanelHost() && (_img_element === el || getElData(_img_element, _srckey) === el)) {
			syncPanelValues();
		}
	};

	const commit = () => {
		if (_imgFileSizes.get(el) !== entry) return false;
		if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
			entry.w = probe.naturalWidth;
			entry.h = probe.naturalHeight;
			entry.status = "ok";
			return true;
		}
		return false;
	};

	probe.onload = () => {
		if (commit()) {
			notify({ w: entry.w, h: entry.h });
		} else if (_imgFileSizes.get(el) === entry) {
			entry.status = "error";
			notify(baseNat);
		}
	};
	probe.onerror = () => {
		if (_imgFileSizes.get(el) !== entry) return;
		entry.status = "error";
		notify(baseNat);
	};
	probe.src = url;

	if (probe.complete && commit()) {
		probe.onload = null;
		probe.onerror = null;
		entry.callbacks = [];
		return { w: entry.w, h: entry.h };
	}
	return allowFallback ? baseNat : null;
}

function getResolvedNaturalSize(el, onReady = null, allowFallback = false) {
	return needsImgFileSize(el) ? getImgFileSize(el, onReady, allowFallback) : getNaturalSize(el);
}

function updatePanelMeta(shadow) {
	const metaEl = shadow.getElementById("zd-panel-meta");
	if (!metaEl) return;

	const nat =
		getResolvedNaturalSize(_img_element, null, true) ||
		getResolvedNaturalSize(getElData(_img_element, _srckey), null, true);
	const size = getElData(_img_element, _sizekey);
	const scale = getCropScale(_img_element);
	const metaW = nat ? Math.max(1, Math.round(nat.w * scale.x)) : 0;
	const metaH = nat ? Math.max(1, Math.round(nat.h * scale.y)) : 0;
	metaEl.textContent = nat && size ? `${metaW} \u00D7 ${metaH} px \u00B7 ${Math.round((size.w / nat.w) * 100)} %` : "";

	const fileEl = shadow.getElementById("zd-panel-meta-file");
	if (fileEl) fileEl.textContent = getImageInfoText(getDisplayedImageUrl(_img_element));
}

function updateEffectButtons(shadow) {
	const fx = getFilterEffects(_img_element);
	const isCropping = Boolean(_cropModeImg) && _cropModeImg === _img_element;
	const states = {
		"zd-btn-invert": fx.invert,
		"zd-btn-gray": fx.gray,
		"zd-btn-pixel": isPixelMode(_img_element),
		"zd-btn-crop": isCropping,
		"zd-btn-crop-lock": isCropping && Boolean(getCropAspectRatio(_img_element)),
		"zd-btn-compare": Boolean(_compareState),
		"zd-btn-pin": isPinned(_img_element)
	};

	for (const [id, isOn] of Object.entries(states)) {
		const btn = shadow.getElementById(id);
		if (!btn) continue;
		const isPin = id === "zd-btn-pin";
		btn.setAttribute("aria-pressed", String(isOn));
		btn.style.background = isOn ? (isPin ? _zoom_pinColor : "var(--bg-btn-flip-active)") : "var(--bg-btn-neutral)";
		btn.style.color = isOn
			? isPin
				? ZDShared.readableTextColor(_zoom_pinColor)
				: "var(--text-btn-flip-active)"
			: "var(--text-btn-neutral)";
	}

	const resetCrop = shadow.getElementById("zd-btn-reset-crop");
	if (resetCrop) resetCrop.hidden = !hasCrop(_img_element);

	const cropRow = shadow.getElementById("zd-crop-row");
	if (cropRow) cropRow.hidden = !isCropping;

	const count =
		countActiveFilters(fx) + Number(getBrightnessPct(_img_element) !== 100) + Number(getOpacityPct(_img_element) !== 100);
	updateFilterCountBadge(shadow, count);
}

const _filterCountGlyphs = {
	0: [4.4, "M2.2 0 C3.7 0 4.4 1.3 4.4 3.7 C4.4 6.1 3.7 7.4 2.2 7.4 C0.7 7.4 0 6.1 0 3.7 C0 1.3 0.7 0 2.2 0 Z"],
	1: [2.8, "M0.1 1.7 L1.4 0 L1.4 7.4 M0 7.4 L2.8 7.4"],
	2: [4.4, "M0.2 1.7 C0.3 0.6 1.1 0 2.2 0 C3.4 0 4.2 0.7 4.2 1.8 C4.2 2.9 3.4 3.7 2.0 5.0 L0 7.4 L4.4 7.4"],
	3: [4.4, "M0.3 1.3 C0.6 0.4 1.3 0 2.2 0 C3.4 0 4.2 0.7 4.2 1.7 C4.2 2.7 3.4 3.4 2.1 3.5 C3.5 3.6 4.4 4.4 4.4 5.5 C4.4 6.7 3.5 7.4 2.2 7.4 C1.1 7.4 0.3 6.9 0 6.1"],
	4: [4.6, "M3.4 7.4 L3.4 0 L0 5.2 L4.6 5.2"],
	5: [4.4, "M4.1 0 L0.6 0 L0.3 3.4 C0.8 2.9 1.5 2.7 2.2 2.7 C3.5 2.7 4.4 3.6 4.4 5.0 C4.4 6.5 3.4 7.4 2.1 7.4 C1.1 7.4 0.3 6.9 0 6.1"],
	6: [4.4, "M3.9 1.1 C3.6 0.4 2.9 0 2.1 0 C0.8 0 0 1.3 0 3.9 C0 6.2 0.9 7.4 2.3 7.4 C3.5 7.4 4.4 6.5 4.4 5.1 C4.4 3.8 3.5 2.9 2.3 2.9 C1.2 2.9 0.3 3.6 0.1 4.6"],
	7: [4.4, "M0 0 L4.4 0 L1.5 7.4"],
	8: [4.4, "M2.2 3.4 C1.1 3.4 0.4 2.7 0.4 1.7 C0.4 0.7 1.2 0 2.2 0 C3.2 0 4.0 0.7 4.0 1.7 C4.0 2.7 3.3 3.4 2.2 3.4 C0.9 3.4 0 4.2 0 5.4 C0 6.6 0.9 7.4 2.2 7.4 C3.5 7.4 4.4 6.6 4.4 5.4 C4.4 4.2 3.5 3.4 2.2 3.4 Z"],
	9: [4.4, "M0.5 6.3 C0.8 7.0 1.5 7.4 2.3 7.4 C3.6 7.4 4.4 6.1 4.4 3.5 C4.4 1.2 3.5 0 2.1 0 C0.9 0 0 0.9 0 2.3 C0 3.6 0.9 4.5 2.1 4.5 C3.2 4.5 4.1 3.8 4.3 2.8"]
};

function updateFilterCountBadge(shadow, count) {
	const badge = shadow.getElementById("zd-filter-count");
	if (!badge) return;

	badge.hidden = count === 0;
	if (count === 0) return;

	const text = String(count);
	if (badge.getAttribute("aria-label") === text) return;
	badge.setAttribute("aria-label", text);

	const group = shadow.getElementById("zd-filter-count-glyph");
	if (!group) return;

	const digits = [...text].map((ch) => _filterCountGlyphs[ch]).filter(Boolean);
	const gap = 2.2;
	const totalW = digits.reduce((sum, [w]) => sum + w, 0) + gap * Math.max(0, digits.length - 1);
	const scale = totalW > 12 ? 12 / totalW : 1;
	const frag = document.createDocumentFragment();
	let x = 9 - (totalW * scale) / 2;
	const y = 9 - (7.4 * scale) / 2;

	for (const [w, d] of digits) {
		const path = document.createElementNS(_svgNs, "path");
		path.setAttribute("d", d);
		path.setAttribute("transform", scale === 1 ? `translate(${x} ${y})` : `translate(${x} ${y}) scale(${scale})`);
		frag.appendChild(path);
		x += (w + gap) * scale;
	}
	group.replaceChildren(frag);
}

function syncPanelValues(force = false) {
	const panel = getPanelHost();
	const shadow = getPanelShadow();
	if (!panel || !_img_element || !shadow) return;

	if (_cropModeImg && (_cropModeImg !== _img_element || !_cropModeImg.isConnected)) exitCropMode();

	const exWrapper = getExImgWrapper();
	if (exWrapper) {
		exWrapper.querySelectorAll("img").forEach((img) => {
			if (img !== _img_element && isOwnFloating(img)) clearBorderStyles(img);
		});
	}
	const srcViewImg = getSrcViewImg();
	if (srcViewImg && srcViewImg !== _img_element) clearBorderStyles(srcViewImg);

	const data = getElData(_img_element, _firstkey);
	const size = getElData(_img_element, _sizekey);
	if (!data || !size) return;

	const btnFlipH = shadow.getElementById("zd-btn-flip-h");
	const btnFlipV = shadow.getElementById("zd-btn-flip-v");

	if (btnFlipH && btnFlipV) {
		const flipX = getElData(_img_element, _flipXkey) || 1;
		const flipY = getElData(_img_element, _flipYkey) || 1;

		btnFlipH.style.background = flipX === -1 ? "var(--bg-btn-flip-active)" : "var(--bg-btn-neutral)";
		btnFlipH.style.color = flipX === -1 ? "var(--text-btn-flip-active)" : "var(--text-btn-neutral)";
		btnFlipV.style.background = flipY === -1 ? "var(--bg-btn-flip-active)" : "var(--bg-btn-neutral)";
		btnFlipV.style.color = flipY === -1 ? "var(--text-btn-flip-active)" : "var(--text-btn-neutral)";
	}

	updateEffectButtons(shadow);
	updatePanelMeta(shadow);

	const curZoom = getZoomPct(size.w, data.sw);
	const curWidth = Math.round(getDisplayWidth(_img_element, size.w));
	const curRot = normalizeRot(getElData(_img_element, _rotkey) || 0);

	const minFullW = getMinImageWidth(_img_element);
	const minDisplayW = getMinDisplayWidth(_img_element);
	const zSl = shadow.getElementById("zd-sl-zoom");
	const zNum = shadow.getElementById("zd-num-zoom");
	if (zNum) zNum.min = String(Math.min(100, getZoomPct(minFullW, data.sw)));
	const wSl = shadow.getElementById("zd-sl-width");
	const wNum = shadow.getElementById("zd-num-width");
	if (wNum) wNum.min = String(minDisplayW);
	const cwNum = shadow.getElementById("zd-num-crop-w");
	const chNum = shadow.getElementById("zd-num-crop-h");
	const rSl = shadow.getElementById("zd-sl-rot");
	const rNum = shadow.getElementById("zd-num-rot");
	const oSl = shadow.getElementById("zd-sl-opac");
	const oNum = shadow.getElementById("zd-num-opac");
	const bSl = shadow.getElementById("zd-sl-bright");
	const bNum = shadow.getElementById("zd-num-bright");

	const curOpac = getOpacityPct(_img_element);
	const curBright = getBrightnessPct(_img_element);
	const curFx = getFilterEffects(_img_element);

	const active = shadow.activeElement;
	const isTypingNum = active && active.tagName === "INPUT" && active.type === "number" && active.matches(":focus-visible");
	const isDraggingSlider = active && active.tagName === "INPUT" && active.type === "range" && active.matches(":active");
	const isInputBusy = isTypingNum || isDraggingSlider;
	const isSizeActive = isInputBusy && (active === zSl || active === zNum || active === wSl || active === wNum);
	const isRotActive = isInputBusy && (active === rSl || active === rNum);
	const isOpacActive = isInputBusy && (active === oSl || active === oNum);
	const isBrightActive = isInputBusy && (active === bSl || active === bNum);

	const zNumVal = zNum ? parseInt(zNum.value, 10) : NaN;
	const wNumVal = wNum ? parseInt(wNum.value, 10) : NaN;
	const zTol = curZoom < 100 || zNumVal < 100 ? 0 : 1;
	const wTol = curWidth <= 50 || wNumVal <= 50 ? 0 : 1;
	if (zSl && zNum && (force || (!isSizeActive && (isNaN(zNumVal) || Math.abs(zNumVal - curZoom) > zTol)))) {
		zSl.value = zNum.value = curZoom;
	}
	if (wSl && wNum && (force || (!isSizeActive && (isNaN(wNumVal) || Math.abs(wNumVal - curWidth) > wTol)))) {
		wSl.value = wNum.value = curWidth;
	}
	if (cwNum && chNum && _cropModeImg === _img_element) {
		const cb = getCropPixelBounds(_img_element);
		if (cb) {
			cwNum.min = String(cb.minW);
			cwNum.max = String(cb.maxW);
			chNum.min = String(cb.minH);
			chNum.max = String(cb.maxH);
			const roundedCw = Math.round(cb.curW);
			const roundedCh = Math.round(cb.curH);
			if (!(isTypingNum && active === cwNum) && (force || parseInt(cwNum.value, 10) !== roundedCw)) {
				cwNum.value = roundedCw;
			}
			if (!(isTypingNum && active === chNum) && (force || parseInt(chNum.value, 10) !== roundedCh)) {
				chNum.value = roundedCh;
			}
		}
	}
	if (rSl && !isRotActive && parseInt(rSl.value, 10) !== curRot) {
		rSl.value = rNum.value = curRot;
	}
	if (oSl && !isOpacActive && parseInt(oSl.value, 10) !== curOpac) {
		oSl.value = oNum.value = curOpac;
	}
	if (bSl && !isBrightActive && parseInt(bSl.value, 10) !== curBright) {
		bSl.value = bNum.value = curBright;
	}

	const fxSliders = [];
	for (const row of _fxRows) {
		const sl = shadow.getElementById(`zd-sl-${row.key}`);
		const num = shadow.getElementById(`zd-num-${row.key}`);
		if (!sl || !num) continue;
		fxSliders.push(sl);
		const isRowActive = isInputBusy && (active === sl || active === num);
		if (!isRowActive && parseFloat(sl.value) !== curFx[row.fx]) sl.value = num.value = curFx[row.fx];
	}

	[zSl, wSl, rSl, oSl, bSl, ...fxSliders].forEach((slider) => {
		if (slider) updateSliderFill(slider);
	});
}

function resolveBgSize(bgSize, nw, nh, boxW, boxH, pxScale) {
	const parts = bgSize.split(/\s+/);
	const parse = (token, boxDim) => {
		if (!token || token === "auto") return null;
		if (token.endsWith("%")) return (parseFloat(token) / 100) * boxDim;
		if (token.endsWith("px")) return parseFloat(token) * pxScale;
		return undefined;
	};
	const w = parse(parts[0], boxW);
	const h = parse(parts[1] ?? "auto", boxH);
	if (w === undefined || h === undefined || Number.isNaN(w) || Number.isNaN(h)) return null;

	let size;
	if (w === null && h === null) size = { w: nw * pxScale, h: nh * pxScale };
	else if (w === null) size = { w: h * (nw / nh), h };
	else if (h === null) size = { w, h: w * (nh / nw) };
	else size = { w, h };
	return size.w > 0 && size.h > 0 ? size : null;
}

function isBgRepeating(repeat) {
	const tokens = (repeat || "repeat").trim().split(/\s+/);
	const repeats = (t) => t === "repeat" || t === "repeat-x" || t === "repeat-y" || t === "space" || t === "round";
	return repeats(tokens[0]) || repeats(tokens[1] ?? "no-repeat");
}

function getRenderedContentBox(el, boxW, boxH, isBg) {
	if (!(boxW > 0 && boxH > 0)) return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };

	const compStyle = window.getComputedStyle(el);
	const pxScale = el.offsetWidth > 0 ? boxW / el.offsetWidth : 1;
	let fit = "fill";
	let posStr = "50% 50%";
	let nw = 0;
	let nh = 0;
	let explicitSize = null;

	const svgFit = isBg && isSvgImageElement(el) ? getSvgImageFit(el) : null;

	if (isBg && el.tagName !== "VIDEO") {
		const isSvgBg = isSvgSource(el);
		const bgSize = svgFit ? svgFit.size : (compStyle.backgroundSize || "auto").trim();
		if (bgSize === "cover" || (bgSize === "100% 100%" && !isSvgBg)) {
			return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
		}
		if (isSvgBg && (bgSize === "auto" || bgSize === "auto auto")) {
			return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
		}
		const nat = getNaturalSize(el, true);
		if (!nat) return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
		nw = nat.w;
		nh = nat.h;
		fit =
			bgSize === "contain" || bgSize === "scale-down"
				? bgSize
				: bgSize === "100% 100%"
					? "contain"
					: bgSize === "auto" || bgSize === "auto auto"
						? "none"
						: "contain";
		if (fit === "contain" && bgSize !== "contain" && bgSize !== "100% 100%") {
			const explicit = resolveBgSize(bgSize, nw, nh, boxW, boxH, pxScale);
			if (explicit) {
				if (isBgRepeating(compStyle.backgroundRepeat)) return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
				explicitSize = explicit;
				fit = "explicit";
			}
		}
		posStr = svgFit ? svgFit.pos : bgSize === "100% 100%" ? "50% 50%" : compStyle.backgroundPosition || "50% 50%";
	} else if (el.tagName === "IMG" || (isBg && el.tagName === "VIDEO")) {
		const rawObjFit = compStyle.objectFit || (el.tagName === "VIDEO" ? "contain" : "fill");
		let objFit = rawObjFit === "fill" && isSvgSource(el) ? "contain" : rawObjFit;
		let posOverride = rawObjFit === "fill" ? "50% 50%" : "";
		if (objFit === "fill" && el.tagName === "IMG") {
			const posterVideo = findCoveringPosterVideo(el);
			if (posterVideo) {
				const vCs = window.getComputedStyle(posterVideo);
				objFit = vCs.objectFit || "contain";
				posOverride = vCs.objectPosition || "50% 50%";
			}
		}
		if (objFit !== "contain" && objFit !== "scale-down" && objFit !== "none") {
			return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
		}
		const nat = getNaturalSize(el, true);
		if (!nat) return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
		nw = nat.w;
		nh = nat.h;
		fit = objFit;
		posStr = posOverride || compStyle.objectPosition || "50% 50%";
	} else {
		return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
	}

	let w = boxW;
	let h = boxH;
	if (fit === "explicit") {
		w = explicitSize.w;
		h = explicitSize.h;
	} else if (fit === "none") {
		w = nw * pxScale;
		h = nh * pxScale;
	} else {
		const natRatio = nw / nh;
		const cssRatio = boxW / boxH;
		if (natRatio > cssRatio) h = boxW / natRatio;
		else w = boxH * natRatio;

		if (fit === "scale-down") {
			const natW = nw * pxScale;
			const natH = nh * pxScale;
			if (natW < w && natH < h) {
				w = natW;
				h = natH;
			}
		}
	}

	if (Math.abs(boxW - w) <= 0.5 && Math.abs(boxH - h) <= 0.5) {
		return { w: boxW, h: boxH, offX: 0, offY: 0, shrunk: false };
	}

	const pos = posStr.trim().split(/\s+(?![^(]*\))/);
	const left = resolveObjectPos(pos[0], boxW - w, pxScale);
	const top = resolveObjectPos(pos[1] ?? "50%", boxH - h, pxScale);
	const visL = Math.max(0, left);
	const visR = Math.min(boxW, left + w);
	const visT = Math.max(0, top);
	const visB = Math.min(boxH, top + h);

	if (visR > visL && visB > visT) {
		const visW = visR - visL;
		const visH = visB - visT;
		const offX = (visL + visR - boxW) / 2;
		const offY = (visT + visB - boxH) / 2;
		const shrunk = Math.abs(boxW - visW) > 0.5 || Math.abs(boxH - visH) > 0.5;
		return { w: visW, h: visH, offX, offY, shrunk };
	}

	return { w, h, offX: 0, offY: 0, shrunk: true };
}

function adjustSizeToNaturalAspectRatio(img, uw, uh, isBg) {
	const box = getRenderedContentBox(img, uw, uh, isBg);
	return { w: box.w, h: box.h, offX: box.offX, offY: box.offY };
}

function getObjectFitHeight(img, targetW, bData) {
	const origElem = getElData(img, _srckey) || img;
	const isBg = Boolean(getElData(origElem, _bgsrckey));
	const objFit = getEffectiveObjectFit(img);

	if ((isBg || img.tagName === "IMG") && objFit !== "cover" && objFit !== "fill") {
		const nat = getNaturalSize(img, true) || getNaturalSize(origElem, true);
		if (nat) return targetW / (nat.w / nat.h);
	}
	return (bData.sh / bData.sw) * targetW;
}

function extractTransformMatrixData(img) {
	let txPct = 0;
	let tyPct = 0;
	let origMatrix = "";
	if (hasInPlaceHoverZoom(img)) return { txPct, tyPct, origMatrix };
	const compStyle = window.getComputedStyle(img);
	if (compStyle.transform && compStyle.transform !== "none" && !img.classList.contains("fullscreen")) {
		origMatrix = compStyle.transform;
		try {
			const matrix = new DOMMatrix(compStyle.transform);
			const rawW = img.offsetWidth || 1;
			const rawH = img.offsetHeight || 1;
			txPct = Math.round((matrix.m41 / rawW) * 100);
			tyPct = Math.round((matrix.m42 / rawH) * 100);
		} catch (e) {}
	}
	return { txPct, tyPct, origMatrix };
}

function hasRestWrapper(el) {
	if (!el || !el.parentElement || el.classList.contains("fullscreen")) return false;
	if (el.closest && el.closest(_nativeZoomHostSel)) return false;
	return Boolean(el.parentElement.closest(_restWrapperSel));
}

function getLiveScale(el, screenTf) {
	let x = 1;
	let y = 1;
	if (el && el.isConnected && !el.classList.contains("fullscreen") && !hasRestWrapper(el)) {
		const tf = screenTf !== undefined ? screenTf : getEffectiveScreenTransform(el);
		if (tf) {
			x = tf.sx || 1;
			y = tf.sy || 1;
		} else {
			for (let p = el; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
				if (p.nodeType !== 1) continue;
				const lm = getElementLinear2D(p);
				if (lm) {
					x *= Math.hypot(lm.a, lm.b) || 1;
					y *= Math.hypot(lm.c, lm.d) || 1;
				}
			}
		}
	}
	return { x, y };
}

const _hoverHostSel = 'a, button, [role="button"], [role="link"], article, figure, li';

function isTargetHovered(el) {
	if (!el || !el.isConnected) return false;
	if (el.matches(":hover")) return true;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	let p = el.parentElement;
	for (let i = 0; i < 6 && p && p !== document.body && p !== document.documentElement; i++, p = p.parentElement) {
		if (!p.matches(_hoverHostSel) || !p.matches(":hover")) continue;
		const r = p.getBoundingClientRect();
		if (r.width <= winW * 0.85 || r.height <= winH * 0.85) return true;
	}
	return false;
}

function hasRotationTransform(el) {
	const compStyle = window.getComputedStyle(el);
	if (compStyle.rotate && compStyle.rotate !== "none" && parseFloat(compStyle.rotate) !== 0) return true;
	const transform = compStyle.transform;
	if (!transform || transform === "none") return false;
	try {
		const matrix = new DOMMatrix(transform);
		return Math.abs(matrix.b) > _restRectEps || Math.abs(matrix.c) > _restRectEps;
	} catch (e) {
		return false;
	}
}

function syncBaseRect(img, lightweight = false, knownScreenTf) {
	if (!img) return;
	const data = getElData(img, _firstkey);
	if (!data || getElData(img, _srckey)) return;

	if (!isElementModified(img) && !img.classList.contains("zdImgCls_animated")) {
		if (!img.isConnected || isInactiveImageTarget(img)) return;

		if (lightweight && data.sw > 0 && data.sh > 0) {
			const liveRect = img.classList.contains("fullscreen") ? img.getBoundingClientRect() : getRestRect(img, knownScreenTf);
			if (liveRect.width === 0 || liveRect.height === 0) return;
			const isBg = Boolean(getElData(img, _bgsrckey));
			const boxW = img.offsetWidth || liveRect.width;
			const boxH = img.offsetHeight || liveRect.height;
			const cBox = getRenderedContentBox(img, boxW, boxH, isBg);
			const cx = liveRect.left + window.scrollX + liveRect.width / 2 + cBox.offX;
			const cy = liveRect.top + window.scrollY + liveRect.height / 2 + cBox.offY;
			data.sx = cx - data.sw / 2;
			data.sy = cy - data.sh / 2;
			data.origSx = data.sx;
			data.origSy = data.sy;
			data.boxLeft = img.offsetLeft;
			data.boxTop = img.offsetTop;
			data.boxW = boxW;
			data.boxH = boxH;
			return;
		}

		if (hasRotationTransform(img)) return;

		const rect = img.classList.contains("fullscreen") ? img.getBoundingClientRect() : getRestRect(img);
		if (rect.width === 0 || rect.height === 0) return;
		let uw = rect.width || img.offsetWidth || img.naturalWidth || 100;
		let uh = rect.height || img.offsetHeight || img.naturalHeight || 100;
		let cx = rect.left + window.scrollX + rect.width / 2;
		let cy = rect.top + window.scrollY + rect.height / 2;

		const isBg = Boolean(getElData(img, _bgsrckey));
		const adjusted = adjustSizeToNaturalAspectRatio(img, uw, uh, isBg);
		uw = adjusted.w;
		uh = adjusted.h;
		cx += adjusted.offX;
		cy += adjusted.offY;

		data.sw = uw;
		data.sh = uh;
		data.sx = cx - uw / 2;
		data.sy = cy - uh / 2;
		data.origSx = data.sx;
		data.origSy = data.sy;
		data.boxLeft = img.offsetLeft;
		data.boxTop = img.offsetTop;
		data.boxW = img.offsetWidth || uw;
		data.boxH = img.offsetHeight || uh;
		data.preserveFootprint = undefined;

		const baseStyle = window.getComputedStyle(img);
		const hovered = isTargetHovered(img);
		if (!img.style.getPropertyPriority("margin-left")) {
			data.origMargin = captureComputedMargins(baseStyle);
		}
		if (!hovered && !isSwitcherHoverActive(img) && !_previewVisImgs.has(img)) {
			data.baseFilter = img.style.filter || (baseStyle.filter !== "none" ? baseStyle.filter : "");
			const rawOpac = img.style.opacity ? parseFloat(img.style.opacity) : parseFloat(baseStyle.opacity);
			data.baseOpacity = !(rawOpac >= 1) && hasOverlappingPreviewVideo(img) ? 1 : rawOpac || 1;
		}

		if (data.origStyle && !img.style.getPropertyPriority("min-width")) {
			data.origStyle.left = img.style.left;
			data.origStyle.top = img.style.top;
			data.origStyle.width = img.style.width;
			data.origStyle.height = img.style.height;
			data.origStyle.maxWidth = img.style.maxWidth;
			data.origStyle.maxHeight = img.style.maxHeight;
			data.origStyle.minWidth = img.style.minWidth;
			data.origStyle.minHeight = img.style.minHeight;
			data.origStyle.marginTop = img.style.marginTop;
			data.origStyle.marginRight = img.style.marginRight;
			data.origStyle.marginBottom = img.style.marginBottom;
			data.origStyle.marginLeft = img.style.marginLeft;
			data.origStyle.transform = getRestInlineTransform(img);
			data.origStyle.transformOrigin = img.style.transformOrigin;
			if (!hovered && !_previewVisImgs.has(img)) {
				data.origStyle.filter = img.style.filter;
				data.origStyle.opacity = img.style.opacity;
				data.origStyle.imageRendering = img.style.imageRendering;
			}
			if (isBg) {
				data.origStyle.backgroundSize = img.style.backgroundSize;
				data.origStyle.backgroundPosition = img.style.backgroundPosition;
				data.origStyle.backgroundPositionX = img.style.backgroundPositionX;
				data.origStyle.backgroundPositionY = img.style.backgroundPositionY;
				data.origStyle.backgroundRepeat = img.style.backgroundRepeat;
				if (!img.style.getPropertyPriority("background-size")) data.origBgSize = baseStyle.backgroundSize;
				if (!img.style.getPropertyPriority("background-repeat")) data.origBgRepeat = baseStyle.backgroundRepeat;
			}
		}

		const { txPct, tyPct, origMatrix } = extractTransformMatrixData(img);
		data.origMatrix = origMatrix;
		data.txPct = txPct;
		data.tyPct = tyPct;

		setElData(img, _sizekey, { w: uw, h: uh });
	}
}

const _restRectEps = 0.001;
const _inlineTransformTags = new Set(["IMG", "VIDEO", "CANVAS", "SVG", "IFRAME", "OBJECT", "EMBED"]);

function invertRestLevel(r, lv) {
	return {
		left: (r.left - lv.cx - lv.tx) / lv.sx + lv.cx,
		top: (r.top - lv.cy - lv.ty) / lv.sy + lv.cy,
		width: r.width / lv.sx,
		height: r.height / lv.sy
	};
}

function applyRestLevel(r, lv) {
	return {
		left: lv.sx * (r.left - lv.cx) + lv.cx + lv.tx,
		top: lv.sy * (r.top - lv.cy) + lv.cy + lv.ty,
		width: r.width * lv.sx,
		height: r.height * lv.sy
	};
}

function solveRestRect(imgRect, levels) {
	const n = levels.length;
	for (let i = n - 1; i >= 0; i--) {
		const lv = levels[i];
		let r = { left: lv.vis.left, top: lv.vis.top, width: lv.vis.width, height: lv.vis.height };
		for (let j = n - 1; j > i; j--) r = invertRestLevel(r, levels[j]);
		lv.cx = r.left - (1 - lv.sx) * lv.ox - lv.tx + lv.ox;
		lv.cy = r.top - (1 - lv.sy) * lv.oy - lv.ty + lv.oy;
	}

	let r = { left: imgRect.left, top: imgRect.top, width: imgRect.width, height: imgRect.height };
	for (let j = n - 1; j >= 0; j--) r = invertRestLevel(r, levels[j]);
	for (const lv of levels) {
		if (lv.inChain) {
			if (!lv.dropTranslate) {
				r.left += lv.tx;
				r.top += lv.ty;
			}
		} else {
			r = applyRestLevel(r, lv);
		}
	}

	return {
		left: r.left,
		top: r.top,
		right: r.left + r.width,
		bottom: r.top + r.height,
		width: r.width,
		height: r.height
	};
}

function readRestRectLevel(el, inChain) {
	const compStyle = window.getComputedStyle(el);
	if (!compStyle.transform || compStyle.transform === "none") return null;
	if (compStyle.display === "inline" && !_inlineTransformTags.has(el.tagName.toUpperCase())) return null;
	if (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg") return false;

	try {
		const m = new DOMMatrix(compStyle.transform);
		const origin = compStyle.transformOrigin.split(" ").map(parseFloat);
		const is3d = [m.m13, m.m23, m.m31, m.m32, m.m14, m.m24, m.m34].some((v) => Math.abs(v) > _restRectEps);
		const isPlanar = Math.abs(m.b) < _restRectEps && Math.abs(m.c) < _restRectEps;
		if (is3d || !isPlanar || m.a <= 0 || m.d <= 0 || !Number.isFinite(origin[0]) || !Number.isFinite(origin[1])) {
			return false;
		}

		const vis = el.getBoundingClientRect();
		const dropTranslate =
			inChain &&
			(isInlineHoverZoomTransform(el) ||
				((m.a >= 1.35 || m.d >= 1.35) && !isAbsCenteredTranslate(el, compStyle, m)));
		return {
			inChain,
			dropTranslate,
			sx: m.a,
			sy: m.d,
			tx: m.e,
			ty: m.f,
			ox: origin[0],
			oy: origin[1],
			vis: { left: vis.left, top: vis.top, width: vis.width, height: vis.height }
		};
	} catch (e) {
		return false;
	}
}

function computeRestRectExact(img, hoverWrapper, rect) {
	const levels = [];
	let inChain = true;
	for (let p = img; p; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const level = readRestRectLevel(p, inChain);
		if (level === false) return null;
		if (level) levels.push(level);
		if (p === hoverWrapper) inChain = false;
	}
	return solveRestRect(rect, levels);
}

function getRestRectApprox(rect, totalScaleX, totalScaleY) {
	const restW = rect.width / totalScaleX;
	const restH = rect.height / totalScaleY;
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;

	return {
		left: cx - restW / 2,
		top: cy - restH / 2,
		right: cx + restW / 2,
		bottom: cy + restH / 2,
		width: restW,
		height: restH
	};
}

function parseCssScaleToken(token) {
	if (!token) return NaN;
	return token.endsWith("%") ? parseFloat(token) / 100 : parseFloat(token);
}

function getElementLinear2D(el) {
	if (!el || el.nodeType !== 1) return null;
	if (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg") return false;
	const compStyle = window.getComputedStyle(el);
	if (compStyle.display === "inline" && !_inlineTransformTags.has(el.tagName.toUpperCase())) return null;

	const hasRotate = Boolean(compStyle.rotate && compStyle.rotate !== "none");
	const hasScale = Boolean(compStyle.scale && compStyle.scale !== "none");
	const hasTransform = Boolean(compStyle.transform && compStyle.transform !== "none");
	if (!hasRotate && !hasScale && !hasTransform) return null;

	const m = new DOMMatrix();
	try {
		if (hasRotate) {
			const parts = compStyle.rotate.trim().split(/\s+/);
			if (parts.length === 1) {
				m.multiplySelf(new DOMMatrix(`rotate(${parts[0]})`));
			} else if (parts.length === 4) {
				const rx = parseFloat(parts[0]);
				const ry = parseFloat(parts[1]);
				const rz = parseFloat(parts[2]);
				if (Math.abs(rx) > _restRectEps || Math.abs(ry) > _restRectEps || !Number.isFinite(rz)) return false;
				m.multiplySelf(new DOMMatrix(`rotate3d(0, 0, ${rz}, ${parts[3]})`));
			} else {
				return false;
			}
		}
		if (hasScale) {
			const parts = compStyle.scale.trim().split(/\s+/).map(parseCssScaleToken);
			if (parts.some((v) => !Number.isFinite(v))) return false;
			const sx = parts[0];
			const sy = parts.length >= 2 ? parts[1] : sx;
			m.scaleSelf(sx, sy);
		}
		if (hasTransform) {
			const tm = new DOMMatrix(compStyle.transform);
			const is3d =
				[tm.m13, tm.m23, tm.m31, tm.m32, tm.m14, tm.m24, tm.m34].some((v) => Math.abs(v) > _restRectEps) ||
				Math.abs(tm.m44 - 1) > _restRectEps;
			if (is3d) return false;
			m.multiplySelf(new DOMMatrix([tm.a, tm.b, tm.c, tm.d, 0, 0]));
		}
	} catch (e) {
		return false;
	}
	return m;
}

function getEffectiveScreenTransform(el) {
	if (!el || !el.isConnected) return null;
	let m = new DOMMatrix();
	let hasAny = false;
	for (let p = el; p; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const lm = getElementLinear2D(p);
		if (lm === false) return null;
		if (lm) {
			m = lm.multiply(m);
			hasAny = true;
		}
	}
	const sx = Math.hypot(m.a, m.b);
	const sy = Math.hypot(m.c, m.d);
	if (sx < _restRectEps || sy < _restRectEps) return null;
	const ortho = Math.abs((m.a * m.c + m.b * m.d) / (sx * sy));
	if (ortho > 0.015) return null;
	const det = m.a * m.d - m.b * m.c;
	const flipX = getElData(el, _flipXkey) || 1;
	const flipY = getElData(el, _flipYkey) || 1;
	const rad = det >= 0 ? Math.atan2(m.b, m.a) : flipY < 0 && flipX > 0 ? Math.atan2(m.b, m.a) : Math.atan2(-m.c, m.d);
	const deg = (rad * 180) / Math.PI;
	const mod180 = Math.abs(deg % 180);
	return {
		hasAny,
		a: m.a,
		b: m.b,
		c: m.c,
		d: m.d,
		sx,
		sy,
		deg,
		rotated: mod180 > 0.05 && Math.abs(mod180 - 180) > 0.05
	};
}

function getUnrotatedScreenSize(el, rect, screenTf, fallbackSize = null) {
	if (!el || !rect || !screenTf) return null;
	const approxW = el.offsetWidth > 0 ? el.offsetWidth * screenTf.sx : fallbackSize?.w || 0;
	const approxH = el.offsetHeight > 0 ? el.offsetHeight * screenTf.sy : fallbackSize?.h || 0;
	const rad = (screenTf.deg * Math.PI) / 180;
	const c = Math.abs(Math.cos(rad));
	const s = Math.abs(Math.sin(rad));
	const det = c * c - s * s;
	if (Math.abs(det) > 0.2) {
		const w = (c * rect.width - s * rect.height) / det;
		const h = (c * rect.height - s * rect.width) / det;
		if (
			w > 0 &&
			h > 0 &&
			(!(approxW > 0 && approxH > 0) ||
				(Math.abs(w - approxW) < Math.max(3, approxW * 0.05) && Math.abs(h - approxH) < Math.max(3, approxH * 0.05)))
		) {
			return { w, h };
		}
	}
	if (approxW > 0 && approxH > 0) {
		const ratio = approxH / approxW;
		if (c + s * ratio > _restRectEps) {
			const w = rect.width / (c + s * ratio);
			if (w > 0) return { w, h: w * ratio };
		}
		return { w: approxW, h: approxH };
	}
	return null;
}

function scaleBorderRadius(val, sx, sy) {
	if (!val || val === "0px" || (Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01)) return val;
	const parts = val.trim().split(/\s+/);
	if (!parts.length || parts.length > 2) return val;
	const scalePart = (token, scale) => {
		if (!token.endsWith("px")) return token;
		const num = parseFloat(token);
		return Number.isFinite(num) ? `${(num * scale).toFixed(2)}px` : token;
	};
	if (parts.length === 1) {
		if (!parts[0].endsWith("px")) return val;
		if (Math.abs(sx - sy) < 0.01) return scalePart(parts[0], sx);
		return `${scalePart(parts[0], sx)} ${scalePart(parts[0], sy)}`;
	}
	return `${scalePart(parts[0], sx)} ${scalePart(parts[1], sy)}`;
}

const _geomAnimCache = new WeakMap();
const _geomAnimPropRe =
	/^(?:transform|rotate|scale|translate|perspective|offset(?:Path|Distance|Rotate|Anchor|Position)|top|right|bottom|left|inset(?:(?:Block|Inline)(?:Start|End)?)?|width|height|(?:min|max)(?:Width|Height|InlineSize|BlockSize)|(?:inline|block)Size|margin(?:Top|Right|Bottom|Left|(?:Block|Inline)(?:Start|End)?)?|padding(?:Top|Right|Bottom|Left|(?:Block|Inline)(?:Start|End)?)?|border(?:(?:Top|Right|Bottom|Left|Block|Inline)(?:Start|End|Left|Right)?|(?:Start|End)(?:Start|End))?(?:Width|Radius)|flex(?:Basis|Grow|Shrink)?|zoom|objectPosition|aspectRatio)$/;

function isGeomAnimProp(prop) {
	if (!prop || typeof prop !== "string") return false;
	const normalized = prop.includes("-") ? prop.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase()) : prop;
	return _geomAnimPropRe.test(normalized);
}

function isGeometryAnimation(anim) {
	if (!anim || anim.playState !== "running") return false;
	if (typeof anim.transitionProperty === "string" && anim.transitionProperty && anim.transitionProperty !== "all") {
		return isGeomAnimProp(anim.transitionProperty);
	}
	const isCssAnim = typeof anim.animationName === "string";
	if (isCssAnim && _geomAnimCache.has(anim)) return _geomAnimCache.get(anim);
	let affectsGeom = false;
	try {
		const frames = anim.effect?.getKeyframes?.();
		if (Array.isArray(frames)) {
			outer: for (let i = 0; i < frames.length; i++) {
				const kf = frames[i];
				if (!kf) continue;
				for (const key in kf) {
					if (isGeomAnimProp(key)) {
						affectsGeom = true;
						break outer;
					}
				}
			}
		}
	} catch (e) {}
	if (isCssAnim) _geomAnimCache.set(anim, affectsGeom);
	return affectsGeom;
}

function getRestRect(img, knownScreenTf) {
	const rect = img.getBoundingClientRect();
	if (
		rect.width === 0 ||
		rect.height === 0 ||
		img.classList.contains("fullscreen") ||
		(img.closest && img.closest(_nativeZoomHostSel))
	) {
		return rect;
	}
	const screenTf = knownScreenTf !== undefined ? knownScreenTf : getEffectiveScreenTransform(img);
	let baseRect = rect;
	if (screenTf?.rotated) {
		const unrot = getUnrotatedScreenSize(img, rect, screenTf);
		if (unrot) {
			const cx = rect.left + rect.width / 2;
			const cy = rect.top + rect.height / 2;
			baseRect = {
				left: cx - unrot.w / 2,
				top: cy - unrot.h / 2,
				right: cx + unrot.w / 2,
				bottom: cy + unrot.h / 2,
				width: unrot.w,
				height: unrot.h
			};
		}
	}
	const hoverWrapper = img.parentElement
		? img.parentElement.closest(_restWrapperSel)
		: null;
	if (!hoverWrapper) return baseRect;

	let totalScaleX = 1;
	let totalScaleY = 1;
	let hasHoverPan = false;
	let p = img;

	while (p && p !== hoverWrapper.parentElement) {
		const lm = getElementLinear2D(p);
		if (lm) {
			const sx = Math.hypot(lm.a, lm.b);
			const sy = Math.hypot(lm.c, lm.d);
			if (sx > 0 && Math.abs(sx - 1) > 0.001) totalScaleX *= sx;
			if (sy > 0 && Math.abs(sy - 1) > 0.001) totalScaleY *= sy;
		}
		if (isInlineHoverZoomTransform(p)) {
			const compStyle = window.getComputedStyle(p);
			if (compStyle.transform && compStyle.transform !== "none") {
				try {
					const matrix = new DOMMatrix(compStyle.transform);
					if (Math.abs(matrix.e) > 0.5 || Math.abs(matrix.f) > 0.5) hasHoverPan = true;
				} catch (e) {}
			}
		}
		p = p.parentElement;
	}

	if (!hasHoverPan && Math.abs(totalScaleX - 1) <= 0.001 && Math.abs(totalScaleY - 1) <= 0.001) {
		return baseRect;
	}

	return computeRestRectExact(img, hoverWrapper, baseRect) || getRestRectApprox(baseRect, totalScaleX, totalScaleY);
}

function wheelGuard(e) {
	if (!e.isTrusted) return;
	const panel = getPanelHost();
	if (panel && (panel.contains(e.target) || (e.composedPath && e.composedPath().includes(panel)))) return;
	if (_rightBtnDown && _img_element) {
		e.preventDefault();
		e.stopPropagation();
		return;
	}
	const activeOrig = _img_element ? getElData(_img_element, _srckey) || _img_element : null;
	if (
		activeOrig &&
		activeOrig.isConnected &&
		activeOrig.classList?.contains("fullscreen") &&
		(panel || isElementModified(_img_element) || isElementModified(activeOrig))
	) {
		e.preventDefault();
		e.stopPropagation();
	}
}

function attachWheelListeners() {
	window.addEventListener("wheel", wheelGuard, { passive: false, capture: true });
	window.addEventListener("wheel", zoomEvent, { passive: false, capture: true });
}

function detachWheelListeners() {
	window.removeEventListener("wheel", wheelGuard, { capture: true });
	window.removeEventListener("wheel", zoomEvent, { capture: true });
}

function setZoom(img, def, skipBadge = false, keepBadge = false) {
	detachWheelListeners();

	if (_rclickTimer) {
		clearTimeout(_rclickTimer);
		_rclickTimer = null;
	}

	if (img) {
		const bgBlocked = isBgTargetBlocked(img);
		if (_isExcludedHost || bgBlocked) {
			if (bgBlocked) discardBlockedBgTarget(img);
			_img_element = null;
			return;
		}

		let resumeAfter = null;
		if (_img_element && !isSameImageGroup(_img_element, img)) {
			const prevOrig = getElData(_img_element, _srckey) || _img_element;
			if (!isElementModified(_img_element) && !isElementModified(prevOrig)) {
				unlockContainers(prevOrig);
				resumeAfter = prevOrig;
			}
		}

		d("ZoomTarget Set", "----------");
		_img_element = img;
		_current_element = img;
		if (resumeAfter) resumePosterVideo(resumeAfter);

		if (!def && !getElData(img, _srckey) && isElementModified(img)) {
			registerSwitcherImage(img);
		}
		watchPlayerVideos(getElData(img, _srckey) || img);

		const data = getElData(img, _firstkey);
		if (!getElData(img, _bgsrckey) && img.tagName !== "IMG" && img.tagName !== "CANVAS") {
			extractBgUrlIfEnabled(img);
		}
		const isBg = Boolean(getElData(img, _bgsrckey));

		if (!data) {
			let rect = def || img.classList.contains("fullscreen") ? img.getBoundingClientRect() : getRestRect(img);
			if (!def && (rect.width === 0 || rect.height === 0)) rect = getSwitcherLayoutRect(img);
			let uw = def ? def.sw : rect.width || img.offsetWidth || img.naturalWidth || 100;
			let uh = def ? def.sh : rect.height || img.offsetHeight || img.naturalHeight || 100;
			let cx = rect.left + window.scrollX + rect.width / 2;
			let cy = rect.top + window.scrollY + rect.height / 2;

			if (!def) {
				const adjusted = adjustSizeToNaturalAspectRatio(img, uw, uh, isBg);
				uw = adjusted.w;
				uh = adjusted.h;
				cx += adjusted.offX;
				cy += adjusted.offY;
			}

			const { txPct, tyPct, origMatrix } = extractTransformMatrixData(img);
			const baseStyle = window.getComputedStyle(img);
			const swHovered = !def && isSwitcherHoverActive(img);
			const hovered = !getElData(img, _srckey) && isTargetHovered(img);
			const rawBaseOpac = img.style.opacity ? parseFloat(img.style.opacity) : parseFloat(baseStyle.opacity);
			const previewHovered = !def && !(rawBaseOpac >= 1) && hasOverlappingPreviewVideo(img);

			const obj = {
				floatEl: null,
				sw: uw,
				sh: uh,
				sx: def ? def.sx : cx - uw / 2,
				sy: def ? def.sy : cy - uh / 2,
				origSx: def ? def.sx : cx - uw / 2,
				origSy: def ? def.sy : cy - uh / 2,
				boxLeft: img.offsetLeft,
				boxTop: img.offsetTop,
				boxW: img.offsetWidth || uw,
				boxH: img.offsetHeight || uh,
				origMargin: captureComputedMargins(baseStyle),
				txPct,
				tyPct,
				origMatrix,
				origZIndex: parseInt(baseStyle.zIndex, 10),
				origBgSize: baseStyle.backgroundSize,
				origBgRepeat: baseStyle.backgroundRepeat,
				baseFilter: img.style.filter || (!swHovered && !hovered && baseStyle.filter !== "none" ? baseStyle.filter : ""),
				baseOpacity: swHovered || previewHovered ? 1 : rawBaseOpac || 1,
				origStyle: {
					left: img.style.left,
					top: img.style.top,
					width: img.style.width,
					height: img.style.height,
					maxWidth: img.style.maxWidth,
					maxHeight: img.style.maxHeight,
					minWidth: img.style.minWidth,
					minHeight: img.style.minHeight,
					marginTop: img.style.marginTop,
					marginRight: img.style.marginRight,
					marginBottom: img.style.marginBottom,
					marginLeft: img.style.marginLeft,
					justifySelf: img.style.justifySelf,
					alignSelf: img.style.alignSelf,
					transformOrigin: img.style.transformOrigin,
					transform: getRestInlineTransform(img),
					zIndex: img.style.zIndex,
					objectFit: img.style.objectFit,
					filter: img.style.filter,
					opacity: img.style.opacity,
					imageRendering: img.style.imageRendering,
					backgroundImage: img.style.backgroundImage,
					backgroundSize: img.style.backgroundSize,
					backgroundPosition: img.style.backgroundPosition,
					backgroundPositionX: img.style.backgroundPositionX,
					backgroundPositionY: img.style.backgroundPositionY,
					backgroundRepeat: img.style.backgroundRepeat
				}
			};
			setElData(img, _firstkey, obj);
			setElData(img, _sizekey, { w: obj.sw, h: obj.sh });
			setElData(img, _rotkey, 0);
			setElData(img, _flipXkey, 1);
			setElData(img, _flipYkey, 1);
		} else {
			syncBaseRect(img);
		}

		attachWheelListeners();
		refreshShortcutTimeout();
		syncHoverPreviewPopovers();

		if (!skipBadge) showZoomBadge();
	} else {
		const panel = getPanelHost();
		if (panel) {
			syncPanelValues();
			if (panel.matches(":hover") || panelHasFocus()) {
				applyPanelBorder();
			}
			attachWheelListeners();
			return;
		}

		d("ZoomTarget Clear", "");

		if (_rclickHoldTimer) {
			clearTimeout(_rclickHoldTimer);
			_rclickHoldTimer = null;
		}

		if (!keepBadge) {
			fadeOutBadge();
		}

		const prevImg = _img_element;
		if (_img_element) {
			if (_zoom_autoRtn && isRcModified(_img_element)) {
				autoResetImage();
			} else if (!isElementModified(_img_element)) {
				restoreElementZIndex(_img_element);
			}
		}

		_img_element = null;
		if (prevImg && !isElementModified(prevImg)) resumePosterVideo(prevImg);
		syncSwitcherPins();
		syncHoverPreviewPopovers();
		if (!_rightBtnDown) _ctx_show = true;
	}
}

function getRcKey(el) {
	return el ? getElData(el, _srckey) || el : null;
}

function markRcModified(el) {
	const target = el || _img_element;
	if (!_zoom_autoRtn || !_rightBtnDown || !target) return;
	_rcModifiedEls.add(getRcKey(target));
}

function isRcModified(el) {
	return Boolean(el && _rcModifiedEls.has(getRcKey(el)));
}

function autoResetImage() {
	_rcModifiedEls.delete(getRcKey(_img_element));

	_img_element.classList.remove(_draggedCls);
	restoreFilterAndOpacity(_img_element);
	_img_element.style.removeProperty("cursor");

	setElData(_img_element, _flipXkey, 1);
	setElData(_img_element, _flipYkey, 1);

	const floatImg = _img_element;
	const src_elem = getElData(floatImg, _srckey);
	if (src_elem) {
		const gRoot = getElData(floatImg, _galleryRootkey) || findGalleryRoot(src_elem);
		const swapSlot = getElData(floatImg, _swapSlotkey);
		_zdSuppressBadge = true;
		const sourceFullyReset = clearImgEx(src_elem);
		_zdSuppressBadge = false;
		_modifiedElements.delete(src_elem);
		if (sourceFullyReset) {
			_modifiedElements.delete(floatImg);
			if (getPanelHost() && !rebindPanelOrActiveGalleryImg(src_elem, gRoot, swapSlot)) {
				destroyPanel();
			}
			hideBadgeImmediate();
			return;
		}
	}

	const resetTarget = _img_element;
	setImageRect();
	imgRotate(0);
	restoreElementZIndex(resetTarget);
	unlockContainers(resetTarget);
	_modifiedElements.delete(resetTarget);
	if (!getPanelHost()) {
		elementDataMap.delete(resetTarget);
	}
	hideBadgeImmediate();
}

function calcPos(zoomSize, forceFloating = false, targetCenter = null) {
	const winW = _singleImgPage ? window.innerWidth : document.documentElement.clientWidth;
	const winH = _singleImgPage ? window.innerHeight : document.documentElement.clientHeight;
	const scrX = window.scrollX;
	const scrY = window.scrollY;
	const rot = getElData(_img_element, _rotkey) || 0;

	if (targetCenter) {
		const newM = getVisibleBoxMetrics(_img_element, zoomSize.w, zoomSize.h, rot);
		return {
			x: targetCenter.x - newM.dx - zoomSize.w / 2,
			y: targetCenter.y - newM.dy - zoomSize.h / 2,
			w: zoomSize.w,
			h: zoomSize.h
		};
	}

	if (isCropClipped(_img_element) && (Boolean(getElData(_img_element, _srckey)) || isOwnSrcView(_img_element))) {
		const curBox = getVisibleBoxInDoc(_img_element);
		const newM = getVisibleBoxMetrics(_img_element, zoomSize.w, zoomSize.h, rot);
		return {
			x: curBox.cx - newM.dx - zoomSize.w / 2,
			y: curBox.cy - newM.dy - zoomSize.h / 2,
			w: zoomSize.w,
			h: zoomSize.h
		};
	}

	const data = getElData(_img_element, _firstkey);
	let rect = { x: data.sx, y: data.sy, w: data.sw, h: data.sh, r: data.sx + data.sw, b: data.sy + data.sh };

	const isDragged = _img_element.classList.contains(_draggedCls);
	if (isDragged) {
		const rawLeft = parseFloat(_img_element.style.left);
		const rawTop = parseFloat(_img_element.style.top);
		const ofst = {
			left: isNaN(rawLeft) ? getOffset(_img_element).left : rawLeft,
			top: isNaN(rawTop) ? getOffset(_img_element).top : rawTop
		};
		const currentSize = getElData(_img_element, _sizekey);
		const iesz = currentSize
			? { w: currentSize.w, h: currentSize.h }
			: { w: _img_element.offsetWidth, h: _img_element.offsetHeight };

		rect = { x: ofst.left, y: ofst.top, w: iesz.w, h: iesz.h, r: ofst.left + iesz.w, b: ofst.top + iesz.h };
	}

	const rad = (rot * Math.PI) / 180;
	const cosA = Math.abs(Math.cos(rad));
	const sinA = Math.abs(Math.sin(rad));

	const visW = zoomSize.w * cosA + zoomSize.h * sinA;
	const visH = zoomSize.w * sinA + zoomSize.h * cosA;

	const cx = rect.x + rect.w / 2;
	const cy = rect.y + rect.h / 2;

	let visLeft = cx - visW / 2;
	let visTop = cy - visH / 2;

	const origElem = getElData(_img_element, _srckey) || _img_element;
	const isBg = Boolean(getElData(origElem, _bgsrckey));
	const isFloating = forceFloating || Boolean(getElData(_img_element, _srckey));

	if (!isDragged && !_singleImgPage && !isBg && !isFloating) {
		const scrRect = { x: scrX, y: scrY, w: winW, h: winH, r: scrX + winW, b: scrY + winH };

		const rectVisW = rect.w * cosA + rect.h * sinA;
		const rectVisH = rect.w * sinA + rect.h * cosA;
		const rectVisX = cx - rectVisW / 2;
		const rectVisY = cy - rectVisH / 2;

		if (rectVisX < scrRect.x) scrRect.x = rectVisX;
		if (rectVisX + rectVisW > scrRect.r) scrRect.r = rectVisX + rectVisW;
		if (rectVisY < scrRect.y) scrRect.y = rectVisY;
		if (rectVisY + rectVisH > scrRect.b) scrRect.b = rectVisY + rectVisH;

		if (visW <= scrRect.w) {
			if (visLeft < scrRect.x) visLeft = scrRect.x;
			if (visLeft + visW > scrRect.r) visLeft = scrRect.r - visW;
		} else {
			visLeft = scrRect.x - (visW - scrRect.w) / 2;
		}

		if (visH <= scrRect.h) {
			if (visTop < scrRect.y) visTop = scrRect.y;
			if (visTop + visH > scrRect.b) visTop = scrRect.b - visH;
		} else {
			visTop = scrRect.y - (visH - scrRect.h) / 2;
		}
	}

	const x = visLeft - (zoomSize.w - visW) / 2;
	const y = visTop - (zoomSize.h - visH) / 2;

	return { x, y, w: zoomSize.w, h: zoomSize.h };
}

function clampMaxSide(w, h) {
	const longer = Math.max(w, h);
	if (longer <= _maxExportSide) return { w, h };
	const scale = _maxExportSide / longer;
	return { w: w * scale, h: h * scale };
}

function getMaxWidth(data) {
	return Math.floor(_maxExportSide * Math.min(1, data.sw / data.sh));
}

function calcLimit(w, h, sw, sh, rot) {
	if (rot) {
		const rad = (rot * Math.PI) / 180;
		const cosA = Math.abs(Math.cos(rad));
		const sinA = Math.abs(Math.sin(rad));
		const bboxW = w * cosA + h * sinA;
		const bboxH = w * sinA + h * cosA;

		if (bboxW <= sw && bboxH <= sh) return { w, h };
		const scale = Math.min(sw / bboxW, sh / bboxH);
		return { w: w * scale, h: h * scale };
	}

	if (w > sw) {
		h = (h * sw) / w;
		w = sw;
	}
	if (h > sh) {
		w = (w * sh) / h;
		h = sh;
	}
	return { w, h };
}

function calcFitToBounds(w, h, maxW, maxH, rot) {
	if (!(w > 0 && h > 0 && maxW > 0 && maxH > 0)) return clampMaxSide(w, h);
	let bboxW = w;
	let bboxH = h;
	if (rot) {
		const rad = (rot * Math.PI) / 180;
		const cosA = Math.abs(Math.cos(rad));
		const sinA = Math.abs(Math.sin(rad));
		bboxW = w * cosA + h * sinA;
		bboxH = w * sinA + h * cosA;
	}
	const scale = Math.min(maxW / bboxW, maxH / bboxH);
	return clampMaxSide(w * scale, h * scale);
}

function hideHostSiblingOverlays(element) {
	if (getElData(element, _bgsrckey)) {
		hideOverlappingBgDuplicates(element);
	} else {
		hideOverlappingImgDuplicates(getElData(element, _srckey) || element, true);
	}
	const host = element.closest(_imgHostContainerSel);
	if (!host) return;
	host.querySelectorAll(`.overlayContainer, img:not(.${_zdImgCls})`).forEach((sib) => {
		if (sib !== element && !element.contains(sib) && sib.style.visibility !== "hidden") {
			if (!_hiddenSibVisEls.has(sib)) {
				_hiddenSibVisEls.add(sib);
				sib.setAttribute("data-zd-orig-vis", sib.style.visibility || "empty");
			}
			sib.style.setProperty("visibility", "hidden", "important");
		}
	});
}

function hideOverlappingBgDuplicates(element) {
	const bgUrl = getElData(element, _bgsrckey);
	if (!bgUrl || !element.isConnected) return;

	const rect = element.getBoundingClientRect();
	if (rect.width === 0 || rect.height === 0) return;

	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;
	const baseW = element.offsetWidth || rect.width;
	const baseH = element.offsetHeight || rect.height;

	let scope = element.parentElement;
	for (let i = 0; i < 3 && scope && scope.parentElement && scope.parentElement !== document.body; i++) {
		const p = scope.parentElement;
		const pRect = p.getBoundingClientRect();
		const pW = p.offsetWidth || pRect.width;
		const pH = p.offsetHeight || pRect.height;
		if (Math.abs(pW - baseW) <= 4 && Math.abs(pH - baseH) <= 4) {
			scope = p;
		} else {
			break;
		}
	}
	if (!scope) return;

	scope.querySelectorAll("*").forEach((cand) => {
		if (cand === element || cand.contains(element) || element.contains(cand) || isOwnElement(cand)) return;
		if (_hiddenOrigBgEls.has(cand)) return;

		const cRect = cand.getBoundingClientRect();
		if (cRect.width === 0 || cRect.height === 0) return;

		const cCx = cRect.left + cRect.width / 2;
		const cCy = cRect.top + cRect.height / 2;
		const cW = cand.offsetWidth || cRect.width;
		const cH = cand.offsetHeight || cRect.height;

		if (Math.abs(cx - cCx) > 6 || Math.abs(cy - cCy) > 6 || Math.abs(baseW - cW) > 6 || Math.abs(baseH - cH) > 6) {
			return;
		}

		const bg = window.getComputedStyle(cand).backgroundImage;
		if (bg && bg !== "none" && bg.includes(bgUrl)) {
			_hiddenOrigBgEls.add(cand);
			cand.setAttribute("data-zd-orig-bg", cand.style.backgroundImage || "empty");
			_bgDupOwners.set(cand, element);
			cand.style.setProperty("background-image", "none", "important");
		}
	});
}

function getHostStackZ(el) {
	let z = 0;
	for (
		let node = el.parentElement;
		node && node !== document.body && node !== document.documentElement;
		node = node.parentElement || node.getRootNode()?.host
	) {
		const cs = window.getComputedStyle(node);
		const zi = parseInt(cs.zIndex, 10);
		const hasZ = cs.position !== "static" && !isNaN(zi);
		if (
			hasZ ||
			cs.position === "fixed" ||
			cs.position === "sticky" ||
			parseFloat(cs.opacity) < 1 ||
			cs.transform !== "none" ||
			cs.filter !== "none" ||
			cs.isolation === "isolate"
		) {
			z = hasZ ? zi : 0;
		}
	}
	return z;
}

function raiseAboveHost(target, el) {
	const hostZ = getHostStackZ(el);
	if (hostZ < _zdExImgBaseZ) return;
	const needed = Math.min(hostZ + 1, _zdMaxZ);
	if (needed > (parseInt(target.style.zIndex, 10) || 0)) {
		target.style.setProperty("z-index", String(needed), "important");
	}
}

function getExUiAnchor() {
	const uiNodes = [getBadgeEl(), getPanelHost(), getPanelFrame()].filter((el) => el && el.parentNode === document.body);
	if (uiNodes.length <= 1) return uiNodes[0] || null;
	return uiNodes.reduce((first, el) => (first.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING ? el : first));
}

function getEffectiveObjectFit(el, compStyle = window.getComputedStyle(el), svgFit = null) {
	if (!el) return "contain";
	if (el.tagName.toUpperCase() === "VIDEO" && getElData(el, _bgsrckey)) {
		const vFit = compStyle.objectFit || "contain";
		return vFit === "scale-down" || vFit === "none" ? "contain" : vFit;
	}
	if (getElData(el, _bgsrckey)) {
		const fit = svgFit || (isSvgImageElement(el) ? getSvgImageFit(el) : null);
		const bgSize = fit ? fit.size : (compStyle.backgroundSize || "").trim();
		if (bgSize === "100% 100%" && isSvgSource(el)) return "contain";
		return bgSize === "cover" ? "cover" : bgSize === "100% 100%" ? "fill" : "contain";
	}
	if (el.tagName.toUpperCase() !== "IMG") return "contain";
	const objFit = compStyle.objectFit || "fill";
	if (objFit === "fill") {
		if (isSvgSource(el)) return "contain";
		const posterVideo = findCoveringPosterVideo(el);
		if (posterVideo) {
			const vFit = window.getComputedStyle(posterVideo).objectFit || "contain";
			return vFit === "scale-down" || vFit === "none" ? "contain" : vFit;
		}
	}
	return objFit === "scale-down" || objFit === "none" ? "contain" : objFit;
}

function applyContainFit(el) {
	if (!el) return;
	if (!getElData(el, _srckey) && getElData(el, _bgsrckey) && el.tagName !== "VIDEO") {
		el.style.setProperty("background-size", "contain", "important");
		el.style.setProperty("background-position", "center", "important");
		el.style.setProperty("background-repeat", "no-repeat", "important");
	} else {
		el.style.setProperty("object-fit", "contain", "important");
		if (getElData(el, _srckey)) {
			el.style.setProperty("object-position", "center", "important");
		}
	}
}

function generateImgEx(size, keepCenter) {
	if (!_img_element || _img_element.tagName?.toUpperCase() === "CANVAS" || isBgTargetBlocked(_img_element)) return;
	ensureStylesLoaded();
	d("Create FloatImage", "");
	const prevScrollX = window.scrollX;
	const prevScrollY = window.scrollY;
	const exImgWrapper = ensureExImgWrapper();
	syncOwnTopLayer(false, true);
	raiseAboveHost(exImgWrapper, _img_element);

	const data = getElData(_img_element, _firstkey);
	const isBg = Boolean(getElData(_img_element, _bgsrckey));

	const isNativelyOverflowing =
		_singleImgPage &&
		(window.scrollX > 0 ||
			window.scrollY > 0 ||
			_img_element.clientWidth > window.innerWidth ||
			_img_element.clientHeight > window.innerHeight);

	if (_singleImgPage && !isNativelyOverflowing && !getFloatCopy(_img_element)) {
		if (_savedScrollPos === null) {
			_savedScrollPos = { x: window.scrollX, y: window.scrollY };
		}
		document.documentElement.style.setProperty("overflow", "hidden", "important");
		document.body.style.setProperty("overflow", "hidden", "important");
		window.scrollTo(0, 0);
	}

	if (!isBg && _img_element.tagName === "IMG") {
		const nat = getNaturalSize(_img_element, true);
		const objFit = getEffectiveObjectFit(_img_element);
		if (nat && objFit !== "cover" && objFit !== "fill") {
			size.h = size.w / (nat.w / nat.h);
		}
	}

	if (!getElData(_img_element, _srckey)) {
		registerSwitcherImage(_img_element);
	}

	if (!keepCenter && !getElData(_img_element, _srckey) && _img_element.isConnected) {
		const curRect = _img_element.classList.contains("fullscreen")
			? _img_element.getBoundingClientRect()
			: getRestRect(_img_element);
		if (curRect.width > 0 && curRect.height > 0) {
			const boxW = _img_element.offsetWidth || curRect.width;
			const boxH = _img_element.offsetHeight || curRect.height;
			const cBox = getRenderedContentBox(_img_element, boxW, boxH, isBg);
			data.sx = curRect.left + window.scrollX + curRect.width / 2 + cBox.offX - data.sw / 2;
			data.sy = curRect.top + window.scrollY + curRect.height / 2 + cBox.offY - data.sh / 2;
		}
	}

	const isVideoPoster = isBg && _img_element.tagName === "VIDEO";
	if (isVideoPoster) pauseHoverPosterVideo(_img_element);
	const prevCompStyle = window.getComputedStyle(_img_element);
	const prevSvgFit = isBg && isSvgImageElement(_img_element) ? getSvgImageFit(_img_element) : null;
	const prevObjFit = getEffectiveObjectFit(_img_element, prevCompStyle, prevSvgFit);
	const prevObjPos =
		prevObjFit === "cover"
			? (prevSvgFit ? prevSvgFit.pos : isBg && !isVideoPoster ? prevCompStyle.backgroundPosition : prevCompStyle.objectPosition) || "center"
			: "center";
	const curOpacPct = getOpacityPct(_img_element);
	const curBrightPct = getBrightnessPct(_img_element);
	const curFx = getFilterEffects(_img_element);
	const curPixel = isPixelMode(_img_element);
	const curFlipX = getElData(_img_element, _flipXkey) || 1;
	const curFlipY = getElData(_img_element, _flipYkey) || 1;
	const fixedOverlay = findFixedOverlayRoot(_img_element);

	setZoomNeutral(_img_element, false);
	if (isBg) {
		if (data?.origStyle && data.origStyle.backgroundImage === undefined) {
			data.origStyle.backgroundImage = _img_element.style.backgroundImage;
		}
		hideOverlappingBgDuplicates(_img_element);
		resetInlineStyles(_img_element, data ? data.origStyle : null, true);
		restoreFilterAndOpacity(_img_element);
		hideOriginalImmediate(_img_element, true);
		lockContainers(getElData(_img_element, _srckey) || _img_element);
	} else {
		hideHostSiblingOverlays(_img_element);
		resetInlineStyles(_img_element, data ? data.origStyle : null, true);
		restoreFilterAndOpacity(_img_element);
		hideOriginalImmediate(_img_element, false);
		lockContainers(getElData(_img_element, _srckey) || _img_element);
	}

	clearBorderStyles(_img_element);

	const rect = calcPos({ w: size.w, h: size.h }, true);
	const rot = normalizeRot(getElData(_img_element, _rotkey) || 0);
	let img = getFloatCopy(_img_element);

	if (!img) {
		img = document.createElement("img");
		if (data) data.floatEl = img;
		_floatingImgs.add(img);
		img.className = _zdImgCls;
		img.src = getStaticPreviewSrc(
			isVideoPoster
				? getElData(_img_element, _bgsrckey) || getVideoPosterUrl(_img_element)
				: _img_element.currentSrc || getElData(_img_element, _bgsrckey) || _img_element.getAttribute("src")
		);

		img.style.setProperty("position", "absolute", "important");
		img.style.setProperty("display", "block", "important");
		img.style.setProperty("object-fit", prevObjFit, "important");
		img.style.setProperty("object-position", prevObjPos, "important");
		img.style.setProperty("box-sizing", "border-box", "important");
		img.style.setProperty("margin", "0", "important");
		img.style.setProperty("padding", "0", "important");
		img.style.setProperty("border", "none", "important");
		img.style.setProperty("transition", "none", "important");
		img.style.setProperty("pointer-events", "auto", "important");

		["mouseover", "drag", "dragstart", "dragend"].forEach((evt) => {
			img.addEventListener(evt, (e) => e.preventDefault());
		});
		img.addEventListener("pointerdown", (e) => e.stopPropagation());
		img.addEventListener("load", () => {
			if (img === _img_element) syncPanelValues();
		});

		const al = _img_element.closest("a");
		if (al) {
			const pt = document.createElement("a");
			pt.style.cssText =
				"position: static !important; display: inline !important; pointer-events: none !important; margin: 0 !important; padding: 0 !important; border: none !important; transform: none !important;";
			pt.addEventListener("dragstart", (e) => e.preventDefault());
			pt.appendChild(img);
			exImgWrapper.appendChild(pt);
		} else {
			exImgWrapper.appendChild(img);
		}

		const galleryRoot = findGalleryRoot(_img_element);
		if (galleryRoot) setElData(img, _galleryRootkey, galleryRoot);
		const outerGalleryRoot = findOuterGalleryRoot(_img_element);
		if (outerGalleryRoot) setElData(img, _outerGalleryRootkey, outerGalleryRoot);
		if (fixedOverlay) setElData(img, _fixedOverlaykey, fixedOverlay);
		const topLayerRoot = findOpenTopLayerAncestor(_img_element);
		if (topLayerRoot) setElData(img, _topLayerRootkey, topLayerRoot);
		const swapSlot = findSwapSlotContainer(_img_element);
		if (swapSlot) setElData(img, _swapSlotkey, swapSlot);
		setElData(img, _origRectkey, getDocRect(_img_element));
		setElData(img, _srckey, _img_element);
		attachEvent(img);
		setZoom(img, { sx: data.sx, sy: data.sy, sw: data.sw, sh: data.sh });
		if (_img_element !== img || !img.isConnected) return;
		applyFilterAndOpacity(img, curOpacPct, curBrightPct, curFx);
		setPixelMode(img, curPixel);
		setElData(img, _flipXkey, curFlipX);
		setElData(img, _flipYkey, curFlipY);
		setImageRect({ w: rect.w, h: rect.h });
		imgRotate(rot);
		ensureFloatFrameObserver();
		syncFloatFrame(img);
		showZoomBadge();
	}

	if (!_singleImgPage && (window.scrollX !== prevScrollX || window.scrollY !== prevScrollY)) {
		window.scrollTo(prevScrollX, prevScrollY);
	}

	startExImgObserver();
	syncMaskedFloatDuplicates();
}

function clearImgEx(src_elem, size) {
	d("Delete FloatImage", "");
	const data = getElData(_img_element, _firstkey);
	const rot = normalizeRot(getElData(_img_element, _rotkey) || 0);
	const flipX = getElData(_img_element, _flipXkey) || 1;
	const flipY = getElData(_img_element, _flipYkey) || 1;
	const opac = getOpacityPct(_img_element);
	const bright = getBrightnessPct(_img_element);
	const fxState = getFilterEffects(_img_element);
	const pixel = isPixelMode(_img_element);
	const floatFit = getEffectiveObjectFit(_img_element);
	const pinShift = isPinned(_img_element) ? { x: window.scrollX, y: window.scrollY } : { x: 0, y: 0 };

	const isBg = Boolean(getElData(src_elem, _bgsrckey));
	if (isBg) {
		restoreSelfVisibility(src_elem);
		unlockContainers(src_elem);
	} else {
		restoreSelfVisibility(src_elem);
		restoreSiblingVisibilities(src_elem.closest(_imgHostContainerSel), src_elem);
		unlockContainers(src_elem);

		if (_singleImgPage && !getSrcViewImg()) {
			document.documentElement.style.removeProperty("overflow");
			document.body.style.removeProperty("overflow");
			if (_savedScrollPos !== null) {
				window.scrollTo(_savedScrollPos.x, _savedScrollPos.y);
				_savedScrollPos = null;
			}
		}
	}

	applyFilterAndOpacity(src_elem, opac, bright, fxState);
	setPixelMode(src_elem, pixel);

	clearBorderStyles(src_elem);

	const floatImg = _img_element;
	destroyFloatFrame(floatImg);
	const pnt = floatImg.closest("a");
	if (pnt && pnt.parentNode === getExImgWrapper()) {
		pnt.remove();
	} else {
		floatImg.remove();
	}

	const origFirstData = getElData(src_elem, _firstkey);
	if (origFirstData && origFirstData.floatEl === floatImg) origFirstData.floatEl = null;
	_modifiedElements.delete(floatImg);
	elementDataMap.delete(floatImg);

	const isSrcInActiveSlide = isImageShownInViewport(src_elem, true);

	let sourceFullyReset = false;
	if (!size && !isSrcInActiveSlide) {
		sourceFullyReset = true;
		const srcData = getElData(src_elem, _firstkey);
		resetInlineStyles(src_elem, srcData ? srcData.origStyle : null, true);
		restoreFilterAndOpacity(src_elem);
		restoreSelfVisibility(src_elem);
		unlockContainers(src_elem);
		_modifiedElements.delete(src_elem);
		elementDataMap.delete(src_elem);
		_galleryBaseline.delete(src_elem);
		_img_element = null;
		_current_element = null;
	} else {
		const baseSx = data.origSx !== undefined ? data.origSx : data.sx + pinShift.x;
		const baseSy = data.origSy !== undefined ? data.origSy : data.sy + pinShift.y;
		setZoom(src_elem, { sx: baseSx, sy: baseSy, sw: data.sw, sh: data.sh }, !size);
		setElData(src_elem, _flipXkey, flipX);
		setElData(src_elem, _flipYkey, flipY);
		setImageRect(size);
		if (size && floatFit === "contain" && getEffectiveObjectFit(src_elem) !== "contain") {
			applyContainFit(src_elem);
		}
		imgRotate(rot);
		if (!size && !isElementModified(src_elem)) {
			restoreElementZIndex(src_elem);
			unlockContainers(src_elem);
			_galleryBaseline.delete(src_elem);
		}
		if (size) showZoomBadge();
	}

	const exWrapper = getExImgWrapper();
	if (!exWrapper || exWrapper.children.length === 0) {
		cleanupEmptyExImgWrapper();
		stopExImgObserver();
	} else {
		syncMaskedFloatDuplicates();
	}
	return sourceFullyReset;
}

function checkSingleImgActivation(element, curW, curH) {
	if (!isOwnSrcView(element)) return;

	const data = getElData(element, _firstkey);
	if (!data) return;

	clearBorderStyles(element);

	if (!isElementModified(element) && Math.abs(curW - data.sw) < 2 && Math.abs(curH - data.sh) < 2) {
		setSrcViewIdleCursor(element, data.sw, data.sh);
		_floatingImgs.delete(element);
		element.classList.remove(_zdImgCls);
	} else {
		element.style.setProperty("cursor", "grab", "important");
		_floatingImgs.add(element);
		element.classList.add(_zdImgCls);
		if (_img_element !== element) {
			setZoom(element, null, true);
		}
	}
}

function createsStackingContext(el, cs = window.getComputedStyle(el)) {
	if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return true;
	if (cs.position === "fixed" || cs.position === "sticky") return true;
	const z = parseInt(cs.zIndex, 10);
	if (!isNaN(z)) {
		if (cs.position !== "static") return true;
		const pDisp = el.parentElement ? window.getComputedStyle(el.parentElement).display : "";
		if (pDisp.includes("flex") || pDisp.includes("grid")) return true;
	}
	return (
		parseFloat(cs.opacity) < 1 ||
		(cs.transform && cs.transform !== "none") ||
		(cs.perspective && cs.perspective !== "none") ||
		(cs.filter && cs.filter !== "none") ||
		(cs.clipPath && cs.clipPath !== "none") ||
		cs.isolation === "isolate" ||
		(cs.mixBlendMode && cs.mixBlendMode !== "normal") ||
		/\b(?:layout|paint|strict|content)\b/.test(cs.contain || "")
	);
}

function getInlineZIndexCap(img, maxZ) {
	const imgCs = window.getComputedStyle(img);
	const data = getElData(img, _firstkey);
	let origZ = data?.origZIndex;
	if (origZ === undefined) {
		origZ = parseInt(imgCs.zIndex, 10);
	}
	if (Number.isFinite(origZ) && (origZ < 0 || origZ >= maxZ)) return 0;

	const isFixed = imgCs.position === "fixed";
	const isAbs = imgCs.position === "absolute";
	const offsetParent = isAbs ? img.offsetParent : null;
	let soleInAncestors = true;
	const ancestors = [];
	for (let cur = img, anc = img.parentElement; anc && anc !== document.body && anc !== document.documentElement; cur = anc, anc = anc.parentElement) {
		const ancCs = window.getComputedStyle(anc);
		if (createsStackingContext(anc, ancCs)) break;
		ancestors.push(anc);
		if (soleInAncestors) {
			for (const ch of anc.children) {
				if (ch !== cur && !isOwnElement(ch)) {
					soleInAncestors = false;
					break;
				}
			}
		}
		const clipsBoth = isClippingOverflow(ancCs.overflowX) && isClippingOverflow(ancCs.overflowY);
		const clipsImg = clipsBoth && !isFixed && (!isAbs || (offsetParent && (anc === offsetParent || anc.contains(offsetParent))));
		if (soleInAncestors && clipsImg) return 0;
	}
	if (!ancestors.length) return maxZ;

	const imgRect = getVisibleRect(img) || img.getBoundingClientRect();
	if (imgRect.width < 20 || imgRect.height < 20) return maxZ;
	const imgGallery = findGalleryRoot(img);
	const navHostParent =
		imgGallery?.parentElement?.matches?.(_galleryRootSel) && !imgGallery.parentElement.matches(_modalGalleryRootSel)
			? imgGallery.parentElement.parentElement
			: imgGallery?.parentElement;
	const minW = imgRect.width * 0.8;
	const minH = imgRect.height * 0.8;
	let cap = maxZ;

	const inspectLayer = (node, sibBefore, depth) => {
		if (!node || node.nodeType !== 1 || isOwnElement(node) || isOwnFloating(node) || cap <= 0) return;
		const cs = window.getComputedStyle(node);
		if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) return;
		const r = node.getBoundingClientRect();
		const overlaps = r.width >= minW && r.height >= minH && rectsOverlap(r, imgRect);
		const isSC = createsStackingContext(node, cs);
		const z = parseInt(cs.zIndex, 10);

		let isNavLayer = false;
		const inSameGallery = Boolean(imgGallery && composedContains(imgGallery, node));
		const besideGallery = Boolean(!inSameGallery && navHostParent && composedContains(navHostParent, node));
		if ((inSameGallery || besideGallery) && (isSC || !isNaN(z) || cs.position !== "static")) {
			const effZ = isNaN(z) ? 0 : z;
			if (effZ >= 0 && effZ <= cap) {
				const isOwnGalleryNav = (cand) => {
					if (!isSliderNavControl(cand)) return false;
					if (inSameGallery) return findGalleryRoot(cand) === imgGallery;
					const navRoot = findGalleryRoot(cand);
					return cand.matches(_sliderNavStrictSel) && (!navRoot || composedContains(navRoot, imgGallery));
				};
				if (isOwnGalleryNav(node)) {
					isNavLayer = true;
				} else if (node.querySelectorAll) {
					for (const navBtn of node.querySelectorAll(_sliderNavSel)) {
						if (isOwnGalleryNav(navBtn)) {
							isNavLayer = true;
							break;
						}
					}
				}
				if (isNavLayer) {
					cap = Math.min(cap, sibBefore ? effZ - 1 : effZ);
				}
			}
		}

		if (!isNavLayer && overlaps && (isSC || !isNaN(z))) {
			const effZ = isNaN(z) ? 0 : z;
			if (effZ >= 0 && effZ <= cap) {
				const isCoveringLayer = Boolean(node.querySelector?.("img, canvas, video")) || isOpaqueCover(node, imgRect);
				if (isCoveringLayer) {
					cap = Math.min(cap, sibBefore ? effZ - 1 : effZ);
				}
			}
		}
		if (cap <= 0 || isSC || depth >= 2) return;
		if (!overlaps && isClippingOverflow(cs.overflowX) && isClippingOverflow(cs.overflowY)) return;
		for (const child of node.children) {
			inspectLayer(child, sibBefore, depth + 1);
			if (cap <= 0) return;
		}
	};

	for (const anc of ancestors) {
		const parent = anc.parentElement;
		if (!parent || parent === document.documentElement) break;
		let seenAnc = false;
		for (const sib of parent.children) {
			if (sib === anc) {
				seenAnc = true;
				continue;
			}
			inspectLayer(sib, !seenAnc, 0);
			if (cap <= 0) return 0;
		}
	}
	return cap;
}

function ensureElevatedZIndex(el) {
	if (!el) return;
	touchModified(el);

	const isFloating = Boolean(getElData(el, _srckey)) || isOwnSrcView(el);

	if (isFloating) {
		bringFloatingToFront(el);
		return;
	}

	const inlineImages = Array.from(_modifiedElements).filter((item) => {
		return (
			item &&
			item.isConnected &&
			!getElData(item, _srckey) &&
			!isOwnSrcView(item) &&
			!isInsideVideoPlayer(item)
		);
	});

	const maxZ = 5;
	const count = inlineImages.length;
	inlineImages.forEach((img, index) => {
		const cap = getInlineZIndexCap(img, maxZ);
		if (cap < 1) {
			if (img.style.getPropertyPriority("z-index") === "important") restoreElementZIndex(img);
			return;
		}
		const zVal = Math.min(cap, Math.max(1, maxZ - (count - 1 - index)));
		img.style.setProperty("z-index", String(zVal), "important");
	});
}

function bringFloatingToFront(el) {
	const exImgWrapper = getExImgWrapper();
	if (exImgWrapper && exImgWrapper.contains(el)) {
		const aWrap = el.closest("a");
		const targetNode = aWrap && aWrap.parentElement === exImgWrapper ? aWrap : el;
		const last = exImgWrapper.lastElementChild;
		const isInFront = last === targetNode || (last?.classList.contains(_floatFrameCls) && last.previousElementSibling === targetNode);
		if (targetNode.parentElement === exImgWrapper && !isInFront) {
			exImgWrapper.appendChild(targetNode);
		}
	}
}

function isPlaceholderImg(img) {
	const src = img.currentSrc || img.getAttribute("src") || "";
	return !src || src.startsWith("data:") || (img.naturalWidth > 0 && img.naturalWidth <= 2);
}

function toHiResUrl(raw) {
	const url = ZDShared.parseSafeHttpUrl(raw, document.baseURI, location.href);
	return url && ZDShared.hasImageExtension(url) ? url.href : null;
}

function applyHiResUrlRules(u) {
	for (const rule of _hiResUrlRules) {
		if (rule.hosts.includes(u.hostname) && rule.path.test(u.pathname)) return u.pathname.replace(rule.path, rule.to);
	}
	return null;
}

function getPlatformHiResUrl(raw) {
	const u = ZDShared.parseSafeHttpUrl(raw, document.baseURI, location.href);
	if (!u) return null;

	const ruled = applyHiResUrlRules(u);
	if (ruled) return ruled;
	if (u.hostname !== "pbs.twimg.com") return null;
	if (u.pathname.startsWith("/media/")) {
		if (u.searchParams.get("name") === "orig") return null;
		u.searchParams.set("name", "orig");
		return u.href;
	}
	if (u.pathname.startsWith("/profile_images/")) {
		const p = u.pathname.replace(/_(?:normal|bigger|mini|reasonably_small|x96|\d+x\d+)(\.\w+)$/i, "_400x400$1");
		return p !== u.pathname ? u.origin + p : null;
	}
	if (u.pathname.startsWith("/profile_banners/")) {
		const m = u.pathname.match(/^(\/profile_banners\/[^/]+\/[^/]+)(?:\/([^/]+))?\/?$/);
		if (!m || m[2] === "1500x500") return null;
		const dim = m[2]?.match(/^(\d+)x\d+$/);
		if (dim && Number(dim[1]) >= 1500) return null;
		return `${u.origin}${m[1]}/1500x500`;
	}
	return null;
}

function findHiResUrl(srcEl) {
	const current = srcEl.currentSrc || srcEl.src || "";
	const attrs = isPlaceholderImg(srcEl) ? [..._hiResDataAttrs, ..._hiResLazyAttrs] : _hiResDataAttrs;

	for (const attr of attrs) {
		const url = toHiResUrl(srcEl.getAttribute(attr));
		if (url && url !== current) return url;
	}

	const anchor = srcEl.closest("a[href]");
	const linkUrl = anchor ? toHiResUrl(anchor.getAttribute("href")) : null;
	if (linkUrl && linkUrl !== current) return linkUrl;

	return getPlatformHiResUrl(current);
}

const _srcsetState = new WeakMap();

function parseSrcsetW(srcset, baseUri) {
	const out = [];
	const str = String(srcset || "");
	let i = 0;
	while (i < str.length) {
		while (i < str.length && (str[i] === "," || /\s/.test(str[i]))) i++;
		if (i >= str.length) break;

		const urlStart = i;
		while (i < str.length && !/\s/.test(str[i])) i++;
		const rawUrl = str.slice(urlStart, i);
		if (rawUrl.endsWith(",")) continue;

		const descStart = i;
		let inParens = false;
		while (i < str.length) {
			const ch = str[i];
			if (ch === "(") inParens = true;
			else if (ch === ")") inParens = false;
			else if (ch === "," && !inParens) break;
			i++;
		}
		const m = str.slice(descStart, i).trim().match(/^(\d+)w$/);
		if (!m) continue;

		const w = Number(m[1]);
		const url = ZDShared.parseSafeHttpUrl(rawUrl, baseUri, location.href);
		if (url && w > 0) out.push({ url: url.href, w });
	}
	return out.sort((a, b) => a.w - b.w);
}

function maybeUpgradeSrcset(floatImg, width) {
	if (!floatImg || floatImg.getAttribute(_hiResStateAttr) === "done") return;

	const srcEl = getElData(floatImg, _srckey);
	if (!srcEl || srcEl.tagName !== "IMG" || !srcEl.srcset || getElData(srcEl, _bgsrckey)) return;

	let state = _srcsetState.get(floatImg);
	if (state === undefined) {
		const cands = parseSrcsetW(srcEl.srcset, srcEl.baseURI || document.baseURI);
		if (!cands.length) {
			_srcsetState.set(floatImg, null);
			return;
		}
		const curUrl = floatImg.currentSrc || floatImg.src;
		const curCand = cands.find((c) => c.url === curUrl);
		state = { cands, loadedW: curCand ? curCand.w : 0, pendingW: 0, failed: new Set(), upgraded: false };
		_srcsetState.set(floatImg, state);
	}
	if (!state) return;

	const data = getElData(floatImg, _firstkey);
	if (data && width <= data.sw) return;

	const curNatW = floatImg.naturalWidth || 0;
	const currentW = Math.max(state.loadedW, curNatW);
	if (!currentW) return;

	const neededW = Math.ceil(width);
	if (neededW <= currentW) return;

	const available = state.cands.filter((c) => !state.failed.has(c.url));
	const target = available.find((c) => c.w >= neededW) || available[available.length - 1];
	if (!target || target.w <= currentW || target.w <= state.pendingW) return;

	if (target.url === (floatImg.currentSrc || floatImg.src)) {
		state.loadedW = Math.max(state.loadedW, target.w);
		return;
	}

	state.pendingW = target.w;
	const curRatio = curNatW > 2 && floatImg.naturalHeight > 0 ? curNatW / floatImg.naturalHeight : 0;
	const probe = new Image();

	const swapIn = () => {
		if (state.pendingW === target.w) state.pendingW = 0;
		if (!floatImg.isConnected || floatImg.getAttribute(_hiResStateAttr) === "done" || target.w <= state.loadedW) return;

		const liveW = floatImg.naturalWidth || 0;
		const isLarger = probe.naturalWidth > Math.max(liveW, 2) && probe.naturalHeight > 0;
		const ratio = probe.naturalWidth / probe.naturalHeight;
		const sameShape = !curRatio || Math.abs(ratio - curRatio) / curRatio <= 0.03;

		if (!isLarger || !sameShape) {
			if (!isLarger && probe.naturalWidth > 0 && probe.naturalWidth < target.w) {
				state.cands.forEach((c) => {
					if (c.w >= target.w) state.failed.add(c.url);
				});
			} else {
				state.failed.add(target.url);
			}
			return;
		}

		floatImg.src = probe.src;
		state.loadedW = Math.max(state.loadedW, target.w);
		state.upgraded = true;
		d("Srcset upgrade", `${target.w}w -> ${probe.src}`);
		if (floatImg === _img_element) syncPanelValues();
	};

	probe.onload = () => {
		const decoded = typeof probe.decode === "function" ? probe.decode() : Promise.resolve();
		decoded.catch(() => {}).then(swapIn);
	};
	probe.onerror = () => {
		if (state.pendingW === target.w) state.pendingW = 0;
		state.failed.add(target.url);
	};
	probe.src = target.url;
}

function maybeUpgradeHiRes(floatImg) {
	if (!_zoom_hiResUpgrade || !floatImg || floatImg.hasAttribute(_hiResStateAttr)) return;

	const srcEl = getElData(floatImg, _srckey);
	if (!srcEl) return;

	const bgUrl = getElData(srcEl, _bgsrckey);
	if (!bgUrl && srcEl.tagName !== "IMG") return;
	if (isSvgSource(floatImg) || isSvgSource(srcEl)) return;

	const size = getElData(floatImg, _sizekey);
	if (!size) return;

	const bgSize = bgUrl ? getElData(srcEl, _bgsizekey) || getNaturalSize(floatImg) : null;
	if (!bgUrl && (srcEl.srcset || srcEl.parentElement?.tagName === "PICTURE") && !floatImg.naturalWidth) return;
	const useFloatNat = !bgUrl && floatImg.naturalWidth > 0 && floatImg.naturalHeight > 0;
	const natW = bgUrl ? (bgSize ? bgSize.w : 0) : useFloatNat ? floatImg.naturalWidth : srcEl.naturalWidth;
	const natH = bgUrl ? (bgSize ? bgSize.h : 0) : useFloatNat ? floatImg.naturalHeight : srcEl.naturalHeight;
	if (bgUrl && !natW) return;
	if (natW > 2 && Math.ceil(size.w) <= natW) return;

	const url = bgUrl ? getPlatformHiResUrl(bgUrl) : findHiResUrl(srcEl);
	if (!url) {
		floatImg.setAttribute(_hiResStateAttr, "none");
		return;
	}

	floatImg.setAttribute(_hiResStateAttr, "loading");
	const thumbRatio = natW > 2 && natH > 0 ? natW / natH : 0;
	const probe = new Image();

	const swapIn = () => {
		const isCurrent = floatImg.isConnected && floatImg.getAttribute(_hiResStateAttr) === "loading";
		const isLarger = probe.naturalWidth > Math.max(natW, floatImg.naturalWidth || 0, 2) && probe.naturalHeight > 0;
		const ratio = probe.naturalWidth / probe.naturalHeight;
		const sameShape = !thumbRatio || Math.abs(ratio - thumbRatio) / thumbRatio <= 0.03;

		if (!isCurrent) return;
		if (!isLarger || !sameShape) {
			floatImg.setAttribute(_hiResStateAttr, "failed");
			return;
		}

		floatImg.src = probe.src;
		floatImg.addEventListener(
			"load",
			() => {
				if (!floatImg.isConnected || floatImg.naturalWidth === probe.naturalWidth) return;
				floatImg.removeAttribute("src");
				floatImg.src = probe.src;
			},
			{ once: true }
		);
		floatImg.setAttribute(_hiResAttr, probe.src);
		floatImg.setAttribute(_hiResStateAttr, "done");
		d("HiRes upgrade", probe.src);
		if (floatImg === _img_element) syncPanelValues();
	};

	probe.onload = () => {
		const decoded = typeof probe.decode === "function" ? probe.decode() : Promise.resolve();
		decoded.catch(() => {}).then(swapIn);
	};
	probe.onerror = () => {
		if (floatImg.isConnected) floatImg.setAttribute(_hiResStateAttr, "failed");
	};
	probe.src = url;
}

function setCssBoxSize(element, cssW, cssH) {
	element.style.setProperty("width", `${cssW}px`, "important");
	element.style.setProperty("height", `${cssH}px`, "important");
	element.style.setProperty("min-width", `${cssW}px`, "important");
	element.style.setProperty("min-height", `${cssH}px`, "important");
}

function getLiveCenterAnchor(element, data) {
	const parent = element.offsetParent;
	if (!data || !element.isConnected || !parent || parent === document.body || parent === document.documentElement) return null;
	if (window.getComputedStyle(element).position !== "absolute" || hasRotationTransform(parent)) return null;

	const useX = data.txPct === -50 && !data.origStyle?.left && !element.style.getPropertyValue("left");
	const useY = data.tyPct === -50 && !data.origStyle?.top && !element.style.getPropertyValue("top");
	if (!useX && !useY) return null;

	const r = element.getBoundingClientRect();
	const p = parent.getBoundingClientRect();
	if (r.width === 0 || r.height === 0 || p.width === 0 || p.height === 0 || parent.offsetWidth === 0 || parent.offsetHeight === 0) {
		return null;
	}

	const scaleX = p.width / parent.offsetWidth;
	const scaleY = p.height / parent.offsetHeight;
	return {
		left: useX ? (r.left + r.width / 2 - p.left) / scaleX - parent.clientLeft + parent.scrollLeft : undefined,
		top: useY ? (r.top + r.height / 2 - p.top) / scaleY - parent.clientTop + parent.scrollTop : undefined
	};
}

function applyInlineCenterAnchor(element, data, liveAnchor, boxW = data?.boxW, boxH = data?.boxH) {
	const compPos = window.getComputedStyle(element).position;
	const isAbsOrFixed = compPos === "absolute" || compPos === "fixed";
	const isTxCentered = isAbsOrFixed && Math.abs(data.txPct) === 50;
	const isTyCentered = isAbsOrFixed && Math.abs(data.tyPct) === 50;

	if (isTxCentered && !data.origStyle?.left) {
		if (liveAnchor?.left !== undefined) {
			if (Math.abs(liveAnchor.left - data.boxLeft) >= 0.5) {
				d("Anchor boxLeft refreshed", `${data.boxLeft} -> ${liveAnchor.left}`, "warn");
			}
			data.boxLeft = liveAnchor.left;
		}
		const anchorLeft = data.txPct < 0 ? data.boxLeft : data.boxLeft + data.boxW - (boxW ?? data.boxW);
		element.style.setProperty("left", `${anchorLeft}px`, "important");
	}
	if (isTyCentered && !data.origStyle?.top) {
		if (liveAnchor?.top !== undefined) {
			if (Math.abs(liveAnchor.top - data.boxTop) >= 0.5) {
				d("Anchor boxTop refreshed", `${data.boxTop} -> ${liveAnchor.top}`, "warn");
			}
			data.boxTop = liveAnchor.top;
		}
		const anchorTop = data.tyPct < 0 ? data.boxTop : data.boxTop + data.boxH - (boxH ?? data.boxH);
		element.style.setProperty("top", `${anchorTop}px`, "important");
	}
	return { isAbsOrFixed, isTxCentered, isTyCentered };
}

function captureComputedMargins(style) {
	return {
		t: parseFloat(style.marginTop) || 0,
		r: parseFloat(style.marginRight) || 0,
		b: parseFloat(style.marginBottom) || 0,
		l: parseFloat(style.marginLeft) || 0
	};
}

function shouldPreserveInlineFootprint(el) {
	const parent = el?.parentElement;
	if (!parent || parent === document.body || parent === document.documentElement) return false;
	const pCs = window.getComputedStyle(parent);
	if (pCs.display !== "flex" && pCs.display !== "inline-flex") {
		if (pCs.display === "inline") return false;
		const gp = parent.parentElement;
		const gpDisp = gp ? window.getComputedStyle(gp).display : "";
		const parentPreventsCollapse =
			gpDisp.includes("flex") ||
			gpDisp.includes("grid") ||
			pCs.display === "inline-block" ||
			pCs.display === "flow-root" ||
			pCs.position === "absolute" ||
			pCs.position === "fixed" ||
			isClippingOverflow(pCs.overflowY) ||
			(parseFloat(pCs.paddingTop) || 0) > 0 ||
			(parseFloat(pCs.borderTopWidth) || 0) > 0;
		if (!parentPreventsCollapse) return false;
		if (parent.tagName === "PICTURE" && (gpDisp.includes("flex") || gpDisp.includes("grid"))) return true;
		if (el.closest?.(_nativeZoomHostSel) || findCoveringPosterVideo(el) || isInsideVideoPlayer(el)) return true;
		const live = getLiveScale(el);
		return Math.abs(live.x - 1) > 0.01 || Math.abs(live.y - 1) > 0.01;
	}

	for (const ch of parent.children) {
		if (ch === el || isOwnElement(ch)) continue;
		const cCs = window.getComputedStyle(ch);
		if (cCs.display === "none" || cCs.position === "absolute" || cCs.position === "fixed") continue;
		const r = ch.getBoundingClientRect();
		if (r.width > 0 || r.height > 0) return true;
	}

	const jc = pCs.justifyContent || "";
	if (jc && jc !== "normal" && jc !== "center" && jc !== "stretch") return true;

	for (let anc = parent, i = 0; i < 4 && anc && anc !== document.body && anc !== document.documentElement; i++, anc = anc.parentElement) {
		const aCs = anc === parent ? pCs : window.getComputedStyle(anc);
		if ((aCs.display === "flex" || aCs.display === "inline-flex") && (aCs.flexWrap === "wrap" || aCs.flexWrap === "wrap-reverse")) {
			return true;
		}
	}
	return false;
}

function applyInlineFootprintMargins(element, data, cssW, cssH) {
	const cs = window.getComputedStyle(element);
	const extraW =
		cs.boxSizing === "border-box"
			? 0
			: (parseFloat(cs.paddingLeft) || 0) +
				(parseFloat(cs.paddingRight) || 0) +
				(parseFloat(cs.borderLeftWidth) || 0) +
				(parseFloat(cs.borderRightWidth) || 0);
	const extraH =
		cs.boxSizing === "border-box"
			? 0
			: (parseFloat(cs.paddingTop) || 0) +
				(parseFloat(cs.paddingBottom) || 0) +
				(parseFloat(cs.borderTopWidth) || 0) +
				(parseFloat(cs.borderBottomWidth) || 0);
	const om = data.origMargin || { t: 0, r: 0, b: 0, l: 0 };
	const dx = (data.boxW - (cssW + extraW)) / 2;
	const dy = (data.boxH - (cssH + extraH)) / 2;
	element.style.setProperty("margin-top", `${om.t + dy}px`, "important");
	element.style.setProperty("margin-right", `${om.r + dx}px`, "important");
	element.style.setProperty("margin-bottom", `${om.b + dy}px`, "important");
	element.style.setProperty("margin-left", `${om.l + dx}px`, "important");
}

function setImageRect(size, element = _img_element, targetCenter = null) {
	if (!element) return;
	if (size) ensureStylesLoaded();
	const data = getElData(element, _firstkey);

	if (size && !getElData(element, _srckey) && !element.classList.contains("zdImgCls_animated")) suspendPageTransition(element);

	if (!size && !getElData(element, _srckey)) {
		const noRotOrFlip =
			(getElData(element, _rotkey) || 0) === 0 &&
			(getElData(element, _flipXkey) || 1) === 1 &&
			(getElData(element, _flipYkey) || 1) === 1;
		const hadZoomNeutral = element.hasAttribute("data-zd-zoom-neutral");
		if (noRotOrFlip) {
			setZoomNeutral(element, false);
			element.removeAttribute("data-zd-origin-lock");
			element.style.removeProperty("--zd-neutral-transform");
		}
		unlockContainers(element);
		if (hadZoomNeutral && noRotOrFlip) {
			const oldTrans = captureInlineTransition(element);
			element.style.setProperty("transition", "none", "important");
			element.style.removeProperty("transform");
			if (data?.origStyle?.transform) element.style.transform = data.origStyle.transform;
			resetInlineStyles(element, data ? data.origStyle : null, false);
			if (element.isConnected) element.getBoundingClientRect();
			restoreInlineTransition(element, oldTrans);
		} else {
			resetInlineStyles(element, data ? data.origStyle : null, false);
		}
		if (noRotOrFlip) {
			restoreSiblingVisibilities(element.closest(_imgHostContainerSel), element);
		}
		if (!data) return;

		if (data.origSx !== undefined) {
			data.sx = data.origSx;
			data.sy = data.origSy;
		}

		if (((_singleImgPage && !_zoom_ivpDrag) || element.classList.contains("fullscreen")) && element.tagName === "IMG") {
			const rect = element.getBoundingClientRect();
			if (rect.width > 0 && rect.height > 0) {
				const isBg = Boolean(getElData(element, _bgsrckey));
				const adjusted = adjustSizeToNaturalAspectRatio(element, rect.width, rect.height, isBg);
				data.sw = adjusted.w;
				data.sh = adjusted.h;
				data.sx = rect.left + window.scrollX + rect.width / 2 + adjusted.offX - adjusted.w / 2;
				data.sy = rect.top + window.scrollY + rect.height / 2 + adjusted.offY - adjusted.h / 2;
			}
		}

		if (isOwnSrcView(element)) {
			const winW = window.innerWidth;
			const winH = window.innerHeight;
			const newFit = calcLimit(element.naturalWidth || data.sw, element.naturalHeight || data.sh, winW, winH);

			data.sw = newFit.w;
			data.sh = newFit.h;
			const nLeft = window.scrollX + (winW - newFit.w) / 2;
			const nTop = window.scrollY + (winH - newFit.h) / 2;

			element.style.setProperty("width", `${newFit.w}px`, "important");
			element.style.setProperty("height", `${newFit.h}px`, "important");
			element.style.setProperty("min-width", `${newFit.w}px`, "important");
			element.style.setProperty("min-height", `${newFit.h}px`, "important");
			element.style.setProperty("left", `${nLeft}px`, "important");
			element.style.setProperty("top", `${nTop}px`, "important");

			data.sx = nLeft;
			data.sy = nTop;

			setSrcViewIdleCursor(element, newFit.w, newFit.h);
			_floatingImgs.delete(element);
			element.classList.remove(_zdImgCls);
			clearBorderStyles(element);
		}

		setElData(element, _sizekey, { w: data.sw, h: data.sh });
		d("ImageSize Reset", `${data.sw}, ${data.sh}`);

		if (element === _img_element) syncPanelValues();
		return;
	}

	if (!data) return;

	const isPageHoverZoom = Boolean(size && !getElData(element, _srckey) && hasInPlaceHoverZoom(element));
	const liveAnchor = size && !getElData(element, _srckey) ? getLiveCenterAnchor(element, data) : null;
	const rect = size ? calcPos({ w: size.w, h: size.h }, false, targetCenter) : { x: data.sx, y: data.sy, w: data.sw, h: data.sh };

	if (size) {
		hideHostSiblingOverlays(element);
		lockContainers(getElData(element, _srckey) || element);
	} else if (!getElData(element, _srckey)) {
		restoreSiblingVisibilities(element.closest(_imgHostContainerSel), element);
	}

	ensureElevatedZIndex(element);

	const isSinglePageImg = isOwnSrcView(element);
	const isFloating = Boolean(getElData(element, _srckey));
	if (isFloating || isSinglePageImg) {
		element.style.setProperty("left", `${rect.x}px`, "important");
		element.style.setProperty("top", `${rect.y}px`, "important");
	}

	const live = isFloating || isSinglePageImg ? { x: 1, y: 1 } : getLiveScale(element);
	data.scaleX = live.x;
	data.scaleY = live.y;
	setCssBoxSize(element, rect.w / live.x, rect.h / live.y);
	element.style.setProperty("max-width", "none", "important");
	element.style.setProperty("max-height", "none", "important");
	element.style.setProperty("flex-shrink", "0", "important");
	element.style.setProperty("contain", "none", "important");
	if (!isFloating) element.setAttribute("data-zd-origin-lock", "");
	element.style.setProperty("transform-origin", "50% 50%", "important");

	setElData(element, _sizekey, { w: rect.w, h: rect.h });
	d("ImageSize", `${rect.w}, ${rect.h}`);

	if (!getElData(element, _srckey)) {
		const isBg = Boolean(getElData(element, _bgsrckey));
		const inlineFit = getEffectiveObjectFit(element);
		const { isAbsOrFixed, isTxCentered, isTyCentered } = applyInlineCenterAnchor(
			element,
			data,
			liveAnchor,
			rect.w / live.x,
			rect.h / live.y
		);

		if (!isBg && inlineFit !== "cover" && inlineFit !== "fill") {
			element.style.setProperty("object-fit", "contain", "important");
		}
		const canPreserveFootprint =
			!isSinglePageImg && !isAbsOrFixed && !isTxCentered && !isTyCentered && data.boxW > 0 && data.boxH > 0;
		if (canPreserveFootprint && data.preserveFootprint === undefined) {
			data.preserveFootprint = shouldPreserveInlineFootprint(element);
		}
		if (canPreserveFootprint && data.preserveFootprint) {
			applyInlineFootprintMargins(element, data, rect.w / live.x, rect.h / live.y);
		} else {
			element.style.setProperty("margin", isSinglePageImg || isTxCentered || isTyCentered ? "0" : "auto", "important");
			if (!isTxCentered) element.style.setProperty("justify-self", "center", "important");
			if (!isTyCentered) element.style.setProperty("align-self", "center", "important");
		}

		if (isBg && inlineFit !== "cover" && inlineFit !== "fill") {
			element.style.setProperty("background-size", "contain", "important");
			element.style.setProperty("background-position", "center", "important");
			element.style.setProperty("background-repeat", "no-repeat", "important");
		}
		if (
			isAbsOrFixed &&
			!isSinglePageImg &&
			data.boxW !== undefined &&
			(isBg || (!isTxCentered && !isTyCentered && (Boolean(findCoveringPosterVideo(element)) || isInsideVideoPlayer(element))))
		) {
			const newLeft = data.boxLeft + (data.boxW - rect.w / live.x) / 2;
			const newTop = data.boxTop + (data.boxH - rect.h / live.y) / 2;
			element.style.setProperty("left", `${newLeft}px`, "important");
			element.style.setProperty("top", `${newTop}px`, "important");
			element.style.setProperty("margin", "0", "important");
			element.style.setProperty("justify-self", "start", "important");
			element.style.setProperty("align-self", "start", "important");
		}

		if (isPageHoverZoom) {
			setZoomNeutral(element, true);
			if (
				(getElData(element, _rotkey) || 0) === 0 &&
				(getElData(element, _flipXkey) || 1) === 1 &&
				(getElData(element, _flipYkey) || 1) === 1
			) {
				element.style.removeProperty("--zd-neutral-transform");
				element.style.setProperty("transform", "none", "important");
				element.style.setProperty("scale", "none", "important");
			}
		}

		if (isElementModified(element)) {
			element.style.setProperty("cursor", "default", "important");
		} else {
			element.style.removeProperty("cursor");
		}
	}

	if (isPinned(element)) keepPinnedVisible(element);

	if (isSinglePageImg) {
		checkSingleImgActivation(element, rect.w, rect.h);
	}
	if (element === _img_element) {
		syncPanelValues();
	}
	if (getElData(element, _srckey)) {
		maybeUpgradeSrcset(element, rect.w);
		maybeUpgradeHiRes(element);
	}
}

function canComposeTransform(element, data) {
	if (!data || getElData(element, _srckey) || !hasRestWrapper(element) || hasInPlaceHoverZoom(element)) return false;
	if (data.origStyle?.transform && data.origStyle.transform !== "none") return false;
	if (data.txPct !== 0 || data.tyPct !== 0) return false;
	if (data.origMatrix && data.origMatrix !== "none") {
		try {
			const matrix = new DOMMatrix(data.origMatrix);
			if (Math.abs(matrix.b) > _restRectEps || Math.abs(matrix.c) > _restRectEps) return false;
			if (Math.abs(matrix.e) > 0.5 || Math.abs(matrix.f) > 0.5) return false;
		} catch (e) {
			return false;
		}
	}
	return true;
}

function imgRotate(rot, element = _img_element) {
	if (!element) return;
	if (rot !== 0) ensureStylesLoaded();
	const isFullscreen = element.classList.contains("fullscreen");
	if (
		((_singleImgPage && !isOwnSrcView(element)) || isFullscreen || isSvgImageElement(element) || isVideoPosterElement(element)) &&
		!getElData(element, _srckey) &&
		element.tagName.toUpperCase() !== "CANVAS" &&
		rot !== 0
	) {
		const size = getElData(element, _sizekey) || { w: element.offsetWidth, h: element.offsetHeight };
		generateImgEx(size);
		element = _img_element;
		if (_rotParam && _rotParam.obj) _rotParam.obj = _img_element;
	}

	const flipX = getElData(element, _flipXkey) || 1;
	const flipY = getElData(element, _flipYkey) || 1;
	if (flipX !== 1 || flipY !== 1) ensureStylesLoaded();

	const prevRot = getElData(element, _rotkey) || 0;
	const prevTf = _cropTfState.get(element) || { rot: prevRot, flipX, flipY };
	const cropPivotShift =
		isCropClipped(element) && (Boolean(getElData(element, _srckey)) || isOwnSrcView(element))
			? (() => {
					const sz = getElData(element, _sizekey);
					const w = sz?.w || element.offsetWidth;
					const h = sz?.h || element.offsetHeight;
					if (!(w > 0 && h > 0)) return null;
					const oldM = getVisibleBoxMetrics(element, w, h, prevTf.rot, prevTf.flipX, prevTf.flipY);
					const newM = getVisibleBoxMetrics(element, w, h, rot, flipX, flipY);
					return { dx: oldM.dx - newM.dx, dy: oldM.dy - newM.dy };
				})()
			: null;
	const transformActive = rot !== 0 || prevRot !== 0 || flipX !== 1 || flipY !== 1;
	const isInline = !getElData(element, _srckey);
	const pageZoom = isInline && hasInPlaceHoverZoom(element);
	const composeData = isInline ? getElData(element, _firstkey) : null;
	const liveAnchor =
		isInline && !pageZoom && (rot !== 0 || flipX !== 1 || flipY !== 1)
			? getLiveCenterAnchor(element, composeData)
			: null;
	const isComposable = !pageZoom && canComposeTransform(element, composeData);
	const rotState = `${rot}|${flipX}|${flipY}|${isComposable}`;
	const rotChanged = isInline && _rotApplied.get(element) !== rotState;
	if (isInline) _rotApplied.set(element, rotState);
	if (transformActive && rotChanged && !element.classList.contains("zdImgCls_animated")) suspendPageTransition(element);

	setElData(element, _rotkey, rot);

	if (rot !== 0 || flipX !== 1 || flipY !== 1 || getElData(element, _srckey)) {
		hideHostSiblingOverlays(element);
		if (isInline && !getElData(element, _bgsrckey) && element.tagName === "IMG" && getEffectiveObjectFit(element) === "contain") {
			element.style.setProperty("object-fit", "contain", "important");
		}
		lockContainers(getElData(element, _srckey) || element);
		ensureElevatedZIndex(element);
	} else {
		const data = getElData(element, _firstkey);
		const size = getElData(element, _sizekey);
		if (data && size && Math.abs(size.w - data.sw) < 2) {
			if (isInline && !getElData(element, _bgsrckey) && element.tagName === "IMG" && !isElementModified(element)) {
				element.style.removeProperty("object-fit");
				if (data.origStyle?.objectFit) element.style.objectFit = data.origStyle.objectFit;
			}
			restoreSiblingVisibilities(element.closest(_imgHostContainerSel), element);
		}
	}

	if (isComposable) {
		element.style.removeProperty("transform");
		if (rot !== 0) element.style.setProperty("rotate", `${rot}deg`, "important");
		else element.style.removeProperty("rotate");
		if (flipX !== 1 || flipY !== 1) element.style.setProperty("scale", `${flipX} ${flipY}`, "important");
		else element.style.removeProperty("scale");
		if (rot !== 0 || flipX !== 1 || flipY !== 1) {
			element.setAttribute("data-zd-origin-lock", "");
			element.style.setProperty("transform-origin", "50% 50%", "important");
			if (isElementModified(element)) element.style.setProperty("cursor", "default", "important");
		} else {
			const size = getElData(element, _sizekey);
			const isSizeZoomed = Boolean(
				composeData && size && (Math.abs(size.w - composeData.sw) > 2 || Math.abs(size.h - composeData.sh) > 2)
			);
			if (!isSizeZoomed && composeData && !isElementModified(element)) {
				element.removeAttribute("data-zd-origin-lock");
				if (composeData.origStyle?.transformOrigin) element.style.transformOrigin = composeData.origStyle.transformOrigin;
				else element.style.removeProperty("transform-origin");
				element.style.removeProperty("cursor");
				restoreElementZIndex(element);
				unlockContainers(element);
			}
		}
	} else if (rot === 0 && flipX === 1 && flipY === 1) {
		element.style.removeProperty("rotate");
		element.style.removeProperty("scale");
		if (!getElData(element, _srckey)) {
			const data = getElData(element, _firstkey);
			const size = getElData(element, _sizekey);
			const isSizeZoomed = Boolean(data && size && (Math.abs(size.w - data.sw) > 2 || Math.abs(size.h - data.sh) > 2));
			if (element.hasAttribute("data-zd-zoom-neutral") && isSizeZoomed) {
				element.style.removeProperty("--zd-neutral-transform");
				element.style.setProperty("transform", "none", "important");
				element.style.setProperty("scale", "none", "important");
			} else {
				setZoomNeutral(element, false);
				element.style.removeProperty("--zd-neutral-transform");
				element.style.removeProperty("transform");
				if (data?.origStyle?.transform) {
					element.style.transform = data.origStyle.transform;
				}
				if (!isSizeZoomed && data && !isElementModified(element)) {
					if (!getElData(element, _bgsrckey)) {
						if (!data.origStyle?.left) element.style.removeProperty("left");
						if (!data.origStyle?.top) element.style.removeProperty("top");
					}
					element.removeAttribute("data-zd-origin-lock");
					if (data.origStyle?.transformOrigin) element.style.transformOrigin = data.origStyle.transformOrigin;
					else element.style.removeProperty("transform-origin");
					element.style.removeProperty("cursor");
					restoreElementZIndex(element);
					unlockContainers(element);
				}
			}
		} else {
			element.style.setProperty("transform", "none", "important");
		}
	} else {
		element.style.removeProperty("rotate");
		element.style.removeProperty("scale");
		let transformStr = `rotate(${rot}deg) scale(${flipX}, ${flipY})`;
		const data = getElData(element, _firstkey);

		if (data && !getElData(element, _srckey)) {
			if (pageZoom) setZoomNeutral(element, true);
			if (isElementModified(element)) {
				element.style.setProperty("cursor", "default", "important");
			} else {
				element.style.removeProperty("cursor");
			}

			let baseTransform = "";
			if (!pageZoom) {
				applyInlineCenterAnchor(element, data, liveAnchor);
				if (data.origStyle?.transform && data.origStyle.transform !== "none") {
					baseTransform = data.origStyle.transform;
				} else if (data.txPct !== 0 || data.tyPct !== 0) {
					baseTransform = `translate(${data.txPct}%, ${data.tyPct}%)`;
				} else if (data.origMatrix && data.origMatrix !== "none") {
					baseTransform = data.origMatrix;
				}
			}

			if (baseTransform) {
				transformStr = `${baseTransform} ${transformStr}`;
			}
			element.setAttribute("data-zd-origin-lock", "");
			element.style.setProperty("transform-origin", "50% 50%", "important");
			if (pageZoom) {
				element.style.setProperty("--zd-neutral-transform", transformStr);
			}
		}

		element.style.setProperty("transform", transformStr, "important");
	}

	if (cropPivotShift && (Math.abs(cropPivotShift.dx) > 0.01 || Math.abs(cropPivotShift.dy) > 0.01)) {
		const rawLeft = parseFloat(element.style.left);
		const rawTop = parseFloat(element.style.top);
		const curLeft = isNaN(rawLeft) ? getOffset(element).left : rawLeft;
		const curTop = isNaN(rawTop) ? getOffset(element).top : rawTop;
		element.style.setProperty("left", `${curLeft + cropPivotShift.dx}px`, "important");
		element.style.setProperty("top", `${curTop + cropPivotShift.dy}px`, "important");
		const data = getElData(element, _firstkey);
		if (data) {
			data.sx += cropPivotShift.dx;
			data.sy += cropPivotShift.dy;
		}
	}
	recordCropTransform(element);

	d("ImageRotate deg", rot);

	if (isPinned(element)) keepPinnedVisible(element);

	if (isOwnSrcView(element)) {
		const size = getElData(element, _sizekey);
		if (size) checkSingleImgActivation(element, size.w, size.h);
	}
	if (element === _img_element) {
		syncPanelValues();
	}
}

const _rotSnapTimers = new WeakMap();

function rotateWithAnim(el, deg) {
	if (!el) return;
	clearTimeout(_rotSnapTimers.get(el));
	_rotSnapTimers.delete(el);

	const rawNext = (getElData(el, _rotkey) || 0) + deg;
	const nextRot = normalizeRot(rawNext);

	if (getPanelHost() || nextRot === rawNext) {
		enableAnim(el);
		imgRotate(nextRot, el);
		return;
	}

	enableAnim(el);
	imgRotate(rawNext, el);
	_rotSnapTimers.set(
		el,
		setTimeout(() => {
			_rotSnapTimers.delete(el);
			if (!el.isConnected || el.hasAttribute("data-zd-float-hidden") || getElData(el, _rotkey) !== rawNext) return;
			disableAnim(el);
			imgRotate(nextRot, el);
		}, 220)
	);
}

function getFitSizeForElement(el, winW, winH, rot, floating) {
	const data = getElData(el, _firstkey);
	const size = getElData(el, _sizekey);
	const origElem = getElData(el, _srckey) || el;
	const nat = getNaturalSize(el, true) || getNaturalSize(origElem, true);
	const objFit = getEffectiveObjectFit(el);
	const useNatRatio = Boolean(nat) && objFit !== "cover" && objFit !== "fill";
	const refW = data?.sw || size?.w || el.offsetWidth;
	const refH = useNatRatio ? refW / (nat.w / nat.h) : data?.sh || size?.h || el.offsetHeight;
	if (isCropClipped(el)) {
		const c = getCrop(el);
		const cW = Math.max(0.001, 1 - c.l - c.r);
		const cH = Math.max(0.001, 1 - c.t - c.b);
		const fittedCrop = calcFitToBounds(refW * cW, refH * cH, winW, winH, rot);
		const scale = fittedCrop.w / (refW * cW);
		return clampMaxSide(refW * scale, refH * scale);
	}
	return calcFitToBounds(refW, refH, winW, winH, rot);
}

function applyZoomSize(targetSize, floating, keepCenter = false, targetCenter = null) {
	const src_elem = getElData(_img_element, _srckey);
	d("Floating zoom", floating);
	if (!src_elem) {
		if (!floating) setImageRect(targetSize, _img_element, targetCenter);
		else generateImgEx(targetSize, keepCenter);
	} else {
		if (!floating && src_elem.isConnected) clearImgEx(src_elem, targetSize);
		else setImageRect(targetSize, _img_element, targetCenter);
	}
	showZoomBadge();
}

function zoom(r) {
	const data = getElData(_img_element, _firstkey);
	const size = getElData(_img_element, _sizekey);
	const src_elem = getElData(_img_element, _srckey);

	let w = size.w * r;
	let h = size.h * r;
	const minWidth = getMinImageWidth(_img_element);

	const origElem = src_elem || _img_element;
	const floating = shouldUseFloating(_img_element);

	const nat = getNaturalSize(_img_element, true) || getNaturalSize(origElem, true);
	const objFit = getEffectiveObjectFit(_img_element);
	const useNatRatio = Boolean(nat) && objFit !== "cover" && objFit !== "fill";

	if (w < minWidth) {
		w = minWidth;
		h = useNatRatio ? w / (nat.w / nat.h) : (data.sh / data.sw) * minWidth;
	} else if (useNatRatio) {
		h = w / (nat.w / nat.h);
	}

	applyZoomSize(clampMaxSide(w, h), floating, false);
}

function getDocRect(el) {
	if (!el || !el.isConnected) return null;
	const r = el.getBoundingClientRect();
	return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
}

function getNonZeroDocRect(el) {
	const r = getDocRect(el);
	return r && r.w > 0 && r.h > 0 ? r : null;
}

function isSameDocRect(a, b, tol = 2) {
	return Boolean(
		a &&
			b &&
			Math.abs(a.x - b.x) <= tol &&
			Math.abs(a.y - b.y) <= tol &&
			Math.abs(a.w - b.w) <= tol &&
			Math.abs(a.h - b.h) <= tol
	);
}

function docRectToViewportRect(r) {
	const left = r.x - window.scrollX;
	const top = r.y - window.scrollY;
	return { left, top, right: left + r.w, bottom: top + r.h, width: r.w, height: r.h };
}

function isClippingOverflow(val) {
	return val === "hidden" || val === "scroll" || val === "auto" || val === "clip";
}

function getVisibleRect(el, minMargin = 0) {
	if (!el || !el.isConnected) return null;
	const rect = el.getBoundingClientRect();
	if (rect.width === 0 || rect.height === 0) return null;

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	let left = Math.max(rect.left, 0);
	let right = Math.min(rect.right, winW);
	let top = Math.max(rect.top, 0);
	let bottom = Math.min(rect.bottom, winH);
	if (right <= left || bottom <= top) return null;

	for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const pStyle = window.getComputedStyle(p);
		if (pStyle.display === "none") return null;
		const clipX = isClippingOverflow(pStyle.overflowX);
		const clipY = isClippingOverflow(pStyle.overflowY);
		if (!clipX && !clipY) continue;
		const pRect = p.getBoundingClientRect();
		if (pRect.width === 0 || pRect.height === 0) continue;
		if (clipX) {
			if (minMargin > 0 && !(rect.right > pRect.left + minMargin && rect.left < pRect.right - minMargin)) return null;
			left = Math.max(left, pRect.left);
			right = Math.min(right, pRect.right);
		}
		if (clipY) {
			if (minMargin > 0 && !(rect.bottom > pRect.top + minMargin && rect.top < pRect.bottom - minMargin)) return null;
			top = Math.max(top, pRect.top);
			bottom = Math.min(bottom, pRect.bottom);
		}
		if (right <= left || bottom <= top) return null;
	}

	return { left, top, right, bottom, width: right - left, height: bottom - top };
}

function isImageShownInViewport(el, usePoint = false) {
	if (!el || !el.isConnected) return false;

	const rect = el.getBoundingClientRect();
	if (rect.width === 0 || rect.height === 0) return false;

	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const minVisiblePx = 20;
	const overlapsViewport =
		rect.right > minVisiblePx && rect.left < winW - minVisiblePx && rect.bottom > minVisiblePx && rect.top < winH - minVisiblePx;
	if (!overlapsViewport) return false;

	const vis = getVisibleRect(el, 4);
	if (!vis) return false;

	if (!usePoint) return !isInactiveImageTarget(el);

	const clampX = (v) => Math.min(Math.max(v, 1), winW - 1);
	const clampY = (v) => Math.min(Math.max(v, 1), winH - 1);
	const cx = clampX(vis.left + vis.width * 0.5);
	const cy = clampY(vis.top + vis.height * 0.5);
	if (!isInactiveImageTarget(el, cx, cy)) return true;
	if ((vis.width < 40 && vis.height < 40) || isInactiveImageTarget(el)) return false;

	const altPoints = [
		[cx, clampY(vis.top + vis.height * 0.25)],
		[cx, clampY(vis.top + vis.height * 0.75)],
		[clampX(vis.left + vis.width * 0.25), cy],
		[clampX(vis.left + vis.width * 0.75), cy],
		[cx, clampY(vis.top + vis.height * 0.12)],
		[clampX(vis.left + vis.width * 0.12), cy]
	];
	return altPoints.some(([x, y]) => !isInactiveImageTarget(el, x, y));
}

function collectGalleryImagesDeep(root, out = [], seen = new Set()) {
	if (!root || seen.has(root)) return out;
	seen.add(root);

	if (root.nodeType === 1 && root.tagName === "IMG" && !isOwnFloating(root) && !isOwnElement(root)) {
		out.push(findBgSiblingForHiddenImg(root) || root);
	}
	if (root.querySelectorAll) {
		for (const el of root.querySelectorAll("*")) {
			if (el.tagName === "IMG" && !isOwnFloating(el) && !isOwnElement(el)) {
				out.push(findBgSiblingForHiddenImg(el) || el);
			}
			if (el.tagName === "SLOT" && el.assignedElements) {
				for (const assigned of el.assignedElements({ flatten: true })) {
					collectGalleryImagesDeep(assigned, out, seen);
				}
			}
			const sr = getShadowRoot(el);
			if (sr) collectGalleryImagesDeep(sr, out, seen);
		}
	}

	const rootSr = getShadowRoot(root);
	if (rootSr) collectGalleryImagesDeep(rootSr, out, seen);
	return out;
}

function isInlineImageSlidAway(el) {
	if (!el || !el.isConnected || !findGalleryRoot(el)) return false;
	if (isOwnFloating(el) || el.hasAttribute("data-zd-float-hidden") || getElData(el, _srckey)) return false;
	if (
		closestDeep(
			el,
			_inactiveOrInertSlideSel
		) ||
		isInactiveSwiperSlide(closestDeep(el, ".swiper-slide"))
	) {
		return true;
	}

	let base = el;
	if (isElementModified(el) && el.parentElement) {
		const slotRect = el.parentElement.getBoundingClientRect();
		if (slotRect.width > 0 && slotRect.height > 0) base = el.parentElement;
	}
	const rect = base.getBoundingClientRect();
	let left = rect.left;
	let right = rect.right;
	let top = rect.top;
	let bottom = rect.bottom;

	for (let p = composedParent(base); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const pStyle = window.getComputedStyle(p);
		if (pStyle.display === "none") return true;

		const clipX = isClippingOverflow(pStyle.overflowX);
		const clipY = isClippingOverflow(pStyle.overflowY);
		if (!clipX && !clipY) continue;

		const pRect = p.getBoundingClientRect();
		if (pRect.width === 0 || pRect.height === 0) continue;
		if (clipX) {
			left = Math.max(left, pRect.left);
			right = Math.min(right, pRect.right);
		}
		if (clipY) {
			top = Math.max(top, pRect.top);
			bottom = Math.min(bottom, pRect.bottom);
		}
		if (right <= left || bottom <= top) return true;
	}
	return false;
}

function isInlineImageSupersededInGallery(el, galleryRoot) {
	if (!el || !el.isConnected || !el.parentElement || !galleryRoot || !galleryRoot.isConnected) return false;
	if (isMultiSlideCarousel(el, galleryRoot)) return false;
	if (galleryRoot.querySelector?.(_galleryPrimarySel) && !el.closest?.(_galleryPrimarySel)) return false;

	const r = galleryRoot.getBoundingClientRect();
	if (r.width < 40 || r.height < 40) return false;

	const cx = r.left + r.width / 2;
	const cy = r.top + r.height / 2;
	if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) return false;
	if (inRect(el.parentElement, cx, cy)) return false;

	const top = deepElementsFromPoint(cx, cy).find(
		(o) => o.tagName === "IMG" && !isOwnElement(o) && !isOwnFloating(o) && composedContains(galleryRoot, o)
	);
	if (!top || isSameImageGroup(top, el)) return false;

	const elSlide = closestDeep(el, `${_inertSlideSel}, ${_carouselSlideSel}`);
	if (elSlide && elSlide !== galleryRoot && composedContains(galleryRoot, elSlide) && composedContains(elSlide, top)) {
		return false;
	}
	const parentRect = el.parentElement.getBoundingClientRect();
	if (parentRect.width >= 20 && parentRect.height >= 20) {
		const visW = Math.min(parentRect.right, r.right) - Math.max(parentRect.left, r.left);
		const visH = Math.min(parentRect.bottom, r.bottom) - Math.max(parentRect.top, r.top);
		if (
			visW >= parentRect.width * 0.6 &&
			visH >= parentRect.height * 0.6 &&
			!rectsOverlap(parentRect, top.getBoundingClientRect())
		) {
			return false;
		}
	}
	return true;
}

function isInlineImageSwapped(el) {
	if (!el || !el.isConnected || !_lockedSrcMap.has(el) || !findGalleryRoot(el)) return false;
	if (isOwnFloating(el) || el.hasAttribute("data-zd-float-hidden") || getElData(el, _srckey)) return false;

	const lockedSrc = _lockedSrcMap.get(el);
	const curSrc = el.getAttribute("src") || el.getAttribute("srcset") || "";
	if (curSrc === lockedSrc) return false;
	if (isOwnSrcSwitch(el, lockedSrc, curSrc)) {
		_lockedSrcMap.set(el, curSrc);
		return false;
	}
	return true;
}

function isGalleryRootShown(galleryRoot) {
	if (!galleryRoot || !galleryRoot.isConnected) return false;

	for (let p = galleryRoot; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const cs = window.getComputedStyle(p);
		if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.01) return false;
	}
	return true;
}

function findSwapSlotContainer(el) {
	if (!el || !el.isConnected || isOwnFloating(el)) return null;
	const data = getElData(el, _firstkey);
	const rect =
		data && !getElData(el, _srckey) && isElementModified(el) && data.sw > 0 && data.sh > 0
			? docRectToViewportRect({ x: data.origSx, y: data.origSy, w: data.sw, h: data.sh })
			: getRestRect(el);
	if (rect.width < 20 || rect.height < 20) return null;

	let slot = null;
	for (
		let p = el.parentElement, i = 0;
		i < 6 && p && p !== document.body && p !== document.documentElement;
		i++, p = p.parentElement
	) {
		if (isOwnElement(p)) break;
		const pRect = p.getBoundingClientRect();
		if (pRect.width === 0 || pRect.height === 0) continue;
		if (sameBounds(pRect, rect, 16)) slot = p;
		else break;
	}
	return slot;
}

function isRenderedInSlot(el, slot) {
	const r = el.getBoundingClientRect();
	if (r.width < 20 || r.height < 20) return false;
	const sRect = slot.getBoundingClientRect();
	if (sRect.width > 0 && sRect.height > 0 && r.width < sRect.width * 0.5 && r.height < sRect.height * 0.5) {
		return false;
	}
	for (let p = el; p && p !== slot && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const cs = window.getComputedStyle(p);
		if (cs.display === "none" || (p === el && cs.visibility === "hidden")) return false;
	}
	return true;
}

function hasEnabledBgUrl(el) {
	if (!el || el.tagName === "BODY" || el.tagName === "HTML" || _hiddenImgDups.has(el)) return false;
	if (isSvgImageElement(el)) return Boolean(getSvgImageUrl(el));
	if (el.tagName === "VIDEO") return isVideoPosterElement(el);
	if (!_zoom_bgImg && !isMediaThumbBgElement(el)) return false;
	return Boolean(extractBgUrl(el));
}

function isSwapSlotAlive(slot) {
	if (!slot || !slot.isConnected || !isGalleryRootShown(slot)) return false;
	const r = slot.getBoundingClientRect();
	if (r.width < 20 || r.height < 20) return false;

	for (const img of slot.querySelectorAll(`img:not(.${_zdImgCls})`)) {
		if (
			!isOwnElement(img) &&
			!img.hasAttribute("data-zd-float-hidden") &&
			!isLockedOriginal(img) &&
			isRenderedInSlot(img, slot)
		) {
			return true;
		}
	}

	const bgCands = [slot, ...slot.querySelectorAll(_zoom_bgImg ? "*" : _bgThumbCandSel)];
	for (let i = bgCands.length - 1; i >= 0; i--) {
		const cand = bgCands[i];
		if (
			cand.tagName === "IMG" ||
			cand.tagName === "CANVAS" ||
			cand.tagName === "VIDEO" ||
			isOwnElement(cand) ||
			cand.hasAttribute("data-zd-float-hidden") ||
			isLockedOriginal(cand)
		) {
			continue;
		}
		if (isRenderedInSlot(cand, slot) && hasEnabledBgUrl(cand)) return true;
	}
	return false;
}

function findSlotReplacementImage(slot, excludeEl) {
	if (!slot || !slot.isConnected || !isGalleryRootShown(slot)) return null;

	const exWrapper = getExImgWrapper();
	const prevDisplay = exWrapper ? exWrapper.style.getPropertyValue("display") : "";
	const prevPriority = exWrapper ? exWrapper.style.getPropertyPriority("display") : "";
	if (exWrapper) exWrapper.style.setProperty("display", "none", "important");

	try {
		const imgs = Array.from(slot.querySelectorAll(`img:not(.${_zdImgCls})`));
		for (let i = imgs.length - 1; i >= 0; i--) {
			const cand = imgs[i];
			if (
				cand === excludeEl ||
				isOwnElement(cand) ||
				getElData(cand, _srckey) ||
				cand.hasAttribute("data-zd-float-hidden") ||
				isLockedOriginal(cand) ||
				isPlaceholderImg(cand)
			) {
				continue;
			}
			if (isRenderedInSlot(cand, slot) && isImageShownInViewport(cand, true) && !isBlockedBySiteOverlay(cand)) {
				return cand;
			}
		}

		const bgCands = [slot, ...slot.querySelectorAll(_zoom_bgImg ? "*" : _bgThumbCandSel)];
		for (let i = bgCands.length - 1; i >= 0; i--) {
			const cand = bgCands[i];
			if (
				cand === excludeEl ||
				cand.tagName === "IMG" ||
				cand.tagName === "CANVAS" ||
				cand.tagName === "VIDEO" ||
				isOwnElement(cand) ||
				getElData(cand, _srckey) ||
				cand.hasAttribute("data-zd-float-hidden") ||
				isLockedOriginal(cand)
			) {
				continue;
			}
			const r = cand.getBoundingClientRect();
			if (r.width < 20 || r.height < 20) continue;
			if (isImageShownInViewport(cand, true) && !isBlockedBySiteOverlay(cand) && extractBgUrlIfEnabled(cand)) {
				return cand;
			}
		}
		return null;
	} finally {
		if (exWrapper) {
			if (prevDisplay) exWrapper.style.setProperty("display", prevDisplay, prevPriority);
			else exWrapper.style.removeProperty("display");
		}
	}
}

function findActiveSlideBgThumb(scope) {
	const slide = scope.querySelector?.(_activeSlideCoreSel);
	if (!slide) return null;

	const pickLargest = (sel, minSide) => {
		let best = null;
		let bestArea = 0;
		for (const el of slide.querySelectorAll(sel)) {
			if (isOwnElement(el)) continue;
			const r = el.getBoundingClientRect();
			if (r.width < minSide || r.height < minSide || r.width * r.height < bestArea) continue;
			if (!isImageShownInViewport(el, true) || !extractBgUrlIfEnabled(el)) continue;
			bestArea = r.width * r.height;
			best = el;
		}
		return best;
	};

	return pickLargest(_mediaThumbBgSel, 0) || pickLargest('[style*="background-image"]', 64) || (_zoom_bgImg ? pickLargest("*", 40) : null);
}

function findActiveGalleryImage(galleryRoot, prevImg, excludePrev = false, preferBaseUrl = "") {
	if (!isGalleryRootShown(galleryRoot)) return null;

	const prevSlidAway = Boolean(
		prevImg &&
			(excludePrev ||
				isInlineTargetOccluded(prevImg) ||
				(isElementModified(prevImg) &&
					(isInlineImageSlidAway(prevImg) || isInlineImageSupersededInGallery(prevImg, galleryRoot))))
	);
	if (
		prevImg &&
		prevImg.isConnected &&
		!prevSlidAway &&
		composedContains(galleryRoot, prevImg) &&
		!isInactiveImageTarget(prevImg) &&
		isImageShownInViewport(prevImg, true)
	) {
		return getRedirectedTarget(prevImg);
	}

	const rawPrimary =
		(prevImg && prevImg.isConnected && prevImg.closest(_galleryPrimarySel)) ||
		galleryRoot.querySelector?.(_galleryPrimarySel) ||
		null;
	const primaryRect = rawPrimary && isGalleryRootShown(rawPrimary) ? rawPrimary.getBoundingClientRect() : null;
	const scope = primaryRect && primaryRect.width >= 40 && primaryRect.height >= 40 ? rawPrimary : galleryRoot;
	let scopeHasMain;
	const isGalleryThumb = (el) =>
		Boolean(
			el.closest?.(_galleryThumbSel) ||
				el.getAttribute?.("data-testid") === "cdp-medias-preview-print-image" ||
				el.classList?.contains("post-background-image-filter") ||
				((scopeHasMain ??= Boolean(scope.querySelector?.(_galleryMainSel))) && !el.closest?.(_galleryMainSel))
		);

	const isReadySlideMedia = (cand) => {
		if (
			isOwnElement(cand) ||
			(prevSlidAway && cand === prevImg) ||
			(cand.tagName === "IMG" && isPlaceholderImg(cand)) ||
			cand.hasAttribute?.("data-zd-float-hidden") ||
			isLockedOriginal(cand) ||
			isGalleryThumb(cand)
		) {
			return false;
		}
		const r = cand.getBoundingClientRect();
		if (r.width < 20 || r.height < 20) return false;
		return !isInactiveImageTarget(cand) && !isInlineTargetOccluded(cand);
	};

	const panelHost = getPanelHost();
	let useCursor;
	const isRectUnderCursor = (r) => {
		if (useCursor === undefined) {
			const isCursorInPanel = () => {
				const pr = panelHost.getBoundingClientRect();
				return _lastMouseX >= pr.left && _lastMouseX <= pr.right && _lastMouseY >= pr.top && _lastMouseY <= pr.bottom;
			};
			useCursor = Boolean((_lastMouseX || _lastMouseY) && !isPanelHovered() && !(panelHost && isCursorInPanel()));
		}
		return useCursor && _lastMouseX >= r.left && _lastMouseX <= r.right && _lastMouseY >= r.top && _lastMouseY <= r.bottom;
	};
	let scopeBounds;
	const getScopeBounds = () => {
		if (!scopeBounds) {
			const rect = scope.getBoundingClientRect();
			const vis = getVisibleRect(scope) || rect;
			scopeBounds = { rect, vis, cx: vis.left + vis.width / 2, cy: vis.top + vis.height / 2 };
		}
		return scopeBounds;
	};

	const preferBase = preferBaseUrl || "";
	const rawPreferPath = preferBase ? normalizeMediaUrl(preferBase, true) : "";
	const preferPath = /\.[a-z0-9]{2,5}$/i.test(rawPreferPath) ? rawPreferPath : "";
	const matchesPreferBase = (el) => {
		if (!preferBase || !el) return false;
		if (getBaseMediaUrl(el) === preferBase) return true;
		return Boolean(preferPath && getBaseMediaUrl(el, true) === preferPath);
	};
	const makePickSlot = () => ({ el: null, shown: false, area: 0, rect: null, underCursor: false, dist: Infinity });
	const updatePickSlot = (slot, cand, shown, r, area) => {
		const areaTol = Math.max(1, slot.area * 0.005);
		if (!slot.el || (shown && !slot.shown) || (shown === slot.shown && area > slot.area + areaTol)) {
			slot.el = cand;
			slot.shown = shown;
			slot.area = area;
			slot.rect = r;
			slot.underCursor = shown && isRectUnderCursor(r);
			slot.dist = Infinity;
		} else if (shown === slot.shown && Math.abs(area - slot.area) <= areaTol) {
			const underCursor = shown && isRectUnderCursor(r);
			if (underCursor !== slot.underCursor) {
				if (underCursor) {
					slot.el = cand;
					slot.area = Math.max(slot.area, area);
					slot.rect = r;
					slot.underCursor = true;
					slot.dist = Infinity;
				}
			} else {
				const sb = getScopeBounds();
				if (slot.dist === Infinity) {
					slot.dist = Math.hypot((slot.rect.left + slot.rect.right) / 2 - sb.cx, (slot.rect.top + slot.rect.bottom) / 2 - sb.cy);
				}
				const dist = Math.hypot((r.left + r.right) / 2 - sb.cx, (r.top + r.bottom) / 2 - sb.cy);
				if (dist < slot.dist) {
					slot.el = cand;
					slot.area = Math.max(slot.area, area);
					slot.rect = r;
					slot.dist = dist;
				}
			}
		}
	};

	const pickLargestReadyMedia = (candidates, requireActiveOrShown = false) => {
		const best = makePickSlot();
		const matched = makePickSlot();
		for (const cand of candidates) {
			if (!isReadySlideMedia(cand)) continue;
			const shown = isImageShownInViewport(cand, true);
			if (
				requireActiveOrShown &&
				!shown &&
				(!isActiveGallerySlide(cand) || isMultiSlideCarousel(cand, scope) || (panelHost && !canRebindPanelImage(cand)))
			) {
				continue;
			}
			const vis = shown ? getVisibleRect(cand) : null;
			const r = vis || cand.getBoundingClientRect();
			const area = r.width * r.height;
			if (matchesPreferBase(cand)) updatePickSlot(matched, cand, shown, r, area);
			updatePickSlot(best, cand, shown, r, area);
		}
		if (matched.el && (matched.shown || !best.shown) && (!best.el || matched.area >= best.area * _sameImageMinAreaRatio)) {
			return getRedirectedTarget(matched.el);
		}
		return best.el ? getRedirectedTarget(best.el) : null;
	};

	const idxContainer = scope.matches?.("[data-active-index]") ? scope : scope.querySelector?.("[data-active-index]");
	if (idxContainer) {
		const activeIdx = parseInt(idxContainer.getAttribute("data-active-index"), 10);
		const activeSlide = !isNaN(activeIdx) ? idxContainer.children[activeIdx] : null;
		if (activeSlide) {
			const activeIdxImg = pickLargestReadyMedia(activeSlide.querySelectorAll(`:is(img, canvas):not(.${_zdImgCls})`));
			if (activeIdxImg) return activeIdxImg;
		}
	}

	const priorityImgs = scope.querySelectorAll ? scope.querySelectorAll(_prioritySlideMediaSel) : [];
	let priorityImg = pickLargestReadyMedia(priorityImgs, true);
	if (!priorityImg && scope.querySelectorAll) {
		const activeSlides = scope.querySelectorAll(_activeSlideCoreSel);
		if (activeSlides.length) {
			const deepCands = [];
			for (const slide of activeSlides) collectGalleryImagesDeep(slide, deepCands);
			priorityImg = pickLargestReadyMedia(deepCands, true);
		}
	}
	if (priorityImg) return priorityImg;

	const bgThumb = findActiveSlideBgThumb(scope);
	if (bgThumb) return getRedirectedTarget(bgThumb);

	const isScrollSnap = Boolean(scope.matches?.(_scrollSnapGallerySel));
	const sb = getScopeBounds();
	const gRect = sb.rect;
	let centerHit = null;
	let centerHitArea = 0;
	if (!isScrollSnap && gRect.width > 40 && gRect.height > 40) {
		const winW = window.innerWidth || document.documentElement.clientWidth;
		const winH = window.innerHeight || document.documentElement.clientHeight;
		const cx = Math.min(Math.max(gRect.left + gRect.width / 2, 1), winW - 1);
		const cy = Math.min(Math.max(gRect.top + gRect.height / 2, 1), winH - 1);
		const centerStack = deepElementsFromPoint(cx, cy);
		for (let i = 0; i < centerStack.length; i++) {
			const el = centerStack[i];
			if (
				el.tagName === "IMG" &&
				!(prevSlidAway && el === prevImg) &&
				!isOwnFloating(el) &&
				!isOwnElement(el) &&
				!isPlaceholderImg(el) &&
				!isGalleryThumb(el) &&
				composedContains(galleryRoot, el)
			) {
				if (isSvgSource(el)) {
					const underImg = findBaseImageUnderSvgOverlay(el, cx, cy, centerStack, i + 1);
					if (
						underImg &&
						!(prevSlidAway && underImg === prevImg) &&
						!isGalleryThumb(underImg) &&
						composedContains(galleryRoot, underImg)
					) {
						const ur = underImg.getBoundingClientRect();
						if (ur.width >= 40 && ur.height >= 40 && isImageShownInViewport(underImg, true)) {
							if (!preferBase || matchesPreferBase(underImg)) return getRedirectedTarget(underImg);
							centerHit = underImg;
							centerHitArea = ur.width * ur.height;
							break;
						}
					}
				}
				const r = el.getBoundingClientRect();
				if (r.width >= 40 && r.height >= 40 && isImageShownInViewport(el, true)) {
					if (!preferBase || matchesPreferBase(el)) return getRedirectedTarget(el);
					centerHit = el;
					centerHitArea = r.width * r.height;
					break;
				}
			}
		}
		if (!centerHit) {
			const centerBg = findBgThumbUnderPoint(cx, cy, centerStack);
			if (centerBg && !(prevSlidAway && centerBg === prevImg) && !isGalleryThumb(centerBg) && composedContains(galleryRoot, centerBg)) {
				const r = centerBg.getBoundingClientRect();
				if (r.width >= 40 && r.height >= 40 && isImageShownInViewport(centerBg, true)) {
					if (!preferBase || matchesPreferBase(centerBg)) return getRedirectedTarget(centerBg);
					centerHit = centerBg;
					centerHitArea = r.width * r.height;
				}
			}
		}
	}

	const fbWinW = window.innerWidth || document.documentElement.clientWidth;
	const fbWinH = window.innerHeight || document.documentElement.clientHeight;
	const minW = Math.max(40, Math.min(_largestImageMinWidth, gRect.width * 0.25));
	const minH = Math.max(40, Math.min(_largestImageMinHeight, gRect.height * 0.25));
	const fbBest = makePickSlot();
	const fbMatched = makePickSlot();
	for (const cand of collectGalleryImagesDeep(scope)) {
		if ((prevSlidAway && cand === prevImg) || (cand.tagName === "IMG" && isPlaceholderImg(cand)) || isGalleryThumb(cand)) continue;
		const candRect = cand.getBoundingClientRect();
		if (
			Math.min(candRect.right, fbWinW) - Math.max(candRect.left, 0) < 40 ||
			Math.min(candRect.bottom, fbWinH) - Math.max(candRect.top, 0) < 40
		) {
			continue;
		}
		const vis = getVisibleRect(cand);
		if (!vis || vis.width < 40 || vis.height < 40 || (vis.width < minW && vis.height < minH)) continue;
		if (!isImageShownInViewport(cand, true)) continue;
		const area = vis.width * vis.height;
		if (matchesPreferBase(cand)) updatePickSlot(fbMatched, cand, true, vis, area);
		updatePickSlot(fbBest, cand, true, vis, area);
	}
	if (
		fbMatched.el &&
		(!fbBest.el || fbMatched.area >= fbBest.area * _sameImageMinAreaRatio) &&
		(!centerHit || fbMatched.area >= centerHitArea * _sameImageMinAreaRatio)
	) {
		return getRedirectedTarget(fbMatched.el);
	}
	if (centerHit) return getRedirectedTarget(centerHit);
	return fbBest.el ? getRedirectedTarget(fbBest.el) : null;
}

function canRebindPanelImage(img) {
	if (!getPanelHost() || !img || !img.isConnected) return false;
	const swHover = isSwitcherHoverActive(img);
	const r = swHover ? getSwitcherLayoutRect(img) : img.getBoundingClientRect();
	if (r.width < 20 || r.height < 20) return false;
	if (swHover) {
		const host = getSwitcherHost(img);
		return !(host && isBlockedBySiteOverlay(host));
	}
	if (isImageShownInViewport(img, true)) return true;
	if (!isActiveGallerySlide(img)) return false;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	const cx = Math.min(Math.max((Math.max(r.left, 0) + Math.min(r.right, winW)) / 2, 1), winW - 1);
	const cy = Math.min(Math.max((Math.max(r.top, 0) + Math.min(r.bottom, winH)) / 2, 1), winH - 1);
	return !isInactiveImageTarget(img, cx, cy);
}

function rebindPanelImage(img) {
	if (!canRebindPanelImage(img)) return false;

	_modifiedElements.delete(img);
	elementDataMap.delete(img);
	img.classList.remove(_draggedCls);

	setZoom(img, null, true);
	_modifiedElements.delete(img);
	syncPanelMountHost(img);
	syncPanelValues();
	return true;
}

function keepPanelBoundToImage(img) {
	if (!getPanelHost() || !img || !img.isConnected) return false;

	const rect = getSwitcherLayoutRect(img);
	if (rect.width === 0 || rect.height === 0) return false;
	const winW = window.innerWidth || document.documentElement.clientWidth;
	const winH = window.innerHeight || document.documentElement.clientHeight;
	if (rect.right <= 20 || rect.left >= winW - 20 || rect.bottom <= 20 || rect.top >= winH - 20) return false;

	_modifiedElements.delete(img);
	elementDataMap.delete(img);
	img.classList.remove(_draggedCls);

	setZoom(img, null, true);
	_modifiedElements.delete(img);
	syncPanelValues();
	return true;
}

function bindPanelToModifiedImage(img) {
	if (!getPanelHost() || !img || !img.isConnected) return false;
	const r = img.getBoundingClientRect();
	if (r.width < 20 || r.height < 20) return false;

	setZoom(img, null, true);
	syncPanelMountHost(img);
	syncPanelValues();
	return true;
}

function rebindPanelOrActiveGalleryImg(origImg, fallbackRoot = null, fallbackSlot = null) {
	if (!getPanelHost()) return false;
	if (origImg && rebindPanelImage(origImg)) return true;

	const gRoot = (origImg && findGalleryRoot(origImg)) || fallbackRoot;
	if (gRoot && gRoot.isConnected) {
		const nextImg = findActiveGalleryImage(gRoot, origImg);
		if (nextImg) {
			attachEvent(nextImg);
			if (rebindPanelImage(nextImg)) return true;
		}
	}

	if (fallbackSlot && fallbackSlot.isConnected) {
		const nextImg = findSlotReplacementImage(fallbackSlot, origImg);
		if (nextImg) {
			attachEvent(nextImg);
			if (rebindPanelImage(nextImg)) return true;
		}
	}

	if (handOffPanelTo(findActiveImageInOpenGallery(origImg, true))) return true;

	return keepPanelBoundToImage(origImg);
}

function sizeFit() {
	if (getPanelHost() && _rightBtnDown && _current_element && !isSameImageGroup(_img_element, _current_element)) {
		setZoom(_current_element, null, true);
		syncPanelValues();
	}

	if (!_img_element) return true;

	disableAnim(_img_element);
	syncBaseRect(_img_element);

	const data = getElData(_img_element, _firstkey);
	const src_elem = getElData(_img_element, _srckey);
	const floatGalleryRoot = src_elem ? getElData(_img_element, _galleryRootkey) : null;
	const floatSwapSlot = src_elem ? getElData(_img_element, _swapSlotkey) : null;
	const curSize = getElData(_img_element, _sizekey);
	const bRect = _img_element.getBoundingClientRect();
	const w = curSize ? curSize.w : bRect.width;
	const h = curSize ? curSize.h : bRect.height;

	const origElem = src_elem || _img_element;
	const isBg = Boolean(getElData(origElem, _bgsrckey));
	const isSvg = isSvgSource(_img_element) || isSvgSource(origElem);
	const nat = getResolvedNaturalSize(_img_element) || getResolvedNaturalSize(origElem);
	const nw = nat ? nat.w : 0;
	const nh = nat ? nat.h : 0;
	const tag = _img_element.tagName.toUpperCase();
	const floating = shouldUseFloating(_img_element);

	d("Floating zoom", floating);

	let isReset = true;
	const rot = getElData(_img_element, _rotkey) || 0;
	const isFit = Math.abs(w - data.sw) < 2 && Math.abs(h - data.sh) < 2 && rot === 0;

	if (isFit && !isSvg && (tag === "IMG" || isBg) && !(nw > 0 && nh > 0) && !src_elem) {
		if (needsImgFileSize(origElem) && getNaturalSize(origElem)) {
			const startedWithRBtn = _rightBtnDown;
			getImgFileSize(origElem, (resolved) => {
				if (!resolved || !origElem.isConnected || isElementModified(origElem)) return;
				if (startedWithRBtn && !_rightBtnDown && _zoom_autoRtn) return;
				if (_img_element && !isSameImageGroup(_img_element, origElem)) return;
				const freshData = getElData(origElem, _firstkey) || data;
				if (Math.abs(resolved.w - freshData.sw) < 2 && Math.abs(resolved.h - freshData.sh) < 2) return;

				const hadTarget = Boolean(_img_element);
				if (!hadTarget) setZoom(origElem, null, true);
				if (!_img_element) return;

				if (floating && !getElData(_img_element, _srckey)) {
					_zdSuppressBadge = true;
					generateImgEx({ w, h });
					_zdSuppressBadge = false;
				}
				enableAnim(_img_element);
				const limSize = clampMaxSide(resolved.w, resolved.h);
				setImageRect({ w: limSize.w, h: limSize.h });
				applyContainFit(_img_element);
				showZoomBadge();
				if (!hadTarget && !getPanelHost() && !_singleImgPage) setZoom(null, null, false, true);
			});
			markRcModified();
			_ctx_show = false;
			return false;
		}
		if (floating) {
			_zdSuppressBadge = true;
			generateImgEx({ w, h });
			_zdSuppressBadge = false;
		}
		const targetImg = _img_element;
		const applyWhenLoaded = () => {
			if (targetImg !== _img_element || !targetImg.isConnected) return;
			const fnw = targetImg.naturalWidth;
			const fnh = targetImg.naturalHeight;
			if (!(fnw > 0 && fnh > 0)) return;
			if (isBg) setElData(origElem, _bgsizekey, { url: getElData(origElem, _bgsrckey), w: fnw, h: fnh });
			enableAnim(targetImg);
			const limSize = clampMaxSide(fnw, fnh);
			setImageRect({ w: limSize.w, h: limSize.h }, targetImg);
			applyContainFit(targetImg);
			showZoomBadge();
		};
		if (targetImg.complete && targetImg.naturalWidth > 0) applyWhenLoaded();
		else targetImg.addEventListener("load", applyWhenLoaded, { once: true });
		markRcModified();
		_ctx_show = false;
		return false;
	}

	const canExpandToNatural =
		isFit && (tag === "IMG" || isBg) && nw > 0 && nh > 0 && (Math.abs(nw - data.sw) >= 2 || Math.abs(nh - data.sh) >= 2);

	if (!canExpandToNatural) {
		unpinImage(_img_element);
		_img_element.classList.remove(_draggedCls);
		restoreFilterAndOpacity(_img_element);
		clearBorderStyles(_img_element);
		setElData(_img_element, _flipXkey, 1);
		setElData(_img_element, _flipYkey, 1);
		restoreElementZIndex(_img_element);
	}

	enableAnim(_img_element);

	if (!src_elem) {
		if (canExpandToNatural) {
			isReset = false;
			if (floating) {
				_zdSuppressBadge = true;
				generateImgEx({ w, h });
				_zdSuppressBadge = false;
				enableAnim(_img_element);
			}
			const limSize = clampMaxSide(nw, nh);
			setImageRect({ w: limSize.w, h: limSize.h });
			applyContainFit(_img_element);
		} else {
			setImageRect();
			imgRotate(0);
		}
	} else if (canExpandToNatural) {
		isReset = false;
		const limSize = clampMaxSide(nw, nh);
		setImageRect({ w: limSize.w, h: limSize.h });
		applyContainFit(_img_element);
	} else {
		imgRotate(0);
		_zdSuppressBadge = true;
		clearImgEx(src_elem);
		_zdSuppressBadge = false;
	}

	if (isReset) {
		const origTarget = src_elem || _img_element;
		if (origTarget) {
			unlockContainers(origTarget);
			_modifiedElements.delete(origTarget);
			if ((!getPanelHost() && !_rightBtnDown) || !origTarget.isConnected || isInactiveImageTarget(origTarget)) {
				elementDataMap.delete(origTarget);
			}
		}
		if (getPanelHost()) {
			removePanelBorder();
			const nextTarget = findNextModifiedImage(origTarget, true);
			if (nextTarget) {
				attachEvent(nextTarget);
				setZoom(nextTarget, null, true);
				syncPanelValues();
				if (isPanelHovered() || panelHasFocus()) applyPanelBorder();
			} else if (rebindPanelOrActiveGalleryImg(origTarget, floatGalleryRoot, floatSwapSlot)) {
				if (isPanelHovered() || panelHasFocus()) applyPanelBorder();
			} else {
				_img_element = null;
				_current_element = null;
				if (destroyPanel()) setZoom();
			}
		}
		hideBadgeImmediate();
	} else {
		showZoomBadge();
	}

	markRcModified();
	_ctx_show = false;
	return false;
}

function windowFitting(fromCtxMenu) {
	if (getPanelHost() && _rightBtnDown && _current_element && !isSameImageGroup(_img_element, _current_element)) {
		setZoom(_current_element, null, true);
		syncPanelValues();
	}

	if (_img_element) {
		disableAnim(_img_element);
		syncBaseRect(_img_element);
		d("Window Fit", "");

		const winW = _singleImgPage ? window.innerWidth : document.documentElement.clientWidth;
		const winH = _singleImgPage ? window.innerHeight : document.documentElement.clientHeight;
		const data = getElData(_img_element, _firstkey);
		const src_elem = getElData(_img_element, _srckey);
		const origElem = src_elem || _img_element;
		const rot = getElData(_img_element, _rotkey) || 0;
		const floating = shouldUseFloating(_img_element);
		const fitSize = getFitSizeForElement(_img_element, winW, winH, rot, floating);

		if (data && !_singleImgPage && !isCropClipped(_img_element)) {
			const sameAsBase = Math.abs(fitSize.w - data.sw) < 2 && Math.abs(fitSize.h - data.sh) < 2;
			const origRect = origElem.isConnected ? origElem.getBoundingClientRect() : null;
			const origInView = Boolean(
				origRect &&
					origRect.width > 0 &&
					origRect.height > 0 &&
					origRect.left >= -2 &&
					origRect.top >= -2 &&
					origRect.right <= winW + 2 &&
					origRect.bottom <= winH + 2
			);

			if (sameAsBase && (!floating || origInView) && !isPinned(_img_element)) {
				const hasNonSizeMods =
					rot !== 0 ||
					(getElData(_img_element, _flipXkey) || 1) !== 1 ||
					(getElData(_img_element, _flipYkey) || 1) !== 1 ||
					getOpacityPct(_img_element) !== 100 ||
					getBrightnessPct(_img_element) !== 100 ||
					hasEffectMods(_img_element);

				if (!hasNonSizeMods) {
					if (!src_elem && !isElementModified(_img_element)) {
						showZoomBadge();
						_ctx_show = false;
						return false;
					}
					_img_element.classList.remove(_draggedCls);
					enableAnim(_img_element);
					if (src_elem) {
						_zdSuppressBadge = true;
						clearImgEx(src_elem);
						_zdSuppressBadge = false;
					} else {
						setImageRect();
						imgRotate(0);
						restoreElementZIndex(_img_element);
					}
					unlockContainers(origElem);
					_modifiedElements.delete(origElem);
					if ((!getPanelHost() && !_rightBtnDown) || !origElem.isConnected || isInactiveImageTarget(origElem)) {
						elementDataMap.delete(origElem);
					}
					hideBadgeImmediate();
					markRcModified();
					_ctx_show = false;
					return false;
				}

				if (!floating && !src_elem) {
					const curSize = getElData(_img_element, _sizekey);
					if (curSize && Math.abs(curSize.w - fitSize.w) < 2 && Math.abs(curSize.h - fitSize.h) < 2) {
						showZoomBadge();
						_ctx_show = false;
						return false;
					}
				}

				if (data.origSx !== undefined) {
					_img_element.classList.remove(_draggedCls);
					enableAnim(_img_element);
					data.sx = data.origSx;
					data.sy = data.origSy;
					applyZoomSize(fitSize, floating, true);
					markRcModified();
					_ctx_show = false;
					return false;
				}
			}
		}

		_img_element.classList.remove(_draggedCls);
		enableAnim(_img_element);

		const scrollOfs = getScrollOffset(_img_element);
		const winCenter = { x: scrollOfs.x + winW / 2, y: scrollOfs.y + winH / 2 };
		if (isCropClipped(_img_element)) {
			const newM = getVisibleBoxMetrics(_img_element, fitSize.w, fitSize.h, rot);
			if (data) {
				data.sx = winCenter.x - newM.dx - data.sw / 2;
				data.sy = winCenter.y - newM.dy - data.sh / 2;
			}
			applyZoomSize(fitSize, floating, true, winCenter);
		} else {
			if (data) {
				data.sx = winCenter.x - data.sw / 2;
				data.sy = winCenter.y - data.sh / 2;
			}
			applyZoomSize(fitSize, floating, true);
		}
		markRcModified();
		_ctx_show = false;
		return false;
	} else if (fromCtxMenu && _current_element) {
		setZoom(_current_element, null, true);
		if (_img_element) windowFitting();
		setZoom(null, null, false, true);
	}
	return true;
}

function zoomEvent(e) {
	if (!e.isTrusted) return;
	_accKeyState.ctrl = e.ctrlKey;
	_accKeyState.alt = e.altKey;
	_ctxMenuCtrl = null;
	if (_isExcludedHost) {
		detachWheelListeners();
		return;
	}

	if (getPanelHost() && _rightBtnDown && _current_element && !isSameImageGroup(_img_element, _current_element)) {
		setZoom(_current_element, null, true);
		syncPanelValues();
	}

	if (!_img_element) {
		if (_singleImgPage && _hoverTarget) {
			setZoom(_hoverTarget, null, true);
		} else {
			d("Zoom Event Aborted", "Target image is missing", "warn");
			detachWheelListeners();
			return;
		}
	}

	disableAnim(_img_element);
	syncBaseRect(_img_element);

	if (_blockWheelZoom && _rightBtnDown) return;

	const panel = getPanelHost();
	if (panel && panel.contains(e.target)) return;
	if ((!_singleImgPage || !_zoom_ivpDrag) && !_rightBtnDown) return;

	let delta = e.deltaY ? -e.deltaY : e.wheelDelta ? e.wheelDelta : -e.detail;
	d("Wheel delta", delta);
	if (_zoom_reverse) delta = -delta;

	const wheelSteps = e.deltaMode === 0 && e.deltaY && Math.abs(e.deltaY) < 40 ? Math.abs(e.deltaY) / 40 : 1;
	const dim = _zoom_dim * 0.01 * wheelSteps;
	const r = delta < 0 ? 1 - dim : delta > 0 ? 1 + dim : 1;

	if (_rclickTimer) {
		refreshShortcutTimeout();
	}

	if (_accKeyState.alt) {
		imgRotate(normalizeRot(getElData(_img_element, _rotkey) + _zoom_rotd * (delta < 0 ? 1 : -1)));
		showZoomBadge();
	} else {
		const origElem = getElData(_img_element, _srckey) || _img_element;
		const isBg = Boolean(getElData(origElem, _bgsrckey));
		const isSinglePageImg = isOwnSrcView(_img_element);
		const floating = shouldUseFloating(_img_element);

		if ((floating || isSinglePageImg) && _zoom_trackCursor) {
			_zdSuppressBadge = true;
			if (!getElData(_img_element, _srckey) && !isSinglePageImg) {
				const size = getElData(_img_element, _sizekey);
				const adjusted = isBg ? { w: size.w, h: size.h } : adjustSizeToNaturalAspectRatio(_img_element, size.w, size.h, isBg);
				generateImgEx({ w: adjusted.w, h: adjusted.h });
			}

			_img_element.classList.add(_draggedCls);

			const scrollOfs = getScrollOffset(_img_element);
			const pointerX = e.clientX + scrollOfs.x;
			const pointerY = e.clientY + scrollOfs.y;

			const beforeBox = getVisibleBoxInDoc(_img_element);
			const cx = beforeBox.cx;
			const cy = beforeBox.cy;

			zoom(r);

			const afterBox = getVisibleBoxInDoc(_img_element);
			if (beforeBox.w > 0 && beforeBox.h > 0) {
				const actualR = afterBox.w / beforeBox.w;
				const ncx = afterBox.cx;
				const ncy = afterBox.cy;

				const rendered_Mx = ncx + (pointerX - cx) * actualR;
				const rendered_My = ncy + (pointerY - cy) * actualR;
				const directionMultiplier = r > 1 ? -1 : 1;

				const shiftX = (pointerX - rendered_Mx) * directionMultiplier;
				const shiftY = (pointerY - rendered_My) * directionMultiplier;

				const rawLeft = parseFloat(_img_element.style.left);
				const rawTop = parseFloat(_img_element.style.top);
				const currentLeft = isNaN(rawLeft) ? getOffset(_img_element).left : rawLeft;
				const currentTop = isNaN(rawTop) ? getOffset(_img_element).top : rawTop;

				_img_element.style.setProperty("left", `${currentLeft + shiftX}px`, "important");
				_img_element.style.setProperty("top", `${currentTop + shiftY}px`, "important");

				const data = getElData(_img_element, _firstkey);
				if (data) {
					data.sx += shiftX;
					data.sy += shiftY;
				}
				if (isPinned(_img_element)) keepPinnedVisible(_img_element);
				if (isSinglePageImg) {
					const curSize = getElData(_img_element, _sizekey);
					if (curSize) checkSingleImgActivation(_img_element, curSize.w, curSize.h);
				}
			}
			_zdSuppressBadge = false;
			showZoomBadge();
		} else {
			zoom(r);
		}
	}

	markRcModified();
	_ctx_show = false;
	e.preventDefault();
	e.stopPropagation();
	e.stopImmediatePropagation();
	return false;
}

function ctxZoom(zin) {
	if (_current_element) {
		setZoom(_current_element, null, true);
		enableAnim(_img_element);
		zoom(zin ? 2.0 : 0.5);
		if (!_singleImgPage) setZoom(null, null, false, true);
	}
}

function getUnrotatedSize(rect, rot, ratio) {
	const rad = (rot * Math.PI) / 180;
	const cos = Math.abs(Math.cos(rad));
	const sin = Math.abs(Math.sin(rad));
	const w = rect.width / (cos + sin * ratio);
	return { w, h: w * ratio };
}

function resolveObjectPos(token, free, scale) {
	if (!token) return free / 2;
	const kw = token.toLowerCase();
	if (kw === "left" || kw === "top") return 0;
	if (kw === "right" || kw === "bottom") return free;
	if (kw === "center") return free / 2;
	const calc = token.match(/^calc\(\s*(-?[\d.]+)(%|px)\s*([+-])\s*(-?[\d.]+)(%|px)\s*\)$/);
	if (calc) {
		const part = (num, unit) => (unit === "%" ? (free * parseFloat(num)) / 100 : parseFloat(num) * scale);
		const a = part(calc[1], calc[2]);
		const b = part(calc[4], calc[5]);
		return calc[3] === "+" ? a + b : a - b;
	}
	const v = parseFloat(token);
	if (!Number.isFinite(v)) return free / 2;
	if (token.endsWith("%")) return (free * v) / 100;
	if (token.endsWith("px")) return v * scale;
	return free / 2;
}

function getMenuFocusIndex(key, count, current) {
	if (!count) return -1;
	if (key === "Home") return 0;
	if (key === "End") return count - 1;
	if (key === "ArrowDown") return current < 0 ? 0 : (current + 1) % count;
	if (key === "ArrowUp") return current < 0 ? count - 1 : (current - 1 + count) % count;
	return -1;
}

function closeSaveMenu() {
	const shadow = getPanelShadow();
	const menu = shadow && shadow.getElementById("zd-save-menu");
	if (!menu || menu.hidden) return;

	const hadFocus = Boolean(shadow.activeElement && menu.contains(shadow.activeElement));
	menu.hidden = true;
	const btn = shadow.getElementById("zd-btn-save-menu");
	if (!btn) return;
	btn.setAttribute("aria-expanded", "false");
	if (hadFocus) btn.focus();
}

function applyFloatOutlineInline(img) {
	if (!isOwnBorderTarget(img)) rememberInlineBorder(img);
	const visual = isPinned(img) ? _pinFrameVisuals.panel : _floatFrameVisuals.panel;
	img.style.setProperty("outline", visual.outline, "important");
	img.style.setProperty("outline-offset", "0px", "important");
	img.style.setProperty("box-shadow", visual.shadow, "important");
}

function isFloatFrameTarget(img) {
	return Boolean(img && img.tagName === "IMG" && (getElData(img, _srckey) || isOwnSrcView(img)));
}

function needsFloatFrame(img) {
	if (!isFloatFrameTarget(img)) return false;
	return hasCrop(img) || _cropModeImg === img || (Boolean(getElData(img, _srckey)) && img.style.getPropertyValue("filter") !== "");
}

function refreshFloatFrameVisual(img) {
	const rec = _floatFrames.get(img);
	if (!rec) return;

	const isActive = rec.hover || img.classList.contains("zdImgCls_actionActive");
	const visuals = isPinned(img) ? _pinFrameVisuals : _floatFrameVisuals;
	const visual = visuals[rec.panel ? "panel" : isActive ? "hover" : "idle"];
	const host = rec.cropBox || rec.frame;
	if (host !== rec.frame) {
		rec.frame.style.setProperty("outline", "none", "important");
		rec.frame.style.setProperty("box-shadow", "none", "important");
	}
	host.style.setProperty("outline", visual.outline, "important");
	host.style.setProperty("outline-offset", "0px", "important");
	host.style.setProperty("box-shadow", visual.shadow, "important");
}

const _cropHandleDirs = ["tl", "t", "tr", "l", "r", "bl", "b", "br"];
const _cropHandleVecs = {
	l: [-1, 0],
	r: [1, 0],
	t: [0, -1],
	b: [0, 1],
	tl: [-1, -1],
	tr: [1, -1],
	bl: [-1, 1],
	br: [1, 1]
};
const _cropCursors = ["ew-resize", "nwse-resize", "ns-resize", "nesw-resize"];

function applyCropClip(img) {
	if (!img) return;
	if (hasCrop(img) && _cropModeImg !== img) {
		const c = getCrop(img);
		const pct = (v) => `${(v * 100).toFixed(3)}%`;
		img.style.setProperty("clip-path", `inset(${pct(c.t)} ${pct(c.r)} ${pct(c.b)} ${pct(c.l)})`, "important");
	} else {
		img.style.removeProperty("clip-path");
	}
}

function setCrop(img, crop) {
	if (!img) return;
	const next = crop ? { l: crop.l, t: crop.t, r: crop.r, b: crop.b } : null;
	if (!next || (next.l <= 0 && next.t <= 0 && next.r <= 0 && next.b <= 0)) {
		clearElData(img, _cropkey);
		clearElData(img, _cropLockKey);
	} else {
		setElData(img, _cropkey, next);
	}
	recordCropTransform(img);
	applyCropClip(img);
	syncFloatFrame(img);
	if (isOwnSrcView(img)) {
		const size = getElData(img, _sizekey);
		if (size) checkSingleImgActivation(img, size.w, size.h);
	}
}

function removeCropControls(rec) {
	if (rec.cropDim) rec.cropDim.forEach((strip) => strip.remove());
	rec.cropDim = null;
	if (rec.cropBox) rec.cropBox.querySelectorAll(".zdImgCls_cropHandle, .zdImgCls_cropMove").forEach((el) => el.remove());
}

function getCropCursor(img, dir) {
	const [dx, dy] = _cropHandleVecs[dir];
	const sx = dx * (getElData(img, _flipXkey) || 1);
	const sy = dy * (getElData(img, _flipYkey) || 1);
	const rad = ((getElData(img, _rotkey) || 0) * Math.PI) / 180;
	const vx = sx * Math.cos(rad) - sy * Math.sin(rad);
	const vy = sx * Math.sin(rad) + sy * Math.cos(rad);
	const angle = ((Math.atan2(vy, vx) * 180) / Math.PI + 360) % 180;
	return _cropCursors[Math.round(angle / 45) % 4];
}

function layoutCropUi(img, rec) {
	const c = getCrop(img);
	const pct = (v) => `${(v * 100).toFixed(3)}%`;
	rec.cropBox.style.setProperty("inset", `${pct(c.t)} ${pct(c.r)} ${pct(c.b)} ${pct(c.l)}`, "important");
	if (!rec.cropDim) return;

	const mid = pct(1 - c.t - c.b);
	const layouts = {
		t: { left: "0", top: "0", width: "100%", height: pct(c.t) },
		b: { left: "0", top: pct(1 - c.b), width: "100%", height: pct(c.b) },
		l: { left: "0", top: pct(c.t), width: pct(c.l), height: mid },
		r: { left: pct(1 - c.r), top: pct(c.t), width: pct(c.r), height: mid }
	};
	for (const strip of rec.cropDim) {
		for (const [prop, value] of Object.entries(layouts[strip.dataset.side])) strip.style.setProperty(prop, value, "important");
	}
	rec.cropBox.querySelectorAll(".zdImgCls_cropHandle").forEach((handle) => {
		handle.style.setProperty("cursor", getCropCursor(img, handle.dataset.h), "important");
	});
	const mover = rec.cropBox.querySelector(".zdImgCls_cropMove");
	if (mover) mover.style.setProperty("pointer-events", hasCrop(img) ? "auto" : "none", "important");
}

function ensureCropControls(img, rec) {
	if (!rec.cropDim) {
		rec.cropDim = ["t", "b", "l", "r"].map((side) => {
			const strip = document.createElement("div");
			strip.className = "zdImgCls_cropDim";
			strip.dataset.side = side;
			_ownNodes.add(strip);
			rec.frame.insertBefore(strip, rec.cropBox);
			return strip;
		});
	}
	if (!rec.cropBox.querySelector(".zdImgCls_cropHandle")) {
		const mover = document.createElement("div");
		mover.className = "zdImgCls_cropMove";
		_ownNodes.add(mover);
		mover.addEventListener("pointerdown", (e) => startCropDrag(e, img, "m"));
		rec.cropBox.appendChild(mover);
		for (const dir of _cropHandleDirs) {
			const handle = document.createElement("div");
			handle.className = "zdImgCls_cropHandle";
			handle.dataset.h = dir;
			_ownNodes.add(handle);
			handle.addEventListener("pointerdown", (e) => startCropDrag(e, img, dir));
			rec.cropBox.appendChild(handle);
		}
	}
}

function syncCropUi(img) {
	const rec = _floatFrames.get(img);
	if (!rec) return;

	const active = _cropModeImg === img;
	if (!active && !hasCrop(img)) {
		removeCropControls(rec);
		if (rec.cropBox) rec.cropBox.remove();
		rec.cropBox = null;
		return;
	}

	if (!rec.cropBox) {
		rec.cropBox = document.createElement("div");
		rec.cropBox.className = "zdImgCls_cropBox";
		_ownNodes.add(rec.cropBox);
		rec.cropBox.style.cssText =
			"position: absolute !important; margin: 0 !important; padding: 0 !important; box-sizing: border-box !important; pointer-events: none !important; background: transparent !important;";
		rec.frame.appendChild(rec.cropBox);
	}

	if (active) ensureCropControls(img, rec);
	else removeCropControls(rec);
	layoutCropUi(img, rec);
}

function startCropDrag(e, img, dir) {
	if (e.button !== 0 || !img.isConnected) return;
	e.preventDefault();
	e.stopPropagation();

	const handle = e.currentTarget;
	if (handle.setPointerCapture) handle.setPointerCapture(e.pointerId);

	const rect = img.getBoundingClientRect();
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;
	const rad = (-(getElData(img, _rotkey) || 0) * Math.PI) / 180;
	const flipX = getElData(img, _flipXkey) || 1;
	const flipY = getElData(img, _flipYkey) || 1;
	const w = img.offsetWidth || 1;
	const h = img.offsetHeight || 1;
	const toLocal = (px, py) => {
		const vx = px - cx;
		const vy = py - cy;
		return {
			x: (vx * Math.cos(rad) - vy * Math.sin(rad)) / flipX / w,
			y: (vx * Math.sin(rad) + vy * Math.cos(rad)) / flipY / h
		};
	};

	const start = getCrop(img);
	const origin = toLocal(e.clientX, e.clientY);
	const minX = Math.min(0.5, _cropMinPx / w);
	const minY = Math.min(0.5, _cropMinPx / h);
	const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

	const onMove = (ev) => {
		const p = toLocal(ev.clientX, ev.clientY);
		const dx = p.x - origin.x;
		const dy = p.y - origin.y;
		const next = { ...start };
		const ratio = getCropAspectRatio(img);
		if (dir === "m") {
			const shiftX = clamp(dx, -start.l, start.r);
			const shiftY = clamp(dy, -start.t, start.b);
			next.l = start.l + shiftX;
			next.r = start.r - shiftX;
			next.t = start.t + shiftY;
			next.b = start.b - shiftY;
		} else if (ratio) {
			const minWpx = minX * w;
			const minHpx = minY * h;
			const hasL = dir.includes("l");
			const hasR = dir.includes("r");
			const hasT = dir.includes("t");
			const hasB = dir.includes("b");
			if ((hasL || hasR) && (hasT || hasB)) {
				const ax = hasL ? (1 - start.r) * w : start.l * w;
				const ay = hasT ? (1 - start.b) * h : start.t * h;
				const availW = hasL ? ax : w - ax;
				const availH = hasT ? ay : h - ay;
				const rawW = hasL ? ax - (start.l + dx) * w : (1 - start.r + dx) * w - ax;
				const rawH = hasT ? ay - (start.t + dy) * h : (1 - start.b + dy) * h - ay;
				const maxT = Math.min(availW / ratio, availH);
				const minT = Math.min(maxT, Math.max(minWpx / ratio, minHpx));
				const t = clamp((rawW * ratio + rawH) / (ratio * ratio + 1), minT, maxT);
				const newW = t * ratio;
				const newH = t;
				if (hasL) next.l = (ax - newW) / w;
				else next.r = 1 - (ax + newW) / w;
				if (hasT) next.t = (ay - newH) / h;
				else next.b = 1 - (ay + newH) / h;
			} else if (hasL || hasR) {
				const ax = hasL ? (1 - start.r) * w : start.l * w;
				const availW = hasL ? ax : w - ax;
				const maxW = Math.min(availW, h * ratio);
				const minW = Math.min(maxW, Math.max(minWpx, minHpx * ratio));
				const rawW = hasL ? ax - (start.l + dx) * w : (1 - start.r + dx) * w - ax;
				const newW = clamp(rawW, minW, maxW);
				const newH = newW / ratio;
				if (hasL) next.l = (ax - newW) / w;
				else next.r = 1 - (ax + newW) / w;
				const yAxis = fitCropAxis(start.t, start.b, newH / h);
				next.t = yAxis.start;
				next.b = yAxis.end;
			} else {
				const ay = hasT ? (1 - start.b) * h : start.t * h;
				const availH = hasT ? ay : h - ay;
				const maxH = Math.min(availH, w / ratio);
				const minH = Math.min(maxH, Math.max(minHpx, minWpx / ratio));
				const rawH = hasT ? ay - (start.t + dy) * h : (1 - start.b + dy) * h - ay;
				const newH = clamp(rawH, minH, maxH);
				const newW = newH * ratio;
				if (hasT) next.t = (ay - newH) / h;
				else next.b = 1 - (ay + newH) / h;
				const xAxis = fitCropAxis(start.l, start.r, newW / w);
				next.l = xAxis.start;
				next.r = xAxis.end;
			}
		} else {
			if (dir.includes("l")) next.l = clamp(start.l + dx, 0, 1 - start.r - minX);
			if (dir.includes("r")) next.r = clamp(start.r - dx, 0, 1 - start.l - minX);
			if (dir.includes("t")) next.t = clamp(start.t + dy, 0, 1 - start.b - minY);
			if (dir.includes("b")) next.b = clamp(start.b - dy, 0, 1 - start.t - minY);
		}

		if (next.l < 1e-6) next.l = 0;
		if (next.r < 1e-6) next.r = 0;
		if (next.t < 1e-6) next.t = 0;
		if (next.b < 1e-6) next.b = 0;
		const isEmpty = next.l <= 0 && next.t <= 0 && next.r <= 0 && next.b <= 0;
		if (isEmpty) clearElData(img, _cropkey);
		else setElData(img, _cropkey, next);
		const rec = _floatFrames.get(img);
		if (rec && rec.cropBox) layoutCropUi(img, rec);
		if (img === _img_element) syncPanelValues(true);
	};

	const onEnd = () => {
		handle.removeEventListener("pointermove", onMove);
		handle.removeEventListener("pointerup", onEnd);
		handle.removeEventListener("pointercancel", onEnd);
		if (handle.releasePointerCapture && handle.hasPointerCapture && handle.hasPointerCapture(e.pointerId)) {
			handle.releasePointerCapture(e.pointerId);
		}
		if (img === _img_element) syncPanelValues(true);
	};

	handle.addEventListener("pointermove", onMove);
	handle.addEventListener("pointerup", onEnd);
	handle.addEventListener("pointercancel", onEnd);
}

function startCompare(img) {
	if (!img || _compareState) return;

	const props = ["filter", "opacity", "image-rendering"];
	const saved = props.map((name) => [name, img.style.getPropertyValue(name), img.style.getPropertyPriority(name)]);
	_compareState = { img, saved };
	img.style.setProperty("filter", "none", "important");
	img.style.setProperty("opacity", "1", "important");
	img.style.setProperty("image-rendering", "auto", "important");
}

function endCompare() {
	if (!_compareState) return;

	const { img, saved } = _compareState;
	_compareState = null;
	for (const [name, value, priority] of saved) {
		if (value) img.style.setProperty(name, value, priority);
		else img.style.removeProperty(name);
	}
}

function enterCropMode(img) {
	if (!isFloatFrameTarget(img)) return false;
	_cropModeImg = img;
	recordCropTransform(img);
	applyCropClip(img);
	ensureFloatFrameObserver(img);
	syncFloatFrame(img);
	if (isOwnSrcView(img)) {
		const size = getElData(img, _sizekey);
		if (size) checkSingleImgActivation(img, size.w, size.h);
	}
	return true;
}

function exitCropMode() {
	const img = _cropModeImg;
	if (!img) return;
	_cropModeImg = null;
	if (img.isConnected) {
		recordCropTransform(img);
		applyCropClip(img);
		syncFloatFrame(img);
		if (isOwnSrcView(img)) {
			const size = getElData(img, _sizekey);
			if (size) checkSingleImgActivation(img, size.w, size.h);
		}
	}
}

function placeFloatFrame(img, frame) {
	const wrapper = isOwnSrcView(img) ? img.parentNode : getExImgWrapper();
	let host = img;
	while (host.parentNode && host.parentNode !== wrapper) host = host.parentNode;
	if (host.parentNode === wrapper && host.nextSibling !== frame) host.after(frame);
}

function syncFloatFrameGeometry(img) {
	const rec = _floatFrames.get(img);
	if (!rec) return;

	const target = rec.frame.style;
	["position", "left", "top", "width", "height", "transform", "transform-origin", "display", "visibility"].forEach((prop) => {
		const val = img.style.getPropertyValue(prop);
		if (val) target.setProperty(prop, val, "important");
		else target.removeProperty(prop);
	});
	target.setProperty("z-index", img.style.getPropertyValue("z-index") || "2147483640", "important");

	const isAnimated = img.classList.contains("zdImgCls_animated") && img.style.getPropertyValue("transition") !== "none";
	rec.frame.classList.toggle("zdImgCls_animated", isAnimated);
	if (isAnimated) target.removeProperty("transition");
	else target.setProperty("transition", "none", "important");
}

function createFloatFrame(img) {
	const wrapper = isOwnSrcView(img) ? img.parentNode : getExImgWrapper();
	if (!wrapper || !wrapper.contains(img)) return;

	const frame = document.createElement("div");
	frame.className = _floatFrameCls;
	frame.setAttribute("aria-hidden", "true");
	_ownNodes.add(frame);
	frame.style.cssText =
		"position: absolute !important; margin: 0 !important; padding: 0 !important; border: none !important; box-sizing: border-box !important; background: transparent !important; pointer-events: none !important; overflow: visible !important;";

	const inlineOutline = img.style.getPropertyValue("outline");
	const rec = {
		frame,
		hover: false,
		panel: inlineOutline !== "" && inlineOutline !== "none",
		onEnter: () => {
			rec.hover = true;
			refreshFloatFrameVisual(img);
		},
		onLeave: () => {
			rec.hover = false;
			refreshFloatFrameVisual(img);
		}
	};

	_floatFrames.set(img, rec);
	img.addEventListener("pointerenter", rec.onEnter);
	img.addEventListener("pointerleave", rec.onLeave);
	img.style.removeProperty("outline");
	img.style.removeProperty("outline-offset");
	img.style.removeProperty("box-shadow");
	img.setAttribute(_frameExtAttr, "");
}

function destroyFloatFrame(img) {
	const rec = _floatFrames.get(img);
	if (!rec) return;

	_floatFrames.delete(img);
	img.removeEventListener("pointerenter", rec.onEnter);
	img.removeEventListener("pointerleave", rec.onLeave);
	rec.frame.remove();
	img.removeAttribute(_frameExtAttr);
	if (rec.panel && img.isConnected) applyFloatOutlineInline(img);
	if (_floatFrameObserved === img && _floatFrames.size === 0) {
		if (_floatFrameObserver) {
			_floatFrameObserver.disconnect();
			_floatFrameObserver = null;
		}
		_floatFrameObserved = null;
	}
}

function syncFloatFrame(img) {
	if (!img.isConnected) {
		destroyFloatFrame(img);
		return;
	}

	if (!needsFloatFrame(img)) {
		destroyFloatFrame(img);
		return;
	}

	if (!_floatFrames.has(img)) createFloatFrame(img);
	const rec = _floatFrames.get(img);
	if (!rec) return;

	placeFloatFrame(img, rec.frame);
	syncFloatFrameGeometry(img);
	syncCropUi(img);
	refreshFloatFrameVisual(img);
}

function onFloatFrameMutations(records) {
	const imgs = new Set();
	let isStructural = false;

	records.forEach((record) => {
		if (record.type === "childList") isStructural = true;
		else if (record.target.tagName === "IMG" && isFloatFrameTarget(record.target)) imgs.add(record.target);
	});

	if (isStructural) {
		for (const img of [..._floatFrames.keys()]) {
			if (!img.isConnected) destroyFloatFrame(img);
			else imgs.add(img);
		}
	}

	imgs.forEach(syncFloatFrame);
}

function ensureFloatFrameObserver(img = null) {
	const target = isOwnSrcView(img) ? img : getExImgWrapper();
	if (!target || target === _floatFrameObserved) return;

	if (_floatFrameObserver) _floatFrameObserver.disconnect();
	_floatFrameObserver = new MutationObserver(onFloatFrameMutations);
	_floatFrameObserver.observe(
		target,
		target === img
			? { attributes: true, attributeFilter: ["style", "class"] }
			: { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "class"] }
	);
	_floatFrameObserved = target;
}

const _borderHeavyIntervalMs = 120;
const _borderDeferMaxMs = 800;
let _borderHeavyCheck = { el: null, at: 0 };
let _borderScanBackoff = { el: null, until: 0 };
let _borderDeferSince = { el: null, at: 0 };
let _borderRadiusCache = null;
const _frameAppliedCache = new WeakMap();

function setFrameProp(frame, prop, val) {
	let m = _frameAppliedCache.get(frame);
	if (!m) {
		m = new Map();
		_frameAppliedCache.set(frame, m);
	}
	if (m.get(prop) === val) return;
	m.set(prop, val);
	frame.style.setProperty(prop, val, "important");
}

function applyPanelBorder(opts = null) {
	if (!getPanelHost() || !_img_element) return;

	const initialEl = _img_element;
	const frameOnlyReq = Boolean(opts?.frameOnly);
	const trackable =
		!getElData(_img_element, _srckey) && !isOwnSrcView(_img_element) && !isSwitcherHoverActive(_img_element);
	let occluded = false;
	let noVisible = false;
	let rebindAttempted = false;
	if (trackable) {
		const now = performance.now();
		const hc = _borderHeavyCheck;
		const heavyDue = !frameOnlyReq || hc.el !== _img_element || now - hc.at >= _borderHeavyIntervalMs;
		noVisible = !getVisibleRect(_img_element, 4);
		let inactive = false;
		if (heavyDue) {
			inactive = isInactiveImageTarget(_img_element);
			occluded = !inactive && !noVisible && isInlineTargetOccluded(_img_element);
			hc.el = _img_element;
			hc.at = inactive || occluded || noVisible ? 0 : now;
		}
		if ((frameOnlyReq || opts?.allowDefer) && noVisible && !inactive && opts?.isAnimating?.()) {
			if (_borderDeferSince.el !== _img_element) {
				_borderDeferSince = { el: _img_element, at: now };
			}
			if (now - _borderDeferSince.at < _borderDeferMaxMs) {
				hc.el = _img_element;
				hc.at = now;
				const activeFrame = getPanelFrame();
				if (activeFrame) setFrameProp(activeFrame, "visibility", "hidden");
				return;
			}
		}
		if (_borderDeferSince.el === _img_element) {
			_borderDeferSince = { el: null, at: 0 };
		}
		if (inactive || occluded || noVisible) {
			const bo = _borderScanBackoff;
			const scanBlocked = frameOnlyReq && bo.el === _img_element && now < bo.until;
			if (!scanBlocked) {
				const gRoot = findGalleryRoot(_img_element);
				let nextImg = gRoot ? findActiveGalleryImage(gRoot, _img_element) : null;
				if (!nextImg) {
					const slot = findSwapSlotContainer(_img_element);
					if (slot) nextImg = findSlotReplacementImage(slot, _img_element);
				}
				if (nextImg && nextImg !== _img_element) {
					rebindAttempted = true;
					resetInlineElement(_img_element);
					attachEvent(nextImg);
					rebindPanelImage(nextImg);
					_borderScanBackoff = { el: null, until: 0 };
				} else if (frameOnlyReq) {
					_borderScanBackoff = { el: _img_element, until: now + _borderHeavyIntervalMs };
				}
			}
		}
	}
	if (rebindAttempted || _img_element !== initialEl) {
		if (
			!getElData(_img_element, _srckey) &&
			!isOwnSrcView(_img_element) &&
			!isSwitcherHoverActive(_img_element) &&
			(isInlineTargetOccluded(_img_element) || !getVisibleRect(_img_element, 4))
		) {
			removePanelBorder();
			return;
		}
	} else if (trackable && (occluded || noVisible)) {
		removePanelBorder();
		return;
	}

	const rebound = _img_element !== initialEl;
	const frameOnly = Boolean(opts?.frameOnly) && !rebound;

	const data = getElData(_img_element, _firstkey);
	const size = getElData(_img_element, _sizekey);
	if (!data || !size) return;

	const isFloating = Boolean(getElData(_img_element, _srckey));
	const isSingleImgView = isOwnSrcView(_img_element);
	const isDragged = _img_element.classList.contains(_draggedCls);

	if (isSingleImgView) return;

	const origTarget = getElData(_img_element, _srckey) || _img_element;
	if (isFloating || isElementModified(_img_element) || origTarget.hasAttribute("data-zd-pe-img")) {
		lockContainers(origTarget);
	} else if (isPanelHovered()) {
		if (!frameOnly) {
			const card = findMediaCardRoot(origTarget);
			const ytThumb = origTarget.closest("ytd-thumbnail, yt-thumbnail-view-model");
			const ytPreview = document.querySelector("ytd-video-preview");
			if (_previewLeaveTarget !== origTarget && (ytThumb || ytPreview || hasActivePreviewVideo(origTarget))) {
				_previewLeaveTarget = origTarget;
				const thumbHost = origTarget.closest(_clickHostSel);
				const hostRenderer = card && card.parentElement && card.parentElement.tagName.includes("-") ? card.parentElement : null;
				[origTarget, thumbHost, ytThumb, card, hostRenderer, ytPreview]
					.filter(Boolean)
					.forEach((t) => {
						t.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, cancelable: true, relatedTarget: document.body }));
						t.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false, cancelable: false, relatedTarget: document.body }));
						t.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, cancelable: true, relatedTarget: document.body }));
						t.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false, cancelable: false, relatedTarget: document.body }));
					});
			}
			suppressActivePreviewsForCard(origTarget, card);
			suppressAnimatedPreviewsForCard(origTarget, card);
			syncZoomOverlays(origTarget);
			hideOverlappingImgDuplicates(origTarget);
			if (!origTarget.hasAttribute("data-zd-sw-active")) registerSwitcherImage(origTarget);
		}
	} else {
		restoreIdleVideoPreviews();
		syncSwitcherPins();
	}

	let frame = getPanelFrame();
	const fastFrame = frameOnly && Boolean(frame);
	if (frame && !fastFrame) _frameAppliedCache.delete(frame);

	if (isFloating || isDragged) {
		if (frame) frame.style.setProperty("display", "none", "important");

		const floatRec = _floatFrames.get(_img_element);
		if (floatRec) {
			floatRec.panel = true;
			refreshFloatFrameVisual(_img_element);
			return;
		}

		applyFloatOutlineInline(_img_element);
		return;
	}

	if (isElementModified(_img_element)) {
		suppressInlineBorder(_img_element);
	}

	if (!frame) {
		frame = document.createElement("div");
		frame.style.cssText =
			"visibility: visible !important; opacity: 1 !important; pointer-events: none !important; position: fixed !important; left: 0 !important; top: 0 !important; right: auto !important; bottom: auto !important; will-change: transform !important; z-index: 2147483646 !important; box-sizing: border-box !important; margin: 0 !important; padding: 0 !important; border: none !important; background: transparent !important; overflow: visible !important;";
		_ownNodes.add(frame);
		_panelFrame = frame;
		document.body.insertBefore(frame, getExUiAnchor());
		syncOwnTopLayer();
	}
	if (!fastFrame) raiseAboveHost(frame, _img_element);

	if (frame.style.getPropertyValue("display") !== "block" || frame.style.getPropertyPriority("display") !== "important") {
		frame.style.setProperty("display", "block", "important");
	}
	setFrameProp(frame, "visibility", "visible");

	const isZoomed = Math.abs(size.w - data.sw) > 2 || Math.abs(size.h - data.sh) > 2;
	const rot = getElData(_img_element, _rotkey) || 0;

	const rawRect = _img_element.getBoundingClientRect();
	const usingHostRect = rawRect.width === 0 || rawRect.height === 0;
	const rect = usingHostRect ? getSwitcherLayoutRect(_img_element) : rawRect;
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;

	const providedTf = rebound ? undefined : opts?.screenTf;
	const screenTf = !isFloating && !usingHostRect ? (providedTf !== undefined ? providedTf : getEffectiveScreenTransform(_img_element)) : null;
	const effRot = screenTf ? (Math.abs(screenTf.deg) < 0.05 ? 0 : screenTf.deg) : rot;

	let frameW;
	let frameH;
	if (screenTf) {
		const unrot = screenTf.rotated
			? getUnrotatedScreenSize(_img_element, rect, screenTf, isZoomed ? size : data)
			: null;
		frameW = unrot ? unrot.w : rect.width;
		frameH = unrot ? unrot.h : rect.height;
	} else {
		const live = isFloating ? { x: 1, y: 1 } : getLiveScale(_img_element);
		const boxW = _img_element.offsetWidth * live.x;
		const boxH = _img_element.offsetHeight * live.y;
		const boxRatio = boxW > 0 && boxH > 0 ? boxH / boxW : 0;
		const restRatio = boxRatio > 0 ? boxRatio : size.w > 0 ? size.h / size.w : 0;
		const rotatedSize = rot % 180 !== 0 && restRatio > 0 ? getUnrotatedSize(rect, rot, restRatio) : null;
		frameW = rot % 180 === 0 ? rect.width : rotatedSize ? rotatedSize.w : isZoomed ? size.w : data.sw;
		frameH = rot % 180 === 0 ? rect.height : rotatedSize ? rotatedSize.h : isZoomed ? size.h : data.sh;
	}

	const isBg = Boolean(getElData(origTarget, _bgsrckey));
	let objectFitShrink = false;
	let posX = 0;
	let posY = 0;
	if (_img_element.tagName === "IMG" || isBg) {
		const cBox = getRenderedContentBox(_img_element, frameW, frameH, isBg);
		if (cBox.shrunk) {
			frameW = cBox.w;
			frameH = cBox.h;
			if (screenTf) {
				posX = (screenTf.a / screenTf.sx) * cBox.offX + (screenTf.c / screenTf.sy) * cBox.offY;
				posY = (screenTf.b / screenTf.sx) * cBox.offX + (screenTf.d / screenTf.sy) * cBox.offY;
			} else {
				const flipX = getElData(_img_element, _flipXkey) || 1;
				const flipY = getElData(_img_element, _flipYkey) || 1;
				const offX = cBox.offX * flipX;
				const offY = cBox.offY * flipY;
				const rad = (rot * Math.PI) / 180;
				posX = offX * Math.cos(rad) - offY * Math.sin(rad);
				posY = offX * Math.sin(rad) + offY * Math.cos(rad);
			}
			objectFitShrink = true;
		}
	}

	const frameX = cx + posX - frameW / 2;
	const frameY = cy + posY - frameH / 2;

	const dpr = window.devicePixelRatio || 1;
	const snapPx = (v) => Math.round(v * dpr) / dpr;
	setFrameProp(frame, "left", "0px");
	setFrameProp(frame, "top", "0px");
	setFrameProp(frame, "width", `${frameW}px`);
	setFrameProp(frame, "height", `${frameH}px`);
	setFrameProp(
		frame,
		"transform",
		`translate3d(${snapPx(frameX)}px, ${snapPx(frameY)}px, 0)${effRot !== 0 ? ` rotate(${effRot}deg)` : ""}`
	);
	setFrameProp(frame, "transform-origin", "50% 50%");

	const frameRadius = { tl: "0px", tr: "0px", br: "0px", bl: "0px" };
	const frameShape = { tl: "", tr: "", br: "", bl: "" };
	const radiusKey = [
		Math.round(frameW),
		Math.round(frameH),
		(screenTf ? screenTf.sx : 1).toFixed(3),
		(screenTf ? screenTf.sy : 1).toFixed(3),
		rot,
		screenTf?.rotated ? 1 : 0,
		isZoomed ? 1 : 0,
		isDragged ? 1 : 0
	].join("|");
	let radiusCacheHit = false;
	if (fastFrame && !objectFitShrink && _borderRadiusCache && _borderRadiusCache.el === _img_element && _borderRadiusCache.key === radiusKey) {
		Object.assign(frameRadius, _borderRadiusCache.radius);
		Object.assign(frameShape, _borderRadiusCache.shape);
		radiusCacheHit = true;
	}

	if (!objectFitShrink && !radiusCacheHit) {
		let checkEl = _img_element;
		const radSx = screenTf ? screenTf.sx : 1;
		const radSy = screenTf ? screenTf.sy : 1;
		const scaleRad = (val) => scaleBorderRadius(val, radSx, radSy);
		const readShape = (style, prop) => style.getPropertyValue(prop).trim();
		const setCorner = (key, radius, shape) => {
			if (radius !== "0px" && frameRadius[key] === "0px") {
				frameRadius[key] = radius;
				frameShape[key] = shape;
			}
		};
		const tol = screenTf?.rotated ? 1.5 : 1.2;
		const normRot = ((rot % 360) + 360) % 360;

		while (checkEl && checkEl !== document.body && checkEl !== document.documentElement) {
			if (checkEl.nodeType !== 1) {
				checkEl = checkEl.assignedSlot || checkEl.parentNode || checkEl.host || null;
				continue;
			}
			const style = window.getComputedStyle(checkEl);
			if (checkEl === _img_element) {
				setCorner("tl", scaleRad(style.borderTopLeftRadius), readShape(style, "corner-top-left-shape"));
				setCorner("tr", scaleRad(style.borderTopRightRadius), readShape(style, "corner-top-right-shape"));
				setCorner("br", scaleRad(style.borderBottomRightRadius), readShape(style, "corner-bottom-right-shape"));
				setCorner("bl", scaleRad(style.borderBottomLeftRadius), readShape(style, "corner-bottom-left-shape"));
			} else {
				const isClipping =
					(style.overflowX === "hidden" || style.overflowX === "clip") &&
					(style.overflowY === "hidden" || style.overflowY === "clip");
				if (isClipping && rot % 180 === 0 && !isZoomed && !isDragged) {
					const pRect = checkEl.getBoundingClientRect();
					const matchLeft = Math.abs(pRect.left - rect.left) <= tol;
					const matchTop = Math.abs(pRect.top - rect.top) <= tol;
					const matchRight = Math.abs(pRect.right - rect.right) <= tol;
					const matchBottom = Math.abs(pRect.bottom - rect.bottom) <= tol;
					const matchAll = matchLeft && matchTop && matchRight && matchBottom;
					let pTl = "0px";
					let pTr = "0px";
					let pBr = "0px";
					let pBl = "0px";
					let pTlShape = "";
					let pTrShape = "";
					let pBrShape = "";
					let pBlShape = "";

					if (screenTf?.rotated) {
						if (matchAll) {
							pTl = scaleRad(style.borderTopLeftRadius);
							pTr = scaleRad(style.borderTopRightRadius);
							pBr = scaleRad(style.borderBottomRightRadius);
							pBl = scaleRad(style.borderBottomLeftRadius);
							pTlShape = readShape(style, "corner-top-left-shape");
							pTrShape = readShape(style, "corner-top-right-shape");
							pBrShape = readShape(style, "corner-bottom-right-shape");
							pBlShape = readShape(style, "corner-bottom-left-shape");
						}
					} else {
						if (matchLeft && matchTop) {
							pTl = scaleRad(style.borderTopLeftRadius);
							pTlShape = readShape(style, "corner-top-left-shape");
						}
						if (matchRight && matchTop) {
							pTr = scaleRad(style.borderTopRightRadius);
							pTrShape = readShape(style, "corner-top-right-shape");
						}
						if (matchRight && matchBottom) {
							pBr = scaleRad(style.borderBottomRightRadius);
							pBrShape = readShape(style, "corner-bottom-right-shape");
						}
						if (matchLeft && matchBottom) {
							pBl = scaleRad(style.borderBottomLeftRadius);
							pBlShape = readShape(style, "corner-bottom-left-shape");
						}
					}

					if (normRot === 180) {
						setCorner("tl", pBr, pBrShape);
						setCorner("tr", pBl, pBlShape);
						setCorner("br", pTl, pTlShape);
						setCorner("bl", pTr, pTrShape);
					} else {
						setCorner("tl", pTl, pTlShape);
						setCorner("tr", pTr, pTrShape);
						setCorner("br", pBr, pBrShape);
						setCorner("bl", pBl, pBlShape);
					}
				}
			}

			if (frameRadius.tl !== "0px" && frameRadius.tr !== "0px" && frameRadius.br !== "0px" && frameRadius.bl !== "0px") {
				break;
			}
			checkEl = checkEl.assignedSlot || checkEl.parentNode || checkEl.host || null;
		}
	}

	if (!objectFitShrink && !radiusCacheHit) {
		_borderRadiusCache = { el: _img_element, key: radiusKey, radius: { ...frameRadius }, shape: { ...frameShape } };
	}
	if (fastFrame && radiusCacheHit) return;

	const setCornerShape = (prop, val) => {
		if (val) frame.style.setProperty(prop, val, "important");
		else frame.style.removeProperty(prop);
	};

	if (frameRadius.tl !== "0px" || frameRadius.tr !== "0px" || frameRadius.br !== "0px" || frameRadius.bl !== "0px") {
		frame.style.setProperty("border-top-left-radius", frameRadius.tl, "important");
		frame.style.setProperty("border-top-right-radius", frameRadius.tr, "important");
		frame.style.setProperty("border-bottom-right-radius", frameRadius.br, "important");
		frame.style.setProperty("border-bottom-left-radius", frameRadius.bl, "important");
		setCornerShape("corner-top-left-shape", frameShape.tl);
		setCornerShape("corner-top-right-shape", frameShape.tr);
		setCornerShape("corner-bottom-right-shape", frameShape.br);
		setCornerShape("corner-bottom-left-shape", frameShape.bl);
	} else {
		frame.style.removeProperty("border-radius");
		frame.style.removeProperty("border-top-left-radius");
		frame.style.removeProperty("border-top-right-radius");
		frame.style.removeProperty("border-bottom-right-radius");
		frame.style.removeProperty("border-bottom-left-radius");
		frame.style.removeProperty("corner-shape");
		frame.style.removeProperty("corner-top-left-shape");
		frame.style.removeProperty("corner-top-right-shape");
		frame.style.removeProperty("corner-bottom-right-shape");
		frame.style.removeProperty("corner-bottom-left-shape");
	}

	const frameBorder = _zoom_frameOff ? "transparent" : ZDShared.hexToRgba(_zoom_frameColor, 0.9);
	frame.style.setProperty("border", `3px solid ${frameBorder}`, "important");
	clearBorderStyles(frame);
	frame.style.setProperty(
		"box-shadow",
		_zoom_frameOff ? "none" : `inset 0 0 20px ${ZDShared.hexToRgba(_zoom_frameColor, 0.7)}`,
		"important"
	);
	frame.classList.remove("zdImgCls_animated");
}

function removePanelBorder() {
	_previewLeaveTarget = null;
	_borderHeavyCheck = { el: null, at: 0 };
	_borderScanBackoff = { el: null, until: 0 };
	_borderDeferSince = { el: null, at: 0 };
	_borderRadiusCache = null;
	const frame = _panelFrame;
	if (frame) {
		frame.remove();
		_panelFrame = null;
	}

	if (!_img_element) return;

	const targetEl = _img_element;
	const src_elem = getElData(targetEl, _srckey);
	if (!src_elem && !isElementModified(targetEl)) {
		clearBorderStyles(targetEl);
		restorePreviewImgVisible(targetEl);
		restoreIdleVideoPreviews();
		syncSwitcherPins();
		resumePosterVideo(targetEl);
		return;
	}

	const oldTrans = captureInlineTransition(targetEl);
	targetEl.style.setProperty("transition", "none", "important");
	clearBorderStyles(targetEl);

	const isSingleImgView = isOwnSrcView(targetEl);

	if (src_elem) {
		const data = getElData(targetEl, _firstkey);
		const size = getElData(targetEl, _sizekey);
		const rot = getElData(targetEl, _rotkey) || 0;
		const flipX = getElData(targetEl, _flipXkey) || 1;
		const flipY = getElData(targetEl, _flipYkey) || 1;
		const isDragged = targetEl.classList.contains(_draggedCls);
		const hasOpac = getOpacityPct(targetEl) !== 100;
		const hasBright = getBrightnessPct(targetEl) !== 100;
		const hasEffects = hasEffectMods(targetEl);
		const isActionActive = Boolean(_rotParam || _zoomParam || _dragParam);

		const isUnmodified =
			!isActionActive &&
			!isDragged &&
			!isPinned(targetEl) &&
			rot === 0 &&
			flipX === 1 &&
			flipY === 1 &&
			!hasOpac &&
			!hasBright &&
			!hasEffects &&
			data &&
			size &&
			Math.abs(size.w - data.sw) < 2 &&
			Math.abs(size.h - data.sh) < 2;

		if (isUnmodified) {
			const gRoot = getElData(targetEl, _galleryRootkey) || findGalleryRoot(src_elem);
			const swapSlot = getElData(targetEl, _swapSlotkey);
			const sourceFullyReset = clearImgEx(src_elem);
			_modifiedElements.delete(src_elem);
			if (sourceFullyReset && getPanelHost()) {
				if (!rebindPanelOrActiveGalleryImg(src_elem, gRoot, swapSlot)) {
					if (destroyPanel()) setZoom();
				}
			}
		}
	} else if (!isSingleImgView) {
		const data = getElData(targetEl, _firstkey);
		const size = getElData(targetEl, _sizekey);
		const isZoomed = data && size && (Math.abs(size.w - data.sw) > 2 || Math.abs(size.h - data.sh) > 2);

		if (!isZoomed && data && data.origStyle && targetEl.style.minWidth) {
			if (!_singleImgPage) targetEl.style.removeProperty("display");
			const sizeProps = [
				"left", "top", "width", "height", "max-width", "max-height", "min-width", "min-height",
				"flex-shrink", "contain", "margin", "justify-self", "align-self", "object-fit",
				"background-size", "background-position", "background-repeat"
			];
			for (const prop of sizeProps) targetEl.style.removeProperty(prop);

			targetEl.style.left = data.origStyle.left;
			targetEl.style.top = data.origStyle.top;
			targetEl.style.width = data.origStyle.width;
			targetEl.style.height = data.origStyle.height;
			targetEl.style.maxWidth = data.origStyle.maxWidth;
			targetEl.style.maxHeight = data.origStyle.maxHeight;
			targetEl.style.minWidth = data.origStyle.minWidth || "";
			targetEl.style.minHeight = data.origStyle.minHeight || "";
			targetEl.style.marginTop = data.origStyle.marginTop || "";
			targetEl.style.marginRight = data.origStyle.marginRight || "";
			targetEl.style.marginBottom = data.origStyle.marginBottom || "";
			targetEl.style.marginLeft = data.origStyle.marginLeft || "";
			targetEl.style.justifySelf = data.origStyle.justifySelf || "";
			targetEl.style.alignSelf = data.origStyle.alignSelf || "";
			targetEl.style.objectFit = data.origStyle.objectFit || "";
			if (data.origStyle.backgroundSize !== undefined) {
				targetEl.style.backgroundSize = data.origStyle.backgroundSize;
			}
			if (data.origStyle.backgroundPosition) {
				targetEl.style.backgroundPosition = data.origStyle.backgroundPosition;
			} else {
				if (data.origStyle.backgroundPositionX !== undefined) {
					targetEl.style.backgroundPositionX = data.origStyle.backgroundPositionX;
				}
				if (data.origStyle.backgroundPositionY !== undefined) {
					targetEl.style.backgroundPositionY = data.origStyle.backgroundPositionY;
				}
			}
			if (data.origStyle.backgroundRepeat !== undefined) {
				targetEl.style.backgroundRepeat = data.origStyle.backgroundRepeat;
			}
		}
	}

	void targetEl.offsetHeight;
	if (oldTrans.length) restoreInlineTransition(targetEl, oldTrans);
	else releaseTransitionLock(targetEl);
}

function ensureFloating() {
	if (!_img_element || _img_element.tagName.toUpperCase() === "CANVAS") return;

	if (isOwnSrcView(_img_element)) {
		applyPanelBorder();
		return;
	}

	if (!getElData(_img_element, _srckey)) {
		syncBaseRect(_img_element);
		const bData = getElData(_img_element, _firstkey);
		if (!bData) return;

		if (_img_element.isConnected) {
			const curRect = _img_element.classList.contains("fullscreen")
				? _img_element.getBoundingClientRect()
				: getRestRect(_img_element);
			if (curRect.width > 0 && curRect.height > 0) {
				const isBg = Boolean(getElData(_img_element, _bgsrckey));
				const boxW = _img_element.offsetWidth || curRect.width;
				const boxH = _img_element.offsetHeight || curRect.height;
				const cBox = getRenderedContentBox(_img_element, boxW, boxH, isBg);
				bData.sx = curRect.left + window.scrollX + curRect.width / 2 + cBox.offX - bData.sw / 2;
				bData.sy = curRect.top + window.scrollY + curRect.height / 2 + cBox.offY - bData.sh / 2;
			}
		}

		const sz = getElData(_img_element, _sizekey) || { w: bData.sw, h: bData.sh };
		const prevSuppress = _zdSuppressBadge;
		_zdSuppressBadge = true;
		try {
			generateImgEx({ w: sz.w, h: sz.h });
		} finally {
			_zdSuppressBadge = prevSuppress;
		}
	}
	applyPanelBorder();
}

async function ctxZoomCustom() {
	if (!_current_element) return;
	setZoom(_current_element);
	pauseHoverPosterVideo(_img_element);

	if (_rclickTimer) {
		clearTimeout(_rclickTimer);
		_rclickTimer = null;
	}

	let initialData = getElData(_img_element, _firstkey);
	let initialSize = getElData(_img_element, _sizekey);
	if (!initialData || !initialSize) {
		setZoom();
		return;
	}

	const existingPanel = getPanelHost();
	if (existingPanel) {
		syncHoverPreviewPopovers(_img_element);
		syncPanelMountHost(_img_element);
		syncPanelValues();
		applyPanelBorder();
		return;
	}

	const t = (key, fallback) => (browser?.i18n && browser.i18n.getMessage(key)) || fallback;

	if (ctxZoomCustom.isBuilding) return;
	ctxZoomCustom.isBuilding = true;

	const panel = document.createElement("div");
	_panelHover = false;
	_ownNodes.add(panel);
	panel.setAttribute("popover", "manual");
	panel.style.cssText =
		"display: block !important; visibility: visible !important; opacity: 1 !important; pointer-events: auto !important; position: fixed !important; top: 20px; right: 20px; left: auto; bottom: auto; padding: 0 !important; z-index: 2147483647 !important;";

	const shadowRoot = panel.attachShadow({ mode: "closed" });
	_panelShadow = shadowRoot;

	try {
		if (!_panelTemplate) {
			const response = await browser.runtime.sendMessage({ id: "get-panel-template" });
			if (!response?.ok || typeof response.html !== "string") {
				throw new Error(response?.error || "Failed to load panel template");
			}
			_panelTemplate = response.html;
		}

		if (_isExcludedHost || !_img_element || !_img_element.isConnected || getPanelHost()) {
			_panelShadow = null;
			ctxZoomCustom.isBuilding = false;
			return;
		}

		initialData = getElData(_img_element, _firstkey);
		initialSize = getElData(_img_element, _sizekey);
		if (!initialData || !initialSize) {
			_panelShadow = null;
			ctxZoomCustom.isBuilding = false;
			return;
		}

		const curZoom = getZoomPct(initialSize.w, initialData.sw);
		const curWidth = Math.round(getDisplayWidth(_img_element, initialSize.w));
		const curRot = normalizeRot(getElData(_img_element, _rotkey) || 0);
		const curOpac = getOpacityPct(_img_element);
		const curBright = getBrightnessPct(_img_element);

		const parsedPanel = new DOMParser().parseFromString(_panelTemplate, "text/html");
		const styleEls = Array.from(parsedPanel.head.querySelectorAll("style"));
		if (!_panelStyleSheet && styleEls.length) {
			_panelStyleSheet = createConstructableStyleSheet(styleEls.map((el) => el.textContent).join("\n"));
		}
		const adopted = Boolean(_panelStyleSheet) && adoptStyleSheet(shadowRoot, _panelStyleSheet);
		if (!adopted) _panelStyleSheet = null;
		const panelNodes = adopted
			? [...parsedPanel.body.childNodes]
			: [...styleEls, ...parsedPanel.body.childNodes];
		shadowRoot.append(...panelNodes);

		shadowRoot.querySelectorAll("[data-i18n]").forEach((el) => {
			el.textContent = t(el.getAttribute("data-i18n"));
		});
		shadowRoot.querySelectorAll("[data-i18n-title]").forEach((el) => {
			el.title = t(el.getAttribute("data-i18n-title"));
			el.setAttribute("aria-label", el.title);
		});

		panel.setAttribute("role", "dialog");
		panel.setAttribute("aria-label", t("panel_title", "Zoom & Drag"));
		shadowRoot.querySelectorAll(".zd-panel-label").forEach((label) => {
			const row = label.parentElement;
			if (!row) return;
			row.querySelectorAll("input:not(.zd-rot-ghost):not([aria-label])").forEach((input) => input.setAttribute("aria-label", label.textContent));
		});

		shadowRoot.querySelector("#zd-sl-zoom").value = curZoom;
		const initZoomNum = shadowRoot.querySelector("#zd-num-zoom");
		initZoomNum.min = String(Math.min(100, getZoomPct(getMinImageWidth(_img_element), initialData.sw)));
		initZoomNum.value = curZoom;
		shadowRoot.querySelector("#zd-sl-width").value = curWidth;
		const initWidthNum = shadowRoot.querySelector("#zd-num-width");
		initWidthNum.min = String(getMinDisplayWidth(_img_element));
		initWidthNum.value = curWidth;
		shadowRoot.querySelector("#zd-sl-rot").value = curRot;
		shadowRoot.querySelector("#zd-num-rot").value = curRot;
		shadowRoot.querySelector("#zd-sl-opac").value = curOpac;
		shadowRoot.querySelector("#zd-num-opac").value = curOpac;
		shadowRoot.querySelector("#zd-sl-bright").value = curBright;
		shadowRoot.querySelector("#zd-num-bright").value = curBright;
		const initFx = getFilterEffects(_img_element);
		for (const row of _fxRows) {
			shadowRoot.querySelector(`#zd-sl-${row.key}`).value = initFx[row.fx];
			shadowRoot.querySelector(`#zd-num-${row.key}`).value = initFx[row.fx];
		}
		updateEffectButtons(shadowRoot);
		updatePanelMeta(shadowRoot);

		const mountHost = findPanelMountHost(_img_element) || document.body;
		_panelHost = panel;
		syncHoverPreviewPopovers(_img_element, true);
		mountPanelIn(panel, mountHost);
	} catch (error) {
		console.error("[Zoom & Drag] Error loading panel.html:", error);
		_panelShadow = null;
		ctxZoomCustom.isBuilding = false;
		return;
	}

	ctxZoomCustom.isBuilding = false;

	const fitPanelLabels = () => {
		if (!panel.isConnected) return;
		const labels = shadowRoot.querySelectorAll(".zd-panel-label:not(.zd-crop-label)");
		if (!labels.length) return;
		const host = shadowRoot.querySelector(".zd-panel-body") || shadowRoot;
		const wrap = document.createElement("div");
		wrap.setAttribute("aria-hidden", "true");
		wrap.style.cssText =
			"position: fixed !important; left: 0 !important; top: 0 !important; right: auto !important; width: max-content !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; visibility: hidden !important; pointer-events: none !important;";
		for (const label of labels) {
			const text = label.textContent;
			if (!text) continue;
			const probe = document.createElement("span");
			probe.className = "zd-panel-label";
			probe.style.cssText =
				"display: block !important; width: max-content !important; max-width: none !important; overflow: visible !important;";
			probe.textContent = text;
			wrap.appendChild(probe);
		}
		if (!wrap.childElementCount) return;
		let maxW = 0;
		host.appendChild(wrap);
		try {
			const scale = panel.offsetWidth > 0 ? panel.getBoundingClientRect().width / panel.offsetWidth : 1;
			const invScale = scale > 0.01 ? 1 / scale : 1;
			for (const probe of wrap.children) {
				const w = probe.getBoundingClientRect().width * invScale;
				if (w > maxW) maxW = w;
			}
		} finally {
			wrap.remove();
		}
		if (!(maxW > 0)) return;
		const labelW = Math.min(98, Math.max(68, Math.ceil(maxW + 0.5)));
		const extra = Math.max(0, labelW - 85);
		const gapDrop = Math.min(3, Math.ceil(Math.max(0, extra - 4) / 3));
		const resetShift = extra - gapDrop * 3;
		const flipLoss = Math.max(0, extra - gapDrop);
		const flipPadDrop = Math.min(2, Math.ceil(flipLoss / 4));
		const flipGapDrop = Math.min(2, Math.max(0, flipLoss - flipPadDrop * 4));
		panel.style.setProperty("--zd-label-w", `${labelW}px`);
		panel.style.setProperty("--zd-row-gap", `${10 - gapDrop}px`);
		panel.style.setProperty("--zd-reset-mr", `${-resetShift}px`);
		panel.style.setProperty("--zd-flip-gap", `${8 - flipGapDrop}px`);
		panel.style.setProperty("--zd-flip-pad-x", `${8 - flipPadDrop}px`);
	};
	fitPanelLabels();

	const snapPx = (v) => {
		const dpr = window.devicePixelRatio || 1;
		return Math.round(v * dpr) / dpr;
	};

	const snapPanelPos = () => {
		if (!panel.isConnected) return;
		const rect = panel.getBoundingClientRect();
		panel.style.left = `${snapPx(rect.left)}px`;
		panel.style.top = `${snapPx(rect.top)}px`;
		panel.style.right = "auto";
	};

	const panelHeader = shadowRoot.getElementById("zd-panel-header");
	let panelBaseWidth = 0;
	let lastPanelSb = -1;
	const syncPanelScrollbar = () => {
		if (!panel.isConnected) return;
		const hasScroll = panel.scrollHeight > panel.clientHeight;
		const cs = getComputedStyle(panel);
		const borderW = parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) || 0;
		const panelW = panel.getBoundingClientRect().width;
		const headerW = panelHeader ? panelHeader.getBoundingClientRect().width : 0;
		const innerW = headerW > 0 ? headerW : panel.clientWidth;
		const rawSb = hasScroll ? Math.max(0, panelW - innerW - borderW) : 0;
		const sb = rawSb >= 1 ? Math.round(rawSb * 100) / 100 : 0;
		if (Math.abs(sb - lastPanelSb) < 0.05) return;
		lastPanelSb = sb;

		if (!sb) {
			panel.style.setProperty("--zd-pad-r", "20px");
			panel.style.removeProperty("min-width");
			panelBaseWidth = panelW;
			return;
		}

		const base = panelBaseWidth || Math.max(420, panelW - sb);
		const absorbed = Math.min(sb, 14);
		const extra = sb - absorbed;
		panel.style.setProperty("--zd-pad-r", `${20 - absorbed}px`);
		if (extra > 0) panel.style.setProperty("min-width", `${base + extra}px`, "important");
		else panel.style.removeProperty("min-width");
	};

	const panelInertObserver = protectOwnUiFromInert(panel);
	const panelScrollbarObserver = new ResizeObserver(syncPanelScrollbar);
	panelScrollbarObserver.observe(panel);

	requestAnimationFrame(() => {
		if (panel.isConnected) {
			syncPanelScrollbar();
			snapPanelPos();
		}
	});

	const markTruncatedLabels = () => {
		shadowRoot.querySelectorAll(".zd-panel-label").forEach((label) => {
			if (label.scrollWidth > label.clientWidth) {
				label.title = label.textContent;
				label.style.cursor = "help";
			}
		});
		shadowRoot.querySelectorAll(".zd-fx-btn, .zd-flip-group .zd-panel-btn").forEach((btn) => {
			const span = btn.querySelector("span");
			if (!span) return;
			if (span.scrollWidth > span.clientWidth) btn.title = span.textContent;
			else btn.removeAttribute("title");
		});
	};
	markTruncatedLabels();

	panel.addEventListener("mouseleave", () => {
		if (isDraggingPanel) return;
		_panelHover = false;
		if (shadowRoot.activeElement) shadowRoot.activeElement.blur();
		removePanelBorder();
	});

	panel.addEventListener("mouseenter", () => {
		if (isDraggingPanel) return;
		_panelHover = true;
		applyPanelBorder();
		triggerFrameTransitionSync(500);
	});

	const isEmptyPanelArea = (target, e) => {
		const panelRect = panel.getBoundingClientRect();
		if (e.clientX >= panelRect.left + panel.clientLeft + panel.clientWidth) return false;
		if (target.closest(".zd-panel-row, .zd-filter-head, .zd-menu, #zd-toast")) return false;
		if (
			target.classList.contains("zd-panel-body") ||
			target.id === "zd-filter-body" ||
			target.classList.contains("zd-panel-footer")
		) {
			const r = target.getBoundingClientRect();
			const cs = getComputedStyle(target);
			const inInner =
				e.clientX >= r.left + parseFloat(cs.paddingLeft) &&
				e.clientX <= r.right - parseFloat(cs.paddingRight) &&
				e.clientY >= r.top + parseFloat(cs.paddingTop) &&
				e.clientY <= r.bottom - parseFloat(cs.paddingBottom);
			return !inInner;
		}
		return true;
	};

	shadowRoot.addEventListener("mousedown", (e) => {
		if (_img_element && !getElData(_img_element, _srckey) && !isElementModified(_img_element)) {
			syncBaseRect(_img_element);
			syncPanelValues();
		}
		const target = e.target;
		if (target.tagName.toUpperCase() === "BUTTON" || target.closest("button") || target.id === "zd-btn-x") {
			e.preventDefault();
			return;
		}
		if (target.tagName.toUpperCase() === "INPUT" || (target.id && (target.id.includes("opac") || target.id.includes("bright")))) {
			return;
		}
		if (target.closest(".zd-menu")) return;
		if (target.id === "zd-panel-header" || target.closest("#zd-panel-header")) return;
		if (e.button === 0 && isEmptyPanelArea(target, e)) {
			e.preventDefault();
			startPanelDrag(e);
		}
	});

	const onOutsideAction = (e) => {
		if (!getPanelHost()) {
			window.removeEventListener("mousedown", onOutsideAction, true);
			return;
		}
		if (panel && !e.composedPath().includes(panel)) {
			removePanelBorder();
		}
	};

	window.addEventListener("mousedown", onOutsideAction, true);

	const stopProp = (e) => e.stopPropagation();
	[
		..._ownUiShieldEvts, "touchmove", "wheel",
		"keydown", "keyup", "keypress",
		"beforeinput", "input", "compositionstart", "compositionupdate", "compositionend"
	].forEach((evt) => shadowRoot.addEventListener(evt, stopProp));
	[..._ownUiShieldEvts, "touchmove", "wheel"].forEach((evt) => panel.addEventListener(evt, stopProp));

	const focusEvts = ["focusin", "focusout", "focus", "blur"];
	const shieldFocus = (e) => {
		if (!getPanelHost()) {
			focusEvts.forEach((evt) => window.removeEventListener(evt, shieldFocus, true));
			return;
		}
		if (e.composedPath().includes(panel) || e.relatedTarget === panel) {
			e.stopImmediatePropagation();
		}
	};

	focusEvts.forEach((evt) => window.addEventListener(evt, shieldFocus, true));

	const getInputStep = (id, shift) => {
		if (id.includes("blur")) return shift ? 0.1 : 0.02;
		if (!shift) return 1;
		if (id.includes("rot")) return 15;
		if (id.includes("crop")) return 10;
		if (id.includes("width")) return 100;
		if (id.includes("zoom")) return 10;
		return 5;
	};

	const stepInput = (target, dir, shift) => {
		const val = parseFloat(target.value);
		if (isNaN(val)) return;
		const minStr = target === els.zSl ? els.zNum.min : target.min;
		const min = minStr !== "" ? Number(minStr) : -Infinity;
		const max = target.max !== "" ? Number(target.max) : Infinity;
		const next = Math.round(Math.min(max, Math.max(min, val + dir * getInputStep(target.id, shift))) * 1000) / 1000;
		if (next === val) return;
		target.value = next;
		target.dispatchEvent(new Event("input"));
	};

	let hoverInput = null;

	shadowRoot.addEventListener("mouseover", (e) => {
		const target = e.target;
		if (target.tagName === "INPUT" && (target.type === "range" || target.type === "number")) hoverInput = target;
	});

	shadowRoot.addEventListener("mouseout", (e) => {
		if (e.target === hoverInput) hoverInput = null;
	});

	const onHoverKey = (e) => {
		if (!getPanelHost()) {
			window.removeEventListener("keydown", onHoverKey, true);
			return;
		}
		const target = hoverInput;
		if (!target || !panel.matches(":hover") || e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowDown" && e.key !== "ArrowLeft") return;
		if (shadowRoot.activeElement === target && target.type === "number") return;
		if (!e.composedPath().includes(panel) && (isEditableTarget(e.target) || isEditableTarget(document.activeElement))) return;

		e.preventDefault();
		e.stopPropagation();
		e.stopImmediatePropagation();

		const dir = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : -1;
		stepInput(target, dir, e.shiftKey);
	};

	window.addEventListener("keydown", onHoverKey, true);

	shadowRoot.addEventListener(
		"wheel",
		(e) => {
			const target = e.target;
			const isStepInput = target.tagName === "INPUT" && (target.type === "range" || target.type === "number");
			if (isStepInput || panel.scrollHeight <= panel.clientHeight) e.preventDefault();
			if (isStepInput) stepInput(target, e.deltaY < 0 ? 1 : -1, e.shiftKey);
		},
		{ passive: false }
	);

	const keyEvts = ["keydown", "keypress", "keyup"];
	const shieldKey = (e) => {
		if (!getPanelHost()) {
			keyEvts.forEach((evt) => window.removeEventListener(evt, shieldKey, true));
			return;
		}
		if (!e.composedPath().includes(panel)) return;

		if (e.type === "keydown") {
			const target = shadowRoot.activeElement;
			if (target === menuBtn && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
				e.preventDefault();
				openMenu(true);
			} else if (!menuEl.hidden && target && menuEl.contains(target)) {
				if (e.key === "Escape") {
					e.preventDefault();
					closeMenu(true);
				} else if (e.key === "Tab") {
					closeMenu(false);
				} else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
					e.preventDefault();
					const items = [...menuEl.querySelectorAll(".zd-menu-item:not([disabled])")];
					const next = getMenuFocusIndex(e.key, items.length, items.indexOf(target));
					if (next >= 0) items[next].focus();
				}
			} else if (
				e.shiftKey &&
				target &&
				target.tagName === "INPUT" &&
				(target.type === "range" || target.type === "number") &&
				(e.key === "ArrowUp" || e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft")
			) {
				e.preventDefault();
				const dir = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : -1;
				stepInput(target, dir, true);
			}
		}

		e.stopImmediatePropagation();
	};

	keyEvts.forEach((evt) => window.addEventListener(evt, shieldKey, true));

	const els = {
		zSl: shadowRoot.getElementById("zd-sl-zoom"),
		zNum: shadowRoot.getElementById("zd-num-zoom"),
		wSl: shadowRoot.getElementById("zd-sl-width"),
		wNum: shadowRoot.getElementById("zd-num-width"),
		rSl: shadowRoot.getElementById("zd-sl-rot"),
		rNum: shadowRoot.getElementById("zd-num-rot"),
		oSl: shadowRoot.getElementById("zd-sl-opac"),
		oNum: shadowRoot.getElementById("zd-num-opac"),
		bSl: shadowRoot.getElementById("zd-sl-bright"),
		bNum: shadowRoot.getElementById("zd-num-bright"),
		fxRows: _fxRows.map((row) => ({
			...row,
			sl: shadowRoot.getElementById(`zd-sl-${row.key}`),
			num: shadowRoot.getElementById(`zd-num-${row.key}`)
		}))
	};

	const header = shadowRoot.getElementById("zd-panel-header");
	const btnX = shadowRoot.getElementById("zd-btn-x");
	const dragCursorEls = [
		panel,
		header,
		btnX,
		shadowRoot.getElementById("zd-panel-meta"),
		shadowRoot.getElementById("zd-panel-meta-file")
	].filter(Boolean);
	let isDraggingPanel = false;
	let dragOffsetX = 0;
	let dragOffsetY = 0;

	const onPanelMove = (e) => {
		if (!getPanelHost() || !isDraggingPanel) {
			window.removeEventListener("mousemove", onPanelMove, true);
			window.removeEventListener("mouseup", onPanelUp, true);
			window.removeEventListener("blur", onPanelUp);
			return;
		}
		if (!(e.buttons & 1)) {
			onPanelUp();
			return;
		}
		panel.style.left = `${snapPx(e.clientX - dragOffsetX)}px`;
		panel.style.top = `${snapPx(e.clientY - dragOffsetY)}px`;
		panel.style.right = "auto";
	};

	const onPanelUp = () => {
		window.removeEventListener("mousemove", onPanelMove, true);
		window.removeEventListener("mouseup", onPanelUp, true);
		window.removeEventListener("blur", onPanelUp);
		if (isDraggingPanel) {
			isDraggingPanel = false;
			for (const el of dragCursorEls) el.style.removeProperty("cursor");
			if (!panel.matches(":hover")) {
				_panelHover = false;
				shadowRoot.activeElement?.blur();
				removePanelBorder();
			}
			triggerFrameTransitionSync(0);
		}
	};

	const startPanelDrag = (e) => {
		isDraggingPanel = true;
		for (const el of dragCursorEls) el.style.setProperty("cursor", "grabbing", "important");
		const rect = panel.getBoundingClientRect();
		dragOffsetX = e.clientX - rect.left;
		dragOffsetY = e.clientY - rect.top;
		window.addEventListener("mousemove", onPanelMove, true);
		window.addEventListener("mouseup", onPanelUp, true);
		window.addEventListener("blur", onPanelUp);
	};

	header.addEventListener("mousedown", (e) => {
		if (e.button !== 0 || e.target === btnX) return;
		startPanelDrag(e);
	});

	const onPanelResize = () => {
		if (!getPanelHost()) {
			window.removeEventListener("resize", onPanelResize);
			return;
		}
		syncPanelScrollbar();
		if (!isDraggingPanel) snapPanelPos();
	};

	window.addEventListener("resize", onPanelResize);

	let rafId = null;

	const updateSize = (explicitFullW = null) => {
		const skipBadge = _zdSuppressBadge;

		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}

		syncBaseRect(_img_element);

		const bData = getElData(_img_element, _firstkey);
		if (!bData) return;

		const rawFullW = explicitFullW !== null ? explicitFullW : getFullWidth(_img_element, parseFloat(els.wNum.value));
		const targetW = Math.max(getMinImageWidth(_img_element), rawFullW);
		const isDefault = Math.abs(targetW - bData.sw) < 1;
		const isFloating = Boolean(getElData(_img_element, _srckey));

		if (!isDefault || isFloating) ensureFloating();
		if (rafId) cancelAnimationFrame(rafId);

		rafId = requestAnimationFrame(() => {
			rafId = null;
			if (!_img_element) return;
			disableAnim(_img_element);
			syncBaseRect(_img_element);
			if (
				isDefault &&
				!getElData(_img_element, _srckey) &&
				!(isOwnSrcView(_img_element) && (hasCrop(_img_element) || _cropModeImg === _img_element))
			) {
				setImageRect(null);
			} else {
				const origElem = getElData(_img_element, _srckey) || _img_element;
				const isBg = Boolean(getElData(origElem, _bgsrckey));
				if (isDefault && origElem !== _img_element) {
					const origStyle = window.getComputedStyle(origElem);
					const svgFit = isBg && isSvgImageElement(origElem) ? getSvgImageFit(origElem) : null;
					const effectiveFit = getEffectiveObjectFit(origElem, origStyle, svgFit);
					_img_element.style.setProperty("object-fit", effectiveFit, "important");
					const isVideoPoster = isBg && origElem.tagName === "VIDEO";
					_img_element.style.setProperty(
						"object-position",
						effectiveFit === "cover"
							? (svgFit ? svgFit.pos : isBg && !isVideoPoster ? origStyle.backgroundPosition : origStyle.objectPosition) || "center"
							: "center",
						"important"
					);
				}
				const targetH = getObjectFitHeight(_img_element, targetW, bData);
				const limSize = clampMaxSide(targetW, targetH);
				setImageRect({ w: limSize.w, h: limSize.h });
			}
			if (isPanelHovered() || panelHasFocus()) applyPanelBorder();
			if (!skipBadge) showZoomBadge();
		});
	};

	const updateRot = (skipBadge = false) => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}

		syncBaseRect(_img_element);

		const rot = parseInt(els.rNum.value, 10) || 0;
		if (rot !== 0 || getElData(_img_element, _srckey)) ensureFloating();

		disableAnim(_img_element);
		syncBaseRect(_img_element);
		imgRotate(rot);
		applyPanelBorder();
		if (!skipBadge) showZoomBadge();
	};

	const updateFilters = () => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}

		disableAnim(_img_element);
		syncBaseRect(_img_element);

		const opac = parseInt(els.oNum.value, 10) || 100;
		const bright = parseInt(els.bNum.value, 10) || 100;
		const fx = getFilterEffects(_img_element);
		for (const row of els.fxRows) {
			const val = parseFloat(row.num.value);
			fx[row.fx] = Number.isFinite(val) ? Math.round(Math.min(row.max, Math.max(row.min, val)) * 100) / 100 : row.def;
		}

		if (opac !== 100 || bright !== 100 || hasFxAdjustments(fx) || getElData(_img_element, _srckey)) {
			ensureFloating();
		}

		ensureElevatedZIndex(_img_element);

		applyFilterAndOpacity(_img_element, opac, bright, fx);

		const reflect = (sl, num, val) => {
			if (num.matches(":focus-visible")) return;
			sl.value = num.value = val;
			updateSliderFill(sl);
		};
		reflect(els.oSl, els.oNum, opac);
		reflect(els.bSl, els.bNum, bright);
		els.fxRows.forEach((row) => reflect(row.sl, row.num, fx[row.fx]));
		updateEffectButtons(shadowRoot);

		if (!getElData(_img_element, _srckey)) {
			if (isElementModified(_img_element)) {
				_img_element.style.setProperty("cursor", "default", "important");
			} else {
				_img_element.style.removeProperty("cursor");
			}
		} else {
			_img_element.style.removeProperty("cursor");
		}

		applyPanelBorder();

		if (isOwnSrcView(_img_element)) {
			const size = getElData(_img_element, _sizekey);
			if (size) checkSingleImgActivation(_img_element, size.w, size.h);
		}
	};

	const sync = (sl, num, type, defVal, min, max) => {
		const getLimit = () => {
			if (_img_element) syncBaseRect(_img_element);
			const bData = getElData(_img_element, _firstkey);
			if (type !== "size" || !bData) return max;
			const maxFullW = getMaxWidth(bData);
			if (num === els.zNum) return Math.min(max, Math.floor((maxFullW / bData.sw) * 100));
			const maxDisplayW = Math.max(min, Math.floor(getDisplayWidth(_img_element, maxFullW)));
			return Math.min(max, maxDisplayW);
		};

		const getMin = () => {
			if (type !== "size") return min;
			if (_img_element) syncBaseRect(_img_element);
			if (num === els.wNum) return getMinDisplayWidth(_img_element);
			if (num !== els.zNum) return min;
			const minFullW = getMinImageWidth(_img_element);
			const bData = getElData(_img_element, _firstkey);
			return bData ? Math.min(100, getZoomPct(minFullW, bData.sw)) : min;
		};

		const applyValues = (rawVal, forceInputUpdate) => {
			if (_img_element) syncBaseRect(_img_element);
			const bData = getElData(_img_element, _firstkey);
			if (!bData) return;

			let val = parseFloat(rawVal);
			if (isNaN(val)) val = typeof defVal === "function" ? defVal() : defVal;
			const limit = getLimit();
			const lo = getMin();
			if (val > limit) val = limit;
			if (val < lo) val = lo;

			sl.value = val;
			if (forceInputUpdate) num.value = val;

			if (type === "size") {
				if (num === els.zNum || sl === els.zSl) {
					const minFullW = getMinImageWidth(_img_element);
					let newFullW = bData.sw * (val / 100);
					if (newFullW < minFullW) {
						newFullW = minFullW;
						val = getZoomPct(minFullW, bData.sw);
						sl.value = val;
						if (forceInputUpdate) num.value = val;
					}
					els.wSl.value = els.wNum.value = Math.round(getDisplayWidth(_img_element, newFullW));
					updateSliderFill(els.wSl);
					updateSize(newFullW);
				} else {
					const newFullW = getFullWidth(_img_element, val);
					els.zSl.value = els.zNum.value = getZoomPct(newFullW, bData.sw);
					updateSliderFill(els.zSl);
					updateSize(newFullW);
				}
			} else if (type === "rot") {
				updateRot();
			} else {
				updateFilters();
			}
		};

		sl.addEventListener("input", (e) => {
			applyValues(e.target.value, true);
			updateSliderFill(e.target);
		});

		num.addEventListener("input", (e) => {
			const val = parseFloat(e.target.value);
			const limit = getLimit();
			if (val > limit) {
				applyValues(limit, true);
				updateSliderFill(sl);
			} else if (!isNaN(val) && val >= getMin()) {
				sl.value = val;
				const bData = getElData(_img_element, _firstkey);
				if (bData && type === "size") {
					if (num === els.zNum) {
						const minFullW = getMinImageWidth(_img_element);
						const newFullW = Math.max(minFullW, bData.sw * (val / 100));
						els.wSl.value = els.wNum.value = Math.round(getDisplayWidth(_img_element, newFullW));
						updateSliderFill(els.wSl);
						updateSize(newFullW);
					} else {
						const newFullW = getFullWidth(_img_element, val);
						els.zSl.value = els.zNum.value = getZoomPct(newFullW, bData.sw);
						updateSliderFill(els.zSl);
						updateSize(newFullW);
					}
				} else if (type === "rot") {
					updateRot();
				} else {
					updateFilters();
				}
				updateSliderFill(sl);
			}
		});

		num.addEventListener("change", (e) => {
			applyValues(e.target.value, true);
			updateSliderFill(sl);
		});

		num.addEventListener("blur", () => {
			const val = parseFloat(num.value);
			if (isNaN(val) || val < getMin() || val > getLimit()) {
				applyValues(num.value, true);
				updateSliderFill(sl);
			}
		});
	};

	sync(els.zSl, els.zNum, "size", 100, 1, Infinity);
	sync(
		els.wSl,
		els.wNum,
		"size",
		() => {
			const bData = getElData(_img_element, _firstkey);
			return bData ? Math.round(getDisplayWidth(_img_element, bData.sw)) : initialData.sw;
		},
		1,
		_maxExportSide
	);
	sync(els.rSl, els.rNum, "rot", 0, -180, 180);
	sync(els.oSl, els.oNum, "filter", 100, 10, 100);
	sync(els.bSl, els.bNum, "filter", 100, 10, 200);
	els.fxRows.forEach((row) => sync(row.sl, row.num, "filter", row.def, row.min, row.max));

	const bindMiniReset = (btnId, inputEl, defaultVal) => {
		const btn = shadowRoot.getElementById(btnId);
		if (!btn) return;
		btn.addEventListener("click", () => {
			const val = typeof defaultVal === "function" ? defaultVal() : defaultVal;
			_zdSuppressBadge = true;
			inputEl.value = val;
			inputEl.dispatchEvent(new Event("change"));
			hideBadgeImmediate();
			_zdSuppressBadge = false;
		});
	};

	bindMiniReset("zd-btn-reset-zoom", els.zNum, 100);
	bindMiniReset("zd-btn-reset-width", els.zNum, 100);
	bindMiniReset("zd-btn-reset-rot", els.rNum, 0);
	bindMiniReset("zd-btn-reset-opac", els.oNum, 100);
	bindMiniReset("zd-btn-reset-bright", els.bNum, 100);
	els.fxRows.forEach((row) => bindMiniReset(`zd-btn-reset-${row.key}`, row.num, row.def));

	const btnFlipH = shadowRoot.getElementById("zd-btn-flip-h");
	const btnFlipV = shadowRoot.getElementById("zd-btn-flip-v");

	const handleFlip = (flipKey) => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}
		_zdSuppressBadge = true;
		ensureFloating();
		const currentFlip = (getElData(_img_element, flipKey) || 1) * -1;
		setElData(_img_element, flipKey, currentFlip);
		updateRot(true);
		hideBadgeImmediate();
		_zdSuppressBadge = false;
	};

	btnFlipH.addEventListener("click", () => handleFlip(_flipXkey));
	btnFlipV.addEventListener("click", () => handleFlip(_flipYkey));

	const handleEffect = (type) => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}
		_zdSuppressBadge = true;
		ensureFloating();
		disableAnim(_img_element);
		syncBaseRect(_img_element);

		if (type === "pixel") {
			setPixelMode(_img_element, !isPixelMode(_img_element));
		} else {
			const fx = getFilterEffects(_img_element);
			fx[type] = !fx[type];
			applyFilterAndOpacity(_img_element, getOpacityPct(_img_element), getBrightnessPct(_img_element), fx);
		}

		ensureElevatedZIndex(_img_element);
		updateEffectButtons(shadowRoot);
		applyPanelBorder();
		hideBadgeImmediate();
		_zdSuppressBadge = false;
	};

	shadowRoot.getElementById("zd-btn-invert").addEventListener("click", () => handleEffect("invert"));
	shadowRoot.getElementById("zd-btn-gray").addEventListener("click", () => handleEffect("gray"));
	shadowRoot.getElementById("zd-btn-pixel").addEventListener("click", () => handleEffect("pixel"));

	shadowRoot.getElementById("zd-btn-reset-filters").addEventListener("click", () => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}
		_zdSuppressBadge = true;
		disableAnim(_img_element);
		syncBaseRect(_img_element);
		els.oSl.value = els.oNum.value = 100;
		els.bSl.value = els.bNum.value = 100;
		els.fxRows.forEach((row) => {
			row.sl.value = row.num.value = row.def;
		});
		[els.oSl, els.bSl, ...els.fxRows.map((row) => row.sl)].forEach(updateSliderFill);
		applyFilterAndOpacity(_img_element, 100, 100, normalizeEffects(null));
		updateEffectButtons(shadowRoot);
		applyPanelBorder();
		hideBadgeImmediate();
		_zdSuppressBadge = false;
	});

	const filterToggle = shadowRoot.getElementById("zd-btn-filters");
	const filterBody = shadowRoot.getElementById("zd-filter-body");
	const setFiltersOpen = (open) => {
		filterBody.hidden = !open;
		filterToggle.setAttribute("aria-expanded", String(open));
		syncPanelScrollbar();
		if (open) markTruncatedLabels();
	};
	filterToggle.addEventListener("click", () => {
		setFiltersOpen(filterBody.hidden);
		savePanelPrefs();
	});

	shadowRoot.getElementById("zd-btn-fit").addEventListener("click", () => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}
		windowFitting();
		syncPanelValues(true);
		applyPanelBorder();
	});

	const compareBtn = shadowRoot.getElementById("zd-btn-compare");
	const beginCompare = () => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}
		startCompare(_img_element);
		updateEffectButtons(shadowRoot);
	};
	const stopCompare = () => {
		if (!_compareState) return;
		endCompare();
		updateEffectButtons(shadowRoot);
	};
	compareBtn.addEventListener("pointerdown", (e) => {
		if (e.button !== 0) return;
		if (compareBtn.setPointerCapture) compareBtn.setPointerCapture(e.pointerId);
		beginCompare();
	});
	["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach((type) => compareBtn.addEventListener(type, stopCompare));
	compareBtn.addEventListener("keydown", (e) => {
		if ((e.key !== " " && e.key !== "Enter") || e.repeat) return;
		e.preventDefault();
		beginCompare();
	});
	compareBtn.addEventListener("keyup", (e) => {
		if (e.key === " " || e.key === "Enter") stopCompare();
	});

	const rotMarks = [...shadowRoot.querySelectorAll(".zd-rot-ghost")];

	const markAt = (e) =>
		rotMarks.find((ghost) => {
			const r = ghost.getBoundingClientRect();
			const thumb = parseFloat(getComputedStyle(els.rSl).getPropertyValue("--zd-thumb")) || 20;
			const center = r.left + thumb / 2 + (r.width - thumb) * ((Number(ghost.dataset.deg) + 180) / 360);
			return Math.abs(e.clientX - center) <= 9 && Math.abs(e.clientY - (r.top + r.height / 2)) <= 12;
		});

	const markTip = (mark) => {
		if (!mark) return "";
		const deg = Number(mark.dataset.deg);
		return deg < 0 ? `\u2212${Math.abs(deg)}\u00B0` : `+${deg}\u00B0`;
	};
	const setHotMark = (hot) => {
		rotMarks.forEach((mark) => mark.classList.toggle("zd-hot", mark === hot));
		const tip = markTip(hot);
		if (tip) {
			if (els.rSl.title !== tip) els.rSl.title = tip;
		} else if (els.rSl.hasAttribute("title")) {
			els.rSl.removeAttribute("title");
		}
	};

	let rotPress = null;
	els.rSl.addEventListener("pointerdown", (e) => {
		if (els.rSl.hasAttribute("title")) els.rSl.removeAttribute("title");
		const mark = e.button === 0 ? markAt(e) : null;
		rotPress = mark
			? {
					deg: Number(mark.dataset.deg),
					before: parseInt(els.rNum.value, 10) || 0,
					x: e.clientX,
					y: e.clientY,
					time: performance.now(),
					down: true,
					moved: false
				}
			: null;
		if (!rotPress) return;
		const press = rotPress;
		window.addEventListener("pointerup", () => (press.down = false), { once: true, capture: true });
	});
	els.rSl.addEventListener(
		"input",
		(e) => {
			if (!e.isTrusted || !rotPress || !rotPress.down || rotPress.moved) return;
			e.stopImmediatePropagation();
			els.rSl.value = rotPress.before;
		},
		true
	);
	els.rSl.addEventListener("click", (e) => {
		const press = rotPress;
		rotPress = null;
		if (!press || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6 || performance.now() - press.time > 600) return;
		els.rSl.value = press.deg;
		els.rSl.dispatchEvent(new Event("input", { bubbles: true }));
	});
	els.rSl.addEventListener("pointercancel", () => {
		rotPress = null;
	});
	els.rSl.addEventListener("pointermove", (e) => {
		if (rotPress && rotPress.down && !rotPress.moved && Math.hypot(e.clientX - rotPress.x, e.clientY - rotPress.y) > 6) {
			rotPress.moved = true;
		}
		if (e.buttons) return;
		setHotMark(markAt(e));
	});
	els.rSl.addEventListener("pointerleave", () => setHotMark(null));

	const cropWNum = shadowRoot.getElementById("zd-num-crop-w");
	const cropHNum = shadowRoot.getElementById("zd-num-crop-h");
	const cropLockBtn = shadowRoot.getElementById("zd-btn-crop-lock");

	const applyCropDim = (axis, rawVal, forceSelfUpdate) => {
		if (!_img_element || _cropModeImg !== _img_element) return;
		const cb = getCropPixelBounds(_img_element);
		if (!cb) return;

		const isW = axis === "w";
		const lo = isW ? cb.minW : cb.minH;
		const hi = isW ? cb.maxW : cb.maxH;
		let val = parseFloat(rawVal);
		if (isNaN(val)) val = Math.round(isW ? cb.curW : cb.curH);
		val = Math.min(hi, Math.max(lo, val));

		const cur = getCrop(_img_element);
		const next = { ...cur };
		const ratio = getCropAspectRatio(_img_element);

		if (isW) {
			const xAxis = fitCropAxis(cur.l, cur.r, val / cb.fullW);
			next.l = xAxis.start;
			next.r = xAxis.end;
			if (ratio) {
				const targetH = Math.min(cb.fullH, Math.max(1, val / ratio));
				const yAxis = fitCropAxis(cur.t, cur.b, targetH / cb.fullH);
				next.t = yAxis.start;
				next.b = yAxis.end;
			}
		} else {
			const yAxis = fitCropAxis(cur.t, cur.b, val / cb.fullH);
			next.t = yAxis.start;
			next.b = yAxis.end;
			if (ratio) {
				const targetW = Math.min(cb.fullW, Math.max(1, val * ratio));
				const xAxis = fitCropAxis(cur.l, cur.r, targetW / cb.fullW);
				next.l = xAxis.start;
				next.r = xAxis.end;
			}
		}

		const isEmpty = next.l <= 0 && next.t <= 0 && next.r <= 0 && next.b <= 0;
		if (isEmpty) clearElData(_img_element, _cropkey);
		else setElData(_img_element, _cropkey, next);

		const rec = _floatFrames.get(_img_element);
		if (rec && rec.cropBox) layoutCropUi(_img_element, rec);

		if (forceSelfUpdate) (isW ? cropWNum : cropHNum).value = Math.round(val);
		syncPanelValues(true);
	};

	const bindCropDimInput = (input, axis) => {
		if (!input) return;
		input.addEventListener("input", (e) => {
			if (!_img_element || _cropModeImg !== _img_element) return;
			const cb = getCropPixelBounds(_img_element);
			if (!cb) return;
			const lo = axis === "w" ? cb.minW : cb.minH;
			const hi = axis === "w" ? cb.maxW : cb.maxH;
			const val = parseFloat(e.target.value);
			if (val > hi) applyCropDim(axis, hi, true);
			else if (!isNaN(val) && val >= lo) applyCropDim(axis, val, false);
		});
		input.addEventListener("change", (e) => applyCropDim(axis, e.target.value, true));
		input.addEventListener("blur", () => {
			if (!_img_element || _cropModeImg !== _img_element) return;
			const cb = getCropPixelBounds(_img_element);
			if (!cb) return;
			const lo = axis === "w" ? cb.minW : cb.minH;
			const hi = axis === "w" ? cb.maxW : cb.maxH;
			const val = parseFloat(input.value);
			if (isNaN(val) || val < lo || val > hi) applyCropDim(axis, input.value, true);
		});
	};

	bindCropDimInput(cropWNum, "w");
	bindCropDimInput(cropHNum, "h");

	if (cropLockBtn) {
		cropLockBtn.addEventListener("click", () => {
			if (!_img_element || _cropModeImg !== _img_element) return;
			if (getCropAspectRatio(_img_element)) {
				clearElData(_img_element, _cropLockKey);
			} else {
				const cb = getCropPixelBounds(_img_element);
				if (cb && cb.curW > 0 && cb.curH > 0) setElData(_img_element, _cropLockKey, cb.curW / cb.curH);
			}
			syncPanelValues(true);
		});
	}

	shadowRoot.getElementById("zd-btn-crop").addEventListener("click", async () => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}
		if (_cropModeImg) {
			if (shadowRoot.activeElement === cropWNum || shadowRoot.activeElement === cropHNum) {
				shadowRoot.activeElement.blur();
			}
			exitCropMode();
		} else {
			const imgBefore = _img_element;
			if (!(await ensureStylesLoaded())) return;
			if (!getPanelHost() || _img_element !== imgBefore || !_img_element?.isConnected || _cropModeImg) return;
			ensureFloating();
			enterCropMode(_img_element);
		}
		syncPanelValues(true);
		markTruncatedLabels();
		applyPanelBorder();
	});

	shadowRoot.getElementById("zd-btn-reset-crop").addEventListener("click", () => {
		if (!_img_element) return;
		if (shadowRoot.activeElement === cropWNum || shadowRoot.activeElement === cropHNum) {
			shadowRoot.activeElement.blur();
		}
		setCrop(_img_element, null);
		syncPanelValues(true);
	});

	const handlePin = () => {
		if (!_img_element) {
			const target = getActiveImageTarget(false);
			if (target) setZoom(target, null, true);
			else return;
		}
		togglePinned(_img_element);
	};

	shadowRoot.getElementById("zd-btn-pin").addEventListener("click", handlePin);

	const getStableImgId = (imgEl) => {
		if (!imgEl) return null;
		const bgUrl = getElData(imgEl, _bgsrckey);
		if (imgEl.tagName === "VIDEO") return getVideoPosterUrl(imgEl) || bgUrl || null;
		return (
			imgEl.getAttribute("src") ||
			imgEl.getAttribute("srcset") ||
			imgEl.currentSrc ||
			imgEl.src ||
			(bgUrl ? extractBgUrl(imgEl) || (imgEl.hasAttribute("data-zd-float-hidden") ? bgUrl : null) : null)
		);
	};

	let initialPageKey = getPageKey();
	const initialIsFloat = Boolean(_img_element && getElData(_img_element, _srckey));
	const initialOrigImg = _img_element ? getElData(_img_element, _srckey) || _img_element : null;
	let currentGalleryRoot =
		(initialIsFloat && getElData(_img_element, _galleryRootkey)) || findGalleryRoot(initialOrigImg);
	let currentOuterRoot =
		(initialIsFloat && getElData(_img_element, _outerGalleryRootkey)) || findOuterGalleryRoot(initialOrigImg);
	let currentFixedOverlay =
		(_img_element && getElData(_img_element, _srckey) && getElData(_img_element, _fixedOverlaykey)) ||
		findFixedOverlayRoot(initialOrigImg);
	let currentTopLayerRoot =
		(initialIsFloat && getElData(_img_element, _topLayerRootkey)) ||
		findOpenTopLayerAncestor(initialOrigImg);
	let currentInModalGallery =
		isModalOrOverlayGallery(currentOuterRoot || currentGalleryRoot) || Boolean(currentFixedOverlay);
	let currentInMultiSlide = Boolean(initialOrigImg && isMultiSlideCarousel(initialOrigImg, currentGalleryRoot));
	const getVisibleWidthRatio = (img) => {
		if (!img || !img.isConnected) return 0;
		const r = img.getBoundingClientRect();
		if (r.width <= 0) return 0;
		const vis = getVisibleRect(img);
		return vis ? vis.width / r.width : 0;
	};
	let scrollCarouselLeft = currentGalleryRoot?.matches?.(_scrollSnapGallerySel) ? currentGalleryRoot.scrollLeft : null;
	let trackedVisRatio = scrollCarouselLeft !== null ? getVisibleWidthRatio(initialOrigImg) : 0;
	const syncGalleryMeta = (img, root, outer, fixedOv) => {
		currentInModalGallery = isModalOrOverlayGallery(outer || root) || Boolean(fixedOv);
		currentInMultiSlide = Boolean(img && img.isConnected && isMultiSlideCarousel(img, root));
		scrollCarouselLeft = root?.matches?.(_scrollSnapGallerySel) ? root.scrollLeft : null;
		trackedVisRatio = scrollCarouselLeft !== null ? getVisibleWidthRatio(img) : 0;
	};
	let currentSwapSlot =
		(_img_element && getElData(_img_element, _srckey) && getElData(_img_element, _swapSlotkey)) ||
		findSwapSlotContainer(initialOrigImg);
	let initialSrc = getStableImgId(initialOrigImg);
	let initialBaseUrl = getBaseMediaUrl(initialOrigImg);
	let initialOrigRect = getDocRect(initialOrigImg);
	let currentlyObservedImg = _img_element;
	let lastBaselineOrig = null;

	let _frameBurstRafId = 0;
	let _frameBurstEndTime = 0;
	let _burstMoved = false;
	let _burstNeedsFull = false;
	let _burstAllowDefer = false;
	let _lastSyncedRectStr = "";
	let _lastOffsetW = _img_element ? _img_element.offsetWidth : 0;
	let _lastOffsetH = _img_element ? _img_element.offsetHeight : 0;
	let _lastRectW = _img_element ? Math.round(_img_element.getBoundingClientRect().width) : 0;
	let _lastRectH = _img_element ? Math.round(_img_element.getBoundingClientRect().height) : 0;

	const syncUnmodifiedBaseSize = (preserveTransition = false, screenTf) => {
		if (!_img_element || !_img_element.isConnected || getElData(_img_element, _srckey)) return;
		if (_img_element.hasAttribute("data-zd-float-hidden")) return;
		if (!isElementModified(_img_element)) {
			const curOffsetW = _img_element.offsetWidth;
			const curOffsetH = _img_element.offsetHeight;
			const curRect = _img_element.getBoundingClientRect();
			const curTf = screenTf !== undefined ? screenTf : getEffectiveScreenTransform(_img_element);
			const curUnrot = curTf?.rotated ? getUnrotatedScreenSize(_img_element, curRect, curTf) : null;
			const curRectW = Math.round(curUnrot ? curUnrot.w : curRect.width);
			const curRectH = Math.round(curUnrot ? curUnrot.h : curRect.height);
			const layoutChanged =
				curOffsetW !== _lastOffsetW ||
				curOffsetH !== _lastOffsetH ||
				curRectW !== _lastRectW ||
				curRectH !== _lastRectH;
			_lastOffsetW = curOffsetW;
			_lastOffsetH = curOffsetH;
			_lastRectW = curRectW;
			_lastRectH = curRectH;

			if (layoutChanged) {
				const data = getElData(_img_element, _firstkey);
				if (data?.origStyle && !_img_element.style.getPropertyPriority("min-width")) {
					data.origStyle.width = _img_element.style.width;
					data.origStyle.height = _img_element.style.height;
				}
			}
			if (layoutChanged || !preserveTransition) {
				syncBaseRect(_img_element, false, curTf);
				syncPanelValues();
			}
		}
	};

	const syncPageScale = (screenTf) => {
		const el = _img_element;
		if (!el || !el.isConnected || getElData(el, _srckey) || _dragParam || _rotParam || _zoomParam) return;
		if (isOwnSrcView(el)) return;

		const data = getElData(el, _firstkey);
		const size = getElData(el, _sizekey);
		if (!data || !size || data.scaleX === undefined || !isElementModified(el)) return;

		const live = getLiveScale(el, screenTf);
		if (Math.abs(live.x - data.scaleX) < 0.001 && Math.abs(live.y - data.scaleY) < 0.001) return;

		_ignoringSelfMutations = true;
		try {
			const cssW = size.w / live.x;
			const cssH = size.h / live.y;
			setCssBoxSize(el, cssW, cssH);
			if (data.preserveFootprint && data.boxW > 0 && data.boxH > 0) {
				applyInlineFootprintMargins(el, data, cssW, cssH);
			}
			data.scaleX = live.x;
			data.scaleY = live.y;
		} finally {
			frameSyncObserver.takeRecords();
			_ignoringSelfMutations = false;
		}
	};

	let _animAncestorCache = null;
	const hasRunningTransformAnimation = (el) => {
		if (!el || !el.isConnected) return false;
		const cached = _animAncestorCache;
		if (cached && cached.isConnected && composedContains(cached, el)) {
			const cachedAnims = cached.getAnimations();
			for (let j = 0; j < cachedAnims.length; j++) {
				if (isGeometryAnimation(cachedAnims[j])) return true;
			}
		}
		_animAncestorCache = null;
		for (let p = el, i = 0; i < 8 && p && p !== document.body && p !== document.documentElement; i++, p = composedParent(p)) {
			if (p.nodeType !== 1 || typeof p.getAnimations !== "function") continue;
			const anims = p.getAnimations();
			for (let j = 0; j < anims.length; j++) {
				if (isGeometryAnimation(anims[j])) {
					_animAncestorCache = p;
					return true;
				}
			}
		}
		return false;
	};

	const syncFrameIfActive = (forceFull = false, allowDefer = false) => {
		if (forceFull === true && isDraggingPanel) {
			_burstAllowDefer = allowDefer === true && (!_burstNeedsFull || _burstAllowDefer);
			_burstNeedsFull = true;
			forceFull = false;
		}
		const isFull = forceFull === true;
		const canDeferFull = isFull && allowDefer === true;
		const isInlineActive = Boolean(_img_element && _img_element.isConnected && !getElData(_img_element, _srckey));
		const activeFrame = getPanelFrame();
		const frameVisible = Boolean(activeFrame && activeFrame.style.display !== "none");
		const applyFull = isFull && Boolean(activeFrame && (frameVisible || panel.matches(":hover") || panelHasFocus()));
		const needTf =
			isInlineActive &&
			(frameVisible || applyFull || (!_img_element.hasAttribute("data-zd-float-hidden") && !isElementModified(_img_element)));
		const sharedTf = needTf ? getEffectiveScreenTransform(_img_element) : undefined;
		syncUnmodifiedBaseSize(!isFull, sharedTf);
		syncPageScale(sharedTf);
		if ((frameVisible || applyFull) && _img_element && _img_element.isConnected) {
			const r = getSwitcherLayoutRect(_img_element);
			const tf = isInlineActive ? sharedTf : null;
			const degStr = tf ? tf.deg.toFixed(2) : "0";
			const rectStr = `${r.left.toFixed(2)}_${r.top.toFixed(2)}_${r.width.toFixed(2)}_${r.height.toFixed(2)}_${degStr}`;
			const isAnimating = isInlineActive ? () => hasRunningTransformAnimation(_img_element) : null;
			const deferredDone =
				!isDraggingPanel &&
				(!applyFull || canDeferFull) &&
				_borderDeferSince.el === _img_element &&
				(!isAnimating || !isAnimating() || performance.now() - _borderDeferSince.at >= _borderDeferMaxMs);
			if (applyFull || deferredDone || rectStr !== _lastSyncedRectStr) {
				_lastSyncedRectStr = rectStr;
				if (deferredDone || (applyFull && !canDeferFull)) {
					applyPanelBorder({ screenTf: tf });
				} else if (applyFull) {
					applyPanelBorder({ screenTf: tf, allowDefer: true, isAnimating });
				} else {
					_burstMoved = true;
					applyPanelBorder({ screenTf: tf, frameOnly: true, isAnimating });
				}
			}
		}
	};

	const runFrameBurst = () => {
		_frameBurstRafId = 0;
		if (!getPanelHost()) return;
		const forceFull = _burstNeedsFull;
		const allowDefer = _burstAllowDefer;
		_burstNeedsFull = false;
		_burstAllowDefer = false;
		syncFrameIfActive(forceFull, allowDefer);
		const activeFrame = getPanelFrame();
		const frameVisible = Boolean(activeFrame && activeFrame.style.display !== "none");
		if (
			performance.now() < _frameBurstEndTime ||
			(frameVisible && _img_element && !getElData(_img_element, _srckey) && hasRunningTransformAnimation(_img_element))
		) {
			_frameBurstRafId = requestAnimationFrame(runFrameBurst);
		} else if (!isDraggingPanel && (_burstMoved || _borderDeferSince.el === _img_element)) {
			_burstMoved = false;
			syncUnmodifiedBaseSize(false);
			if (frameVisible && _img_element && _img_element.isConnected) {
				_lastSyncedRectStr = "";
				applyPanelBorder();
			}
		}
	};

	const triggerFrameTransitionSync = (durationMs = 500) => {
		if (!getPanelHost()) return;
		_frameBurstEndTime = Math.max(_frameBurstEndTime, performance.now() + durationMs);
		if (!_frameBurstRafId) {
			_frameBurstRafId = requestAnimationFrame(runFrameBurst);
		}
	};

	const onTransitionOrHoverChange = (e) => {
		if (isDraggingPanel && (e.type === "mouseover" || e.type === "mouseout")) return;
		if (!_img_element || !_img_element.isConnected) return;
		const path = e.composedPath ? e.composedPath() : [e.target];
		const isRelated = path.some(
			(n) => n && n.nodeType === 1 && (n === _img_element || n.contains?.(_img_element) || _img_element.contains?.(n))
		);
		if (isRelated) {
			if (e.type === "transitionend") {
				_lastSyncedRectStr = "";
				syncFrameIfActive(!hasRunningTransformAnimation(_img_element));
			} else {
				syncUnmodifiedBaseSize(true);
			}
			triggerFrameTransitionSync(500);
		}
	};

	const frameResizeObserver = new ResizeObserver(() => {
		syncUnmodifiedBaseSize();
		_lastSyncedRectStr = "";
		syncFrameIfActive();
	});

	window.addEventListener("scroll", syncFrameIfActive, { passive: true, capture: true });
	window.addEventListener("resize", syncFrameIfActive, { passive: true });
	window.addEventListener("transitionrun", onTransitionOrHoverChange, { passive: true, capture: true });
	window.addEventListener("transitionstart", onTransitionOrHoverChange, { passive: true, capture: true });
	window.addEventListener("transitionend", onTransitionOrHoverChange, { passive: true, capture: true });
	window.addEventListener("mouseover", onTransitionOrHoverChange, { passive: true, capture: true });
	window.addEventListener("mouseout", onTransitionOrHoverChange, { passive: true, capture: true });

	const watchedAttrs = ["style", "class", "aria-current", "aria-hidden", "data-active-index"];
	const observeImgAndAncestors = (imgEl) => {
		if (!imgEl) return;
		frameSyncObserver.observe(imgEl, { attributes: true, attributeOldValue: true, attributeFilter: watchedAttrs });
		frameResizeObserver.observe(imgEl);
		let p = composedParent(imgEl);
		for (let i = 0; i < 7 && p && p !== document.body && p !== document.documentElement; i++, p = composedParent(p)) {
			if (p.nodeType === 1) {
				frameSyncObserver.observe(p, { attributes: true, attributeOldValue: true, attributeFilter: watchedAttrs });
				frameResizeObserver.observe(p);
			}
		}
	};

	const isPanelFrameVisible = () => {
		const activeFrame = getPanelFrame();
		return Boolean(activeFrame && (activeFrame.style.display !== "none" || panel.matches(":hover") || panelHasFocus()));
	};

	const requestFullFrameSync = (durationMs = 500, allowDefer = false) => {
		if (!allowDefer) _burstAllowDefer = false;
		else if (!_burstNeedsFull) _burstAllowDefer = true;
		_burstNeedsFull = true;
		triggerFrameTransitionSync(durationMs);
	};

	let _ignoringSelfMutations = false;

	const hasNetAttrChange = (mutations, attr) => {
		const firstOld = new Map();
		for (const m of mutations) {
			if (m.attributeName === attr && !firstOld.has(m.target)) {
				firstOld.set(m.target, m.oldValue ?? "");
			}
		}
		for (const [target, oldVal] of firstOld) {
			if ((target.getAttribute(attr) ?? "") !== oldVal) return true;
		}
		return false;
	};

	const frameSyncObserver = new MutationObserver((mutations) => {
		if (_ignoringSelfMutations) return;

		const slideAttrChanged =
			hasNetAttrChange(mutations, "aria-current") ||
			hasNetAttrChange(mutations, "aria-hidden") ||
			hasNetAttrChange(mutations, "data-active-index");
		const classChanged = hasNetAttrChange(mutations, "class") || slideAttrChanged;
		const styleChanged = hasNetAttrChange(mutations, "style");
		if (!classChanged && !styleChanged) return;

		_ignoringSelfMutations = true;
		try {
			if (_img_element && !getElData(_img_element, _srckey)) {
				if (!isElementModified(_img_element)) {
					const data = getElData(_img_element, _firstkey);
					if (data?.origStyle && !isZdTransitionLock(_img_element)) {
						data.origStyle.transform = getRestInlineTransform(_img_element);
						data.origStyle.transformOrigin = _img_element.style.transformOrigin;
					}
					syncUnmodifiedBaseSize(isDraggingPanel);
					triggerFrameTransitionSync(350);
				} else if (classChanged) {
					const inlineTransform = _img_element.style.getPropertyValue("transform");
					const inlinePriority = _img_element.style.getPropertyPriority("transform");

					_img_element.style.removeProperty("transform");

					const { txPct, tyPct, origMatrix } = extractTransformMatrixData(_img_element);
					const data = getElData(_img_element, _firstkey);
					const size = getElData(_img_element, _sizekey);

					if (data) {
						data.origMatrix = origMatrix;
						data.txPct = txPct;
						data.tyPct = tyPct;

						if (size && Math.abs(size.w - data.sw) <= 2 && Math.abs(size.h - data.sh) <= 2) {
							const curRect = getRestRect(_img_element);
							const rawSw = curRect.width || _img_element.offsetWidth;
							const rawSh = curRect.height || _img_element.offsetHeight;
							if (rawSw > 0 && rawSh > 0) {
								const isBg = Boolean(getElData(_img_element, _bgsrckey));
								const adjusted = adjustSizeToNaturalAspectRatio(_img_element, rawSw, rawSh, isBg);
								data.sw = size.w = adjusted.w;
								data.sh = size.h = adjusted.h;
							}
						}
					}

					if (inlineTransform) {
						_img_element.style.setProperty("transform", inlineTransform, inlinePriority);
					}

					imgRotate(getElData(_img_element, _rotkey) || 0, _img_element);
					syncPanelValues();
				}
			}
		} finally {
			frameSyncObserver.takeRecords();
			_ignoringSelfMutations = false;
		}

		if (!isPanelFrameVisible()) return;
		if (slideAttrChanged) {
			requestFullFrameSync(500, false);
		} else if (classChanged) {
			requestFullFrameSync(500, true);
		} else if (!hasRunningTransformAnimation(_img_element)) {
			requestFullFrameSync(500, false);
		} else {
			triggerFrameTransitionSync(500);
		}
	});

	if (currentlyObservedImg) {
		observeImgAndAncestors(currentlyObservedImg);
	}

	triggerFrameTransitionSync(600);

	let panelCheckInterval = 0;
	let toastTimer = 0;

	const cleanupPanelObservers = () => {
		endCompare();
		exitCropMode();
		if (_panelHost === panel) {
			_panelHost = null;
			_panelMountHost = null;
		}
		if (_panelShadow === shadowRoot) _panelShadow = null;
		if (_panelCleanup === cleanupPanelObservers) _panelCleanup = null;
		_panelPrefsSync = null;
		if (panelCheckInterval) {
			clearInterval(panelCheckInterval);
			panelCheckInterval = 0;
		}
		if (toastTimer) {
			clearTimeout(toastTimer);
			toastTimer = 0;
		}
		if (_frameBurstRafId) {
			cancelAnimationFrame(_frameBurstRafId);
			_frameBurstRafId = 0;
		}
		_burstNeedsFull = false;
		_burstAllowDefer = false;
		frameSyncObserver.disconnect();
		frameResizeObserver.disconnect();
		if (panelInertObserver) panelInertObserver.disconnect();
		panelScrollbarObserver.disconnect();
		window.removeEventListener("scroll", syncFrameIfActive, { capture: true });
		window.removeEventListener("resize", syncFrameIfActive);
		window.removeEventListener("transitionrun", onTransitionOrHoverChange, { capture: true });
		window.removeEventListener("transitionstart", onTransitionOrHoverChange, { capture: true });
		window.removeEventListener("transitionend", onTransitionOrHoverChange, { capture: true });
		window.removeEventListener("mouseover", onTransitionOrHoverChange, { capture: true });
		window.removeEventListener("mouseout", onTransitionOrHoverChange, { capture: true });
		isDraggingPanel = false;
		window.removeEventListener("mousemove", onPanelMove, true);
		window.removeEventListener("mouseup", onPanelUp, true);
		window.removeEventListener("blur", onPanelUp);
		window.removeEventListener("resize", onPanelResize);
		window.removeEventListener("mousedown", onOutsideAction, true);
		window.removeEventListener("mousedown", onMenuOutsideClick, true);
		focusEvts.forEach((evt) => window.removeEventListener(evt, shieldFocus, true));
		keyEvts.forEach((evt) => window.removeEventListener(evt, shieldKey, true));
		window.removeEventListener("keydown", onHoverKey, true);
	};
	_panelCleanup = cleanupPanelObservers;

	const closePanel = () => {
		destroyPanel();
		setZoom();
	};

	btnX.addEventListener("click", closePanel);
	shadowRoot.getElementById("zd-btn-close").addEventListener("click", closePanel);

	const resetFxInputs = () => {
		els.fxRows.forEach((row) => {
			row.sl.value = row.num.value = row.def;
		});
	};

	shadowRoot.getElementById("zd-btn-reset").addEventListener("click", () => {
		exitCropMode();
		if (_singleImgPage && _zoom_ivpDrag) {
			const nimg = getSrcViewImg();
			if (nimg) {
				setZoom(nimg, null, true);
				els.zSl.value = els.zNum.value = 100;
				els.rSl.value = els.rNum.value = 0;
				els.oSl.value = els.oNum.value = 100;
				els.bSl.value = els.bNum.value = 100;
				resetFxInputs();

				unpinImage(nimg);
				nimg.classList.remove(_draggedCls);
				restoreFilterAndOpacity(nimg);
				setElData(nimg, _flipXkey, 1);
				setElData(nimg, _flipYkey, 1);
				imgRotate(0, nimg);
				setImageRect(null, nimg);
				removePanelBorder();
				setZoom();
				setZoom(nimg, null, true);
				syncPanelValues();
				applyPanelBorder();
				return;
			}
		}

		if (!_img_element) {
			const target = findNextModifiedImage(null, true);
			if (target) setZoom(target, null, true);
		}
		if (!_img_element) return;

		const bData = getElData(_img_element, _firstkey);
		if (!bData) return;

		if (rafId) cancelAnimationFrame(rafId);

		const currentImg = _img_element;
		const finalImg = getElData(currentImg, _srckey) || currentImg;
		const floatGalleryRoot = getElData(currentImg, _galleryRootkey) || findGalleryRoot(finalImg) || currentGalleryRoot;
		const floatSwapSlot = getElData(currentImg, _swapSlotkey) || findSwapSlotContainer(finalImg) || currentSwapSlot;

		enableAnim(currentImg);
		currentImg.classList.remove(_draggedCls);
		restoreElementZIndex(currentImg);
		restoreFilterAndOpacity(currentImg);

		setElData(currentImg, _flipXkey, 1);
		setElData(currentImg, _flipYkey, 1);

		const src_elem = getElData(currentImg, _srckey);
		let sourceFullyReset = false;
		if (src_elem) {
			imgRotate(0, currentImg);
			_zdSuppressBadge = true;
			sourceFullyReset = clearImgEx(src_elem);
			_zdSuppressBadge = false;
			_modifiedElements.delete(src_elem);
		}

		if (!sourceFullyReset) {
			setImageRect(null, finalImg);
			imgRotate(0, finalImg);
		}

		_img_element = finalImg;
		_current_element = finalImg;
		removePanelBorder();

		_modifiedElements.delete(currentImg);
		_modifiedElements.delete(finalImg);
		elementDataMap.delete(currentImg);
		elementDataMap.delete(finalImg);
		_galleryBaseline.delete(finalImg);
		finalImg.classList.remove(_draggedCls);

		const onTransitionEnd = (e) => {
			e.target.removeEventListener("transitionend", onTransitionEnd);
			disableAnim(e.target);
		};
		finalImg.addEventListener("transitionend", onTransitionEnd);

		const isFinalVisible = !sourceFullyReset && (isImageShownInViewport(finalImg, true) || isSwitcherHoverActive(finalImg));
		_lastResetElement = isFinalVisible ? finalImg : null;
		const nextTarget = findNextModifiedImage(finalImg, true);

		if (nextTarget) {
			unlockContainers(finalImg);
			attachEvent(nextTarget);
			setZoom(nextTarget, null, true);
			syncPanelValues();
			applyPanelBorder();
		} else if (isFinalVisible) {
			unlockContainers(finalImg);
			attachEvent(finalImg);
			setZoom(finalImg, null, true);
			_modifiedElements.delete(finalImg);
			const freshData = getElData(finalImg, _firstkey) || bData;
			syncPanelValues();

			els.zSl.value = els.zNum.value = 100;
			els.wSl.value = els.wNum.value = Math.round(freshData.sw);
			els.rSl.value = els.rNum.value = 0;
			els.oSl.value = els.oNum.value = 100;
			els.bSl.value = els.bNum.value = 100;
			resetFxInputs();

			[els.zSl, els.wSl, els.rSl, els.oSl, els.bSl, ...els.fxRows.map((row) => row.sl)].forEach((slider) => {
				if (slider) updateSliderFill(slider);
			});

			if (btnFlipH && btnFlipV) {
				btnFlipH.style.background = "var(--bg-btn-neutral)";
				btnFlipH.style.color = "var(--text-btn-neutral)";
				btnFlipV.style.background = "var(--bg-btn-neutral)";
				btnFlipV.style.color = "var(--text-btn-neutral)";
			}
			updateEffectButtons(shadowRoot);

			applyPanelBorder();
		} else if (rebindPanelOrActiveGalleryImg(finalImg, floatGalleryRoot, floatSwapSlot)) {
			unlockContainers(finalImg);
			_lastResetElement = _img_element;
			applyPanelBorder();
		} else {
			unlockContainers(finalImg);
			_img_element = null;
			_current_element = null;
			closePanel();
			resumePosterVideo(finalImg);
		}
	});

	const showPanelToast = (message, isNotice = false, isSuccess = false) => {
		if (toastTimer) {
			clearTimeout(toastTimer);
			toastTimer = 0;
		}
		const oldToast = shadowRoot.getElementById("zd-toast");
		if (oldToast) oldToast.remove();

		const toast = document.createElement("div");
		toast.id = "zd-toast";
		toast.setAttribute("role", "status");
		toast.textContent = message;
		const toastColors = isSuccess
			? "background: #6ea885; color: #fff;"
			: isNotice
				? "background: #f5a623; color: #1a1a1a;"
				: "background: #e63946; color: #fff;";
		toast.style.cssText = `margin: 0 var(--zd-pad-r, 20px) 16px 20px; padding: 10px 12px; border-radius: 6px; font-size: 12px; line-height: 1.4; ${toastColors} white-space: pre-line; word-break: break-word; width: 0; min-width: calc(100% - 20px - var(--zd-pad-r, 20px)); box-sizing: border-box;`;
		shadowRoot.appendChild(toast);
		syncPanelScrollbar();
		toastTimer = setTimeout(() => {
			toastTimer = 0;
			toast.remove();
			syncPanelScrollbar();
		}, isSuccess ? _toastSuccessDurationMs : _toastDurationMs);
	};

	let exportFormat = "png";
	let exportQuality = 92;
	let useOrigName = false;

	const savePanelPrefs = () => {
		const filtersOpen = !shadowRoot.getElementById("zd-filter-body").hidden;
		browser.storage.local.set({ panelPrefs: { exportFormat, exportQuality, useOrigName, filtersOpen } }).catch(() => {});
	};

	const exportErrorMsg = () =>
		t(
			"panel_cors_error",
			"Could not save image.\n\nReason: The source server blocks exporting due to security policies (CORS)."
		);

	const exportTooLargeMsg = () =>
		t(
			"panel_export_source_too_large",
			"Could not save image.\n\nReason: The source server blocks exporting (CORS) and the image file is too large for the fallback download."
		);

	const loadImage = (url, useCors) =>
		new Promise((resolve, reject) => {
			const img = new Image();
			if (useCors) img.crossOrigin = "anonymous";
			img.onload = () => resolve(img);
			img.onerror = reject;
			img.src = url;
		});

	const loadExportSource = (url, isDerived = false) =>
		loadImage(url, true).catch((err) => {
			if (/^(?:blob|data):/i.test(url)) throw err;
			d("Image Load CORS fallback", err, "warn");
			return browser.runtime.sendMessage({ id: "fetch-image", url, derived: isDerived }).then((res) => {
				if (!res || !res.ok) {
					const fetchErr = new Error(res?.error || "fetch-image failed");
					fetchErr.code = res?.code;
					throw fetchErr;
				}
				return loadImage(res.dataUrl, false);
			});
		});

	const renderExportBlob = (format) =>
		new Promise((resolve, reject) => {
			if (!_img_element) {
				const target = getActiveImageTarget(false);
				if (target) setZoom(target, null, true);
			}

			const bData = _img_element ? getElData(_img_element, _firstkey) : null;
			if (!bData) {
				reject(Object.assign(new Error("No image selected"), { code: "no-target" }));
				return;
			}

			const fmt = _exportFormats[format] || _exportFormats.png;
			const liveSize = getElData(_img_element, _sizekey);
			const targetW = Math.max(
				getMinImageWidth(_img_element),
				!rafId && liveSize?.w > 0 ? liveSize.w : getFullWidth(_img_element, parseFloat(els.wNum.value) || bData.sw)
			);
			const targetH = getObjectFitHeight(_img_element, targetW, bData);

			const rot = parseInt(els.rNum.value, 10) || 0;
			const opac = parseInt(els.oNum.value, 10) || 100;
			const bright = parseInt(els.bNum.value, 10) || 100;
			const flipX = getElData(_img_element, _flipXkey) || 1;
			const flipY = getElData(_img_element, _flipYkey) || 1;
			const baseFilter = getBaseFilter(_img_element);
			const baseOpacity = getBaseOpacity(_img_element);
			const fxState = getFilterEffects(_img_element);
			const crop = getCrop(_img_element);
			const smoothing = !isPixelMode(_img_element);
			const fitStyle = window.getComputedStyle(_img_element);
			const isInlineBg = !getElData(_img_element, _srckey) && Boolean(getElData(_img_element, _bgsrckey));
			const isInlineVideoPoster = isInlineBg && _img_element.tagName === "VIDEO";
			const exportSvgFit = isInlineBg && isSvgImageElement(_img_element) ? getSvgImageFit(_img_element) : null;
			const fitMode = getEffectiveObjectFit(_img_element, fitStyle, exportSvgFit);
			const fitPos =
				(exportSvgFit ? exportSvgFit.pos : isInlineBg && !isInlineVideoPoster ? fitStyle.backgroundPosition : fitStyle.objectPosition) || "50% 50%";

			const rad = (rot * Math.PI) / 180;
			const cosA = Math.abs(Math.cos(rad));
			const sinA = Math.abs(Math.sin(rad));
			const hasCropBox = crop.l > 0 || crop.t > 0 || crop.r > 0 || crop.b > 0;
			const rawFit =
				isInlineBg && !isInlineVideoPoster
					? exportSvgFit
						? exportSvgFit.size
						: (fitStyle.backgroundSize || "").trim()
					: fitStyle.objectFit || (isInlineVideoPoster ? "contain" : "fill");
			let exportScale = 1;

			const srcImg = getElData(_img_element, _srckey) || _img_element;
			const bgUrl = getElData(srcImg, _bgsrckey);
			const { original: originalUrl, hiRes: hiResUrl } = getImageUrlInfo(_img_element);
			const isSvgTarget =
				isSvgSource(_img_element) || isSvgSource(srcImg) || /^SVG\b/.test(_imgInfoCache.get(originalUrl) || "");
			let hiResFailed = false;

			const fetchSvgText = async (url, isDerived = false) => {
				if (/^data:image\/svg\+xml/i.test(url)) return decodeSvgDataUrl(url);
				try {
					const res = await fetch(url);
					if (!res.ok) throw new Error(`HTTP ${res.status}`);
					const ct = (res.headers.get("content-type") || "").toLowerCase();
					if (ct && !ct.includes("svg") && !ct.includes("xml") && !ct.includes("text/")) return "";
					const bytes = new Uint8Array(await res.arrayBuffer());
					return decodeSvgBytes(bytes, ct);
				} catch (err) {
					if (/^(?:blob|data):/i.test(url)) throw err;
					d("SVG Fetch CORS fallback", err, "warn");
					const res = await browser.runtime.sendMessage({ id: "fetch-image", url, derived: isDerived });
					if (!res || !res.ok) {
						const fetchErr = new Error(res?.error || "fetch-image failed");
						fetchErr.code = res?.code;
						throw fetchErr;
					}
					return /^data:image\/svg\+xml/i.test(res.dataUrl || "")
						? decodeSvgDataUrl(res.dataUrl)
						: { fallbackDataUrl: res.dataUrl };
				}
			};

			const loadSvgOrRaster = async (url, isDerived = false) => {
				if (isSvgTarget || _svgSrcRe.test(url)) {
					const svgResult = await fetchSvgText(url, isDerived);
					if (typeof svgResult === "string" && svgResult) {
						const svgInfo = parseSvgInfo(svgResult);
						if (svgInfo) return { source: null, svgInfo, rawSvgText: svgResult };
					} else if (svgResult?.fallbackDataUrl) {
						return { source: await loadImage(svgResult.fallbackDataUrl, false), svgInfo: null, rawSvgText: "" };
					}
				}
				const source = await loadExportSource(url, isDerived);
				if (source && (source.naturalWidth === 0 || source.naturalHeight === 0) && !/^data:image\/svg\+xml/i.test(source.src || "")) {
					try {
						const svgResult = await fetchSvgText(url, isDerived);
						if (typeof svgResult === "string" && svgResult) {
							const svgInfo = parseSvgInfo(svgResult);
							if (svgInfo) return { source, svgInfo, rawSvgText: svgResult };
						}
					} catch {}
				}
				return { source, svgInfo: null, rawSvgText: "" };
			};

			const drawToBlob = async ({ source, svgInfo, rawSvgText }) => {
				try {
					let info = svgInfo;
					let svgRaw = rawSvgText;
					if (!info && source && /^data:image\/svg\+xml/i.test(source.currentSrc || source.src || "")) {
						svgRaw = decodeSvgDataUrl(source.currentSrc || source.src || "");
						info = parseSvgInfo(svgRaw);
					}

					const rawNatW = source ? source.naturalWidth || source.width : 0;
					const rawNatH = source ? source.naturalHeight || source.height : 0;
					const natW = info?.w > 0 ? info.w : rawNatW;
					const natH = info?.h > 0 ? info.h : rawNatH;
					const effectiveFit =
						info?.none && fitMode === "contain" && (rawFit === "fill" || rawFit === "100% 100%") ? "fill" : fitMode;

					let boxW = targetW;
					let boxH = targetH;
					let containDraw = null;
					if (effectiveFit === "contain" && natW > 0 && natH > 0) {
						const natRatio = natW / natH;
						const boxRatio = boxW / boxH;
						if (Math.abs(natRatio - boxRatio) / Math.max(natRatio, boxRatio) > 0.005) {
							if (!hasCropBox) {
								if (natRatio > boxRatio) boxH = boxW / natRatio;
								else boxW = boxH * natRatio;
							} else {
								containDraw = getContainDrawRect(effectiveFit, fitPos, natW, natH, boxW, boxH);
							}
						}
					}

					const cropW = Math.max(1, boxW * (1 - crop.l - crop.r));
					const cropH = Math.max(1, boxH * (1 - crop.t - crop.b));
					const cropShiftX = (boxW * (crop.l - crop.r)) / 2;
					const cropShiftY = (boxH * (crop.t - crop.b)) / 2;
					const canvasW = cropW * cosA + cropH * sinA;
					const canvasH = cropW * sinA + cropH * cosA;

					exportScale = Math.min(
						1,
						_maxExportSide / Math.max(canvasW, canvasH),
						Math.sqrt(_maxExportPixels / (canvasW * canvasH))
					);

					let drawSource = source;
					if (info?.canResize) {
						let rW = (containDraw ? containDraw.dw : boxW) * exportScale;
						let rH = (containDraw ? containDraw.dh : boxH) * exportScale;
						if (effectiveFit === "cover" && natW > 0 && natH > 0) {
							const coverScale = Math.max(boxW / natW, boxH / natH) * exportScale;
							rW = natW * coverScale;
							rH = natH * coverScale;
						}
						const rClamp = Math.min(1, _maxExportSide / Math.max(rW, rH), Math.sqrt(_maxExportPixels / (rW * rH)));
						const resizedUrl = buildResizedSvgDataUrl(
							info,
							Math.max(1, Math.round(rW * rClamp)),
							Math.max(1, Math.round(rH * rClamp))
						);
						if (resizedUrl) {
							try {
								drawSource = await loadImage(resizedUrl, false);
							} catch (err) {
								d("SVG Resize Load fallback", err, "warn");
							}
						}
					}
					if (!drawSource && svgRaw) {
						drawSource = await loadImage(encodeSvgDataUrl(svgRaw), false);
					}
					if (!drawSource) throw new Error("No image source available");

					const canvas = document.createElement("canvas");
					canvas.width = Math.max(1, Math.round(canvasW * exportScale));
					canvas.height = Math.max(1, Math.round(canvasH * exportScale));
					const ctx = canvas.getContext("2d");

					ctx.setTransform(1, 0, 0, 1, 0, 0);
					ctx.clearRect(0, 0, canvas.width, canvas.height);
					if (fmt.mime === "image/jpeg") {
						ctx.fillStyle = "#ffffff";
						ctx.fillRect(0, 0, canvas.width, canvas.height);
					}
					ctx.save();
					ctx.imageSmoothingEnabled = smoothing;
					ctx.filter = `${getExportFilter(baseFilter, exportScale)} brightness(${bright}%) ${getExportEffectsFilter(_img_element, exportScale)}`.trim();
					ctx.globalAlpha = (baseOpacity * opac) / 100;

					ctx.translate(canvas.width / 2, canvas.height / 2);
					ctx.scale(exportScale, exportScale);
					ctx.rotate(rad);
					ctx.scale(flipX, flipY);
					if (hasCropBox) {
						ctx.beginPath();
						ctx.rect(-cropW / 2, -cropH / 2, cropW, cropH);
						ctx.clip();
					}
					ctx.translate(-cropShiftX, -cropShiftY);
					const drawNatW = drawSource.naturalWidth || drawSource.width;
					const drawNatH = drawSource.naturalHeight || drawSource.height;
					const coverCrop = getCoverCropRect(effectiveFit, fitPos, drawNatW, drawNatH, boxW, boxH);
					if (coverCrop) {
						const { sx, sy, sw, sh } = coverCrop;
						ctx.drawImage(drawSource, sx, sy, sw, sh, -boxW / 2, -boxH / 2, boxW, boxH);
					} else if (containDraw) {
						const { dx, dy, dw, dh } = containDraw;
						ctx.drawImage(drawSource, dx, dy, dw, dh);
					} else {
						ctx.drawImage(drawSource, -boxW / 2, -boxH / 2, boxW, boxH);
					}
					ctx.restore();

					if (fxState.sharpen > 0) applySharpenToCanvas(canvas, fxState.sharpen);

					return await new Promise((done, fail) => {
						canvas.toBlob(
							(blob) => (blob ? done(blob) : fail(new Error("Canvas export returned no data"))),
							fmt.mime,
							fmt.mime === "image/png" ? undefined : exportQuality / 100
						);
					});
				} catch (err) {
					console.error("Canvas Export Error (CORS/DataURL):", err);
					throw err;
				}
			};

			const finish = (blob) => resolve({ blob, scale: exportScale, hiResFailed });

			if (!bgUrl && srcImg.tagName?.toUpperCase() === "CANVAS") {
				drawToBlob({ source: srcImg, svgInfo: null, rawSvgText: "" }).then(finish).catch(reject);
				return;
			}

			const liveBlobImg =
				/^blob:/i.test(originalUrl) && !bgUrl
					? srcImg.tagName === "IMG" && srcImg.complete && srcImg.naturalWidth > 0
						? srcImg
						: _img_element.tagName === "IMG" && _img_element.complete && _img_element.naturalWidth > 0
							? _img_element
							: null
					: null;
			const loadOriginalSource = () =>
				loadSvgOrRaster(originalUrl).catch((err) => {
					if (liveBlobImg) return { source: liveBlobImg, svgInfo: null, rawSvgText: "" };
					throw err;
				});
			const loadSource = hiResUrl
				? loadSvgOrRaster(hiResUrl, true).catch(() => {
						hiResFailed = true;
						return loadOriginalSource();
					})
				: loadOriginalSource();

			loadSource.then(drawToBlob).then(finish).catch(reject);
		});

	const reportExportError = (err) => {
		if (err?.code === "no-target") return;
		console.error("Image Fallback Error:", err);
		showPanelToast(err?.code === _fetchErrTooLarge ? exportTooLargeMsg() : exportErrorMsg());
	};

	const getExportNotices = (scale, hiResFailed) => {
		const notices = [];
		if (scale < 1) {
			notices.push(
				t(
					"panel_export_downscaled",
					"Image was saved at a reduced size.\n\nReason: The requested size exceeds the maximum export limit."
				)
			);
		}
		if (hiResFailed) {
			notices.push(
				t(
					"panel_export_hires_fallback",
					"The larger image file could not be exported (server restrictions). The displayed original was used instead."
				)
			);
		}
		return notices;
	};

	const downloadBlob = (blob, fileName) => {
		const blobUrl = URL.createObjectURL(blob);
		const link = document.createElement("a");
		_ignoredClickLinks.add(link);
		link.download = fileName;
		link.href = blobUrl;
		link.rel = "noopener";
		link.style.display = "none";

		link.addEventListener(
			"click",
			(evt) => {
				evt.stopPropagation();
				evt.stopImmediatePropagation();
			},
			true
		);

		shadowRoot.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
	};

	const saveBlob = (blob, scale, hiResFailed) => {
		const ext = Object.values(_exportFormats).find((f) => f.mime === blob.type)?.ext || "png";
		const origBase = useOrigName ? getFileNameFromUrl(getImageUrlInfo(_img_element).url).base : "";
		const now = new Date();
		const pad = (n) => String(n).padStart(2, "0");
		const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
		downloadBlob(blob, `${origBase || `zoom_drag_export_${timestamp}`}.${ext}`);

		const notices = getExportNotices(scale, hiResFailed);
		if (notices.length) showPanelToast(notices.join("\n\n"), true);
	};

	const ensureExportTarget = () => {
		if (_img_element) return true;
		const target = getActiveImageTarget(false);
		if (target) setZoom(target, null, true);
		return Boolean(_img_element);
	};

	const copyImageUrl = () => {
		const url = ensureExportTarget() ? getImageUrlInfo(_img_element).url : "";
		const failed = () => showPanelToast(t("panel_url_copy_failed", "Could not copy the URL.\n\nReason: The browser blocked clipboard access here."));
		if (!url) {
			failed();
			return;
		}
		copyTextToClipboard(url).then((ok) => {
			if (ok) showPanelToast(t("panel_url_copied", "Image URL copied to clipboard."), false, true);
			else failed();
		});
	};

	const fetchOriginalBlob = async (url, derived) => {
		if (/^data:/i.test(url)) return dataUrlToBlob(url);
		if (/^blob:/i.test(url)) {
			const response = await fetch(url);
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const blob = await response.blob();
			const mime = await sniffImageMime(blob);
			if (!mime) throw new Error("Not an image");
			return blob.type === mime ? blob : new Blob([blob], { type: mime });
		}

		const sameOrigin = new URL(url, location.href).origin === location.origin;
		try {
			const response = await fetch(url, { credentials: derived && !sameOrigin ? "omit" : "include" });
			if (response.ok) {
				const blob = await response.blob();
				if (blob.type.startsWith("image/")) return blob;
			}
		} catch {
		}
		const res = await browser.runtime.sendMessage({ id: "fetch-image", url, derived });
		if (!res || !res.ok) throw new Error(res?.error || "fetch-image failed");
		return dataUrlToBlob(res.dataUrl);
	};

	const isPlausibleHiRes = async (blob) => {
		const refW = _img_element?.naturalWidth || 0;
		const refH = _img_element?.naturalHeight || 0;
		if (!refW || !refH || blob.type === "image/svg+xml") return true;
		try {
			const bitmap = await createImageBitmap(blob);
			const ratio = bitmap.width / bitmap.height;
			const isOk = bitmap.width >= refW && Math.abs(ratio - refW / refH) / (refW / refH) <= 0.03;
			if (bitmap.close) bitmap.close();
			return isOk;
		} catch {
			return true;
		}
	};

	const saveOriginal = async () => {
		const info = ensureExportTarget() ? getImageUrlInfo(_img_element) : null;
		const candidate = info ? getHiResCandidateUrl(_img_element) : "";
		const urls = info ? [candidate, info.url, info.original].filter((url, i, all) => url && all.indexOf(url) === i) : [];
		for (const url of urls) {
			const isGuess = url === candidate && url !== info.url && url !== info.original;
			try {
				const blob = await fetchOriginalBlob(url, isGuess);
				if (isGuess && !(await isPlausibleHiRes(blob))) continue;
				const name = getFileNameFromUrl(url);
				const ext = name.ext || _imageTypeExts[blob.type] || "png";
				downloadBlob(blob, `${name.base || "image"}.${ext}`);
				return;
			} catch (err) {
				d("Save original failed", err, "warn");
			}
		}
		showPanelToast(t("panel_original_failed", "Could not save the original file.\n\nReason: The source server blocks the download."));
	};

	const canCopyImage = typeof ClipboardItem !== "undefined" && Boolean(navigator.clipboard?.write);

	const copyImage = () => {
		const rendered = renderExportBlob("png");
		let renderError = null;
		rendered.catch((err) => {
			renderError = err;
		});

		const blobPromise = rendered.then(({ blob }) => blob);
		blobPromise.catch(() => {});

		let writePromise;
		try {
			writePromise = navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })]);
		} catch (err) {
			writePromise = blobPromise.then((blob) => navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]));
		}

		writePromise
			.then(() => rendered)
			.then(({ scale, hiResFailed }) => {
				const notices = getExportNotices(scale, hiResFailed);
				if (notices.length) showPanelToast(notices.join("\n\n"), true);
				else showPanelToast(t("panel_copy_ok", "Image copied to clipboard."), false, true);
			})
			.catch((err) => {
				if (renderError) {
					reportExportError(renderError);
					return;
				}
				console.error("Clipboard Error:", err);
				showPanelToast(
					t(
						"panel_copy_failed",
						"Could not copy the image.\n\nReason: The browser blocked clipboard access here. Try saving the image instead."
					)
				);
			});
	};

	const splitEl = shadowRoot.getElementById("zd-split-save");
	const menuEl = shadowRoot.getElementById("zd-save-menu");
	const menuBtn = shadowRoot.getElementById("zd-btn-save-menu");
	const fmtLabel = shadowRoot.getElementById("zd-fmt-label");
	const copyItem = shadowRoot.getElementById("zd-btn-copy");
	const copyUrlItem = shadowRoot.getElementById("zd-btn-copy-url");
	const saveOrigItem = shadowRoot.getElementById("zd-btn-save-orig");
	const origNameItem = shadowRoot.getElementById("zd-btn-origname");
	const qualityRow = shadowRoot.getElementById("zd-quality-row");
	const qualitySl = shadowRoot.getElementById("zd-sl-quality");
	const qualityVal = shadowRoot.getElementById("zd-quality-val");
	const fmtItems = [...menuEl.querySelectorAll("[data-format]")];

	const refreshFormatUi = () => {
		const active = fmtItems.find((item) => item.dataset.format === exportFormat) || fmtItems[0];
		const isLossy = active.dataset.format !== "png";
		fmtLabel.textContent = active.textContent;
		fmtItems.forEach((item) => item.setAttribute("aria-checked", String(item === active)));
		qualityRow.setAttribute("aria-disabled", String(!isLossy));
		qualitySl.disabled = !isLossy;
		qualitySl.value = exportQuality;
		qualityVal.textContent = String(exportQuality);
		updateSliderFill(qualitySl);
		origNameItem.setAttribute("aria-checked", String(useOrigName));
	};

	const refreshUrlItems = () => {
		const hasUrl = Boolean(_img_element && getImageUrlInfo(_img_element).url);
		copyUrlItem.disabled = !hasUrl;
		saveOrigItem.disabled = !hasUrl;
	};

	const closeMenu = (refocus = false) => {
		if (menuEl.hidden) return;
		menuEl.hidden = true;
		menuBtn.setAttribute("aria-expanded", "false");
		if (refocus) menuBtn.focus();
	};

	const openMenu = (viaKeyboard) => {
		refreshUrlItems();
		menuEl.hidden = false;
		menuBtn.setAttribute("aria-expanded", "true");
		if (!viaKeyboard) {
			menuEl.focus({ preventScroll: true });
			return;
		}
		const active = fmtItems.find((item) => item.dataset.format === exportFormat) || fmtItems[0];
		active.focus();
	};

	const onMenuOutsideClick = (e) => {
		if (!e.composedPath().includes(panel)) closeMenu();
	};
	window.addEventListener("mousedown", onMenuOutsideClick, true);
	shadowRoot.addEventListener(
		"mousedown",
		(e) => {
			if (!e.composedPath().includes(splitEl)) closeMenu();
		},
		true
	);

	menuBtn.addEventListener("click", (e) => (menuEl.hidden ? openMenu(e.detail === 0) : closeMenu(e.detail === 0)));

	fmtItems.forEach((item) => {
		item.addEventListener("click", () => {
			exportFormat = item.dataset.format;
			refreshFormatUi();
			savePanelPrefs();
		});
	});

	qualitySl.addEventListener("input", () => {
		exportQuality = Number(qualitySl.value);
		qualityVal.textContent = String(exportQuality);
		updateSliderFill(qualitySl);
	});
	qualitySl.addEventListener("change", savePanelPrefs);

	origNameItem.addEventListener("click", () => {
		useOrigName = !useOrigName;
		origNameItem.setAttribute("aria-checked", String(useOrigName));
		savePanelPrefs();
	});

	copyUrlItem.addEventListener("click", (e) => {
		closeMenu(e.detail === 0);
		copyImageUrl();
	});

	saveOrigItem.addEventListener("click", (e) => {
		closeMenu(e.detail === 0);
		saveOriginal();
	});

	if (canCopyImage) {
		copyItem.addEventListener("click", (e) => {
			closeMenu(e.detail === 0);
			copyImage();
		});
	} else {
		copyItem.disabled = true;
	}

	const applyPanelPrefs = (prefs) => {
		if (getPanelShadow() !== shadowRoot) return;
		exportFormat = _exportFormats[prefs?.exportFormat] ? prefs.exportFormat : "png";
		exportQuality = Number.isFinite(prefs?.exportQuality) ? Math.min(100, Math.max(10, Math.round(prefs.exportQuality))) : 92;
		useOrigName = prefs?.useOrigName === true;
		refreshFormatUi();
		const wantOpen = prefs?.filtersOpen === true;
		if (filterBody.hidden === wantOpen) setFiltersOpen(wantOpen);
	};
	_panelPrefsSync = applyPanelPrefs;

	browser.storage.local
		.get("panelPrefs")
		.then((data) => applyPanelPrefs(data?.panelPrefs))
		.catch(() => {});

	shadowRoot.getElementById("zd-btn-save").addEventListener("click", () => {
		renderExportBlob(exportFormat)
			.then(({ blob, scale, hiResFailed }) => saveBlob(blob, scale, hiResFailed))
			.catch(reportExportError);
	});

	[els.zSl, els.wSl, els.rSl, els.oSl, els.bSl, ...els.fxRows.map((row) => row.sl)].forEach((slider) => {
		if (slider) updateSliderFill(slider);
	});

	if (!getElData(_img_element, _srckey)) {
		applyPanelBorder();
	}

	let gallerySwitchWaitSince = 0;
	let sliderGraceStart = 0;
	let floatGoneSince = 0;

	const hasReplacementImg = () => {
		if (!initialSrc || !initialOrigRect) return false;
		const ref = docRectToViewportRect(initialOrigRect);
		return Array.from(document.getElementsByTagName("img")).some(
			(img) =>
				img !== _img_element &&
				!getElData(img, _srckey) &&
				getStableImgId(img) === initialSrc &&
				rectsOverlap(img.getBoundingClientRect(), ref)
		);
	};

	const normalizeImgId = (id) => (id ? id.split(/\s+/)[0].split("?")[0] : "");

	const _thumbHintRe = /(?:^|[-_\s])thumbs?(?:nails?)?(?:[-_\s]|$)/i;
	const hasThumbHint = (el) =>
		Boolean(
			el &&
				(_thumbHintRe.test(el.id || "") ||
					_thumbHintRe.test(el.getAttribute?.("data-testid") || "") ||
					_thumbHintRe.test(typeof el.className === "string" ? el.className : ""))
		);
	const isThumbGalleryRoot = (root, imgs, rootRect) => {
		if (root.matches?.(_modalGalleryRootSel)) return false;
		if (hasThumbHint(root) || hasThumbHint(root.parentElement)) return true;
		if (root.querySelector?.('[data-testid*="thumb" i], [class*="thumb-slide" i]')) return true;
		const visibleSlideRects = [];
		const seenSlides = new Set();
		for (const img of imgs) {
			const ir = img.getBoundingClientRect();
			if (ir.width < 20 || ir.height < 20) continue;
			const slide = closestDeep(img, ".swiper-slide, .slick-slide, .splide__slide, li, [role='listitem'], [aria-roledescription='slide' i]");
			const slideKey = slide && composedContains(root, slide) ? slide : img;
			if (seenSlides.has(slideKey)) continue;
			const checkRect = slideKey === img ? ir : slideKey.getBoundingClientRect();
			if (checkRect.width < 20 || checkRect.height < 20) continue;
			const visW = Math.min(checkRect.right, rootRect.right) - Math.max(checkRect.left, rootRect.left);
			const visH = Math.min(checkRect.bottom, rootRect.bottom) - Math.max(checkRect.top, rootRect.top);
			if (visW < checkRect.width * 0.6 || visH < checkRect.height * 0.6) continue;
			if (isInactiveImageTarget(img) || isTransparentLayer(img)) continue;
			if (isMultiSlideCarousel(img, root)) return true;
			seenSlides.add(slideKey);
			if (visibleSlideRects.some((prev) => !rectsOverlap(checkRect, prev))) return true;
			visibleSlideRects.push(checkRect);
		}
		return false;
	};
	const pickBetterRoot = (best, cand, useOverlap) => {
		if (!best) return cand;
		if (composedContains(best.root, cand.root)) {
			return (cand.inViewport || !best.inViewport) && (!cand.isThumb || best.isThumb) ? cand : best;
		}
		if (composedContains(cand.root, best.root)) {
			return (best.isThumb && !cand.isThumb) || (!best.inViewport && cand.inViewport) ? cand : best;
		}
		if (cand.inViewport !== best.inViewport) return cand.inViewport ? cand : best;
		if (cand.isThumb !== best.isThumb) return cand.isThumb ? best : cand;
		if (useOverlap) {
			if (cand.containsCenter !== best.containsCenter) return cand.containsCenter ? cand : best;
			if (Math.abs(cand.overlapArea - best.overlapArea) > 100) return cand.overlapArea > best.overlapArea ? cand : best;
		}
		return cand.area > best.area ? cand : best;
	};

	const findReplacementGalleryRoot = (requireSrcMatch = false, allowUnrelatedVisible = true) => {
		if (!initialOrigRect) return null;
		const ref = docRectToViewportRect(initialOrigRect);
		const cx = ref.left + ref.width / 2;
		const cy = ref.top + ref.height / 2;
		const baseSrc = normalizeImgId(initialSrc);
		const winW = window.innerWidth || document.documentElement.clientWidth;
		const winH = window.innerHeight || document.documentElement.clientHeight;

		let bestWithSrc = null;
		let bestOverlap = null;
		let bestVisible = null;

		const replacementRoots = new Set(document.querySelectorAll(_galleryRootSel));
		for (const r of getOpenGalleryRoots()) replacementRoots.add(r);
		for (const root of replacementRoots) {
			if (isOwnElement(root) || !isGalleryRootShown(root)) continue;
			const r = root.getBoundingClientRect();
			if (r.width < 40 || r.height < 40) continue;

			const imgs = Array.from(root.getElementsByTagName("img")).filter(
				(img) =>
					!getElData(img, _srckey) &&
					!isOwnElement(img) &&
					img.getAttribute("data-testid") !== "cdp-medias-preview-print-image"
			);
			if (imgs.length === 0) continue;

			const area = r.width * r.height;
			const inViewport = r.right > 40 && r.left < winW - 40 && r.bottom > 40 && r.top < winH - 40;
			const isThumb = isThumbGalleryRoot(root, imgs, r);
			const hasMatchingSrc =
				(Boolean(initialSrc) || Boolean(initialBaseUrl)) &&
				imgs.some((img) => {
					const candId = getStableImgId(img);
					return (
						(initialSrc && (candId === initialSrc || (baseSrc && normalizeImgId(candId) === baseSrc))) ||
						(initialBaseUrl && getBaseMediaUrl(img) === initialBaseUrl)
					);
				});

			const containsCenter = cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
			const xOverlap = Math.max(0, Math.min(r.right, ref.right) - Math.max(r.left, ref.left));
			const yOverlap = Math.max(0, Math.min(r.bottom, ref.bottom) - Math.max(r.top, ref.top));
			const hasAnyOverlap = xOverlap > 20 && yOverlap > 20;
			const cand = { root, area, inViewport, isThumb, containsCenter, overlapArea: xOverlap * yOverlap };

			if (hasMatchingSrc) {
				bestWithSrc = pickBetterRoot(bestWithSrc, cand, false);
			}

			if (containsCenter || rectsOverlap(r, ref) || hasAnyOverlap) {
				bestOverlap = pickBetterRoot(bestOverlap, cand, true);
			}

			if (allowUnrelatedVisible && !root.matches?.(_scrollSnapGallerySel) && inViewport && findActiveGalleryImage(root, null)) {
				bestVisible = pickBetterRoot(bestVisible, cand, false);
			}
		}
		if (requireSrcMatch) return bestWithSrc ? bestWithSrc.root : null;
		const pickFinal = (a, b) => {
			if (!a) return b;
			if (!b) return a;
			if (a.inViewport !== b.inViewport) return b.inViewport ? b : a;
			if (a.isThumb && !b.isThumb) return b;
			return a;
		};
		const chosen = pickFinal(pickFinal(bestWithSrc, bestOverlap), bestVisible);
		return chosen ? chosen.root : null;
	};

	const runPanelCheckTick = () => {
		if (getPanelHost() !== panel) {
			cleanupPanelObservers();
			return;
		}
		if (_panelMountHost && _panelMountHost !== document.body && !canMountPanelInDialog(_panelMountHost) && document.body) {
			mountPanelIn(panel, document.body);
		}

		removeOrphanedFloats(_img_element);

		let originalImg = _img_element ? getElData(_img_element, _srckey) || _img_element : null;
		const isFloating = Boolean(_img_element && getElData(_img_element, _srckey));
		if (isFloating && originalImg && !originalImg.isConnected) {
			const reattached = reattachFloatSource(
				_img_element,
				originalImg,
				getElData(_img_element, _galleryRootkey),
				getElData(_img_element, _outerGalleryRootkey) || currentOuterRoot,
				getElData(_img_element, _origRectkey) || initialOrigRect
			);
			if (reattached) originalImg = reattached;
		}
		syncHoverPreviewPopovers();
		const wasHandOffAdopted = _handOffAdopted;
		if (_handOffAdopted) {
			_handOffAdopted = false;
			floatGoneSince = 0;
			currentGalleryRoot = originalImg ? findGalleryRoot(originalImg) : null;
			currentOuterRoot =
				(isFloating && getElData(_img_element, _outerGalleryRootkey)) ||
				(originalImg ? findOuterGalleryRoot(originalImg) : null);
			currentFixedOverlay =
				(isFloating && getElData(_img_element, _fixedOverlaykey)) ||
				(originalImg ? findFixedOverlayRoot(originalImg) : null);
			currentTopLayerRoot =
				(isFloating && getElData(_img_element, _topLayerRootkey)) ||
				(originalImg ? findOpenTopLayerAncestor(originalImg) : null);
			syncGalleryMeta(originalImg, currentGalleryRoot, currentOuterRoot, currentFixedOverlay);
			currentSwapSlot = originalImg
				? (isFloating && getElData(_img_element, _swapSlotkey)) || findSwapSlotContainer(originalImg)
				: null;
			if (originalImg) {
				initialSrc = getStableImgId(originalImg);
				initialBaseUrl = getBaseMediaUrl(originalImg);
				initialOrigRect = getDocRect(originalImg);
				initialPageKey = getPageKey();
			}
		}
		if (originalImg && _img_element !== currentlyObservedImg) {
			currentGalleryRoot =
				(isFloating && getElData(_img_element, _galleryRootkey)) ||
				findGalleryRoot(originalImg) ||
				(originalImg.isConnected ? null : currentGalleryRoot);
			currentOuterRoot =
				(isFloating && getElData(_img_element, _outerGalleryRootkey)) ||
				findOuterGalleryRoot(originalImg);
			currentFixedOverlay =
				(isFloating && getElData(_img_element, _fixedOverlaykey)) ||
				findFixedOverlayRoot(originalImg) ||
				(originalImg.isConnected ? null : currentFixedOverlay);
			currentTopLayerRoot =
				(isFloating && getElData(_img_element, _topLayerRootkey)) ||
				(originalImg.isConnected ? findOpenTopLayerAncestor(originalImg) : currentTopLayerRoot);
			if (originalImg.isConnected) {
				syncGalleryMeta(originalImg, currentGalleryRoot, currentOuterRoot, currentFixedOverlay);
				initialBaseUrl = getBaseMediaUrl(originalImg) || initialBaseUrl;
			}
		} else if (originalImg && originalImg.isConnected) {
			const liveBase = getBaseMediaUrl(originalImg);
			if (liveBase && !initialBaseUrl) initialBaseUrl = liveBase;
		}
		const liveTopLayerRoot = originalImg && originalImg.isConnected ? findOpenTopLayerAncestor(originalImg) : null;
		if (originalImg && originalImg.isConnected && liveTopLayerRoot !== currentTopLayerRoot) {
			currentTopLayerRoot = liveTopLayerRoot;
			syncOwnTopLayer(Boolean(liveTopLayerRoot));
			if (isFloating) {
				removePanelBorder();
				removeFloatImage(_img_element, originalImg);
				_img_element = null;
				_current_element = null;
			} else if (isElementModified(originalImg) || originalImg.hasAttribute("data-zd-pe-img")) {
				resetInlineElement(originalImg);
			}
			const reboundOk =
				rebindPanelOrActiveGalleryImg(originalImg, currentGalleryRoot, currentSwapSlot) ||
				keepPanelBoundToImage(originalImg);
			if (reboundOk && _img_element) {
				const boundOrig = getElData(_img_element, _srckey) || _img_element;
				currentlyObservedImg = _img_element;
				currentGalleryRoot = findGalleryRoot(boundOrig);
				currentOuterRoot = findOuterGalleryRoot(boundOrig);
				currentFixedOverlay = findFixedOverlayRoot(boundOrig);
				currentTopLayerRoot = findOpenTopLayerAncestor(boundOrig);
				syncGalleryMeta(boundOrig, currentGalleryRoot, currentOuterRoot, currentFixedOverlay);
				currentSwapSlot = findSwapSlotContainer(boundOrig);
				initialPageKey = getPageKey();
				initialSrc = getStableImgId(boundOrig);
				initialBaseUrl = getBaseMediaUrl(boundOrig);
				initialOrigRect = getDocRect(boundOrig);
				_galleryBaseline.delete(boundOrig);
				_lastSyncedRectStr = "";
				frameSyncObserver.disconnect();
				frameResizeObserver.disconnect();
				observeImgAndAncestors(currentlyObservedImg);
				applyPanelBorder();
				triggerFrameTransitionSync(500);
				return;
			}
		}
		const inHandOffGrace = performance.now() < _handOffGraceUntil;
		const hadGalleryContext = Boolean(currentGalleryRoot || (isFloating && getElData(_img_element, _galleryRootkey)));
		const fixedOverlayClosed = Boolean(
			currentFixedOverlay &&
				(!isFixedOverlayShown(currentFixedOverlay) ||
					(originalImg && originalImg.isConnected && !composedContains(currentFixedOverlay, originalImg)))
		);
		const sameSlideReplacement = isFloating ? findSameSlideViewReplacement(originalImg) : null;
		const slideViewSwitched = Boolean(sameSlideReplacement) || (isFloating && hasSlideViewSwitched(originalImg));
		const outerGone = Boolean(
			isFloating &&
				((currentOuterRoot &&
					(!(currentOuterRoot.isConnected && isGalleryRootShown(currentOuterRoot)) ||
						(originalImg && originalImg.isConnected && !composedContains(currentOuterRoot, originalImg)))) ||
					fixedOverlayClosed ||
					slideViewSwitched)
		);
		let gRoot = isFloating
			? getElData(_img_element, _galleryRootkey)
			: (originalImg && findGalleryRoot(originalImg)) || currentGalleryRoot;
		const curPageKey = getPageKey();
		let pageChanged = curPageKey !== initialPageKey;
		if (pageChanged && originalImg && !outerGone && !fixedOverlayClosed && isScrollUrlChangeFor(originalImg)) {
			initialPageKey = curPageKey;
			const baseline = _galleryBaseline.get(originalImg);
			if (baseline) baseline.pageKey = curPageKey;
			pageChanged = false;
		}
		const sameGalleryRoute = pageChanged && isRelatedGalleryRoute(initialPageKey, curPageKey);
		const wasModalView = currentInModalGallery || Boolean(currentFixedOverlay);
		const modalRootGone = Boolean(
			wasModalView &&
				((currentOuterRoot &&
					(!(currentOuterRoot.isConnected && isGalleryRootShown(currentOuterRoot)) ||
						(originalImg && originalImg.isConnected && !composedContains(currentOuterRoot, originalImg)))) ||
					fixedOverlayClosed)
		);
		const origGalleryAlive = Boolean(gRoot && gRoot.isConnected);
		const spaPageNavigation = Boolean(
			_img_element &&
				pageChanged &&
				!wasModalView &&
				!(sameGalleryRoute && !currentInMultiSlide) &&
				(!origGalleryAlive || currentInMultiSlide)
		);
		const isOrigRectOffscreen = () => {
			if (!initialOrigRect) return false;
			const ref = docRectToViewportRect(initialOrigRect);
			if (ref.width < 20 || ref.height < 20) return false;
			const winW = window.innerWidth || document.documentElement.clientWidth;
			const winH = window.innerHeight || document.documentElement.clientHeight;
			return !(ref.right > 20 && ref.left < winW - 20 && ref.bottom > 20 && ref.top < winH - 20);
		};
		const needsReplacementRoot =
			!(gRoot && gRoot.isConnected) &&
			!(isFloating && !hadGalleryContext) &&
			!outerGone &&
			!modalRootGone &&
			!spaPageNavigation &&
			!(!isFloating && !wasModalView && !fixedOverlayClosed && isOrigRectOffscreen());
		const keepOwnInlineImg = Boolean(
			needsReplacementRoot &&
				!isFloating &&
				!hadGalleryContext &&
				originalImg &&
				originalImg.isConnected &&
				!isBlockedBySiteOverlay(originalImg)
		);
		if (needsReplacementRoot && !keepOwnInlineImg) {
			const replacementRoot = findReplacementGalleryRoot(false, Boolean(wasModalView || fixedOverlayClosed));
			if (replacementRoot) {
				gRoot = replacementRoot;
				if (isFloating) setElData(_img_element, _galleryRootkey, replacementRoot);
			}
		}
		if (!outerGone && !modalRootGone && gRoot && gRoot.isConnected) {
			currentGalleryRoot = gRoot;
			currentOuterRoot = findOuterGalleryRoot(gRoot) || gRoot;
			if (!currentInModalGallery && isModalOrOverlayGallery(currentOuterRoot)) currentInModalGallery = true;
		}
		const isInlineInGallery = Boolean(_img_element && !isFloating && ((gRoot && gRoot.isConnected) || hadGalleryContext));
		const activeGRoot = gRoot || currentGalleryRoot;
		const playerAnchorEl = originalImg?.isConnected ? originalImg : currentSwapSlot;
		const livePlayerRect =
			(currentSwapSlot?.isConnected && getNonZeroDocRect(currentSwapSlot)) ||
			(originalImg?.isConnected && !isElementModified(originalImg) && getNonZeroDocRect(originalImg)) ||
			initialOrigRect;
		if (
			originalImg &&
			originalImg.isConnected &&
			isHoverAutoplayPosterVideo(originalImg) &&
			!originalImg.paused &&
			performance.now() - _lastVideoInteractionTime >= 600
		) {
			pauseHoverPosterVideo(originalImg);
		}
		const playerVideoStarted = Boolean(_img_element && hasStartedVideoOverDocRect(livePlayerRect, playerAnchorEl));
		const playerStarted = hasRecentPlayerStart(activeGRoot, livePlayerRect) || playerVideoStarted;
		const isPlayerTakeover = () =>
			playerVideoStarted || (!hasReplacementImg() && hasPlayerOverDocRect(livePlayerRect, activeGRoot, playerAnchorEl));
		const inGalleryGrace =
			(isFloating || isInlineInGallery) &&
			!spaPageNavigation &&
			((gRoot && gRoot.isConnected) ||
				(hadGalleryContext && (!gallerySwitchWaitSince || performance.now() - gallerySwitchWaitSince < _gallerySwitchGraceMs)));
		const resolveByReplacementRoot = (allowFallbackRoot = true) => {
			if (sameSlideReplacement && sameSlideReplacement.isConnected) return sameSlideReplacement;
			if (
				(fixedOverlayClosed || outerGone || modalRootGone) &&
				activeGRoot &&
				activeGRoot.isConnected &&
				isGalleryRootShown(activeGRoot) &&
				(!currentOuterRoot || currentOuterRoot === activeGRoot || !composedContains(currentOuterRoot, activeGRoot)) &&
				(!currentFixedOverlay || !composedContains(currentFixedOverlay, activeGRoot))
			) {
				const img = findActiveGalleryImage(activeGRoot, originalImg, true);
				if (img) return img;
			}
			const root = originalImg ? findReplacementGalleryRoot(!allowFallbackRoot) : null;
			if (root && !composedContains(root, originalImg)) {
				const img = findActiveGalleryImage(root, originalImg, false, initialBaseUrl);
				if (img) return img;
			}
			if ((fixedOverlayClosed || outerGone || modalRootGone) && activeGRoot && activeGRoot.isConnected && isGalleryRootShown(activeGRoot)) {
				const img = findActiveGalleryImage(activeGRoot, originalImg, true);
				if (img) return img;
			}
			const ov = originalImg ? findCoveringOverlayForHandOff(originalImg) : null;
			return ov ? findActiveGalleryImage(ov, originalImg, false, initialBaseUrl) : null;
		};
		const inNativeFullscreen = Boolean(document.fullscreenElement && !composedContains(document.fullscreenElement, panel));
		if (originalImg !== lastBaselineOrig) {
			if (lastBaselineOrig && !isElementModified(lastBaselineOrig) && !isLockedOriginal(lastBaselineOrig)) {
				_galleryBaseline.delete(lastBaselineOrig);
			}
			lastBaselineOrig = originalImg;
			if (originalImg && !isElementModified(originalImg) && !isElementModified(_img_element) && !isLockedOriginal(originalImg)) {
				_galleryBaseline.delete(originalImg);
			}
		}
		const galleryOpenedOver = Boolean(originalImg && isGalleryOpenedOver(originalImg));
		const coveringOverlay =
			!isFloating && !galleryOpenedOver && !inNativeFullscreen && originalImg && originalImg.isConnected
				? findCoveringOverlayForHandOff(originalImg)
				: null;
		const viewChanged = Boolean(_img_element) && (outerGone || galleryOpenedOver || (pageChanged && !inGalleryGrace));
		let triggerReset = !_img_element || viewChanged || (!isFloating && (fixedOverlayClosed || modalRootGone)) || playerStarted;
		let overlayHandOffFailed = false;
		if (
			!isFloating &&
			coveringOverlay &&
			!playerStarted &&
			!isPlayerTakeover()
		) {
			const res = handOffInlinePanel(
				originalImg,
				() => {
					const ov = findCoveringOverlayForHandOff(originalImg);
					return ov ? findActiveGalleryImage(ov, originalImg) : null;
				},
				0,
				true
			);
			if (res !== false) return;
			overlayHandOffFailed = true;
			triggerReset = true;
		}
		if (triggerReset && viewChanged && isFloating && (outerGone || galleryOpenedOver) && !playerStarted) {
			if (resetActiveFloatAndHandOff(resolveByReplacementRoot, initialBaseUrl) !== false) return;
		}
		if (triggerReset && viewChanged && !isFloating && galleryOpenedOver && !playerStarted) {
			if (handOffInlinePanel(originalImg, resolveByReplacementRoot, 0, false, initialBaseUrl) !== false) return;
		}
		if (
			triggerReset &&
			viewChanged &&
			!isFloating &&
			(!hadGalleryContext || currentInMultiSlide) &&
			!galleryOpenedOver &&
			originalImg &&
			originalImg.isConnected &&
			!playerStarted
		) {
			if (shouldWaitForHandOff(originalImg)) return;
		}
		if (triggerReset && viewChanged && originalImg && !playerStarted) {
			const res = resetImagesOutsideGallery(true);
			if (res.handedOff) return;
			if (res.resetActive) {
				d(
					"Panel auto-close",
					`img=true floating=${isFloating} inGallery=${isInlineInGallery} reason=viewChanged`,
					"warn"
				);
				return;
			}
		}
		let switchAttempted = false;
		let floatCloseReason = "";
		let isHiddenInPlace = false;

		let inlineGalleryOffscreen = null;
		const checkInlineGalleryOffscreen = () => {
			if (inlineGalleryOffscreen !== null) return inlineGalleryOffscreen;
			if (isFloating || wasModalView || viewChanged) {
				return (inlineGalleryOffscreen = false);
			}
			if (!gRoot || !gRoot.isConnected || !isGalleryRootShown(gRoot)) {
				return (inlineGalleryOffscreen = isOrigRectOffscreen());
			}
			const gRootRect = gRoot.getBoundingClientRect();
			if (gRootRect.width < 20 || gRootRect.height < 20) return (inlineGalleryOffscreen = false);
			const gRootVis = getVisibleRect(gRoot);
			if (!gRootVis || gRootVis.width <= 20 || gRootVis.height <= 20) return (inlineGalleryOffscreen = true);
			if (isInlineTargetOccluded(gRoot) && isOccludedByStickyChrome(gRoot)) return (inlineGalleryOffscreen = true);
			if (!originalImg || !originalImg.isConnected || !composedContains(gRoot, originalImg)) {
				return (inlineGalleryOffscreen = false);
			}
			const origRect = originalImg.getBoundingClientRect();
			if (origRect.width < 20 || origRect.height < 20) return (inlineGalleryOffscreen = false);
			const inRoot =
				origRect.right > gRootRect.left + 4 &&
				origRect.left < gRootRect.right - 4 &&
				origRect.bottom > gRootRect.top + 4 &&
				origRect.top < gRootRect.bottom - 4;
			if (!inRoot) return (inlineGalleryOffscreen = false);
			const winW = window.innerWidth || document.documentElement.clientWidth;
			const winH = window.innerHeight || document.documentElement.clientHeight;
			const origOverlapsVp =
				origRect.right > 20 && origRect.left < winW - 20 && origRect.bottom > 20 && origRect.top < winH - 20;
			if (!origOverlapsVp) return (inlineGalleryOffscreen = true);
			return (inlineGalleryOffscreen = isInlineTargetOccluded(originalImg) && isOccludedByStickyChrome(originalImg));
		};

		const hasVisibleSliderNav = (root) => {
			if (!root || !root.querySelectorAll) return false;
			for (const btn of root.querySelectorAll(_sliderNavSel)) {
				if (isOwnElement(btn) || !isSliderNavControl(btn)) continue;
				const inSlide = btn.closest?.(_inertSlideSel);
				if (inSlide && composedContains(root, inSlide)) continue;
				const r = btn.getBoundingClientRect();
				if (r.width < 8 || r.height < 8) continue;
				const cs = window.getComputedStyle(btn);
				if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) continue;
				if (
					btn.matches('[aria-label*="slide" i]') &&
					!btn.matches('button, a, [role="button"], [role="tab"]') &&
					cs.cursor !== "pointer"
				) {
					continue;
				}
				return true;
			}
			return false;
		};

		const hasVerticalScrollAncestor = (el, stopRoot) => {
			if (!el || !el.isConnected) return false;
			for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
				if (p.nodeType === 1) {
					const cs = window.getComputedStyle(p);
					if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && p.scrollHeight > p.clientHeight + 8) {
						return true;
					}
				}
				if (p === stopRoot) break;
			}
			return false;
		};

		const isVerticalScrollMultiSlide = () => {
			if (isFloating || wasModalView || viewChanged || fixedOverlayClosed || !isInlineInGallery) return false;
			const root = gRoot && gRoot.isConnected ? gRoot : currentGalleryRoot;
			if (!root || !root.isConnected) return false;
			const inMulti = currentInMultiSlide || Boolean(originalImg && isMultiSlideCarousel(originalImg, root));
			if (!inMulti) return false;
			const outer = currentOuterRoot && currentOuterRoot.isConnected ? currentOuterRoot : root;
			if (!(isVerticalSlider(root) || isVerticalSlider(outer) || hasVerticalScrollAncestor(originalImg, outer))) {
				return false;
			}
			return !hasVisibleSliderNav(outer) && (outer === root || !hasVisibleSliderNav(root));
		};

		const trySwitchToNextGalleryImg = (excludePrev = false) => {
			if (!isInlineInGallery || checkInlineGalleryOffscreen() || isVerticalScrollMultiSlide()) return false;
			const allowUnrelatedRoot = Boolean(wasModalView || fixedOverlayClosed || modalRootGone || viewChanged);
			let searchRoot =
				gRoot && gRoot.isConnected
					? gRoot
					: (currentGalleryRoot && currentGalleryRoot.isConnected && currentGalleryRoot) ||
						findReplacementGalleryRoot(false, allowUnrelatedRoot);
			if (!searchRoot) return false;

			let nextImg = findActiveGalleryImage(searchRoot, originalImg, excludePrev);
			if (!nextImg && !searchRoot.matches?.(_scrollSnapGallerySel)) {
				const altRoot = findReplacementGalleryRoot(false, allowUnrelatedRoot);
				if (altRoot && altRoot !== searchRoot) {
					searchRoot = altRoot;
					nextImg = findActiveGalleryImage(searchRoot, originalImg, excludePrev);
				}
			}
			if (!nextImg) return false;

			const origStillUsable =
				originalImg &&
				originalImg.isConnected &&
				!composedContains(searchRoot, originalImg) &&
				isImageShownInViewport(originalImg, true) &&
				!isBlockedBySiteOverlay(originalImg);
			if (origStillUsable) return false;

			if (originalImg && originalImg !== nextImg) {
				if (isElementModified(originalImg) || originalImg.hasAttribute("data-zd-pe-img")) {
					resetInlineElement(originalImg);
				} else {
					unlockContainers(originalImg);
					_modifiedElements.delete(originalImg);
					elementDataMap.delete(originalImg);
				}
			}

			attachEvent(nextImg);
			if (!rebindPanelImage(nextImg)) return false;
			currentlyObservedImg = nextImg;
			gRoot = currentGalleryRoot = findGalleryRoot(nextImg) || searchRoot;
			currentOuterRoot = findOuterGalleryRoot(nextImg);
			currentFixedOverlay = findFixedOverlayRoot(nextImg);
			currentTopLayerRoot = findOpenTopLayerAncestor(nextImg);
			syncGalleryMeta(nextImg, currentGalleryRoot, currentOuterRoot, currentFixedOverlay);
			frameSyncObserver.disconnect();
			frameResizeObserver.disconnect();
			observeImgAndAncestors(currentlyObservedImg);
			initialPageKey = getPageKey();
			initialSrc = getStableImgId(nextImg);
			initialBaseUrl = getBaseMediaUrl(nextImg);
			initialOrigRect = getDocRect(nextImg);
			_lastSyncedRectStr = "";
			applyPanelBorder();
			triggerFrameTransitionSync(500);
			return true;
		};

		const adoptPanelSwapTarget = (nextImg) => {
			attachEvent(nextImg);
			if (!rebindPanelImage(nextImg)) return false;
			currentlyObservedImg = nextImg;
			currentGalleryRoot = findGalleryRoot(nextImg);
			currentOuterRoot = findOuterGalleryRoot(nextImg);
			currentFixedOverlay = findFixedOverlayRoot(nextImg);
			currentTopLayerRoot = findOpenTopLayerAncestor(nextImg);
			syncGalleryMeta(nextImg, currentGalleryRoot, currentOuterRoot, currentFixedOverlay);
			currentSwapSlot = findSwapSlotContainer(nextImg) || currentSwapSlot;
			frameSyncObserver.disconnect();
			frameResizeObserver.disconnect();
			observeImgAndAncestors(currentlyObservedImg);
			initialPageKey = getPageKey();
			initialSrc = getStableImgId(nextImg);
			initialBaseUrl = getBaseMediaUrl(nextImg);
			initialOrigRect = getDocRect(nextImg);

			const activeFrame = getPanelFrame();
			if (
				isInlineInGallery ||
				Boolean(currentGalleryRoot && currentGalleryRoot.isConnected) ||
				panel.matches(":hover") ||
				panelHasFocus() ||
				(activeFrame && activeFrame.style.display !== "none")
			) {
				_lastSyncedRectStr = "";
				applyPanelBorder();
				triggerFrameTransitionSync(500);
			} else {
				removePanelBorder();
			}
			return true;
		};

		const trySwitchToSlotImg = () => {
			if (isFloating || checkInlineGalleryOffscreen() || !isSwapSlotAlive(currentSwapSlot)) return false;
			const nextImg = findSlotReplacementImage(currentSwapSlot, originalImg);
			if (!nextImg || nextImg === originalImg) return false;

			if (originalImg) {
				if (isElementModified(originalImg) || originalImg.hasAttribute("data-zd-pe-img")) {
					resetInlineElement(originalImg);
				} else {
					unlockContainers(originalImg);
					_modifiedElements.delete(originalImg);
					elementDataMap.delete(originalImg);
				}
			}
			return adoptPanelSwapTarget(nextImg);
		};

		const trySwitchToInPlaceImg = (switchedSrc) => {
			if (isFloating || !originalImg || !originalImg.isConnected || !switchedSrc) return false;
			if (originalImg.tagName === "IMG" && isPlaceholderImg(originalImg)) return false;
			if (originalImg.tagName !== "IMG" && !getElData(originalImg, _bgsrckey)) return false;
			if (!isImageShownInViewport(originalImg, true) || isBlockedBySiteOverlay(originalImg)) return false;

			if (getElData(originalImg, _bgsrckey)) {
				const origData = getElData(originalImg, _firstkey);
				if (origData?.origStyle && originalImg.style.backgroundImage !== "none") {
					origData.origStyle.backgroundImage = originalImg.style.backgroundImage;
				}
			}

			if (isElementModified(originalImg) || originalImg.hasAttribute("data-zd-pe-img")) {
				resetInlineElement(originalImg);
			} else {
				unlockContainers(originalImg);
				_modifiedElements.delete(originalImg);
				elementDataMap.delete(originalImg);
			}

			if (!adoptPanelSwapTarget(originalImg)) return false;
			gallerySwitchWaitSince = 0;
			sliderGraceStart = 0;
			return true;
		};

		const trySwitchOrWait = (excludePrev = false) => {
			if (isPlayerTakeover()) return false;
			switchAttempted = true;
			if (trySwitchToNextGalleryImg(excludePrev) || trySwitchToSlotImg()) {
				gallerySwitchWaitSince = 0;
				sliderGraceStart = 0;
				return true;
			}
			if (checkInlineGalleryOffscreen()) return false;
			if (isVerticalScrollMultiSlide() && originalImg?.isConnected && !isHiddenInPlace) return false;
			const slotVis = !isFloating && currentSwapSlot?.isConnected ? getVisibleRect(currentSwapSlot) : null;
			const canWaitInSlot =
				Boolean(slotVis && slotVis.width > 20 && slotVis.height > 20) &&
				isSwapSlotAlive(currentSwapSlot) &&
				!(originalImg?.isConnected && isInlineTargetOccluded(originalImg) && isOccludedByStickyChrome(originalImg));
			if (!canWaitInSlot && (!isInlineInGallery || (!isGalleryRootShown(gRoot) && !hadGalleryContext))) return false;

			const now = performance.now();
			if (!gallerySwitchWaitSince) {
				gallerySwitchWaitSince = now;
				sliderGraceStart = now;
				d("Switch wait", `grace=${_gallerySwitchGraceMs}ms`);
			}
			return now - gallerySwitchWaitSince < _gallerySwitchGraceMs;
		};

		if (_img_element && !triggerReset) {
			if (_img_element !== currentlyObservedImg) {
				_handOffWait.orig = null;
				sliderGraceStart = 0;
				floatGoneSince = 0;
				frameSyncObserver.disconnect();
				frameResizeObserver.disconnect();
				currentlyObservedImg = _img_element;
				currentGalleryRoot =
					(isFloating && getElData(_img_element, _galleryRootkey)) ||
					findGalleryRoot(originalImg) ||
					(originalImg && originalImg.isConnected ? null : currentGalleryRoot);
				currentOuterRoot =
					(isFloating && getElData(_img_element, _outerGalleryRootkey)) ||
					findOuterGalleryRoot(originalImg);
				currentFixedOverlay =
					(isFloating && getElData(_img_element, _fixedOverlaykey)) ||
					findFixedOverlayRoot(originalImg) ||
					(originalImg && originalImg.isConnected ? null : currentFixedOverlay);
				currentTopLayerRoot =
					(isFloating && getElData(_img_element, _topLayerRootkey)) ||
					(originalImg && originalImg.isConnected ? findOpenTopLayerAncestor(originalImg) : currentTopLayerRoot);
				if (originalImg && originalImg.isConnected) {
					syncGalleryMeta(originalImg, currentGalleryRoot, currentOuterRoot, currentFixedOverlay);
				}
				currentSwapSlot =
					(isFloating && getElData(_img_element, _swapSlotkey)) ||
					findSwapSlotContainer(originalImg) ||
					(originalImg && originalImg.isConnected ? null : currentSwapSlot);
				initialPageKey = getPageKey();
				initialSrc = getStableImgId(originalImg);
				initialBaseUrl = getBaseMediaUrl(originalImg);
				initialOrigRect = getDocRect(originalImg);

				observeImgAndAncestors(currentlyObservedImg);

				const activeFrame = getPanelFrame();
				if (wasHandOffAdopted || panel.matches(":hover") || panelHasFocus() || (activeFrame && activeFrame.style.display !== "none")) {
					_lastSyncedRectStr = "";
					applyPanelBorder();
					triggerFrameTransitionSync(500);
				} else {
					removePanelBorder();
				}
			}

			if (!isFloating) floatGoneSince = 0;

			if (isFloating) {
				const currentGRoot = getElData(_img_element, _galleryRootkey);
				const isSourceGoneNow =
					!inHandOffGrace &&
					!hadGalleryContext &&
					isFloatSourceGone(originalImg) &&
					!isSwapSlotAlive(currentSwapSlot);
				if (!isSourceGoneNow) floatGoneSince = 0;

				if (!_img_element.isConnected) floatCloseReason = "floatDetached";
				else if (!originalImg.isConnected && isPlayerTakeover()) floatCloseReason = "playerTakeover";
				else if (isCoveredByStartedPlayer(originalImg, livePlayerRect)) floatCloseReason = "playerCovered";
				else if (!inHandOffGrace && currentGRoot && !isGalleryRootShown(currentGRoot)) floatCloseReason = "rootHidden";
				else if (isSourceGoneNow) {
					const now = performance.now();
					if (!floatGoneSince) floatGoneSince = now;
					else if (now - floatGoneSince >= _gallerySwitchGraceMs) floatCloseReason = "sourceGone";
				} else if (
					!inHandOffGrace &&
					!currentGRoot &&
					isSameDocRect(initialOrigRect, getDocRect(originalImg)) &&
					isImageShownInViewport(originalImg) &&
					isBlockedBySiteOverlay(originalImg)
				) {
					floatCloseReason = "siteOverlay";
				}
				if (floatCloseReason) triggerReset = true;
			} else if (!originalImg.isConnected) {
				floatGoneSince = 0;
				if (!trySwitchOrWait()) {
					triggerReset = true;
				}
			} else {
				const inLockedCard = Boolean(findOwnedLockedCard(originalImg));
				const switcherHost = !inLockedCard ? getSwitcherHost(originalImg) : null;
				const hasSwitcherHover = Boolean(switcherHost) && isSwitcherHoverActive(originalImg);
				const rawRect = originalImg.getBoundingClientRect();
				const rectTarget = hasSwitcherHover && (rawRect.width === 0 || rawRect.height === 0) ? switcherHost : originalImg;
				const rect = rectTarget === originalImg ? rawRect : rectTarget.getBoundingClientRect();
				let isHiddenBySlider = false;

				const winW = window.innerWidth || document.documentElement.clientWidth;
				const winH = window.innerHeight || document.documentElement.clientHeight;

				const minVisiblePx = 20;
				const overlapsViewport =
					rect.right > minVisiblePx &&
					rect.left < winW - minVisiblePx &&
					rect.bottom > minVisiblePx &&
					rect.top < winH - minVisiblePx;
				if (!overlapsViewport) isHiddenBySlider = true;

				const origStyle = window.getComputedStyle(originalImg);
				if ((!hasSwitcherHover && origStyle.display === "none") || rect.width === 0 || rect.height === 0) {
					isHiddenBySlider = true;
					isHiddenInPlace = true;
				}

				const hasActivePreview =
					!inLockedCard &&
					(hasSwitcherHover ||
						Boolean(
							originalImg.closest("ytd-thumbnail, yt-thumbnail-view-model") ||
								findPreviewVideos(rect.left + rect.width / 2, rect.top + rect.height / 2).length > 0
						));
				if (!inLockedCard && !hasActivePreview && origStyle.visibility === "hidden") {
					isHiddenBySlider = true;
					isHiddenInPlace = true;
				}
				if (
					!isHiddenBySlider &&
					(isBlockedBySiteOverlay(rectTarget) ||
						(!hasSwitcherHover && (isInactiveImageTarget(originalImg) || isInlineTargetOccluded(originalImg))) ||
						(!inLockedCard && !hasActivePreview && !isActiveGallerySlide(originalImg) && !isImageShownInViewport(originalImg, true)))
				) {
					isHiddenBySlider = true;
				}
				if (
					!isHiddenBySlider &&
					isInlineInGallery &&
					isElementModified(originalImg) &&
					(isInlineImageSlidAway(originalImg) || (composedContains(gRoot, originalImg) && isInlineImageSupersededInGallery(originalImg, gRoot)))
				) {
					isHiddenBySlider = true;
				}

				const isMediaOrig = originalImg.tagName === "IMG" || originalImg.tagName === "CANVAS";
				let pNode = composedParent(hasSwitcherHover ? switcherHost : originalImg);
				while (pNode && pNode !== document.body && pNode !== document.documentElement && !isHiddenBySlider) {
					if (pNode.nodeType !== 1) {
						pNode = composedParent(pNode);
						continue;
					}
					const pStyle = window.getComputedStyle(pNode);
					if (
						pStyle.display === "none" ||
						(pNode.getAttribute("aria-hidden") === "true" &&
							!isVisibleAriaHiddenModal(pNode) &&
							!(isMediaOrig && (isDecorativeAriaHiddenWrapper(pNode) || isUncoveredInVacatedSlot(originalImg))) &&
							!pNode.matches(_clickHostSel) &&
							!(pNode.hasAttribute("data-zd-inert") || (pNode.hasAttribute("inert") && isInertTargetUnderClickOverlay(originalImg))) &&
							(!originalImg.closest(_clickHostSel) || pNode.hasAttribute("inert") || pNode.classList.contains("slide")))
					) {
						isHiddenBySlider = true;
						isHiddenInPlace = true;
						break;
					}
					if (!inLockedCard && !hasActivePreview && parseFloat(pStyle.opacity) < 0.01) {
						isHiddenBySlider = true;
						isHiddenInPlace = true;
						break;
					}
					const clipX = isClippingOverflow(pStyle.overflowX);
					const clipY = isClippingOverflow(pStyle.overflowY);
					if (clipX || clipY) {
						const pRect = pNode.getBoundingClientRect();
						if (pRect.width > 0 && pRect.height > 0) {
							const overlapsX = !clipX || (rect.right > pRect.left + 4 && rect.left < pRect.right - 4);
							const overlapsY = !clipY || (rect.bottom > pRect.top + 4 && rect.top < pRect.bottom - 4);
							if (!overlapsX || !overlapsY) {
								isHiddenBySlider = true;
								break;
							}
						}
					}
					pNode = composedParent(pNode);
				}

				if (
					!isHiddenBySlider &&
					isInlineInGallery &&
					gRoot &&
					gRoot.isConnected &&
					gRoot.matches?.(_scrollSnapGallerySel) &&
					scrollCarouselLeft !== null
				) {
					const curVisRatio = getVisibleWidthRatio(originalImg);
					if (curVisRatio > trackedVisRatio) trackedVisRatio = curVisRatio;
					if (Math.abs(gRoot.scrollLeft - scrollCarouselLeft) > 8 && trackedVisRatio >= 0.5 && curVisRatio < 0.4) {
						if (findActiveGalleryImage(gRoot, originalImg, true)) {
							isHiddenBySlider = true;
						}
					}
				}

				if (!isHiddenBySlider && _borderDeferSince.el === originalImg) {
					_borderDeferSince = { el: null, at: 0 };
				}
				if (isHiddenBySlider) {
					let deferSlide = false;
					if (
						isInlineInGallery &&
						!isHiddenInPlace &&
						!isBlockedBySiteOverlay(rectTarget) &&
						!isInactiveImageTarget(originalImg) &&
						hasRunningTransformAnimation(originalImg)
					) {
						const now = performance.now();
						if (_borderDeferSince.el !== originalImg) {
							_borderDeferSince = { el: originalImg, at: now };
						}
						deferSlide = now - _borderDeferSince.at < _borderDeferMaxMs;
					}
					if (!deferSlide && !trySwitchOrWait(true)) {
						triggerReset = true;
					}
				} else if (initialSrc && getStableImgId(originalImg) !== initialSrc) {
					const switchedSrc = getStableImgId(originalImg);
					if (isOwnSrcSwitch(originalImg, initialSrc, switchedSrc)) {
						initialSrc = switchedSrc;
						initialBaseUrl = getBaseMediaUrl(originalImg);
					} else if (!trySwitchToInPlaceImg(switchedSrc) && !trySwitchOrWait()) {
						triggerReset = true;
					}
				}
			}
		}

		if (!switchAttempted) gallerySwitchWaitSince = 0;

		const isStaleBesideVideo = Boolean(_img_element && isInlineInGallery && originalImg && isStaleNextToPosterlessSlideVideo(originalImg, activeGRoot));
		if (isStaleBesideVideo) triggerReset = true;

		if (triggerReset) {
			const canHandOff =
				!isStaleBesideVideo &&
				!overlayHandOffFailed &&
				!inNativeFullscreen &&
				(!spaPageNavigation || galleryOpenedOver) &&
				Boolean(_img_element && originalImg) &&
				!playerStarted &&
				floatCloseReason !== "playerTakeover" &&
				floatCloseReason !== "playerCovered";
			const stayInSameInlineGallery = Boolean(
				!wasModalView &&
					!viewChanged &&
					!fixedOverlayClosed &&
					gRoot &&
					gRoot.isConnected &&
					isGalleryRootShown(gRoot) &&
					originalImg &&
					originalImg.isConnected &&
					!isHiddenInPlace
			);
			const allowUnrelatedHandOff = Boolean(wasModalView || fixedOverlayClosed || modalRootGone || viewChanged);
			if (canHandOff && !isFloating && !stayInSameInlineGallery && (isInlineInGallery || fixedOverlayClosed || modalRootGone) && !checkInlineGalleryOffscreen()) {
				const graceStart =
					sliderGraceStart && performance.now() - sliderGraceStart < _gallerySwitchGraceMs * _gallerySwitchGraceStaleFactor
						? sliderGraceStart
						: 0;
				if (handOffInlinePanel(originalImg, resolveByReplacementRoot, graceStart, false, initialBaseUrl, allowUnrelatedHandOff) !== false) {
					return;
				}
			}
			if (
				canHandOff &&
				!isFloating &&
				!isInlineInGallery &&
				!fixedOverlayClosed &&
				!viewChanged &&
				(!originalImg.isConnected || isHiddenInPlace)
			) {
				const sameFallback = () => findVisibleFallbackImages(originalImg, initialBaseUrl).same;
				if (handOffInlinePanel(originalImg, sameFallback, 0, true, initialBaseUrl) !== false) return;
			}
			if (canHandOff && isFloating && !viewChanged) {
				if (resetActiveFloatAndHandOff(resolveByReplacementRoot, initialBaseUrl, allowUnrelatedHandOff || floatCloseReason === "siteOverlay") !== false) {
					return;
				}
				if (!_img_element && hasKeptImages()) return;
			}
			const isLocalInlineClose = Boolean(
				_img_element && originalImg && !isFloating && !viewChanged && !playerStarted && !spaPageNavigation &&
					!inNativeFullscreen && !fixedOverlayClosed && !modalRootGone && !isStaleBesideVideo
			);
			if (
				isLocalInlineClose &&
				closePanelLocally(
					originalImg,
					isHiddenInPlace || overlayHandOffFailed,
					canHandOff,
					overlayHandOffFailed ? "covered by overlay, images kept" : "scrolled away, images kept"
				)
			) {
				return;
			}
			d(
				"Panel auto-close",
				`img=${Boolean(_img_element)} floating=${isFloating} inGallery=${isInlineInGallery} reason=${floatCloseReason || (playerStarted ? "playerStarted" : viewChanged ? "viewChanged" : "other")}`,
				"warn"
			);
			restoreOriginalDOM(false);
			destroyPanel();
			_hoverTarget = null;
			_current_element = null;
			_img_element = null;
			setZoom();
		} else {
			_handOffWait.orig = null;
			syncPanelMountHost(_img_element);
		}
	};

	panelCheckInterval = setInterval(() => {
		if (isDraggingPanel) return;
		_dialogMountCache = new Map();
		_openPopoverCache = { list: null };
		try {
			runPanelCheckTick();
		} finally {
			_dialogMountCache = null;
			_openPopoverCache = null;
		}
	}, 200);
}

function ctxRotation(rot) {
	if (_current_element) {
		setZoom(_current_element, null, true);
		if (_img_element) {
			rotateWithAnim(_img_element, rot);
			showZoomBadge();
		}
		if (!_singleImgPage) setZoom(null, null, false, true);
	}
}

function ctxFit() {
	if (_current_element) {
		setZoom(_current_element, null, true);
		sizeFit();
		if (!_singleImgPage) setZoom(null, null, false, true);
	}
}

function attachEvent(elem, imgObj) {
	if (_isExcludedHost || !elem || _attachedElements.has(elem)) return;
	_attachedElements.add(elem);
	d("Attach Event", "");

	const targetToCheck = imgObj || elem;

	elem.addEventListener("click", (e) => {
		if (!e.isTrusted || _isExcludedHost || _ignoredClickLinks.has(elem) || isLockedOriginal(targetToCheck) || isBgTargetBlocked(targetToCheck)) return;

		if (_cancelNextClick) {
			_cancelNextClick = false;
			_dragMoved = false;
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
			return false;
		}

		if (!_rightBtnDown && !_dragMoved && forwardPassThroughClick(e, elem)) {
			_dragMoved = false;
			return;
		}

		let jdg = true;
		if (_rightBtnDown) {
			jdg = _clickFunc() && !_dragMoved;
		}
		_dragMoved = false;

		const isInlineModified =
			!getElData(elem, _srckey) &&
			Boolean(getElData(elem, _firstkey) && getElData(elem, _sizekey)) &&
			isElementModified(elem);

		if (
			!jdg ||
			isOwnFloating(elem) ||
			(isInlineModified && !(isPassThroughClick(e) && hasPassThroughHost(e)))
		) {
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
		}
	});

	elem.addEventListener("auxclick", (e) => {
		if (!e.isTrusted || _isExcludedHost || isLockedOriginal(targetToCheck) || isBgTargetBlocked(targetToCheck)) return;

		if (!_rightBtnDown && !_dragMoved && forwardPassThroughClick(e, elem)) {
			_dragMoved = false;
			return;
		}

		if (e.button === 1 && (_rightBtnDown || isOwnSrcView(elem))) {
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
		}
	});

	elem.addEventListener("mousedown", function (e) {
		if (!e.isTrusted || _isExcludedHost || isLockedOriginal(targetToCheck) || isBgTargetBlocked(targetToCheck)) return;

		const isAlt = e.altKey || _accKeyState.alt;
		const isCtrl = e.ctrlKey || _accKeyState.ctrl;
		const activeTarget = imgObj || this;

		if (isAlt && ((e.button === 0 && (_rightBtnDown || e.buttons & 2)) || (e.button === 2 && e.buttons & 1))) {
			_ctx_show = false;
			if (isCtrl) startQuickZoom(e, activeTarget);
			else startRotation(e, activeTarget);
			e.preventDefault();
			e.stopPropagation();
			return;
		}

		if (e.button === 2) {
			_rightBtnDown = true;
			if (_rclickHoldTimer) {
				clearTimeout(_rclickHoldTimer);
				_rclickHoldTimer = null;
			}
			if (_zoom_showZoomBadge) {
				_rclickHoldTimer = setTimeout(() => {
					_rclickHoldTimer = null;
					_ctx_show = false;
				}, 600);
			}

			if (getPanelHost()) _current_element = activeTarget;
			else setZoom(activeTarget, null, true);
		} else if (e.button === 0) {
			const isDraggable =
				isOwnFloating(this) ||
				(isOwnSrcView(this) && this.style.cursor === "grab");

			if (isDraggable && !_rightBtnDown) {
				if (_img_element !== this) setZoom(this, null, true);

				ensureElevatedZIndex(this);
				touchModified(this);

				if (getPanelHost()) {
					syncPanelValues();
					applyPanelBorder();
				}

				const rawLeft = parseFloat(this.style.left);
				const rawTop = parseFloat(this.style.top);
				const ofs = {
					left: isNaN(rawLeft) ? getOffset(this).left : rawLeft,
					top: isNaN(rawTop) ? getOffset(this).top : rawTop
				};

				disableAnim(this);
				lockContainers(getElData(this, _srckey) || this);
				const pointer = isPinned(this) ? { x: e.clientX, y: e.clientY } : { x: e.pageX, y: e.pageY };
				_dragMoved = false;
				_dragParam = { obj: this, x: pointer.x - ofs.left, y: pointer.y - ofs.top, startX: e.clientX, startY: e.clientY };
				this.classList.add("zdImgCls_draggingCur");

				window.addEventListener("pointermove", onGlobalMouseMove, true);
				window.addEventListener("pointerup", onGlobalMouseUp, true);
				window.addEventListener("pointercancel", onGlobalMouseUp, true);
				d("Drag Start", "");

				e.preventDefault();
				e.stopPropagation();
			}
		} else if (e.button === 1 && (_rightBtnDown || isOwnSrcView(this))) {
			e.preventDefault();
			e.stopPropagation();
		}
	});

	elem.addEventListener("mouseup", function (e) {
		if (!e.isTrusted || _isExcludedHost || isLockedOriginal(targetToCheck) || isBgTargetBlocked(targetToCheck)) return;

		if (this.classList.contains("zdImgCls_draggingCur")) {
			this.classList.remove("zdImgCls_draggingCur");
		}
		if (e.button === 1 && (_rightBtnDown || isOwnSrcView(this))) {
			_mdownFunc();
			e.preventDefault();
			e.stopPropagation();
		}
	});

	const resetCtx = () => {
		if (!_img_element && !_rightBtnDown) _ctx_show = true;
	};

	elem.addEventListener("mouseenter", resetCtx);
	elem.addEventListener("mouseleave", resetCtx);
	elem.addEventListener("blur", resetCtx);
}

function hasHiddenReattachAncestor(el) {
	for (let p = composedParent(el); p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType === 1 && p.getAttribute("aria-hidden") === "true" && !p.matches(_clickHostSel) && !isDecorativeAriaHiddenWrapper(p) && !isVisibleAriaHiddenModal(p)) {
			return true;
		}
	}
	return false;
}

function getFloatReattachScopes(gRoot, outerRoot) {
	const baseScopes = [];
	if (gRoot && gRoot.isConnected && isGalleryRootShown(gRoot)) baseScopes.push(gRoot);
	if (outerRoot && outerRoot.isConnected && isGalleryRootShown(outerRoot) && !baseScopes.includes(outerRoot)) {
		baseScopes.push(outerRoot);
	}
	if (!baseScopes.length) return [];

	const scopes = [];
	for (const s of baseScopes) {
		const nested =
			gRoot && gRoot !== s
				? Array.from(s.querySelectorAll(_galleryRootSel)).filter(
						(r) => r !== s && !isOwnElement(r) && isGalleryRootShown(r)
					)
				: [];
		if (nested.length) {
			for (const nr of nested) {
				if (!scopes.includes(nr)) scopes.push(nr);
			}
		} else if (!scopes.includes(s)) {
			scopes.push(s);
		}
	}
	return scopes;
}

function getMaskBackdropColor(el) {
	for (let p = el?.parentElement; p && p !== document.documentElement; p = p.parentElement) {
		const cs = window.getComputedStyle(p);
		const nums = parseBgNums(cs);
		if (nums.length >= 3) {
			const alpha = nums.length >= 4 ? nums[3] : 1;
			if (alpha >= 0.85) {
				const lum = 0.2126 * nums[0] + 0.7152 * nums[1] + 0.0722 * nums[2];
				return lum < 128 ? cs.backgroundColor : "#ffffff";
			}
		}
	}
	return "#ffffff";
}

function findMaskBgTarget(img) {
	const parent = img?.parentElement;
	if (!parent || parent === document.body || parent === document.documentElement) return null;
	const cs = window.getComputedStyle(parent);
	const nums = parseBgNums(cs);
	const alpha = nums.length >= 4 ? nums[3] : nums.length >= 3 ? 1 : 0;
	if (alpha >= 0.85) return null;

	const pw = parent.offsetWidth;
	const ph = parent.offsetHeight;
	const iw = img.offsetWidth;
	const ih = img.offsetHeight;
	if (!(pw >= 20 && ph >= 20 && iw >= 20 && ih >= 20)) return null;
	if (Math.abs(pw - iw) > 6 || Math.abs(ph - ih) > 6) return null;

	for (const other of parent.querySelectorAll("img, canvas")) {
		if (other !== img && !isOwnElement(other) && !isSpacerImg(other)) return null;
	}
	for (const masked of _maskedFloatDups) {
		if (masked !== img && _maskedDupState.get(masked)?.bgEl === parent) return null;
	}
	return parent;
}

function isMaskCandidateHidden(el) {
	for (let p = el; p && p !== document.body && p !== document.documentElement; p = composedParent(p)) {
		if (p.nodeType !== 1) continue;
		const pcs = window.getComputedStyle(p);
		if (pcs.display === "none" || parseFloat(pcs.opacity) < 0.05) return true;
		if (p !== el && pcs.visibility === "hidden") return true;
	}
	return false;
}

function cancelMaskedDupDecode(img, rec) {
	if (!rec) return;
	rec.decodeToken++;
	rec.decodingSrc = "";
	if (rec.decodeTimer) {
		clearTimeout(rec.decodeTimer);
		rec.decodeTimer = 0;
	}
	if (rec.onLoad) {
		img.removeEventListener("load", rec.onLoad);
		rec.onLoad = null;
	}
	if (rec.onError) {
		img.removeEventListener("error", rec.onError);
		rec.onError = null;
	}
}

function restoreMaskedDupBg(rec) {
	if (!rec?.bgEl) return;
	if (rec.bg) rec.bgEl.style.setProperty("background-color", rec.bg, rec.bgPri);
	else rec.bgEl.style.removeProperty("background-color");
	rec.bgEl = null;
}

function maskFloatDuplicate(img, owner, baseUrl) {
	if (!img || !img.isConnected) return;
	const existing = _maskedDupState.get(img);
	if (existing) {
		cancelMaskedDupDecode(img, existing);
		existing.owner = owner;
		existing.url = baseUrl;
		return;
	}
	const bgEl = findMaskBgTarget(img);
	const rec = {
		owner,
		url: baseUrl,
		vis: img.style.getPropertyValue("visibility"),
		visPri: img.style.getPropertyPriority("visibility"),
		trans: captureInlineTransition(img),
		bgEl,
		bg: bgEl ? bgEl.style.getPropertyValue("background-color") : "",
		bgPri: bgEl ? bgEl.style.getPropertyPriority("background-color") : "",
		decodeToken: 0,
		decodingSrc: "",
		decodeTimer: 0,
		onLoad: null,
		onError: null
	};
	_maskedFloatDups.add(img);
	_maskedDupState.set(img, rec);
	img.style.setProperty("transition", "none", "important");
	img.style.setProperty("visibility", "hidden", "important");
	if (bgEl) bgEl.style.setProperty("background-color", getMaskBackdropColor(bgEl), "important");
}

function unmaskFloatDuplicateNow(img, keepVisibility = false) {
	const rec = img ? _maskedDupState.get(img) : null;
	if (!rec) return;
	cancelMaskedDupDecode(img, rec);
	_maskedFloatDups.delete(img);
	_maskedDupState.delete(img);
	restoreMaskedDupBg(rec);
	if (keepVisibility) {
		if (_selfFloatTrans.has(img)) _selfFloatTrans.set(img, rec.trans);
		return;
	}
	if (rec.vis) img.style.setProperty("visibility", rec.vis, rec.visPri);
	else img.style.removeProperty("visibility");
	if (img.isConnected) img.getBoundingClientRect();
	restoreInlineTransition(img, rec.trans);
}

function unmaskFloatDuplicateAfterDecode(img) {
	const rec = img ? _maskedDupState.get(img) : null;
	if (!rec) return;
	const curSrc = img.getAttribute("src") || img.getAttribute("srcset") || "";
	if (!img.isConnected || !curSrc || isSpacerImg(img)) {
		unmaskFloatDuplicateNow(img);
		return;
	}
	if (rec.decodingSrc === curSrc) return;
	cancelMaskedDupDecode(img, rec);

	const token = ++rec.decodeToken;
	rec.decodingSrc = curSrc;
	const finish = () => {
		if (_maskedDupState.get(img) !== rec || rec.decodeToken !== token) return;
		unmaskFloatDuplicateNow(img);
	};
	rec.decodeTimer = setTimeout(finish, 400);

	const startDecode = () => {
		if (_maskedDupState.get(img) !== rec || rec.decodeToken !== token) return;
		if (typeof img.decode === "function") img.decode().catch(() => {}).then(finish);
		else finish();
	};

	if (img.complete && img.naturalWidth > 0) {
		startDecode();
	} else {
		rec.onLoad = () => {
			img.removeEventListener("load", rec.onLoad);
			img.removeEventListener("error", rec.onError);
			rec.onLoad = null;
			rec.onError = null;
			startDecode();
		};
		rec.onError = () => {
			finish();
		};
		img.addEventListener("load", rec.onLoad);
		img.addEventListener("error", rec.onError);
	}
}

function unmaskFloatDuplicates() {
	for (const dup of Array.from(_maskedFloatDups)) {
		unmaskFloatDuplicateNow(dup);
	}
}

function syncMaskedFloatDuplicates() {
	const exImgWrapper = getExImgWrapper();
	const floats = exImgWrapper ? Array.from(exImgWrapper.getElementsByTagName("img")) : [];
	const activeByUrl = new Map();
	const activeSources = new Set();
	const scopeImages = new Map();
	const candUrls = new Map();
	const getScopeImages = (scope) => {
		let list = scopeImages.get(scope);
		if (!list) {
			list = collectGalleryImagesDeep(scope);
			scopeImages.set(scope, list);
		}
		return list;
	};
	const getCandUrl = (cand) => {
		let url = candUrls.get(cand);
		if (url === undefined) {
			url = getBaseMediaUrl(cand);
			candUrls.set(cand, url);
		}
		return url;
	};

	for (const floatImg of floats) {
		if (!floatImg.isConnected) continue;
		const se = getElData(floatImg, _srckey);
		if (se && se.isConnected) activeSources.add(se);
		const baseUrl = getCandUrl(floatImg);
		if (!baseUrl) continue;
		if (!activeByUrl.has(baseUrl)) activeByUrl.set(baseUrl, floatImg);
	}

	for (const dup of Array.from(_maskedFloatDups)) {
		const rec = _maskedDupState.get(dup);
		if (!rec || !dup.isConnected) {
			unmaskFloatDuplicateNow(dup);
			continue;
		}
		if (dup.hasAttribute("data-zd-float-hidden") || activeSources.has(dup)) {
			unmaskFloatDuplicateNow(dup, true);
			continue;
		}
		const dupBase = getCandUrl(dup);
		const matchingFloat = dupBase ? activeByUrl.get(dupBase) : null;
		if (matchingFloat && hasHiddenReattachAncestor(dup)) {
			cancelMaskedDupDecode(dup, rec);
			rec.owner = matchingFloat;
			rec.url = dupBase;
		} else if (dupBase && dupBase !== rec.url) {
			unmaskFloatDuplicateAfterDecode(dup);
		} else {
			unmaskFloatDuplicateNow(dup);
		}
	}

	for (const floatImg of floats) {
		if (!floatImg.isConnected) continue;
		const baseUrl = getCandUrl(floatImg);
		if (!baseUrl) continue;
		const gRoot = getElData(floatImg, _galleryRootkey);
		const outerRoot = getElData(floatImg, _outerGalleryRootkey);
		const scopes = getFloatReattachScopes(gRoot, outerRoot);
		if (!scopes.length) continue;

		const se = getElData(floatImg, _srckey);
		const origRect = getElData(floatImg, _origRectkey);
		const floatData = getElData(floatImg, _firstkey);
		const refW = origRect && origRect.w > 0 ? origRect.w : floatData && floatData.sw > 0 ? floatData.sw : 0;
		const refH = origRect && origRect.h > 0 ? origRect.h : floatData && floatData.sh > 0 ? floatData.sh : 0;
		const minW = refW > 0 ? Math.max(20, refW * 0.5) : 120;
		const minH = refH > 0 ? Math.max(20, refH * 0.5) : 120;

		const seen = new Set();
		for (const scope of scopes) {
			for (const cand of getScopeImages(scope)) {
				if (!cand || seen.has(cand) || cand.tagName !== "IMG") continue;
				seen.add(cand);
				if (
					cand === se ||
					cand === floatImg ||
					activeSources.has(cand) ||
					isOwnElement(cand) ||
					isOwnFloating(cand) ||
					getElData(cand, _srckey) ||
					cand.hasAttribute("data-zd-float-hidden") ||
					isLockedOriginal(cand) ||
					isElementModified(cand) ||
					cand.getAttribute("data-testid") === "cdp-medias-preview-print-image" ||
					cand.closest?.('[role="tab"], [role="tablist"]') ||
					!hasHiddenReattachAncestor(cand) ||
					isSpacerImg(cand) ||
					isMaskCandidateHidden(cand)
				) {
					continue;
				}
				if (getCandUrl(cand) !== baseUrl) continue;
				const r = cand.getBoundingClientRect();
				if (Math.max(r.width, cand.offsetWidth || 0) < minW || Math.max(r.height, cand.offsetHeight || 0) < minH) {
					continue;
				}
				maskFloatDuplicate(cand, floatImg, baseUrl);
			}
		}
	}
}

function findReattachedFloatSource(floatImg, oldOrig, gRoot, outerRoot, origRect, allowConnected = false) {
	if (!floatImg || !oldOrig || (!allowConnected && oldOrig.isConnected)) return null;
	const urls = new Set([!oldOrig.isConnected ? getBaseMediaUrl(oldOrig) : "", getBaseMediaUrl(floatImg)].filter(Boolean));
	if (!urls.size) return null;

	const scopes = getFloatReattachScopes(gRoot, outerRoot);
	if (!scopes.length) return null;

	const floatData = getElData(floatImg, _firstkey);
	const refW = origRect && origRect.w > 0 ? origRect.w : floatData && floatData.sw > 0 ? floatData.sw : 0;
	const refH = origRect && origRect.h > 0 ? origRect.h : floatData && floatData.sh > 0 ? floatData.sh : 0;
	const minW = refW > 0 ? Math.max(20, refW * 0.5) : 120;
	const minH = refH > 0 ? Math.max(20, refH * 0.5) : 120;
	const ref = origRect ? docRectToViewportRect(origRect) : null;

	let best = null;
	let bestScore = -1;
	const seen = new Set();

	for (const scope of scopes) {
		for (const cand of collectGalleryImagesDeep(scope)) {
			if (!cand || seen.has(cand)) continue;
			seen.add(cand);
			if (
				cand === oldOrig ||
				cand === floatImg ||
				isOwnElement(cand) ||
				isOwnFloating(cand) ||
				getElData(cand, _srckey) ||
				cand.hasAttribute("data-zd-float-hidden") ||
				isLockedOriginal(cand) ||
				isElementModified(cand) ||
				cand.getAttribute("data-testid") === "cdp-medias-preview-print-image" ||
				cand.closest?.('[role="tab"], [role="tablist"]') ||
				cand.closest?.(`${_inactiveOrInertSlideSel}, .slide[aria-hidden="true"]`) ||
				hasHiddenReattachAncestor(cand) ||
				isInactiveSwiperSlide(cand.closest?.(".swiper-slide")) ||
				isSpacerImg(cand) ||
				(!_maskedFloatDups.has(cand) && isTransparentLayer(cand))
			) {
				continue;
			}
			if (!urls.has(getBaseMediaUrl(cand))) continue;

			const r = cand.getBoundingClientRect();
			if (r.width < minW || r.height < minH) continue;

			let score = r.width * r.height;
			if (ref && rectsOverlap(r, ref)) score += 1e9;
			if (!isInactiveImageTarget(cand)) score += 1e8;
			if (score > bestScore) {
				bestScore = score;
				best = cand;
			}
		}
	}
	return best;
}

function reattachFloatSource(floatImg, oldOrig, gRoot, outerRoot, origRect, allowConnected = false) {
	const nextOrig = findReattachedFloatSource(floatImg, oldOrig, gRoot, outerRoot, origRect, allowConnected);
	if (!nextOrig) return null;
	if (_maskedFloatDups.has(nextOrig)) unmaskFloatDuplicateNow(nextOrig);

	const isBg = Boolean(
		getElData(nextOrig, _bgsrckey) ||
			(nextOrig.tagName !== "IMG" && nextOrig.tagName !== "CANVAS" && extractBgUrlIfEnabled(nextOrig))
	);
	const rect = nextOrig.getBoundingClientRect();
	const floatData = getElData(floatImg, _firstkey);
	const { txPct, tyPct, origMatrix } = extractTransformMatrixData(nextOrig);
	const baseStyle = window.getComputedStyle(nextOrig);
	const sx = rect.left + window.scrollX;
	const sy = rect.top + window.scrollY;
	const sw = rect.width || floatData?.sw || 100;
	const sh = rect.height || floatData?.sh || 100;

	const existingOrigData = getElData(nextOrig, _firstkey);
	if (existingOrigData) {
		existingOrigData.floatEl = floatImg;
	} else {
		setElData(nextOrig, _firstkey, {
			floatEl: floatImg,
			sw,
			sh,
			sx,
			sy,
			origSx: sx,
			origSy: sy,
			boxLeft: nextOrig.offsetLeft,
			boxTop: nextOrig.offsetTop,
			boxW: nextOrig.offsetWidth || sw,
			boxH: nextOrig.offsetHeight || sh,
			origMargin: captureComputedMargins(baseStyle),
			txPct,
			tyPct,
			origMatrix,
			origZIndex: parseInt(baseStyle.zIndex, 10),
			origBgSize: baseStyle.backgroundSize,
			origBgRepeat: baseStyle.backgroundRepeat,
			baseFilter: nextOrig.style.filter || (!isTargetHovered(nextOrig) && baseStyle.filter !== "none" ? baseStyle.filter : ""),
			baseOpacity: nextOrig.style.opacity ? parseFloat(nextOrig.style.opacity) : parseFloat(baseStyle.opacity) || 1,
			origStyle: {
				left: nextOrig.style.left,
				top: nextOrig.style.top,
				width: nextOrig.style.width,
				height: nextOrig.style.height,
				maxWidth: nextOrig.style.maxWidth,
				maxHeight: nextOrig.style.maxHeight,
				minWidth: nextOrig.style.minWidth,
				minHeight: nextOrig.style.minHeight,
				marginTop: nextOrig.style.marginTop,
				marginRight: nextOrig.style.marginRight,
				marginBottom: nextOrig.style.marginBottom,
				marginLeft: nextOrig.style.marginLeft,
				justifySelf: nextOrig.style.justifySelf,
				alignSelf: nextOrig.style.alignSelf,
				transformOrigin: nextOrig.style.transformOrigin,
				transform: getRestInlineTransform(nextOrig),
				zIndex: nextOrig.style.zIndex,
				objectFit: nextOrig.style.objectFit,
				filter: nextOrig.style.filter,
				opacity: nextOrig.style.opacity,
				imageRendering: nextOrig.style.imageRendering,
				backgroundImage: nextOrig.style.backgroundImage,
				backgroundSize: nextOrig.style.backgroundSize,
				backgroundPosition: nextOrig.style.backgroundPosition,
				backgroundPositionX: nextOrig.style.backgroundPositionX,
				backgroundPositionY: nextOrig.style.backgroundPositionY,
				backgroundRepeat: nextOrig.style.backgroundRepeat
			}
		});
		setElData(nextOrig, _sizekey, { w: sw, h: sh });
		setElData(nextOrig, _rotkey, 0);
		setElData(nextOrig, _flipXkey, 1);
		setElData(nextOrig, _flipYkey, 1);
	}

	if (isBg) {
		hideOverlappingBgDuplicates(nextOrig);
		hideOriginalImmediate(nextOrig, true);
	} else {
		hideHostSiblingOverlays(nextOrig);
		hideOriginalImmediate(nextOrig, false);
	}
	lockContainers(nextOrig);
	_modifiedElements.add(nextOrig);
	attachEvent(nextOrig);

	const nextGalleryRoot = findGalleryRoot(nextOrig);
	const nextOuterRoot = findOuterGalleryRoot(nextOrig);
	const nextSwapSlot = findSwapSlotContainer(nextOrig);
	setElData(floatImg, _srckey, nextOrig);
	if (nextGalleryRoot) setElData(floatImg, _galleryRootkey, nextGalleryRoot);
	if (nextOuterRoot) setElData(floatImg, _outerGalleryRootkey, nextOuterRoot);
	if (nextSwapSlot) setElData(floatImg, _swapSlotkey, nextSwapSlot);
	setElData(floatImg, _origRectkey, getDocRect(nextOrig));
	observeFloatShadowRoots(nextOrig);
	observeFloatShadowRoots(nextGalleryRoot);
	observeFloatShadowRoots(nextOuterRoot);
	observeFloatShadowRoots(nextSwapSlot);
	_galleryBaseline.delete(oldOrig);
	return nextOrig;
}

function watchRecycledFloatSourceLoad(se) {
	if (!se || _recycledLoadWatch.has(se)) return;
	_recycledLoadWatch.add(se);
	const onDone = () => {
		se.removeEventListener("load", onDone);
		se.removeEventListener("error", onDone);
		_recycledLoadWatch.delete(se);
		if (getExImgWrapper()) checkExImgWrapper();
	};
	se.addEventListener("load", onDone);
	se.addEventListener("error", onDone);
}

function isFloatSourceRecycled(floatImg, se) {
	if (!se || !se.isConnected) return false;
	if (se.tagName === "VIDEO") {
		const curPoster = getVideoPosterUrl(se);
		const savedPoster = getElData(se, _bgsrckey) || "";
		if (!curPoster) return true;
		if (!savedPoster || curPoster === savedPoster) return false;
		const floatBase = getBaseMediaUrl(floatImg);
		const curBase = normalizeMediaUrl(curPoster);
		return !(floatBase && curBase && (floatBase === curBase || isSameAssetResolutionSwitch(floatBase, curBase)));
	}
	if (se.tagName !== "IMG") return false;
	const curSrc = se.getAttribute("src") || se.getAttribute("srcset") || "";
	const lockedSrc = _lockedSrcMap.get(se);
	if (lockedSrc === undefined || curSrc === lockedSrc) return false;
	if (!curSrc) return true;
	if (isOwnSrcSwitch(se, lockedSrc, curSrc)) {
		_lockedSrcMap.set(se, curSrc);
		return false;
	}
	const floatBase = getBaseMediaUrl(floatImg);
	const curBase = getBaseMediaUrl(se);
	if (floatBase && curBase && (floatBase === curBase || isSameAssetResolutionSwitch(floatBase, curBase))) {
		if (!se.complete) {
			watchRecycledFloatSourceLoad(se);
		} else {
			_lockedSrcMap.set(se, curSrc);
		}
		return false;
	}
	return true;
}

function checkExImgWrapper() {
	_exImgCheckRafId = 0;
	const exImgWrapper = getExImgWrapper();
	if (!exImgWrapper) {
		_exImgWrapper = null;
		stopExImgObserver();
		return;
	}

	releaseRecycledImgDuplicates();
	enforceHiddenImgDuplicates();

	const imgs = exImgWrapper.getElementsByTagName("img");
	if (imgs.length !== 0) {
		const pending = [];
		for (let i = imgs.length - 1; i >= 0; i--) {
			const img = imgs[i];
			const se = getElData(img, _srckey);
			if (!se) continue;

			const isPanelTarget = img === _img_element && Boolean(getPanelHost());
			const gRoot = getElData(img, _galleryRootkey);
			const outerRoot = getElData(img, _outerGalleryRootkey);
			const swapSlot = getElData(img, _swapSlotkey);
			const origRect = getElData(img, _origRectkey);
			const recycled = isFloatSourceRecycled(img, se);
			const playerTakeover =
				!isPanelTarget && (!se.isConnected || gRoot) && hasPlayerOverDocRect(origRect, gRoot, se.isConnected ? se : swapSlot);

			if (!se.isConnected || recycled || playerTakeover) {
				if (elementDataMap.has(se) || (recycled && se.hasAttribute?.("data-zd-float-hidden"))) {
					const seData = getElData(se, _firstkey);
					disableAnim(se);
					resetInlineStyles(se, seData ? seData.origStyle : null, true);
					restoreFilterAndOpacity(se);
					restoreSelfVisibility(se);
					unlockContainers(se);
					_lockedSrcMap.delete(se);
					_modifiedElements.delete(se);
					elementDataMap.delete(se);
				}
				pending.push({ img, se, isPanelTarget, gRoot, outerRoot, swapSlot, origRect, recycled, playerTakeover });
			}
		}

		for (const item of pending) {
			const { img, se, isPanelTarget, gRoot, outerRoot, swapSlot, origRect, recycled, playerTakeover } = item;
			if (!playerTakeover && reattachFloatSource(img, se, gRoot, outerRoot, origRect, recycled)) continue;

			if (isPanelTarget || ((isGalleryRootShown(gRoot) || isGalleryRootShown(outerRoot) || isSwapSlotAlive(swapSlot)) && !playerTakeover)) {
				if (recycled && se.isConnected) setElData(img, _srckey, document.createElement("img"));
				continue;
			}

			destroyFloatFrame(img);
			const pnt = img.closest("a");
			if (pnt && pnt.parentNode === exImgWrapper) pnt.remove();
			else img.remove();

			_modifiedElements.delete(img);
			elementDataMap.delete(img);
			if (_img_element === img) setZoom();
		}
		if (!imgs.length) {
			cleanupEmptyExImgWrapper();
		} else {
			removeOrphanedFloats(getPanelHost() ? _img_element : null);
			if (getExImgWrapper()) {
				syncMaskedFloatDuplicates();
				syncZoomOverlays();
			}
		}
	} else {
		cleanupEmptyExImgWrapper();
	}
}

function hasDetachedFloat() {
	const exImgWrapper = getExImgWrapper();
	if (!exImgWrapper) return false;
	const imgs = exImgWrapper.getElementsByTagName("img");
	for (let i = 0; i < imgs.length; i++) {
		const se = getElData(imgs[i], _srckey);
		if (se && !se.isConnected) return true;
	}
	return false;
}

function isSyncFloatMutation(record) {
	if (record.type !== "attributes") return false;
	const t = record.target;
	if (!t || t.nodeType !== 1 || isOwnElement(t)) return false;
	if (record.attributeName === "src" || record.attributeName === "srcset") {
		if (t.tagName !== "IMG" || isOwnFloating(t)) return false;
		return (
			t.hasAttribute("data-zd-float-hidden") ||
			_lockedSrcMap.has(t) ||
			_hiddenImgDups.has(t) ||
			_maskedFloatDups.has(t) ||
			hasDetachedFloat()
		);
	}
	if (record.attributeName === "aria-hidden") {
		return t.getAttribute("aria-hidden") !== "true" && (hasDetachedFloat() || _maskedFloatDups.size > 0);
	}
	return false;
}

function isOwnUiMutation(record) {
	const t = record.target;
	if (t && t.nodeType === 1 && isOwnElement(t) && t !== _exImgWrapper) return true;
	if (record.type === "attributes") {
		if (record.attributeName === "open") {
			return !(t && t.tagName === "DIALOG");
		}
		if (record.attributeName === "aria-hidden") {
			return !(t && t.nodeType === 1 && t.getAttribute("aria-hidden") !== "true" && (hasDetachedFloat() || _maskedFloatDups.size > 0));
		}
		return !(t && t.tagName === "IMG" && !isOwnFloating(t) && !isOwnElement(t));
	}
	const nodes = [...record.addedNodes, ...record.removedNodes];
	return nodes.length > 0 && nodes.every((n) => n.nodeType === 1 && isOwnElement(n) && n !== _exImgWrapper);
}

const _exImgObserverOpts = {
	childList: true,
	subtree: true,
	attributes: true,
	attributeFilter: ["src", "srcset", "aria-hidden", "open"]
};

function observeFloatShadowRoots(node) {
	if (!_floatingMutationObserver || !node) return;
	for (let cur = node, i = 0; cur && i < 16; i++) {
		const root = cur.getRootNode?.();
		if (!(root instanceof ShadowRoot)) break;
		if (!_observedFloatShadowRoots.has(root)) {
			_observedFloatShadowRoots.add(root);
			_floatingMutationObserver.observe(root, _exImgObserverOpts);
		}
		cur = root.host;
	}
}

function startExImgObserver() {
	if (!document.body) return;
	if (!_floatingMutationObserver) {
		_floatingMutationObserver = new MutationObserver((records) => {
			if (records.every(isOwnUiMutation)) return;
			if (records.some(isSyncFloatMutation)) {
				if (_exImgCheckRafId) {
					cancelAnimationFrame(_exImgCheckRafId);
					_exImgCheckRafId = 0;
				}
				checkExImgWrapper();
				return;
			}
			if (_exImgCheckRafId) return;
			_exImgCheckRafId = requestAnimationFrame(checkExImgWrapper);
		});

		_floatingMutationObserver.observe(document.body, _exImgObserverOpts);
	}

	const exImgWrapper = getExImgWrapper();
	if (!exImgWrapper) return;
	for (const img of exImgWrapper.getElementsByTagName("img")) {
		observeFloatShadowRoots(getElData(img, _srckey));
		observeFloatShadowRoots(getElData(img, _galleryRootkey));
		observeFloatShadowRoots(getElData(img, _outerGalleryRootkey));
		observeFloatShadowRoots(getElData(img, _swapSlotkey));
	}
}

function stopExImgObserver() {
	if (_exImgCheckRafId) {
		cancelAnimationFrame(_exImgCheckRafId);
		_exImgCheckRafId = 0;
	}
	if (_floatingMutationObserver) {
		_floatingMutationObserver.disconnect();
		_floatingMutationObserver = null;
	}
	_observedFloatShadowRoots = new WeakSet();
	unmaskFloatDuplicates();
	for (const img of [..._floatFrames.keys()]) {
		destroyFloatFrame(img);
	}
	if (_floatFrameObserver) {
		_floatFrameObserver.disconnect();
		_floatFrameObserver = null;
	}
	if (_exImgInertObserver) {
		_exImgInertObserver.disconnect();
		_exImgInertObserver = null;
	}
	_floatFrameObserved = null;
}

function imgDrag(x, y) {
	if (!_dragParam) return;

	if (getPanelHost() && _dragParam.obj && _img_element !== _dragParam.obj) {
		setZoom(_dragParam.obj, null, true);
		syncPanelValues();
	}

	const obj = _dragParam.obj;
	const scrollOfs = getScrollOffset(obj);
	obj.style.setProperty("left", `${scrollOfs.x + (x - _dragParam.x)}px`, "important");
	obj.style.setProperty("top", `${scrollOfs.y + (y - _dragParam.y)}px`, "important");
	if (isPinned(obj)) keepPinnedVisible(obj);

	if (!_dragMoved && Math.hypot(x - _dragParam.startX, y - _dragParam.startY) >= _dragThresholdPx) {
		_dragMoved = true;
	}
	if (_dragMoved && !obj.classList.contains(_draggedCls)) {
		obj.classList.add(_draggedCls);
	}
}

function enableContextMenus(enable) {
	const desired = _zoom_enableCxt ? Boolean(enable) : false;
	_hoverCxtState = desired;
	browser.runtime.sendMessage({ id: "set-context", data: desired }).catch(() => {});
}

function checkSendGetSetting() {
	d("Load Setting", "");
	browser.storage.local
		.get("setting")
		.then((stored) => {
			if (stored && stored.setting) settingData(stored.setting);
		})
		.catch((error) => d("Load Setting failed", error, "error"));
}

let _booted = false;

function isTinyFrame() {
	return window !== window.top && (window.innerWidth <= 1 || window.innerHeight <= 1);
}

function boot() {
	if (_booted) return;
	_booted = true;

	browser.storage.onChanged.addListener((changes, area) => {
		if (area !== "local") return;
		if (changes.setting) {
			d("Storage changed, updating settings", changes.setting.newValue);
			settingData(changes.setting.newValue);
		}
		if (changes.panelPrefs && _panelPrefsSync) {
			_panelPrefsSync(changes.panelPrefs.newValue);
		}
	});

	const ctxCommands = {
		"zoom-custom": ctxZoomCustom,
		"zoom-in": () => ctxZoom(true),
		"zoom-out": () => ctxZoom(false),
		r90: () => ctxRotation(90),
		l90: () => ctxRotation(-90),
		"180": () => ctxRotation(180),
		"fit-win": () => windowFitting(true),
		fit: ctxFit
	};

	browser.runtime.onMessage.addListener((msg, sender, sendResponse) => {
		if (_isViewerPage && sender?.tab) return;
		if (msg?.id === "set-paused") {
			_isPaused = msg.paused === true;
			updateExcludedState();
			return;
		}
		if (msg?.id === "check-paused") {
			sendResponse({ paused: _isPaused });
			return;
		}
		if (!msg || _isExcludedHost) return;

		if (msg.id === "get-image-url") {
			const target = _current_element || _img_element;
			const { url } = getImageUrlInfo(target);
			const srcEl = target ? getElData(target, _srckey) || target : null;
			if (url && !/^(?:blob|data):/i.test(url)) {
				sendResponse({ url });
				return;
			}
			if (!url && srcEl?.tagName !== "CANVAS") {
				sendResponse({ url: "" });
				return;
			}
			resolveOpenTabData(target).then(
				(res) => sendResponse(res),
				() => sendResponse({ url: "" })
			);
			return true;
		}
		if (msg.id === "copy-url") {
			const url = getImageUrlInfo(_current_element || _img_element).url;
			if (url) copyTextToClipboard(url);
			return;
		}
		if (msg.id === "player-frame-start") {
			if (msg.token !== _frameToken) onPlayerFrameSignal(msg.frameUrl, msg.w, msg.h);
			return;
		}

		const runCommand = Object.hasOwn(ctxCommands, msg.id) ? ctxCommands[msg.id] : null;
		if (!runCommand) return;

		const ctxCtrl = _ctxMenuCtrl;
		_ctxMenuCtrl = null;
		_rightBtnDown = false;
		if (_img_element) setZoom();
		if (ctxCtrl !== null) _accKeyState.ctrl = ctxCtrl;
		try {
			runCommand();
		} finally {
			_accKeyState.ctrl = false;
			_accKeyState.alt = false;
		}
	});

	if (!_endInit) {
		if (document.readyState === "loading") {
			document.addEventListener("DOMContentLoaded", init, { once: true });
		} else {
			init();
		}
	}

	checkSendGetSetting();
	requestTopHost();
	requestPausedState();

	if (window === window.top) {
		ZDShared.watchTheme();
	}
}

function start() {
	if (isTinyFrame()) {
		const onFrameResize = () => {
			if (isTinyFrame()) return;
			window.removeEventListener("resize", onFrameResize);
			boot();
		};
		window.addEventListener("resize", onFrameResize, { passive: true });
	} else {
		boot();
	}
}

if (_isViewerPage && !document.documentElement.dataset.zdViewerReady) {
	window.addEventListener("zd-viewer-ready", start, { once: true });
} else {
	start();
}