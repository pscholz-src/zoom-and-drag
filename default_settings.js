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

export const DEFAULT_SETTING = {
	dim: 10,
	rotd: 15,
	rcCancel: 3000,
	reverse: false,
	trackCursor: true,
	bgImg: false,
	autoRtn: false,
	ctrlRvs: false,
	enableCxt: true,
	ivpDrag: false,
	clickSwap: false,
	showZoomBadge: true,
	enableKeyShortcuts: true,
	hiResUpgrade: false,
	frameColor: "#3575dd",
	pinColor: "#d93025",
	frameOff: false,
	pinFrameOff: false,
	excludedDomains: ""
};

export const DEFAULT_PANEL_PREFS = {
	exportFormat: "png",
	exportQuality: 92,
	useOrigName: false,
	filtersOpen: false
};

export function normalizePanelPrefs(prefs) {
	const src = prefs && typeof prefs === "object" && !Array.isArray(prefs) ? prefs : {};
	return {
		exportFormat: ["png", "jpeg", "webp"].includes(src.exportFormat) ? src.exportFormat : DEFAULT_PANEL_PREFS.exportFormat,
		exportQuality: Number.isFinite(src.exportQuality)
			? Math.min(100, Math.max(10, Math.round(src.exportQuality)))
			: DEFAULT_PANEL_PREFS.exportQuality,
		useOrigName: typeof src.useOrigName === "boolean" ? src.useOrigName : DEFAULT_PANEL_PREFS.useOrigName,
		filtersOpen: typeof src.filtersOpen === "boolean" ? src.filtersOpen : DEFAULT_PANEL_PREFS.filtersOpen
	};
}