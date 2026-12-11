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

(function () {
	"use strict";

	globalThis.browser = globalThis.browser || globalThis.chrome;

	const CACHE_PREFIX = "zd-viewer:";
	const MAX_SESSION_CACHE_CHARS = 4 * 1024 * 1024;
	const FAVICON_SIZE = 64;
	const TYPE_NAMES = {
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

	function setFavicon(href, type) {
		const link = document.createElement("link");
		link.id = "favicon";
		link.rel = "icon";
		if (type) link.type = type;
		link.href = href;

		const old = document.getElementById("favicon");
		if (old) old.replaceWith(link);
		else document.head.appendChild(link);
	}

	function setDefaultFavicon() {
		if (browser.runtime?.getURL?.("").startsWith("moz-extension:")) {
			setFavicon("icons/icon.svg", "image/svg+xml");
			return;
		}

		const isIncognito = Boolean(browser.extension?.inIncognitoContext);
		const darkMq = window.matchMedia?.("(prefers-color-scheme: dark)");
		setFavicon(`icons/icon-${isIncognito || darkMq?.matches ? "light" : "dark"}-32.png`, "image/png");
	}

	function createThumbnailDataUrl(img) {
		const nw = img.naturalWidth;
		const nh = img.naturalHeight;
		if (!(nw > 0 && nh > 0)) return "";

		const scale = Math.min(FAVICON_SIZE / nw, FAVICON_SIZE / nh);
		const w = Math.max(1, Math.round(nw * scale));
		const h = Math.max(1, Math.round(nh * scale));
		const canvas = document.createElement("canvas");
		canvas.width = FAVICON_SIZE;
		canvas.height = FAVICON_SIZE;
		const ctx = canvas.getContext("2d");
		if (!ctx) return "";

		try {
			ctx.drawImage(img, Math.floor((FAVICON_SIZE - w) / 2), Math.floor((FAVICON_SIZE - h) / 2), w, h);
			return canvas.toDataURL("image/png");
		} catch {
			return "";
		}
	}

	function readSessionCache(token) {
		try {
			const cached = sessionStorage.getItem(CACHE_PREFIX + token);
			return typeof cached === "string" && /^data:image\//i.test(cached) ? cached : "";
		} catch {
			return "";
		}
	}

	function writeSessionCache(token, dataUrl) {
		if (dataUrl.length > MAX_SESSION_CACHE_CHARS) return;
		try {
			const key = CACHE_PREFIX + token;
			for (let i = sessionStorage.length - 1; i >= 0; i--) {
				const k = sessionStorage.key(i);
				if (k && k.startsWith(CACHE_PREFIX) && k !== key) sessionStorage.removeItem(k);
			}
			sessionStorage.setItem(key, dataUrl);
		} catch {
		}
	}

	function dataUrlToBlob(dataUrl) {
		const comma = dataUrl.indexOf(",");
		if (comma === -1) return null;
		const meta = dataUrl.slice(5, comma);
		const isBase64 = /;base64$/i.test(meta);
		const mime = meta.replace(/;base64$/i, "").split(";")[0].trim().toLowerCase() || "application/octet-stream";
		const payload = dataUrl.slice(comma + 1);
		if (!isBase64) return new Blob([decodeURIComponent(payload)], { type: mime });

		const binary = atob(payload);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
		return new Blob([bytes], { type: mime });
	}

	function formatType(mime) {
		if (TYPE_NAMES[mime]) return TYPE_NAMES[mime];
		const sub = (mime || "").split("/")[1];
		return mime.startsWith("image/") && sub ? sub.replace(/^x-/, "").toUpperCase() : "";
	}

	document.documentElement.lang = browser.i18n.getUILanguage().replace(/_/g, "-");
	document.title = browser.i18n.getMessage("extensionName") || "Zoom & Drag";

	async function loadViewerImage() {
		const token = new URLSearchParams(location.search).get("id");
		if (!token) {
			setDefaultFavicon();
			return;
		}

		let dataUrl = readSessionCache(token);
		if (!dataUrl) {
			try {
				const res = await browser.runtime.sendMessage({ id: "get-viewer-image", token });
				if (res?.ok && typeof res.dataUrl === "string") {
					dataUrl = res.dataUrl;
					writeSessionCache(token, dataUrl);
				}
			} catch {
			}
		}
		if (!dataUrl) {
			setDefaultFavicon();
			return;
		}

		let blob;
		try {
			blob = dataUrlToBlob(dataUrl);
		} catch {
			setDefaultFavicon();
			return;
		}
		if (!blob || !blob.size) {
			setDefaultFavicon();
			return;
		}

		const objectUrl = URL.createObjectURL(blob);
		window.addEventListener("pagehide", (e) => {
			if (!e.persisted) URL.revokeObjectURL(objectUrl);
		});

		const img = document.getElementById("viewer-img");
		if (!img) return;

		const notifyReady = () => {
			if (img.naturalWidth > 0 && img.naturalHeight > 0) {
				const label = formatType(blob.type);
				document.title = `${label ? `${label} ` : ""}(${img.naturalWidth} × ${img.naturalHeight})`;
			}
			const thumb = createThumbnailDataUrl(img);
			if (thumb) setFavicon(thumb, "image/png");
			else setFavicon(objectUrl, blob.type || "");
			document.documentElement.dataset.zdViewerReady = "1";
			window.dispatchEvent(new Event("zd-viewer-ready"));
		};

		img.addEventListener("load", notifyReady, { once: true });
		img.addEventListener(
			"error",
			() => {
				URL.revokeObjectURL(objectUrl);
				setDefaultFavicon();
			},
			{ once: true }
		);
		img.src = objectUrl;
	}

	loadViewerImage();
})();
