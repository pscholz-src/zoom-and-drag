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

import { DEFAULT_SETTING, normalizePanelPrefs } from "./default_settings.js";
import "./shared-utils.js";
globalThis.browser = globalThis.browser || globalThis.chrome;

const TOP_MENU_ID = "top-menu";
const HAS_FILE_READER = typeof FileReader !== "undefined";
const MAX_FETCH_IMAGE_BYTES = (HAS_FILE_READER ? 100 : 40) * 1024 * 1024;
const MAX_VIEWER_DATA_URL_CHARS = Math.ceil((MAX_FETCH_IMAGE_BYTES * 4) / 3) + 128;
const VIEWER_IMAGE_TTL_MS = 30 * 60 * 1000;
const VIEWER_IMAGE_MAX_ITEMS = 20;
const VIEWER_REDIRECT_HOSTS = [
	"i.redd.it",
	"preview.redd.it",
	"external-preview.redd.it"
];
const FETCH_ERR_TOO_LARGE = "image-too-large";
const BADGE_UPDATE = { text: "!", color: "#FFC107", textColor: "#000000" };
const BADGE_DISABLED = { text: "X", color: "#D32F2F", textColor: "#FFFFFF" };
const BADGE_PAUSED = { text: "X", color: "#F57C00", textColor: "#FFFFFF" };
const PAUSED_KEY = "pausedTabs";
const SYNC_FLAG_KEY = "syncSettings";
const IS_GECKO = typeof browser.runtime.getBrowserInfo === "function";
const ICONS_DARK = {
	16: "icons/icon-dark-16.png",
	32: "icons/icon-dark-32.png",
	48: "icons/icon-dark-48.png",
	128: "icons/icon-dark-128.png"
};
const ICONS_LIGHT = {
	16: "icons/icon-light-16.png",
	32: "icons/icon-light-32.png",
	48: "icons/icon-light-48.png",
	128: "icons/icon-light-128.png"
};

let currentContextMenuState = null;
let contextMenuQueue = Promise.resolve();
let pausedTabsQueue = Promise.resolve();
let panelTemplate = null;
let styleSheetText = null;
const viewerImages = new Map();

async function getPanelTemplate() {
	if (!panelTemplate) {
		const response = await fetch(browser.runtime.getURL("panel.html"));
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		panelTemplate = await response.text();
	}
	return panelTemplate;
}

async function getStyleSheetText() {
	if (!styleSheetText) {
		const response = await fetch(browser.runtime.getURL("style.css"));
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		styleSheetText = await response.text();
	}
	return styleSheetText;
}

function isSafeViewerDataUrl(value) {
	return (
		typeof value === "string" &&
		value.length <= MAX_VIEWER_DATA_URL_CHARS &&
		/^data:image\/[a-z0-9.+-]+(?:;[a-z0-9.+-]+=[^;,]+)*(?:;base64)?,/i.test(value)
	);
}

function deleteViewerImage(token) {
	const entry = viewerImages.get(token);
	if (!entry) return;
	clearTimeout(entry.timer);
	viewerImages.delete(token);
}

function storeViewerImage(dataUrl) {
	while (viewerImages.size >= VIEWER_IMAGE_MAX_ITEMS) {
		deleteViewerImage(viewerImages.keys().next().value);
	}
	const token = crypto.randomUUID();
	const timer = setTimeout(() => viewerImages.delete(token), VIEWER_IMAGE_TTL_MS);
	viewerImages.set(token, { dataUrl, tabId: null, loaded: false, timer });
	return token;
}

function getViewerImage(token, tabId) {
	const entry = viewerImages.get(token);
	if (!entry) return null;
	if (typeof tabId === "number" && entry.tabId === null) entry.tabId = tabId;
	entry.loaded = true;
	clearTimeout(entry.timer);
	entry.timer = setTimeout(() => viewerImages.delete(token), VIEWER_IMAGE_TTL_MS);
	return entry.dataUrl;
}

