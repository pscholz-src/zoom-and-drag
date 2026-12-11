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

import { DEFAULT_SETTING, DEFAULT_PANEL_PREFS, normalizePanelPrefs } from "../default_settings.js";
globalThis.browser = globalThis.browser || globalThis.chrome;

const gm = (n) => browser.i18n.getMessage(n);

const SELECT_IDS = ["dim", "rotd", "rcCancel"];
const COLOR_IDS = ["frameColor", "pinColor"];
const COLOR_OFF_IDS = { frameColor: "frameOff", pinColor: "pinFrameOff" };
const CHECKBOX_IDS = [
	"ctrlRvs",
	"reverse",
	"bgImg",
	"autoRtn",
	"enableCxt",
	"ivpDrag",
	"clickSwap",
	"showZoomBadge",
	"enableKeyShortcuts",
	"trackCursor",
	"hiResUpgrade",
	"frameOff",
	"pinFrameOff"
];

const SELECT_UNITS = { dim: "%", rotd: "°", rcCancel: "" };
const EXCLUDED_SAVE_DELAY = 500;
const BACKUP_FORMAT = "zoom-and-drag-settings";
const BACKUP_STATUS_DURATION = 6000;
const SELECT_LIMITS = { dim: [1, 500], rotd: [1, 180], rcCancel: [-1, 600000] };

let excludedSaveTimer = null;
let backupStatusTimer = null;

function clearExcludedSaveTimer() {
	if (!excludedSaveTimer) return;
	clearTimeout(excludedSaveTimer);
	excludedSaveTimer = null;
}

function flushExcludedSave() {
	if (excludedSaveTimer) save();
}

function setSelectValue(select, stored, fallback) {
	select.querySelectorAll("option[data-zd-extra]").forEach((option) => option.remove());

	const num = Number(stored);
	const valid = stored !== null && stored !== "" && Number.isFinite(num);
	const value = String(valid ? num : fallback);

	if (![...select.options].some((option) => option.value === value)) {
		const extra = new Option(`${value}${SELECT_UNITS[select.id] ?? ""}`, value);
		extra.dataset.zdExtra = "true";
		const options = [...select.options];
		const next =
			options.find((option) => Number(option.value) >= 0 && Number(option.value) > Number(value)) ||
			options.find((option) => Number(option.value) < 0) ||
			null;
		select.add(extra, next);
	}
	select.value = value;
}

async function restore() {
	const data = await browser.storage.local.get("setting");
	const s = { ...DEFAULT_SETTING, ...data.setting };

	for (const id of SELECT_IDS) {
		setSelectValue(document.getElementById(id), s[id], DEFAULT_SETTING[id]);
	}
	for (const id of CHECKBOX_IDS) {
		document.getElementById(id).checked = Boolean(s[id]);
	}
	for (const id of COLOR_IDS) {
		document.getElementById(id).value = ZDShared.isHexColor(s[id]) ? s[id] : DEFAULT_SETTING[id];
		updateFramePreview(id);
	}
	document.getElementById("excludedDomains").value = s.excludedDomains ?? "";

	const { syncSettings } = await browser.storage.local.get("syncSettings");
	document.getElementById("syncSettings").checked = Boolean(syncSettings);

	rvs_ctrl();
	rvs_click();
}

function collectSetting() {
	const setting = {
		dim: Number(document.getElementById("dim").value),
		rotd: Number(document.getElementById("rotd").value),
		rcCancel: Number(document.getElementById("rcCancel").value),
		excludedDomains: document.getElementById("excludedDomains").value.trim()
	};

	for (const id of CHECKBOX_IDS) {
		setting[id] = document.getElementById(id).checked;
	}
	for (const id of COLOR_IDS) {
		setting[id] = document.getElementById(id).value;
	}
	return setting;
}

async function save() {
	clearExcludedSaveTimer();
	await browser.storage.local.set({ setting: collectSetting() });
}

function isForeignChange(next) {
	const current = collectSetting();
	return Object.keys(DEFAULT_SETTING).some(
		(key) => key !== "excludedDomains" && (next?.[key] ?? DEFAULT_SETTING[key]) !== current[key]
	);
}

function showBackupStatus(message, isError = false) {
	const box = document.getElementById("backup_status");
	if (backupStatusTimer) clearTimeout(backupStatusTimer);

	box.textContent = message;
	box.classList.toggle("error", isError);
	box.hidden = false;
	backupStatusTimer = setTimeout(() => {
		box.hidden = true;
		backupStatusTimer = null;
	}, BACKUP_STATUS_DURATION);
}

