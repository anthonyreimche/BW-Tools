//#region src/tables.ts
var e = [
	.2126,
	.7152,
	.0722
], t = [
	{
		label: "Neutral",
		weights: e
	},
	{
		label: "Panchromatic",
		weights: [
			.27,
			.53,
			.2
		]
	},
	{
		label: "Extended red",
		weights: [
			.45,
			.4,
			.15
		]
	},
	{
		label: "Orthochromatic",
		weights: [
			0,
			.55,
			.45
		]
	},
	{
		label: "Blue-sensitive",
		weights: [
			0,
			.1,
			.9
		]
	},
	{
		label: "Infrared",
		weights: [
			.55,
			.95,
			-.5
		]
	},
	{
		label: "Custom",
		weights: null
	}
], n = [
	{
		label: "None",
		transmission: [
			1,
			1,
			1
		]
	},
	{
		label: "Yellow (#8)",
		transmission: [
			1,
			.95,
			.35
		]
	},
	{
		label: "Deep yellow (#15)",
		transmission: [
			1,
			.85,
			.15
		]
	},
	{
		label: "Orange (#21)",
		transmission: [
			1,
			.6,
			.05
		]
	},
	{
		label: "Red (#25)",
		transmission: [
			1,
			.15,
			.02
		]
	},
	{
		label: "Deep red (#29)",
		transmission: [
			1,
			.05,
			.01
		]
	},
	{
		label: "Yellow-green (#11)",
		transmission: [
			.55,
			1,
			.35
		]
	},
	{
		label: "Green (#58)",
		transmission: [
			.15,
			1,
			.15
		]
	},
	{
		label: "Blue (#47)",
		transmission: [
			.05,
			.2,
			1
		]
	}
], r = [
	"Red",
	"Orange",
	"Yellow",
	"Green",
	"Aqua",
	"Blue",
	"Purple",
	"Magenta"
], i = [
	0,
	30,
	60,
	120,
	180,
	240,
	280,
	320
], a = [
	40,
	30,
	30,
	60,
	60,
	60,
	40,
	40
], o = [
	30,
	30,
	60,
	60,
	60,
	40,
	40,
	40
], s = [
	{
		label: "No toner",
		nodes: [
			[0, 0],
			[0, 0],
			[0, 0],
			[0, 0]
		]
	},
	{
		label: "Sepia",
		nodes: [
			[30, .1],
			[32, .45],
			[35, .6],
			[38, .4]
		]
	},
	{
		label: "Selenium",
		nodes: [
			[330, .35],
			[345, .25],
			[20, .08],
			[0, 0]
		]
	},
	{
		label: "Gold",
		nodes: [
			[220, .25],
			[215, .25],
			[210, .15],
			[200, .05]
		]
	},
	{
		label: "Cyanotype",
		nodes: [
			[205, .55],
			[205, .75],
			[200, .6],
			[195, .3]
		]
	},
	{
		label: "Platinum",
		nodes: [
			[28, .2],
			[30, .25],
			[35, .22],
			[40, .12]
		]
	},
	{
		label: "Copper",
		nodes: [
			[12, .35],
			[15, .5],
			[18, .45],
			[20, .2]
		]
	},
	{
		label: "Split (selenium + sepia)",
		nodes: [
			[260, .3],
			[240, .15],
			[35, .25],
			[38, .35]
		]
	}
], c = .25, l = .15, u = .05;
function d(e) {
	if (!Number.isFinite(e)) throw Error(`[black-and-white] not a finite number: ${e}`);
	let t = String(e === 0 ? 0 : e);
	return /[.e]/.test(t) ? t : `${t}.0`;
}
function f(e) {
	return `vec3(${e.map(d).join(", ")})`;
}
//#endregion
//#region src/params.ts
var p = "black-and-white", m = `${p}.convert`, h = `${p}.tone`, g = `${p}.panel`, _ = `${p}.target`, ee = `${p}.toggle`;
function v(e, t, n, r, i, a, o = "float") {
	return {
		stage: e,
		key: t,
		type: o,
		def: n,
		min: r,
		max: i,
		label: a
	};
}
var y = v("convert", "on", 0, 0, 1, "Black & White"), b = v("tone", "on", 0, 0, 1, "Black & White"), x = r.map((e, t) => v("convert", `band${t}`, 0, -100, 100, e)), S = {
	response: v("convert", "response", 0, 0, 6, "Response", "int"),
	filterType: v("convert", "filterType", 0, 0, 8, "Filter", "int"),
	filterStrength: v("convert", "filterStrength", 100, 0, 100, "Filter strength"),
	mixR: v("convert", "mixR", 21, -200, 200, "Custom red"),
	mixG: v("convert", "mixG", 72, -200, 200, "Custom green"),
	mixB: v("convert", "mixB", 7, -200, 200, "Custom blue"),
	keepHue: v("convert", "keepHue", 0, 0, 360, "Keep hue"),
	keepRange: v("convert", "keepRange", 30, 5, 90, "Keep range"),
	keepAmount: v("convert", "keepAmount", 0, 0, 100, "Keep amount"),
	toner: v("tone", "toner", 0, 0, 7, "Toner", "int"),
	tonerStrength: v("tone", "tonerStrength", 100, 0, 100, "Toner strength"),
	hiHue: v("tone", "hiHue", 40, 0, 360, "Highlights hue"),
	hiSat: v("tone", "hiSat", 0, 0, 100, "Highlights saturation"),
	shHue: v("tone", "shHue", 220, 0, 360, "Shadows hue"),
	shSat: v("tone", "shSat", 0, 0, 100, "Shadows saturation"),
	balance: v("tone", "balance", 0, -100, 100, "Balance"),
	paperHue: v("tone", "paperHue", 40, 0, 360, "Paper hue"),
	paperSat: v("tone", "paperSat", 0, 0, 100, "Paper saturation")
}, C = Object.keys(S), w = (e) => C.map((e) => S[e]).filter((t) => t.stage === e), T = [
	"toner",
	"hiSat",
	"shSat",
	"paperSat"
].map((e) => S[e]), E = [
	y,
	...w("convert"),
	...x,
	b,
	...w("tone")
], D = (e) => `${e.stage === "convert" ? m : h}.${e.key}`, O = {
	convertOn: D(y),
	toneOn: D(b)
};
function k(e, t) {
	return typeof t != "number" || !Number.isFinite(t) ? e.def : Math.round(Math.min(e.max, Math.max(e.min, t)));
}
function A(e, t) {
	return k(t, e[D(t)]);
}
function j(e) {
	return {
		...Object.fromEntries(C.map((t) => [t, A(e, S[t])])),
		on: A(e, y) > .5,
		bands: x.map((t) => A(e, t))
	};
}
var te = j({});
function M(e) {
	let t = +!!e;
	return {
		[O.convertOn]: t,
		[O.toneOn]: t
	};
}
function N(e) {
	let t = {};
	e.on !== void 0 && Object.assign(t, M(e.on)), e.bands?.forEach((e, n) => {
		t[D(x[n])] = k(x[n], e);
	});
	for (let n of C) {
		let r = e[n];
		r !== void 0 && (t[D(S[n])] = k(S[n], r));
	}
	return t;
}
function P(e, t) {
	return { [D(S[e])]: k(S[e], t) };
}
function ne() {
	return N(te);
}
function F(e) {
	return A(e, y) > .5;
}
function I(e) {
	let t = F(e);
	return t === A(e, b) > .5 ? null : { [O.toneOn]: +!!t };
}
//#endregion
//#region src/model.ts
var L = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function R(e, t, n) {
	let r = L((n - e) / (t - e));
	return r * r * (3 - 2 * r);
}
function z(e) {
	let t = L(e);
	return t < .0031308 ? t * 12.92 : 1.055 * t ** (1 / 2.4) - .055;
}
function re(e) {
	return e < .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
var ie = (e, t) => e - t * Math.floor(e / t);
function ae(e) {
	let [t, n, r] = e, i = Math.max(t, n, r) - Math.min(t, n, r);
	if (i < 1e-6) return 0;
	let a;
	return a = t >= n && t >= r ? ie((n - r) / i, 6) : n >= r ? (r - t) / i + 2 : (t - n) / i + 4, a * 60;
}
function oe(e) {
	let t = Math.max(e[0], e[1], e[2]);
	if (t <= 1e-6) return {
		hue: 0,
		sat: 0,
		chroma: 0
	};
	let n = [
		0,
		1,
		2
	].map((n) => z(Math.max(e[n], 0) / t)), r = 1 - Math.min(n[0], n[1], n[2]);
	return {
		hue: ae(n),
		sat: r,
		chroma: R(0, .5, r)
	};
}
function se(e, t) {
	let n = ie(e - i[t] + 540, 360) - 180, r = a[t], s = o[t], c;
	if (n <= 0) {
		if (n <= -r) return 0;
		c = (n + r) / r;
	} else {
		if (n >= s) return 0;
		c = 1 - n / s;
	}
	return c * c * (3 - 2 * c);
}
function ce(e) {
	let r = (t[e.response] ?? t[0]).weights ?? [
		e.mixR / 100,
		e.mixG / 100,
		e.mixB / 100
	], i = (n[e.filterType] ?? n[0]).transmission, a = L(e.filterStrength / 100), o = [
		r[0] * (1 + (i[0] - 1) * a),
		r[1] * (1 + (i[1] - 1) * a),
		r[2] * (1 + (i[2] - 1) * a)
	], s = Math.max(o[0] + o[1] + o[2], u);
	return [
		o[0] / s,
		o[1] / s,
		o[2] / s
	];
}
//#endregion
//#region src/frame.ts
var B = Float64Array.from({ length: 256 }, (e, t) => re(t / 255));
function le(e, t) {
	let n = t * 4;
	return [
		B[e.data[n]],
		B[e.data[n + 1]],
		B[e.data[n + 2]]
	];
}
function ue(e, t, n) {
	if (!(t >= 0 && t <= 1 && n >= 0 && n <= 1)) return null;
	let { width: r, height: i } = e, a = Math.min(r - 1, Math.floor(t * r)), o = Math.min(i - 1, Math.floor(n * i)), s = 0, c = 0, l = 0, u = 0;
	for (let t = Math.max(0, o - 2); t <= Math.min(i - 1, o + 2); t++) for (let n = Math.max(0, a - 2); n <= Math.min(r - 1, a + 2); n++) {
		let i = le(e, t * r + n);
		s += i[0], c += i[1], l += i[2], u++;
	}
	return [
		s / u,
		c / u,
		l / u
	];
}
//#endregion
//#region src/auto.ts
var V = .05, de = .02, fe = 3, pe = 10;
function me(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function he(e, t, n = 24301) {
	let { data: r, width: i, height: a } = e, o = i * a, s = ce(t), c = new Float64Array(o), l = new Float64Array(o), u = new Float64Array(o * 8);
	for (let t = 0; t < o; t++) {
		let n = le(e, t);
		c[t] = Math.max(s[0] * n[0] + s[1] * n[1] + s[2] * n[2], 0);
		let r = oe(n);
		l[t] = r.chroma;
		for (let e = 0; e < 8; e++) u[t * 8 + e] = se(r.hue, e);
	}
	let d = [], f = [], p = (e, t) => {
		let n = Math.hypot(r[e * 4] - r[t * 4], r[e * 4 + 1] - r[t * 4 + 1], r[e * 4 + 2] - r[t * 4 + 2]) / 255 / Math.SQRT2;
		n < .05 || (d.push(e, t), f.push(n));
	}, m = me(n), h = Int32Array.from({ length: o }, (e, t) => t);
	for (let e = o - 1; e > 0; e--) {
		let t = Math.floor(m() * (e + 1)), n = h[e];
		h[e] = h[t], h[t] = n;
	}
	for (let e = 0; e < o; e++) p(e, h[e]);
	for (let e = 0; e < a; e += 2) for (let t = 0; t < i; t += 2) {
		let n = e * i + t;
		t + 2 < i && p(n, n + 2), e + 2 < a && p(n, n + 2 * i);
	}
	return {
		base: c,
		chroma: l,
		weights: u,
		pairs: Int32Array.from(d),
		delta: Float64Array.from(f)
	};
}
function ge(e, t) {
	let n = e.base.length, r = new Float64Array(n);
	for (let i = 0; i < n; i++) {
		let n = 0;
		for (let r = 0; r < 8; r++) n += t[r] / 100 * e.weights[i * 8 + r];
		r[i] = z(e.base[i] * 2 ** (2 * e.chroma[i] * n));
	}
	let i = e.delta.length, a = 0;
	for (let t = 0; t < i; t++) {
		let n = r[e.pairs[2 * t]] - r[e.pairs[2 * t + 1]], i = e.delta[t], o = -((n + i) ** 2) / (V * V), s = -((n - i) ** 2) / (V * V);
		a += Math.max(o, s) + Math.log1p(Math.exp(-Math.abs(o - s)));
	}
	let o = 0;
	for (let e of t) o += (e / 100) ** 2;
	return (i > 0 ? a / i : 0) - de * o;
}
function _e(e, t) {
	let n = he(e, t), r = [
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	], i = ge(n, r);
	for (let e = 0; e < fe; e++) for (let e = 0; e < 8; e++) {
		let t = r[e];
		for (let a = -100; a <= 100; a += pe) {
			if (a === r[e]) continue;
			let o = r.slice();
			o[e] = a;
			let s = ge(n, o);
			(s > i + 1e-12 || Math.abs(s - i) <= 1e-12 && Math.abs(a) < Math.abs(t)) && (i = s, t = a);
		}
		r[e] = t;
	}
	return r;
}
//#endregion
//#region src/runtime.ts
var H = null;
function ve(e) {
	H = e;
}
function U() {
	if (!H) throw Error("[black-and-white] api() called before activate()");
	return H;
}
function W(e, t, ...n) {
	return U().react.createElement(e, t, ...n);
}
//#endregion
//#region src/sample.ts
var G = null;
function ye(e, t) {
	let { width: n, height: r } = e;
	if (n < 2 || r < 2) return null;
	let i = Math.min(1, t / Math.max(n, r)), a = Math.max(1, Math.round(n * i)), o = Math.max(1, Math.round(r * i));
	G ||= new OffscreenCanvas(a, o), G.width !== a && (G.width = a), G.height !== o && (G.height = o);
	let s = G.getContext("2d", { willReadFrequently: !0 });
	return s ? (s.drawImage(e, 0, 0, a, o), {
		data: s.getImageData(0, 0, a, o).data,
		width: a,
		height: o
	}) : null;
}
function be(e) {
	return {
		...e,
		[O.convertOn]: 0,
		[O.toneOn]: 0
	};
}
function xe() {
	let e = U();
	return {
		develop: () => e.stores.useDevelopStore.getState(),
		render: (t, n, r) => e.develop.renderPhotoFrame(t, n, r),
		readback: ye
	};
}
function Se() {
	let e = U();
	return {
		develop: () => e.stores.useDevelopStore.getState(),
		capture: (t, n) => e.develop.captureFrame(t, { paramBag: n }),
		readback: ye
	};
}
async function Ce(e, t = Se()) {
	let n = t.develop();
	if (!n.photoId) return null;
	let r = await t.capture(n.previewParams ?? n.params, {
		[O.convertOn]: 0,
		[O.toneOn]: 0
	});
	try {
		let n = t.readback(r, e);
		return n ? {
			sample: n,
			width: r.width,
			height: r.height
		} : null;
	} finally {
		r.close();
	}
}
async function we(e, t = xe()) {
	let n = t.develop();
	if (!n.photoId) return null;
	let r = await t.render(n.photoId, n.previewParams ?? n.params, be(n.paramBag));
	if (!r) return null;
	try {
		return t.readback(r, e);
	} finally {
		r.close();
	}
}
//#endregion
//#region src/actions.ts
var K = "Black & White", q = "Colour";
function Te() {
	return U().navigation.current() === "develop";
}
function Ee() {
	return {
		develop: U().stores.useDevelopStore,
		inDevelop: Te
	};
}
function De(e = Ee()) {
	if (!e.inDevelop()) return;
	let t = e.develop.getState();
	if (!t.photoId) return;
	let n = !F(t.paramBag);
	t.setDynParams(M(n)), t.commitEdit(n ? K : q);
}
function Oe() {
	let e = U(), t = e.stores.useCatalogStore, n = (e) => t.getState().photos.find((t) => t.id === e);
	return {
		develop: e.stores.useDevelopStore,
		asShot: (e) => n(e)?.exif.colorTemperature,
		restoreId: t.getState().activePhotoId ?? e.stores.useDevelopStore.getState().photoId,
		inDevelop: Te,
		photoName: (e) => n(e)?.filename ?? e,
		warn: (t) => {
			e.ui.notify({
				message: t,
				tone: "warning"
			});
		},
		yieldToUi: () => new Promise((e) => setTimeout(e, 0))
	};
}
var J = !1;
async function ke(e, t, n) {
	let r = [], i = [];
	if (J) return n.warn("A conversion is already running."), {
		converted: r,
		failed: i
	};
	J = !0;
	try {
		let a = n.develop.getState().photoId, o = !0, s = n.inDevelop();
		try {
			for (let c of e) {
				if (!s && n.inDevelop()) break;
				if (n.develop.getState().photoId !== a) {
					o = !1;
					break;
				}
				try {
					await n.develop.getState().loadEdit(c, n.asShot(c));
					let e = n.develop.getState();
					if (e.photoId !== c) {
						o = !1;
						break;
					}
					a = c, F(e.paramBag) !== t && (e.setDynParams(M(t)), await e.commitEdit(t ? K : q), r.push(c));
				} catch {
					i.push(c);
				}
				await n.yieldToUi();
			}
		} finally {
			if (o && n.restoreId && n.develop.getState().photoId === a) try {
				await n.develop.getState().loadEdit(n.restoreId, n.asShot(n.restoreId));
			} catch {
				i.includes(n.restoreId) || i.push(n.restoreId);
			}
		}
	} finally {
		J = !1;
	}
	return i.length > 0 && n.warn(`${i.length} photo(s) couldn't be converted: ${i.map((e) => n.photoName(e)).join(", ")}`), {
		converted: r,
		failed: i
	};
}
var Ae = (e) => (t) => t.length > 1 ? `${e} (${t.length})` : e;
function je() {
	return {
		develop: U().stores.useDevelopStore,
		render: () => we(64)
	};
}
async function Me(e = je()) {
	let t = e.develop.getState().photoId;
	if (!t) return !1;
	let n;
	try {
		n = await e.render();
	} catch {
		return !1;
	}
	if (!n) return !1;
	let r = e.develop.getState();
	return r.photoId === t && (r.setDynParams(N({ bands: _e(n, j(r.paramBag)) })), await r.commitEdit("Black & White Auto"), !0);
}
//#endregion
//#region src/prefs.ts
var Ne = "balanceDirection", Pe = "shadows", Fe = {
	title: "Black & White",
	keywords: [
		"split toning",
		"balance",
		"toning"
	],
	fields: [{
		key: Ne,
		label: "Split-toning Balance",
		hint: "Which colour moving Balance to the right spreads across more of the tones. Only the slider's direction changes; edits keep their look.",
		type: "select",
		default: Pe,
		options: [{
			value: "shadows",
			label: "Right favours Shadows"
		}, {
			value: "highlights",
			label: "Right favours Highlights"
		}]
	}]
};
function Ie(e) {
	return e === "shadows" || e === "highlights" ? e : null;
}
function Le() {
	return Ie(U().settings.get("balanceDirection", "shadows")) ?? "shadows";
}
function Re(e) {
	return e === "shadows" ? "Right spreads the Shadows colour into lighter tones; left spreads the Highlights colour into darker tones" : "Right spreads the Highlights colour into darker tones; left spreads the Shadows colour into lighter tones";
}
//#endregion
//#region src/store.ts
var Y = null;
function ze() {
	Y = U().stores.create((e) => ({
		target: !1,
		auto: "idle",
		balanceDirection: Pe,
		setTarget: (t) => e({ target: t }),
		setAuto: (t) => e({ auto: t }),
		setBalanceDirection: (t) => e({ balanceDirection: t })
	}));
}
function X() {
	if (!Y) throw Error("[black-and-white] store() called before activate()");
	return Y;
}
//#endregion
//#region src/Panel.ts
var Be = "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)";
function Ve(e) {
	return e ? `Press ${e} or choose Black & White.` : "Choose Black & White to convert this photo.";
}
var He = "Choose Black & White to convert inside this mask.";
function Ue(e) {
	let [t, n, r] = ce(e);
	return `Normalized: R ${t.toFixed(2)} · G ${n.toFixed(2)} · B ${r.toFixed(2)}`;
}
async function We(e = Me) {
	X().getState().setAuto("busy");
	let t = !1;
	try {
		t = await e();
	} catch (e) {
		console.warn("[black-and-white] Auto failed:", e);
	} finally {
		X().getState().setAuto("idle");
	}
	t || U().ui.notify({
		message: "Auto couldn't read the photo",
		tone: "warning"
	});
}
function Ge() {
	let { Slider: e, AutoButton: i, PickerIcon: a } = U().components, { Button: o, Select: c, SegmentedControl: l, Section: u, Row: d, Stack: f, ColourField: p } = U().ui, m = U().develop.useParamScope(), h = m.maskId !== null, g = U().stores.useDevelopStore((e) => e.photoId), _ = X()((e) => e.target), v = X()((e) => e.auto), y = X()((e) => e.balanceDirection), b = j(m.getParams()), x = () => j(m.getParams()), S = (e) => m.setParams(e), C = (e) => m.commit(`Black & White ${e}`), w = (t, n, r, i, { track: a, history: o = t.toLowerCase(), title: s, reversed: c = !1 } = {}) => {
		let l = (e) => (c ? -e : e) || 0;
		return W(e, {
			key: n,
			label: t,
			value: l(b[n]),
			min: r,
			max: i,
			step: 1,
			defaultValue: l(te[n]),
			trackBackground: a,
			title: s,
			onChange: (e) => S(P(n, l(e))),
			onCommit: () => C(o)
		});
	}, T = (e, t, n) => n && W("div", {
		key: e,
		role: "group",
		"aria-label": t
	}, n), E = { paramBag: M(!1) }, D = (e, t, n) => W(p, {
		key: `colour-${t}`,
		label: e,
		hue: b[t],
		...n ? { saturation: b[n] } : {},
		pick: E,
		title: n ? `Choose the ${e.toLowerCase()} colour, or pick it from the photo` : "Choose the colour to keep, or pick it from the photo",
		onChange: (e) => S({
			...P(t, e.hue),
			...n && e.saturation !== void 0 ? P(n, e.saturation) : {}
		}),
		onCommit: () => C(n ? `${e.toLowerCase()} colour` : "hue")
	}), O = (e, t, n, r) => {
		let i = t.toLowerCase();
		return T(e, t, W(f, { gap: 2 }, D(t, n, r), w("Hue", n, 0, 360, {
			track: Be,
			history: `${i} hue`
		}), w("Saturation", r, 0, 100, { history: `${i} saturation` })));
	}, k = (t, n) => W(e, {
		key: `band${n}`,
		label: t,
		value: b.bands[n],
		min: -100,
		max: 100,
		step: 1,
		defaultValue: 0,
		onChange: (e) => {
			let t = [...x().bands];
			t[n] = e, S(N({ bands: t }));
		},
		onCommit: () => C(`${t.toLowerCase()} mix`)
	}), A = (e, t, n, r) => W(c, {
		key: t,
		value: String(b[t]),
		ariaLabel: e,
		title: n,
		options: r.map((e, t) => ({
			value: String(t),
			label: e.label
		})),
		onChange: (n) => {
			let i = Number(n);
			i !== x()[t] && (S(P(t, i)), C(`${e.toLowerCase()}: ${r[i]?.label ?? n}`));
		}
	}), ne = (e) => {
		e !== x().on && (S(M(e)), m.commit(e ? K : q));
	}, F = W(l, {
		key: "treatment",
		value: b.on ? "bw" : "colour",
		size: "sm",
		options: [{
			value: "colour",
			label: "Colour"
		}, {
			value: "bw",
			label: "Black & White",
			title: h ? He : Ve(U().keybindings.getBinding(ee))
		}],
		onChange: (e) => ne(e === "bw")
	}), I = h ? void 0 : { padding: 12 };
	if (!b.on) return W(f, {
		gap: 6,
		style: I
	}, F);
	let L = b.response === 6, R = L ? Ue(b) : void 0, z = h ? null : W(d, {
		key: "tools",
		justify: "space-between",
		align: "flex-start"
	}, W(o, {
		size: "sm",
		active: _,
		"aria-pressed": _,
		disabled: !g,
		title: "Drag up or down over a colour in the photo to lighten or darken it (Esc ends)",
		onClick: () => X().getState().setTarget(!_)
	}, W(a, {}), "Target"), W(i, {
		disabled: !g || v === "busy",
		title: "Set the eight colours so the photo's colour contrast survives in grey",
		onClick: () => void We()
	}));
	return W(f, {
		gap: 6,
		style: I
	}, F, W(u, {
		key: "response",
		title: "Response"
	}, W(f, { gap: 4 }, A("Response", "response", "How the film turns each colour into grey", t), L ? T("weights", "Custom response", W(f, { gap: 2 }, w("Red", "mixR", -200, 200, { title: R }), w("Green", "mixG", -200, 200, { title: R }), w("Blue", "mixB", -200, 200, { title: R }))) : null)), W(u, {
		key: "filter",
		title: "Filter"
	}, W(f, { gap: 4 }, A("Filter", "filterType", "A coloured filter over the lens: it lightens its own colour and darkens the opposite", n), b.filterType === 0 ? null : T("strength", "Filter", w("Strength", "filterStrength", 0, 100, { history: "filter strength" })))), W(u, {
		key: "mix",
		title: "Mix"
	}, W(f, { gap: 4 }, z, T("bands", "Mix", W(f, { gap: 2 }, ...r.map((e, t) => k(e, t)))))), W(u, {
		key: "keep",
		title: "Selective colour"
	}, T("keep", "Selective colour", W(f, { gap: 2 }, D("Colour", "keepHue"), w("Hue", "keepHue", 0, 360, { track: Be }), w("Range", "keepRange", 5, 90), w("Amount", "keepAmount", 0, 100)))), W(u, {
		key: "toning",
		title: "Toning"
	}, W(f, { gap: 4 }, A("Toner", "toner", "A toner recipe that tints the print by tone", s), b.toner === 0 ? null : T("strength", "Toner", w("Strength", "tonerStrength", 0, 100, { history: "toner strength" })), O("hi", "Highlights", "hiHue", "hiSat"), O("sh", "Shadows", "shHue", "shSat"), w("Balance", "balance", -100, 100, {
		title: Re(y),
		reversed: y === "highlights"
	}), O("paper", "Paper", "paperHue", "paperSat"))));
}
//#endregion
//#region src/glsl.ts
var Ke = "float bwHue(vec3 e) {\n  float mx = max(e.r, max(e.g, e.b));\n  float d = mx - min(e.r, min(e.g, e.b));\n  if (d < 1e-6) return 0.0;\n  float h;\n  if (e.r >= e.g && e.r >= e.b) h = mod((e.g - e.b) / d, 6.0);\n  else if (e.g >= e.b) h = (e.b - e.r) / d + 2.0;\n  else h = (e.r - e.g) / d + 4.0;\n  return h * 60.0;\n}", qe = "vec2 bwHueChroma(vec3 rgb) {\n  float m = max(rgb.r, max(rgb.g, rgb.b));\n  if (m <= 1e-6) return vec2(0.0);\n  vec3 e = linearToSrgb(max(rgb, vec3(0.0)) / m);\n  float sat = 1.0 - min(e.r, min(e.g, e.b));\n  return vec2(bwHue(e), smoothstep(0.0, 0.5, sat));\n}", Je = "float bwBandWeight(float hue, float centre, float dPrev, float dNext) {\n  float d = mod(hue - centre + 540.0, 360.0) - 180.0;\n  float t;\n  if (d <= 0.0) {\n    if (d <= -dPrev) return 0.0;\n    t = (d + dPrev) / dPrev;\n  } else {\n    if (d >= dNext) return 0.0;\n    t = 1.0 - d / dNext;\n  }\n  return t * t * (3.0 - 2.0 * t);\n}", Ye = [
	"lo.x",
	"lo.y",
	"lo.z",
	"lo.w",
	"hi.x",
	"hi.y",
	"hi.z",
	"hi.w"
];
function Xe() {
	return `float bwMixAmount(float hue, vec4 lo, vec4 hi) {
  float a = 0.0;
${Ye.map((e, t) => `  a += (${e} / 100.0) * bwBandWeight(hue, ${d(i[t])}, ${d(a[t])}, ${d(o[t])});`).join("\n")}
  return a;
}`;
}
var Ze = "float bwHueWindow(float hue, float centre, float halfWidth) {\n  float d = abs(mod(hue - centre + 540.0, 360.0) - 180.0);\n  if (d >= halfWidth) return 0.0;\n  float t = 1.0 - d / halfWidth;\n  return t * t * (3.0 - 2.0 * t);\n}";
function Qe() {
	return `vec3 bwResponse(int id, vec3 custom) {
${t.flatMap((e, t) => e.weights ? [`  if (id == ${t}) return ${f(e.weights)};`] : []).join("\n")}
  if (id == 6) return custom;
  return ${f(e)};
}`;
}
function $e() {
	return `vec3 bwFilter(int id) {
${n.slice(1).map((e, t) => `  if (id == ${t + 1}) return ${f(e.transmission)};`).join("\n")}
  return vec3(1.0);
}`;
}
var et = `vec3 bwWeights(int responseId, vec3 custom, int filterId, float strength) {
  float s = clamp(strength / 100.0, 0.0, 1.0);
  vec3 v = bwResponse(responseId, custom) * (vec3(1.0) + (bwFilter(filterId) - vec3(1.0)) * s);
  return v / max(v.r + v.g + v.b, ${d(u)});
}`, tt = [
	Ke,
	qe,
	Je,
	Xe(),
	Ze,
	Qe(),
	$e(),
	et
].join("\n\n"), nt = `if (on > 0.5) {
  vec3 bwW = bwWeights(response, vec3(mixR, mixG, mixB) / 100.0, filterType, filterStrength);
  vec2 bwHc = bwHueChroma(lin);
  float bwY = max(dot(bwW, lin), 0.0);
  bwY *= exp2(${d(2)} * bwHc.y * bwMixAmount(bwHc.x, vec4(band0, band1, band2, band3), vec4(band4, band5, band6, band7)));
  float bwKeep = clamp(keepAmount / 100.0, 0.0, 1.0) * bwHueWindow(bwHc.x, keepHue, keepRange) * bwHc.y;
  float bwL = luma(lin);
  vec3 bwColoured = bwL > 1e-6 ? lin * (bwY / bwL) : vec3(bwY);
  lin = vec3(bwY) * (1.0 - bwKeep) + bwColoured * bwKeep;
}`, rt = "vec3 bwHueRgb(float hue) {\n  return clamp(abs(mod(hue / 60.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);\n}", it = "vec3 bwTintDir(float hue) {\n  vec3 h = bwHueRgb(hue);\n  vec3 d = h - vec3(luma(h));\n  return d / max(abs(d.r), max(abs(d.g), abs(d.b)));\n}";
function at() {
	return `vec2 bwTonerNode(int id, int k) {
${s.slice(1).map((e, t) => {
		let [n, r, i, a] = e.nodes.map(([e, t]) => `vec2(${d(e)}, ${d(t)})`);
		return `  if (id == ${t + 1}) { if (k == 0) return ${n}; if (k == 1) return ${r}; if (k == 2) return ${i}; return ${a}; }`;
	}).join("\n")}
  return vec2(0.0);
}`;
}
var ot = `vec3 bwRecipeTint(int id, float lum) {
  float x = clamp(lum, 0.0, 1.0) * 3.0;
  int k = int(min(floor(x), 2.0));
  float f = x - float(k);
  vec2 a = bwTonerNode(id, k);
  vec2 b = bwTonerNode(id, k + 1);
  vec3 ta = bwTintDir(a.x) * (a.y * ${d(c)});
  vec3 tb = bwTintDir(b.x) * (b.y * ${d(c)});
  return ta * (1.0 - f) + tb * f;
}`, st = [
	rt,
	it,
	at(),
	ot,
	"float bwGamutAlpha(vec3 base, vec3 tint) {\n  float a = 1.0;\n  for (int i = 0; i < 3; i++) {\n    if (tint[i] > 0.0) a = min(a, (1.0 - base[i]) / tint[i]);\n    else if (tint[i] < 0.0) a = min(a, base[i] / -tint[i]);\n  }\n  return max(a, 0.0);\n}"
].join("\n\n"), ct = `if (on > 0.5 && (${T.map((e) => `${e.key} != ${e.type === "int" ? "0" : d(0)}`).join(" || ")})) {
  c = clamp(c, 0.0, 1.0);
  float bwL = luma(c);
  float bwPivot = 0.5 + (0.4 * balance) / 100.0;
  float bwHigh = smoothstep(bwPivot - 0.3, bwPivot + 0.3, bwL);
  vec3 bwShadows = bwTintDir(shHue) * ((1.0 - bwHigh) * (shSat / 100.0) * ${d(c)});
  vec3 bwHighs = bwTintDir(hiHue) * (bwHigh * (hiSat / 100.0) * ${d(c)});
  vec3 bwT = bwRecipeTint(toner, bwL) * clamp(tonerStrength / 100.0, 0.0, 1.0) + bwShadows + bwHighs;
  c = clamp(c + bwGamutAlpha(c, bwT) * bwT, 0.0, 1.0);
  if (paperSat > 0.0) {
    vec3 bwPaper = vec3(1.0) - ((paperSat / 100.0) * ${d(l)}) * (vec3(1.0) - bwHueRgb(paperHue));
    float bwW = clamp(bwL, 0.0, 1.0);
    c = c * (vec3(1.0 - bwW) + bwPaper * bwW);
  }
}`;
//#endregion
//#region src/stages.ts
function lt(e) {
	return E.filter((t) => t.stage === e).map((e) => ({
		key: e.key,
		glslType: e.type,
		default: e.def,
		range: {
			min: e.min,
			max: e.max,
			step: 1
		},
		label: e.label
	}));
}
function ut() {
	return {
		id: m,
		name: "Black & White",
		phase: "scene-linear",
		priority: 900,
		glsl: nt,
		helpers: tt,
		uniforms: lt("convert"),
		presetScope: "global",
		dormantWhen: { on: 0 },
		mask: { maskable: !0 }
	};
}
function dt() {
	return {
		id: h,
		name: "Black & White toning",
		phase: "display-adjust",
		priority: 100,
		glsl: ct,
		helpers: st,
		uniforms: lt("tone"),
		presetScope: "global",
		dormantWhen: { on: 0 },
		space: { encoding: "perceptual" },
		mask: { maskable: !0 }
	};
}
function ft() {
	return [ut(), dt()];
}
//#endregion
//#region src/target.ts
var pt = .5;
function mt(e, t) {
	if (!e || !t) return null;
	let n = ue(e, t.x, t.y);
	return n ? oe(n) : null;
}
function ht(e, t, n) {
	return t.chroma < .05 ? [...e] : e.map((e, r) => Math.max(-100, Math.min(100, e - n * pt * se(t.hue, r) * t.chroma)));
}
var gt = "Black & White target";
function _t(e, t, n) {
	if (!e || e.width <= 0 || e.height <= 0) return null;
	let r = mt(e.sample, {
		x: t.x / e.width,
		y: t.y / e.height
	});
	return !r || r.chroma < .05 ? null : {
		at: r,
		scale: n && n.h > 0 ? n.h / e.height : 1
	};
}
function vt(e) {
	let t = null, n = null, r = (t) => {
		t.read && t.last !== null && (t.moved = !0, e.write(ht(t.start, t.read.at, (t.last - t.y) * t.read.scale)));
	}, i = (t) => {
		t.moved && e.commit(gt);
	}, a = () => {
		let e = t;
		e && (t = null, e.released = !0, e.read && i(e));
	};
	return {
		onDown(a, o) {
			let s = {
				start: e.bands(),
				y: o.y,
				read: null,
				last: null,
				moved: !1,
				released: !1
			};
			t = s, n = s, e.sample(o).catch(() => null).then((e) => {
				if (n === s) {
					if (!e) {
						t === s && (t = null);
						return;
					}
					s.read = e, r(s), s.released && i(s);
				}
			});
		},
		onMove(e) {
			t && (t.last = e.y, r(t));
		},
		onUp: a,
		end: a
	};
}
//#endregion
//#region src/TargetOverlay.ts
var yt = null;
function bt() {
	let e = U().stores.useDevelopStore;
	return {
		bands: () => [...j(e.getState().paramBag).bands],
		sample: async (e) => _t(await Ce(256), e, yt),
		write: (t) => e.getState().setDynParams(N({ bands: t })),
		commit: (t) => void e.getState().commitEdit(t)
	};
}
function xt(e = bt()) {
	let t = vt(e);
	return X().subscribe((e, n) => {
		e.target !== n.target && (e.target ? U().develop.setPickDrag(t) : (t.end(), U().develop.setPickDrag(null)));
	});
}
function St() {
	let { useEffect: e } = U().react, t = X()((e) => e.target), n = F(U().stores.useDevelopStore((e) => e.paramBag)), r = U().develop.usePickDragHeld(), { rect: i } = U().develop.useDevelopOverlay();
	return e(() => {
		yt = i;
	}, [i]), e(() => {
		t && (!n || !r) && X().getState().setTarget(!1);
	}, [
		t,
		n,
		r
	]), e(() => () => X().getState().setTarget(!1), []), null;
}
//#endregion
//#region src/index.ts
var Z = null, Q = null, $ = null;
function Ct() {
	let e = U().stores.useDevelopStore.getState();
	e.setDynParams(ne()), e.commitEdit("Black & White reset");
}
function wt(e) {
	ve(e), ze();
	for (let t of ft()) e.registerProcessingStage(t);
	e.registerPanel({
		id: g,
		title: "Black & White",
		component: Ge,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 12,
			width: 280
		},
		modules: ["develop"],
		onReset: Ct,
		mask: {
			component: Ge,
			owns: E.map(D)
		}
	}), e.registerSettings(Fe), X().getState().setBalanceDirection(Le()), $ = e.settings.onChange((e, t) => {
		let n = e === "balanceDirection" ? Ie(t) : null;
		n && X().getState().setBalanceDirection(n);
	}), e.registerSlot({
		id: _,
		slot: "develop-canvas-overlay",
		component: St,
		order: 60
	}), Q = xt(), e.registerKeybinding({
		id: ee,
		label: "Toggle Black & White",
		category: "Develop",
		defaultCombo: "V",
		handler: () => De()
	}), e.registerGridMenuItem({
		id: `${p}.to-bw`,
		label: Ae("Convert to Black & White"),
		onClick: (e) => void ke(e, !0, Oe())
	}), e.registerGridMenuItem({
		id: `${p}.to-colour`,
		label: Ae("Convert to Colour"),
		onClick: (e) => void ke(e, !1, Oe())
	}), Z = e.stores.useDevelopStore.subscribe((e, t) => {
		if (e.paramBag === t.paramBag) return;
		let n = I(e.paramBag);
		n && e.setDynParams(n);
	});
}
function Tt() {
	Z?.(), Z = null, $?.(), $ = null;
	try {
		X().getState().setTarget(!1), Q?.(), Q = null;
		let e = U();
		for (let t of ft()) e.unregisterProcessingStage(t.id);
		e.unregisterSlot(_);
	} catch {}
}
//#endregion
export { wt as activate, Tt as deactivate };

//# sourceMappingURL=index.js.map