const MENU_ITEMS = [
	{ id: "zoom-custom", titleKey: "cmZoomCustom" },
	{ id: "zoom-in", titleKey: "cmZoomIn" },
	{ id: "zoom-out", titleKey: "cmZoomOut" },
	{ id: "r90", titleKey: "cmR90" },
	{ id: "l90", titleKey: "cmL90" },
	{ id: "180", titleKey: "cmRot180" },
	{ id: "fit-win", titleKey: "cmFitWin" },
	{ id: "fit", titleKey: "cmFit" },
	{ id: "separator-1", type: "separator" },
	{ id: "copy-url", titleKey: "cmCopyUrl" },
	{ id: "open-tab", titleKey: "cmOpenTab" },
	{ id: "separator-2", type: "separator" },
	{ id: "setting", titleKey: "cmSetting" }
];

function enqueueContextMenuOp(fn) {
	contextMenuQueue = contextMenuQueue.then(fn, fn);
	return contextMenuQueue;
}

async function rebuildContextMenus(visible) {
	const gm = (n) => browser.i18n.getMessage(n);
	await browser.contextMenus.removeAll();

	browser.contextMenus.create({
		id: TOP_MENU_ID,
		contexts: ["all"],
		title: gm("cmTopMenu"),
		visible
	});

	for (const item of MENU_ITEMS) {
		const config = {
			id: item.id,
			parentId: TOP_MENU_ID,
			contexts: ["all"]
		};
		if (item.type) config.type = item.type;
		if (item.titleKey) config.title = gm(item.titleKey);
		browser.contextMenus.create(config);
	}

	currentContextMenuState = visible;
}

function createContextMenus(enable) {
	return enqueueContextMenuOp(() => rebuildContextMenus(Boolean(enable)));
}

function setContextMenuVisible(enable) {
	return enqueueContextMenuOp(async () => {
		const visible = Boolean(enable);
		if (currentContextMenuState === visible) return;

		try {
			await browser.contextMenus.update(TOP_MENU_ID, { visible });
			currentContextMenuState = visible;
		} catch {
			await rebuildContextMenus(visible);
		}
	});
}

async function blobToDataUrl(blob) {
	if (HAS_FILE_READER) {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.onerror = () => reject(reader.error);
			reader.readAsDataURL(blob);
		});
	}

	const bytes = new Uint8Array(await blob.arrayBuffer());
	const CHUNK_SIZE = 0x8000;
	let binary = "";
	for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
		binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK_SIZE));
	}
	return `data:${blob.type};base64,${btoa(binary)}`;
}

function createTooLargeError() {
	const err = new Error("Image too large");
	err.code = FETCH_ERR_TOO_LARGE;
	return err;
}

function createBlockedRedirectError() {
	const err = new Error("Blocked redirect target");
	err.blocked = true;
	return err;
}

async function readBlobWithLimit(response, limit) {
	if (!response.body || typeof response.body.getReader !== "function") {
		const blob = await response.blob();
		if (blob.size > limit) throw createTooLargeError();
		return blob;
	}

	const reader = response.body.getReader();
	const chunks = [];
	let received = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		received += value.byteLength;
		if (received > limit) {
			reader.cancel().catch(() => {});
			throw createTooLargeError();
		}
		chunks.push(value);
	}
	return new Blob(chunks, { type: response.headers.get("content-type") || "" });
}

async function fetchImageAsDataUrl(url, senderUrl, isDerived) {
	const parsed = ZDShared.parseSafeHttpUrl(url, undefined, senderUrl);
	if (!parsed) throw new Error("Unsupported or blocked URL");

	const sameOrigin = parsed.origin === new URL(senderUrl).origin;
	const response = await fetch(parsed.href, { credentials: isDerived && !sameOrigin ? "omit" : "include" });
	if (response.url && !ZDShared.parseSafeHttpUrl(response.url, undefined, senderUrl)) {
		response.body?.cancel?.().catch(() => {});
		throw createBlockedRedirectError();
	}
	if (!response.ok) {
		response.body?.cancel?.().catch(() => {});
		throw new Error(`HTTP ${response.status}`);
	}

	const declaredSize = Number(response.headers.get("content-length"));
	if (declaredSize > MAX_FETCH_IMAGE_BYTES) {
		response.body?.cancel?.().catch(() => {});
		throw createTooLargeError();
	}

	const blob = await readBlobWithLimit(response, MAX_FETCH_IMAGE_BYTES);
	if (!blob.type.startsWith("image/")) throw new Error("Not an image");

	return await blobToDataUrl(blob);
}