function sanitizeSetting(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

	const setting = {};
	for (const [key, fallback] of Object.entries(DEFAULT_SETTING)) {
		const value = raw[key];
		if (typeof fallback === "boolean") {
			setting[key] = typeof value === "boolean" ? value : fallback;
		} else if (SELECT_LIMITS[key]) {
			const [min, max] = SELECT_LIMITS[key];
			const validNum = Number.isInteger(value) && value >= min && value <= max && (key !== "rcCancel" || value !== 0);
			setting[key] = validNum ? value : fallback;
		} else if (COLOR_IDS.includes(key)) {
			setting[key] = ZDShared.isHexColor(value) ? value.toLowerCase() : fallback;
		} else {
			setting[key] = typeof value === "string" ? value.trim().slice(0, 10000) : fallback;
		}
	}
	return setting;
}

async function exportSettings() {
	await save();

	const data = await browser.storage.local.get(["setting", "panelPrefs"]);
	const payload = {
		format: BACKUP_FORMAT,
		version: browser.runtime.getManifest().version,
		exportedAt: new Date().toISOString(),
		setting: { ...DEFAULT_SETTING, ...data.setting },
		panelPrefs: normalizePanelPrefs(data.panelPrefs)
	};

	const blob = new Blob([JSON.stringify(payload, null, "\t")], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `zoom-and-drag-settings_${new Date().toISOString().slice(0, 10)}.json`;
	link.style.display = "none";
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10000);
}

async function importSettings(file) {
	let payload;
	try {
		payload = JSON.parse(await file.text());
	} catch {
		showBackupStatus(gm("msgImportFail"), true);
		return;
	}

	const setting = payload?.format === BACKUP_FORMAT ? sanitizeSetting(payload.setting) : null;
	if (!setting) {
		showBackupStatus(gm("msgImportFail"), true);
		return;
	}

	clearExcludedSaveTimer();
	const prefs = payload.panelPrefs;
	const update = { setting };
	if (prefs && typeof prefs === "object" && !Array.isArray(prefs)) {
		update.panelPrefs = normalizePanelPrefs(prefs);
	}

	await browser.storage.local.set(update);
	await restore();
	showBackupStatus(gm("msgImportOk"));
}

async function toggleSync(enabled) {
	if (enabled) {
		try {
			await browser.storage.sync.get("setting");
		} catch {
			document.getElementById("syncSettings").checked = false;
			showBackupStatus(gm("msgSyncError"), true);
			return;
		}
	}
	await save();
	await browser.storage.local.set({ syncSettings: enabled });
}

function updateFramePreview(id) {
	const input = document.getElementById(id);
	const off = document.getElementById(COLOR_OFF_IDS[id]).checked;
	const color = input.value;
	const preview = input.closest("tr").querySelector(".frame_prev");
	input.disabled = off;
	preview.classList.toggle("off", off);
	preview.style.setProperty("--c", color);
	preview.style.setProperty("--c5", ZDShared.hexToRgba(color, 0.5));
	preview.style.setProperty("--c4", ZDShared.hexToRgba(color, 0.4));
	preview.style.setProperty("--idle", id === "pinColor" ? color : "#666666");
}

function rvs_ctrl() {
	const isSwapped = document.getElementById("ctrlRvs").checked;
	document.getElementById("ctrl_op1").textContent = isSwapped ? gm("lblCtrlRightWheel") : gm("lblRightWheel");
	document.getElementById("ctrl_op2").textContent = isSwapped ? gm("lblRightWheel") : gm("lblCtrlRightWheel");
}

function rvs_click() {
	const isSwapped = document.getElementById("clickSwap").checked;
	document.getElementById("click_op1").textContent = isSwapped ? gm("lblRightMiddleClick") : gm("lblRightLeftClick");
	document.getElementById("click_op2").textContent = isSwapped ? gm("lblRightLeftClick") : gm("lblRightMiddleClick");
}

async function reset() {
	clearExcludedSaveTimer();
	await browser.storage.local.set({ setting: DEFAULT_SETTING, panelPrefs: DEFAULT_PANEL_PREFS });
	await restore();
}

async function showNotice() {
	const { welcomeNotice, updateNotice, updateBadge } = await browser.storage.local.get(["welcomeNotice", "updateNotice", "updateBadge"]);
	if (updateBadge) await browser.storage.local.remove("updateBadge");

	if (updateNotice) {
		document.getElementById("update_version").textContent = updateNotice.version ? `(v${updateNotice.version})` : "";
		document.getElementById("update_notice").hidden = false;
	} else if (welcomeNotice) {
		document.getElementById("welcome_notice").hidden = false;
	}
}