async function fetchImageInfo(url, senderUrl) {
	const parsed = ZDShared.parseSafeHttpUrl(url, undefined, senderUrl);
	if (!parsed) throw new Error("Unsupported or blocked URL");

	const assertAllowedUrl = (response) => {
		if (response.url && !ZDShared.parseSafeHttpUrl(response.url, undefined, senderUrl)) {
			throw createBlockedRedirectError();
		}
	};
	const readInfo = (response) => {
		const type = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
		if (type && !type.startsWith("image/") && type !== "application/octet-stream") {
			throw new Error("Not an image");
		}
		return {
			type,
			size: Number(response.headers.get("content-length")) || 0
		};
	};

	let info = null;
	try {
		const head = await fetch(parsed.href, { method: "HEAD", credentials: "include" });
		assertAllowedUrl(head);
		if (head.ok) info = readInfo(head);
	} catch (err) {
		if (err?.blocked) throw err;
	}

	if (!info || !info.size) {
		const controller = new AbortController();
		try {
			const response = await fetch(parsed.href, { credentials: "include", signal: controller.signal });
			assertAllowedUrl(response);
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			info = readInfo(response);
		} finally {
			controller.abort();
		}
	}

	if (!info.type && !info.size) throw new Error("No image info");
	return info;
}

async function getPausedTabs() {
	try {
		const data = await browser.storage.local.get(PAUSED_KEY);
		return new Set(Array.isArray(data[PAUSED_KEY]) ? data[PAUSED_KEY] : []);
	} catch {
		return new Set();
	}
}

function setTabPaused(tabId, paused, notify = true) {
	if (typeof tabId !== "number" || tabId < 0) return pausedTabsQueue;

	const run = async () => {
		const tabs = await getPausedTabs();
		if (tabs.has(tabId) === paused) return;

		if (paused) tabs.add(tabId);
		else tabs.delete(tabId);

		if (tabs.size) await browser.storage.local.set({ [PAUSED_KEY]: [...tabs] });
		else await browser.storage.local.remove(PAUSED_KEY);
		if (notify) browser.tabs.sendMessage(tabId, { id: "set-paused", paused }).catch(() => {});
	};
	pausedTabsQueue = pausedTabsQueue.then(run, run);
	return pausedTabsQueue;
}

function clearPausedTabs() {
	const run = async () => {
		await browser.storage.local.remove(PAUSED_KEY);
	};
	pausedTabsQueue = pausedTabsQueue.then(run, run);
	return pausedTabsQueue;
}

async function releaseExcludedPausedTabs(excludedDomains) {
	const pausedTabs = await getPausedTabs();
	for (const tabId of pausedTabs) {
		const tab = await browser.tabs.get(tabId).catch(() => null);
		const host = ZDShared.hostFromUrl(tab?.url);
		if (!tab || (host && ZDShared.isExcluded(host, excludedDomains))) await setTabPaused(tabId, false, Boolean(tab));
	}
}

function normalizeSetting(setting) {
	const src = setting && typeof setting === "object" ? setting : {};
	const normalized = {};
	for (const [key, fallback] of Object.entries(DEFAULT_SETTING)) {
		normalized[key] = src[key] !== undefined ? src[key] : fallback;
	}
	return normalized;
}

async function pushSettingToSync() {
	try {
		const local = await browser.storage.local.get(["setting", "panelPrefs"]);
		const remote = await browser.storage.sync.get(["setting", "panelPrefs"]);
		const update = {};

		if (local.setting) {
			const nextSetting = normalizeSetting(local.setting);
			if (!remote.setting || JSON.stringify(normalizeSetting(remote.setting)) !== JSON.stringify(nextSetting)) {
				update.setting = nextSetting;
			}
		}

		if (local.panelPrefs !== undefined) {
			const nextPrefs = normalizePanelPrefs(local.panelPrefs);
			if (!remote.panelPrefs || JSON.stringify(normalizePanelPrefs(remote.panelPrefs)) !== JSON.stringify(nextPrefs)) {
				update.panelPrefs = nextPrefs;
			}
		}

		if (Object.keys(update).length) {
			await browser.storage.sync.set(update);
		}
	} catch (error) {
		console.warn("[Zoom & Drag] Could not push settings to sync:", error);
	}
}

async function pullSettingFromSync() {
	try {
		const remote = await browser.storage.sync.get(["setting", "panelPrefs"]);
		const hasRemoteSetting = Boolean(remote.setting && typeof remote.setting === "object");
		const hasRemotePrefs = Boolean(remote.panelPrefs && typeof remote.panelPrefs === "object");
		if (!hasRemoteSetting && !hasRemotePrefs) return false;

		const local = await browser.storage.local.get(["setting", "panelPrefs"]);
		const update = {};

		if (hasRemoteSetting) {
			const nextSetting = normalizeSetting(remote.setting);
			if (JSON.stringify(nextSetting) !== JSON.stringify(normalizeSetting(local.setting))) {
				update.setting = nextSetting;
			}
		}

		if (hasRemotePrefs) {
			const nextPrefs = normalizePanelPrefs(remote.panelPrefs);
			if (!local.panelPrefs || JSON.stringify(nextPrefs) !== JSON.stringify(normalizePanelPrefs(local.panelPrefs))) {
				update.panelPrefs = nextPrefs;
			}
		}

		if (Object.keys(update).length) {
			await browser.storage.local.set(update);
		}
		return true;
	} catch (error) {
		console.warn("[Zoom & Drag] Could not pull settings from sync:", error);
		return false;
	}
}

async function isSyncEnabled() {
	const data = await browser.storage.local.get(SYNC_FLAG_KEY);
	return Boolean(data[SYNC_FLAG_KEY]);
}

async function getBadgeState() {
	const data = await browser.storage.local.get(["setting", "updateBadge", "darkTheme", PAUSED_KEY]);
	return {
		excludedDomains: data.setting?.excludedDomains ?? DEFAULT_SETTING.excludedDomains,
		updateBadge: Boolean(data.updateBadge),
		darkTheme: Boolean(data.darkTheme),
		pausedTabs: new Set(Array.isArray(data[PAUSED_KEY]) ? data[PAUSED_KEY] : [])
	};
}

async function updateBadgeForTab(tab, state) {
	if (!tab || tab.id === undefined || tab.id < 0) return;

	const host = ZDShared.hostFromUrl(tab.url);
	const isDisabled = Boolean(host) && ZDShared.isExcluded(host, state.excludedDomains);
	const isPaused = state.pausedTabs.has(tab.id);
	const badge = state.updateBadge ? BADGE_UPDATE : isDisabled ? BADGE_DISABLED : isPaused ? BADGE_PAUSED : null;
	const title = browser.i18n.getMessage(isDisabled ? "actionTitleDisabled" : isPaused ? "actionTitlePaused" : "extensionName");

	if (!IS_GECKO && tab.incognito) {
		try {
			await browser.action.setIcon({ tabId: tab.id, path: ICONS_LIGHT });
		} catch {
		}
	}

	try {
		await browser.action.setBadgeText({ tabId: tab.id, text: badge ? badge.text : "" });
		if (badge) await browser.action.setBadgeBackgroundColor({ tabId: tab.id, color: badge.color });
		await browser.action.setTitle({ tabId: tab.id, title });
	} catch {
	}

	if (badge) {
		try {
			await browser.action.setBadgeTextColor({ tabId: tab.id, color: badge.textColor });
		} catch {
		}
	}
}

async function refreshAllBadges() {
	const state = await getBadgeState();
	if (!IS_GECKO) {
		try {
			await browser.action.setIcon({ path: state.darkTheme ? ICONS_LIGHT : ICONS_DARK });
		} catch {
		}
	}

	try {
		await browser.action.setBadgeText({ text: state.updateBadge ? BADGE_UPDATE.text : "" });
		await browser.action.setBadgeBackgroundColor({ color: BADGE_UPDATE.color });
		await browser.action.setBadgeTextColor({ color: BADGE_UPDATE.textColor });
	} catch {
	}

	const tabs = await browser.tabs.query({});
	await Promise.all(tabs.map((tab) => updateBadgeForTab(tab, state)));
}

async function refreshTabBadge(tabOrId) {
	try {
		const tab = typeof tabOrId === "number" ? await browser.tabs.get(tabOrId) : tabOrId;
		await updateBadgeForTab(tab, await getBadgeState());
	} catch {
	}
}