function initFavicon() {
	const link = document.getElementById("favicon");
	if (!link) return;

	if (browser.runtime?.getURL?.("").startsWith("moz-extension:")) {
		link.type = "image/svg+xml";
		link.href = "../icons/icon.svg";
		return;
	}

	const isIncognito = Boolean(browser.extension?.inIncognitoContext);
	const darkMq = window.matchMedia?.("(prefers-color-scheme: dark)");
	link.type = "image/png";

	const sync = () => {
		const variant = isIncognito || darkMq?.matches ? "light" : "dark";
		link.href = `../icons/icon-${variant}-32.png`;
	};

	sync();
	darkMq?.addEventListener("change", sync);
}

document.documentElement.lang = browser.i18n.getUILanguage().replace(/_/g, "-");
document.title = `${gm("extensionName")} - ${gm("h2Setting")}`;

document.querySelectorAll("[data-i18n]").forEach((el) => {
	const translation = gm(el.getAttribute("data-i18n"));
	if (translation) el.textContent = translation;
});

document.querySelectorAll("[data-i18n-title]").forEach((el) => {
	const translation = gm(el.getAttribute("data-i18n-title"));
	if (translation) {
		el.title = translation;
		el.setAttribute("aria-label", translation);
	}
});

document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
	const translation = gm(el.getAttribute("data-i18n-placeholder"));
	if (translation) el.placeholder = translation;
});

document.getElementById("reset_btn").addEventListener("click", () => {
	if (confirm(gm("msgResetConfirm"))) reset();
});

document.getElementById("welcome_dismiss").addEventListener("click", async () => {
	document.getElementById("welcome_notice").hidden = true;
	await browser.storage.local.remove("welcomeNotice");
});

document.getElementById("update_dismiss").addEventListener("click", async () => {
	document.getElementById("update_notice").hidden = true;
	await browser.storage.local.remove("updateNotice");
});

document.querySelectorAll('select, input[type="checkbox"], input[type="color"], textarea').forEach((el) => {
	if (el.id === "syncSettings") return;
	el.addEventListener("change", save);
});

document.getElementById("syncSettings").addEventListener("change", (e) => {
	toggleSync(e.target.checked).catch(() => showBackupStatus(gm("msgSyncError"), true));
});

document.getElementById("export_btn").addEventListener("click", () => {
	exportSettings().catch((error) => console.error("[Zoom & Drag] Could not export the settings:", error));
});

const importFileInput = document.getElementById("import_file");
document.getElementById("import_btn").addEventListener("click", () => importFileInput.click());
importFileInput.addEventListener("change", () => {
	const file = importFileInput.files[0];
	importFileInput.value = "";
	if (file) importSettings(file).catch(() => showBackupStatus(gm("msgImportFail"), true));
});

document.getElementById("excludedDomains").addEventListener("input", () => {
	clearExcludedSaveTimer();
	excludedSaveTimer = setTimeout(save, EXCLUDED_SAVE_DELAY);
});

document.addEventListener("visibilitychange", () => {
	if (document.visibilityState === "hidden") flushExcludedSave();
});

window.addEventListener("pagehide", flushExcludedSave);

COLOR_IDS.forEach((id) => {
	document.getElementById(id).addEventListener("input", () => updateFramePreview(id));
	document.getElementById(COLOR_OFF_IDS[id]).addEventListener("change", () => updateFramePreview(id));
});

document.querySelectorAll(".color_reset").forEach((btn) => {
	btn.addEventListener("click", () => {
		const id = btn.dataset.reset;
		document.getElementById(id).value = DEFAULT_SETTING[id];
		document.getElementById(COLOR_OFF_IDS[id]).checked = DEFAULT_SETTING[COLOR_OFF_IDS[id]];
		updateFramePreview(id);
		save();
	});
});

document.getElementById("ctrlRvs").addEventListener("change", rvs_ctrl);
document.getElementById("clickSwap").addEventListener("change", rvs_click);

browser.storage.onChanged.addListener((changes, area) => {
	if (area !== "local" || !changes.setting) return;

	const field = document.getElementById("excludedDomains");
	const next = changes.setting.newValue?.excludedDomains ?? "";
	if (document.activeElement !== field && field.value.trim() !== next) field.value = next;
	if (isForeignChange(changes.setting.newValue)) restore();
});

initFavicon();
restore();
showNotice();
ZDShared.watchTheme();