async function checkStorageData() {
	if (await isSyncEnabled()) await pullSettingFromSync();

	const d = await browser.storage.local.get("setting");
	const setting = { ...DEFAULT_SETTING, ...d.setting };

	if (!d.setting || Object.keys(DEFAULT_SETTING).some((k) => d.setting[k] === undefined)) {
		await browser.storage.local.set({ setting });
	}

	await releaseExcludedPausedTabs(setting.excludedDomains);
	await createContextMenus(false);
	await refreshAllBadges();
}

function shouldOpenViaViewer(parsedUrl) {
	const host = parsedUrl.hostname;
	return VIEWER_REDIRECT_HOSTS.some((entry) => host === entry || host.endsWith(`.${entry}`));
}

async function openViewerTab(dataUrl, tab) {
	if (!isSafeViewerDataUrl(dataUrl)) return false;

	const token = storeViewerImage(dataUrl);
	const viewerUrl = `${browser.runtime.getURL("viewer.html")}?id=${encodeURIComponent(token)}`;
	try {
		const created = await browser.tabs.create({ url: viewerUrl, index: tab.index + 1, openerTabId: tab.id, active: false });
		const entry = viewerImages.get(token);
		if (entry && typeof created?.id === "number") entry.tabId = created.id;
		return true;
	} catch {
		deleteViewerImage(token);
		return false;
	}
}

async function openImageInNewTab(info, tab) {
	if (!tab?.id) return;

	try {
		const res = await browser.tabs.sendMessage(tab.id, { id: "get-image-url" }, { frameId: info.frameId });
		const pageUrl = /^https?:/i.test(info.frameUrl || "") ? info.frameUrl : tab.url;
		const parsed = ZDShared.parseSafeHttpUrl(res?.url, undefined, pageUrl);
		if (parsed) {
			if (shouldOpenViaViewer(parsed)) {
				try {
					const fetchedDataUrl = await fetchImageAsDataUrl(parsed.href, pageUrl, true);
					if (await openViewerTab(fetchedDataUrl, tab)) return;
				} catch {
				}
			}
			await browser.tabs.create({ url: parsed.href, index: tab.index + 1, openerTabId: tab.id, active: false });
			return;
		}

		await openViewerTab(res?.dataUrl || res?.url, tab);
	} catch {
	}
}

browser.contextMenus.onClicked.addListener((info, tab) => {
	if (info.menuItemId === "setting") {
		browser.runtime.openOptionsPage();
	} else if (info.menuItemId === "open-tab") {
		openImageInNewTab(info, tab);
	} else if (tab?.id) {
		browser.tabs.sendMessage(tab.id, { id: info.menuItemId }, { frameId: info.frameId }).catch(() => {});
	}
});

async function syncPausedOnTabComplete(tabId) {
	const pausedTabs = await getPausedTabs();
	if (!pausedTabs.has(tabId)) return;

	try {
		const res = await browser.tabs.sendMessage(tabId, { id: "check-paused" }, { frameId: 0 });
		if (res?.paused === true) return;
	} catch {
	}
	await setTabPaused(tabId, false, true);
}

browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
	if (changeInfo.url !== undefined && viewerImages.size) {
		const viewerBase = browser.runtime.getURL("viewer.html");
		const currentUrl = changeInfo.url.split("#")[0];
		for (const [token, entry] of viewerImages) {
			if (entry.tabId !== tabId) continue;
			const expectedUrl = `${viewerBase}?id=${encodeURIComponent(token)}`;
			if (currentUrl === expectedUrl) {
				entry.loaded = true;
			} else if (entry.loaded || !/^about:/i.test(changeInfo.url)) {
				deleteViewerImage(token);
			}
		}
	}
	if (changeInfo.status === "loading" && tab.url && !ZDShared.hostFromUrl(tab.url)) {
		await setTabPaused(tabId, false, false);
	} else if (changeInfo.status === "complete") {
		await syncPausedOnTabComplete(tabId);
	}
	if (changeInfo.url !== undefined || changeInfo.status !== undefined) refreshTabBadge(tab);
	if (changeInfo.status === "loading" && tab.active) setContextMenuVisible(false);
});

browser.tabs.onRemoved.addListener((tabId) => {
	setTabPaused(tabId, false, false);
	for (const [token, entry] of viewerImages) {
		if (entry.tabId === tabId) deleteViewerImage(token);
	}
});

browser.tabs.onActivated.addListener(({ tabId }) => {
	refreshTabBadge(tabId);
	setContextMenuVisible(false);
});

browser.windows?.onFocusChanged?.addListener((windowId) => {
	if (windowId !== browser.windows.WINDOW_ID_NONE) setContextMenuVisible(false);
});

browser.storage.onChanged.addListener((changes, area) => {
	if (area === "sync") {
		if (changes.setting || changes.panelPrefs) isSyncEnabled().then((enabled) => enabled && pullSettingFromSync());
		return;
	}
	if (area !== "local") return;

	if (changes[SYNC_FLAG_KEY]?.newValue === true) {
		pullSettingFromSync().then(() => pushSettingToSync());
	} else if (changes.setting || changes.panelPrefs) {
		isSyncEnabled().then((enabled) => enabled && pushSettingToSync());
	}

	const cxtDisabled =
		changes.setting &&
		(changes.setting.oldValue?.enableCxt ?? true) &&
		changes.setting.newValue?.enableCxt === false;
	if (cxtDisabled) setContextMenuVisible(false);

	const excludedChanged = changes.setting && changes.setting.oldValue?.excludedDomains !== changes.setting.newValue?.excludedDomains;
	const darkThemeChanged = !IS_GECKO && changes.darkTheme && Boolean(changes.darkTheme.oldValue) !== Boolean(changes.darkTheme.newValue);
	if (excludedChanged) {
		const excluded = changes.setting.newValue?.excludedDomains ?? DEFAULT_SETTING.excludedDomains;
		releaseExcludedPausedTabs(excluded).then(refreshAllBadges, refreshAllBadges);
	} else if (changes.updateBadge || changes[PAUSED_KEY] || darkThemeChanged) {
		refreshAllBadges();
	}
});

async function openInstallOptionsPage() {
	try {
		if (IS_GECKO && typeof browser.extension?.isAllowedIncognitoAccess === "function") {
			const allowed = await browser.extension.isAllowedIncognitoAccess();
			if (!allowed && typeof browser.windows?.getAll === "function") {
				const windows = await browser.windows.getAll({ windowTypes: ["normal"] });
				const target = windows.find((w) => !w.incognito && w.focused) || windows.find((w) => !w.incognito);
				if (!target) return;
				await browser.tabs.create({
					windowId: target.id,
					url: browser.runtime.getURL("settings/options.html"),
					active: true
				});
				return;
			}
		}
		await browser.runtime.openOptionsPage();
	} catch {
	}
}

browser.runtime.onInstalled.addListener((details) => {
	checkStorageData();

	if (details.reason === "install") {
		browser.storage.local.set({ welcomeNotice: true }).finally(() => openInstallOptionsPage());
	} else if (details.reason === "update") {
		const currentVersion = browser.runtime.getManifest().version;
		const previousVersion = details.previousVersion;

		if (previousVersion && currentVersion && previousVersion !== currentVersion) {
			browser.storage.local.remove("welcomeNotice");
			const [prevMajor = "0", prevMinor = "0"] = previousVersion.split(".");
			const [currMajor = "0", currMinor = "0"] = currentVersion.split(".");

			if (prevMajor !== currMajor || prevMinor !== currMinor) {
				browser.storage.local.set({ updateNotice: { version: currentVersion }, updateBadge: true });
			}
		}
	}
});

browser.runtime.onStartup.addListener(async () => {
	await clearPausedTabs();
	checkStorageData();
});

browser.runtime.onMessage.addListener((msg, sender, sendResponse) => {
	switch (msg?.id) {
		case "set-context":
			setContextMenuVisible(msg.data);
			break;
		case "get-top-host": {
			const tabUrl = sender.tab?.url || "";
			sendResponse({ host: ZDShared.hostFromUrl(tabUrl), log: tabUrl.includes("zoomdraglog=1") });
			break;
		}
		case "get-paused": {
			const tabId = sender.tab?.id;
			if (typeof tabId !== "number" || tabId < 0) {
				sendResponse({ paused: false });
				break;
			}
			if (sender.frameId === 0) {
				setTabPaused(tabId, false, true).then(
					() => sendResponse({ paused: false }),
					() => sendResponse({ paused: false })
				);
				return true;
			}
			getPausedTabs().then((tabs) => sendResponse({ paused: tabs.has(tabId) }));
			return true;
		}
		case "clear-paused": {
			const tabId = sender.tab?.id;
			if (typeof tabId === "number" && tabId >= 0 && sender.frameId === 0) {
				setTabPaused(tabId, false, false);
			}
			break;
		}
		case "set-tab-paused":
			if (sender.tab || typeof msg.tabId !== "number") {
				sendResponse({ ok: false });
				break;
			}
			setTabPaused(msg.tabId, msg.paused === true).then(
				() => sendResponse({ ok: true }),
				() => sendResponse({ ok: false })
			);
			return true;
		case "image-info": {
			if (!sender.tab || typeof msg.url !== "string") {
				sendResponse({ ok: false, error: "Invalid request" });
				break;
			}
			const infoPageUrl = /^https?:/i.test(sender.url || "") ? sender.url : sender.tab.url;
			fetchImageInfo(msg.url, infoPageUrl).then(
				(info) => sendResponse({ ok: true, ...info }),
				(error) => sendResponse({ ok: false, error: String(error?.message || error) })
			);
			return true;
		}
		case "player-frame-start": {
			const tabId = sender.tab?.id;
			if (typeof tabId !== "number" || sender.frameId === 0 || typeof msg.token !== "string") break;
			const w = typeof msg.w === "number" && Number.isFinite(msg.w) && msg.w > 0 ? Math.round(msg.w) : 0;
			const h = typeof msg.h === "number" && Number.isFinite(msg.h) && msg.h > 0 ? Math.round(msg.h) : 0;
			browser.tabs
				.sendMessage(tabId, { id: "player-frame-start", frameUrl: sender.url || "", token: msg.token, w, h })
				.catch(() => {});
			break;
		}
		case "inject-style": {
			const tabId = sender.tab?.id;
			if (typeof tabId !== "number" || !browser.scripting?.insertCSS) {
				sendResponse({ ok: false });
				break;
			}
			const target = typeof sender.frameId === "number" ? { tabId, frameIds: [sender.frameId] } : { tabId };
			const isStandaloneBlobOrData =
				sender.frameId === 0 && /^(?:blob|data):/i.test(sender.url || sender.tab?.url || "");
			browser.scripting.insertCSS({ target, files: ["style.css"] }).then(
				() => sendResponse({ ok: true }),
				() => {
					if (!isStandaloneBlobOrData) {
						sendResponse({ ok: false });
						return;
					}
					getStyleSheetText().then(
						(css) => sendResponse({ ok: false, css }),
						() => sendResponse({ ok: false })
					);
				}
			);
			return true;
		}
		case "get-viewer-image": {
			const viewerBase = browser.runtime.getURL("viewer.html");
			const isViewer =
				(sender.frameId === 0 || sender.frameId === undefined) &&
				typeof sender.url === "string" &&
				(sender.url === viewerBase || sender.url.startsWith(`${viewerBase}?`));
			if (!isViewer || typeof msg.token !== "string") {
				sendResponse({ ok: false });
				break;
			}
			const dataUrl = getViewerImage(msg.token, sender.tab?.id);
			sendResponse(dataUrl ? { ok: true, dataUrl } : { ok: false });
			break;
		}
		case "get-panel-template":
			getPanelTemplate().then(
				(html) => sendResponse({ ok: true, html }),
				(error) => sendResponse({ ok: false, error: String(error?.message || error) })
			);
			return true;
		case "fetch-image":
			if (!sender.tab || typeof msg.url !== "string") {
				sendResponse({ ok: false, error: "Invalid request" });
				break;
			}
			const pageUrl = /^https?:/i.test(sender.url || "") ? sender.url : sender.tab.url;
			fetchImageAsDataUrl(msg.url, pageUrl, msg.derived === true).then(
				(dataUrl) => sendResponse({ ok: true, dataUrl }),
				(error) => sendResponse({ ok: false, error: String(error?.message || error), code: error?.code })
			);
			return true;
	}
});