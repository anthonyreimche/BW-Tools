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
	"#e74c3c",
	"#e67e22",
	"#f1c40f",
	"#2ecc71",
	"#1abc9c",
	"#3498db",
	"#9b59b6",
	"#e84393"
], a = [
	0,
	30,
	60,
	120,
	180,
	240,
	280,
	320
], o = [
	40,
	30,
	30,
	60,
	60,
	60,
	40,
	40
], s = [
	30,
	30,
	60,
	60,
	60,
	40,
	40,
	40
], c = [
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
], l = .25, u = .15, d = .05;
function f(e) {
	if (!Number.isFinite(e)) throw Error(`[black-and-white] not a finite number: ${e}`);
	let t = String(e === 0 ? 0 : e);
	return /[.e]/.test(t) ? t : `${t}.0`;
}
function p(e) {
	return `vec3(${e.map(f).join(", ")})`;
}
//#endregion
//#region src/params.ts
var m = "black-and-white", h = `${m}.convert`, g = `${m}.tone`, _ = `${m}.panel`, v = `${m}.target`, ee = `${m}.toggle`;
function y(e, t, n, r, i, a, o = "float") {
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
var b = y("convert", "on", 0, 0, 1, "Black & White"), x = y("tone", "on", 0, 0, 1, "Black & White"), S = r.map((e, t) => y("convert", `band${t}`, 0, -100, 100, e)), C = {
	response: y("convert", "response", 0, 0, 6, "Response", "int"),
	filterType: y("convert", "filterType", 0, 0, 8, "Filter", "int"),
	filterStrength: y("convert", "filterStrength", 100, 0, 100, "Filter strength"),
	mixR: y("convert", "mixR", 21, -200, 200, "Custom red"),
	mixG: y("convert", "mixG", 72, -200, 200, "Custom green"),
	mixB: y("convert", "mixB", 7, -200, 200, "Custom blue"),
	keepHue: y("convert", "keepHue", 0, 0, 360, "Keep hue"),
	keepRange: y("convert", "keepRange", 30, 5, 90, "Keep range"),
	keepAmount: y("convert", "keepAmount", 0, 0, 100, "Keep amount"),
	toner: y("tone", "toner", 0, 0, 7, "Toner", "int"),
	tonerStrength: y("tone", "tonerStrength", 100, 0, 100, "Toner strength"),
	hiHue: y("tone", "hiHue", 40, 0, 360, "Highlights hue"),
	hiSat: y("tone", "hiSat", 0, 0, 100, "Highlights saturation"),
	shHue: y("tone", "shHue", 220, 0, 360, "Shadows hue"),
	shSat: y("tone", "shSat", 0, 0, 100, "Shadows saturation"),
	balance: y("tone", "balance", 0, -100, 100, "Balance"),
	paperHue: y("tone", "paperHue", 40, 0, 360, "Paper hue"),
	paperSat: y("tone", "paperSat", 0, 0, 100, "Paper saturation")
}, w = Object.keys(C), T = (e) => w.map((e) => C[e]).filter((t) => t.stage === e), E = [
	"toner",
	"hiSat",
	"shSat",
	"paperSat"
].map((e) => C[e]), D = [
	b,
	...T("convert"),
	...S,
	x,
	...T("tone")
], O = (e) => `${e.stage === "convert" ? h : g}.${e.key}`, k = {
	convertOn: O(b),
	toneOn: O(x)
};
function A(e, t) {
	return typeof t != "number" || !Number.isFinite(t) ? e.def : Math.round(Math.min(e.max, Math.max(e.min, t)));
}
function j(e, t) {
	return A(t, e[O(t)]);
}
function M(e) {
	return {
		...Object.fromEntries(w.map((t) => [t, j(e, C[t])])),
		on: j(e, b) > .5,
		bands: S.map((t) => j(e, t))
	};
}
var te = M({});
function N(e) {
	let t = +!!e;
	return {
		[k.convertOn]: t,
		[k.toneOn]: t
	};
}
function P(e) {
	let t = {};
	e.on !== void 0 && Object.assign(t, N(e.on)), e.bands?.forEach((e, n) => {
		t[O(S[n])] = A(S[n], e);
	});
	for (let n of w) {
		let r = e[n];
		r !== void 0 && (t[O(C[n])] = A(C[n], r));
	}
	return t;
}
function F(e, t) {
	return { [O(C[e])]: A(C[e], t) };
}
function I() {
	return P(te);
}
function L(e) {
	return j(e, b) > .5;
}
function ne(e) {
	let t = L(e);
	return t === j(e, x) > .5 ? null : { [k.toneOn]: +!!t };
}
//#endregion
//#region src/model.ts
var R = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function re(e, t, n) {
	let r = R((n - e) / (t - e));
	return r * r * (3 - 2 * r);
}
function ie(e) {
	let t = R(e);
	return t < .0031308 ? t * 12.92 : 1.055 * t ** (1 / 2.4) - .055;
}
function ae(e) {
	return e < .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
var z = (e, t) => e - t * Math.floor(e / t);
function B(e) {
	let [t, n, r] = e, i = Math.max(t, n, r) - Math.min(t, n, r);
	if (i < 1e-6) return 0;
	let a;
	return a = t >= n && t >= r ? z((n - r) / i, 6) : n >= r ? (r - t) / i + 2 : (t - n) / i + 4, a * 60;
}
function V(e) {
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
	].map((n) => ie(Math.max(e[n], 0) / t)), r = 1 - Math.min(n[0], n[1], n[2]);
	return {
		hue: B(n),
		sat: r,
		chroma: re(0, .5, r)
	};
}
function H(e, t) {
	let n = z(e - a[t] + 540, 360) - 180, r = o[t], i = s[t], c;
	if (n <= 0) {
		if (n <= -r) return 0;
		c = (n + r) / r;
	} else {
		if (n >= i) return 0;
		c = 1 - n / i;
	}
	return c * c * (3 - 2 * c);
}
function U(e) {
	let r = (t[e.response] ?? t[0]).weights ?? [
		e.mixR / 100,
		e.mixG / 100,
		e.mixB / 100
	], i = (n[e.filterType] ?? n[0]).transmission, a = R(e.filterStrength / 100), o = [
		r[0] * (1 + (i[0] - 1) * a),
		r[1] * (1 + (i[1] - 1) * a),
		r[2] * (1 + (i[2] - 1) * a)
	], s = Math.max(o[0] + o[1] + o[2], d);
	return [
		o[0] / s,
		o[1] / s,
		o[2] / s
	];
}
//#endregion
//#region src/frame.ts
var W = Float64Array.from({ length: 256 }, (e, t) => ae(t / 255));
function G(e, t) {
	let n = t * 4;
	return [
		W[e.data[n]],
		W[e.data[n + 1]],
		W[e.data[n + 2]]
	];
}
function oe(e, t, n) {
	if (!(t >= 0 && t <= 1 && n >= 0 && n <= 1)) return null;
	let { width: r, height: i } = e, a = Math.min(r - 1, Math.floor(t * r)), o = Math.min(i - 1, Math.floor(n * i)), s = 0, c = 0, l = 0, u = 0;
	for (let t = Math.max(0, o - 2); t <= Math.min(i - 1, o + 2); t++) for (let n = Math.max(0, a - 2); n <= Math.min(r - 1, a + 2); n++) {
		let i = G(e, t * r + n);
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
var K = .05, se = .02, ce = 3, le = 10;
function ue(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function de(e, t, n = 24301) {
	let { data: r, width: i, height: a } = e, o = i * a, s = U(t), c = new Float64Array(o), l = new Float64Array(o), u = new Float64Array(o * 8);
	for (let t = 0; t < o; t++) {
		let n = G(e, t);
		c[t] = Math.max(s[0] * n[0] + s[1] * n[1] + s[2] * n[2], 0);
		let r = V(n);
		l[t] = r.chroma;
		for (let e = 0; e < 8; e++) u[t * 8 + e] = H(r.hue, e);
	}
	let d = [], f = [], p = (e, t) => {
		let n = Math.hypot(r[e * 4] - r[t * 4], r[e * 4 + 1] - r[t * 4 + 1], r[e * 4 + 2] - r[t * 4 + 2]) / 255 / Math.SQRT2;
		n < .05 || (d.push(e, t), f.push(n));
	}, m = ue(n), h = Int32Array.from({ length: o }, (e, t) => t);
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
function fe(e, t) {
	let n = e.base.length, r = new Float64Array(n);
	for (let i = 0; i < n; i++) {
		let n = 0;
		for (let r = 0; r < 8; r++) n += t[r] / 100 * e.weights[i * 8 + r];
		r[i] = ie(e.base[i] * 2 ** (2 * e.chroma[i] * n));
	}
	let i = e.delta.length, a = 0;
	for (let t = 0; t < i; t++) {
		let n = r[e.pairs[2 * t]] - r[e.pairs[2 * t + 1]], i = e.delta[t], o = -((n + i) ** 2) / (K * K), s = -((n - i) ** 2) / (K * K);
		a += Math.max(o, s) + Math.log1p(Math.exp(-Math.abs(o - s)));
	}
	let o = 0;
	for (let e of t) o += (e / 100) ** 2;
	return (i > 0 ? a / i : 0) - se * o;
}
function pe(e, t) {
	let n = de(e, t), r = [
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	], i = fe(n, r);
	for (let e = 0; e < ce; e++) for (let e = 0; e < 8; e++) {
		let t = r[e];
		for (let a = -100; a <= 100; a += le) {
			if (a === r[e]) continue;
			let o = r.slice();
			o[e] = a;
			let s = fe(n, o);
			(s > i + 1e-12 || Math.abs(s - i) <= 1e-12 && Math.abs(a) < Math.abs(t)) && (i = s, t = a);
		}
		r[e] = t;
	}
	return r;
}
//#endregion
//#region src/runtime.ts
var q = null;
function me(e) {
	q = e;
}
function J() {
	if (!q) throw Error("[black-and-white] api() called before activate()");
	return q;
}
function Y(e, t, ...n) {
	return J().react.createElement(e, t, ...n);
}
//#endregion
//#region src/sample.ts
var X = null;
function he(e, t) {
	let { width: n, height: r } = e;
	if (n < 2 || r < 2) return null;
	let i = Math.min(1, t / Math.max(n, r)), a = Math.max(1, Math.round(n * i)), o = Math.max(1, Math.round(r * i));
	X ||= new OffscreenCanvas(a, o), X.width !== a && (X.width = a), X.height !== o && (X.height = o);
	let s = X.getContext("2d", { willReadFrequently: !0 });
	return s ? (s.drawImage(e, 0, 0, a, o), {
		data: s.getImageData(0, 0, a, o).data,
		width: a,
		height: o
	}) : null;
}
function ge(e) {
	return {
		...e,
		[k.convertOn]: 0,
		[k.toneOn]: 0
	};
}
function _e() {
	let e = J();
	return {
		develop: () => e.stores.useDevelopStore.getState(),
		render: (t, n, r) => e.develop.renderPhotoFrame(t, n, r),
		readback: he
	};
}
function ve() {
	let e = J();
	return {
		develop: () => e.stores.useDevelopStore.getState(),
		capture: (t, n) => e.develop.captureFrame(t, { paramBag: n }),
		readback: he
	};
}
async function ye(e, t = ve()) {
	let n = t.develop();
	if (!n.photoId) return null;
	let r = await t.capture(n.previewParams ?? n.params, {
		[k.convertOn]: 0,
		[k.toneOn]: 0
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
async function be(e, t = _e()) {
	let n = t.develop();
	if (!n.photoId) return null;
	let r = await t.render(n.photoId, n.previewParams ?? n.params, ge(n.paramBag));
	if (!r) return null;
	try {
		return t.readback(r, e);
	} finally {
		r.close();
	}
}
//#endregion
//#region src/actions.ts
var Z = "Black & White", Q = "Colour";
function xe() {
	return J().navigation.current() === "develop";
}
function Se() {
	return {
		develop: J().stores.useDevelopStore,
		inDevelop: xe
	};
}
function Ce(e = Se()) {
	if (!e.inDevelop()) return;
	let t = e.develop.getState();
	if (!t.photoId) return;
	let n = !L(t.paramBag);
	t.setDynParams(N(n)), t.commitEdit(n ? Z : Q);
}
function we() {
	let e = J(), t = e.stores.useCatalogStore, n = (e) => t.getState().photos.find((t) => t.id === e);
	return {
		develop: e.stores.useDevelopStore,
		asShot: (e) => n(e)?.exif.colorTemperature,
		restoreId: t.getState().activePhotoId ?? e.stores.useDevelopStore.getState().photoId,
		inDevelop: xe,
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
var Te = !1;
async function Ee(e, t, n) {
	let r = [], i = [];
	if (Te) return n.warn("A conversion is already running."), {
		converted: r,
		failed: i
	};
	Te = !0;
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
					a = c, L(e.paramBag) !== t && (e.setDynParams(N(t)), await e.commitEdit(t ? Z : Q), r.push(c));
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
		Te = !1;
	}
	return i.length > 0 && n.warn(`${i.length} photo(s) couldn't be converted: ${i.map((e) => n.photoName(e)).join(", ")}`), {
		converted: r,
		failed: i
	};
}
var De = (e) => (t) => t.length > 1 ? `${e} (${t.length})` : e;
function Oe() {
	return {
		develop: J().stores.useDevelopStore,
		render: () => be(64)
	};
}
async function ke(e = Oe()) {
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
	return r.photoId === t && (r.setDynParams(P({ bands: pe(n, M(r.paramBag)) })), await r.commitEdit("Black & White Auto"), !0);
}
//#endregion
//#region src/prefs.ts
var Ae = "balanceDirection", je = "shadows", Me = "mixView", Ne = "full", Pe = {
	title: "Black & White",
	keywords: [
		"split toning",
		"balance",
		"toning",
		"mix",
		"colour mix"
	],
	fields: [{
		key: Me,
		label: "Mix layout",
		hint: "Full shows a slider for each of the eight colours; Simple shows a row of colour swatches and one Weight slider, in stops, for the colour picked. Both edit the same mix.",
		type: "select",
		default: Ne,
		options: [{
			value: "full",
			label: "Full"
		}, {
			value: "simple",
			label: "Simple"
		}]
	}, {
		key: Ae,
		label: "Split-toning Balance",
		hint: "Which colour moving Balance to the right spreads across more of the tones. Only the slider's direction changes; edits keep their look.",
		type: "select",
		default: je,
		options: [{
			value: "shadows",
			label: "Right favours Shadows"
		}, {
			value: "highlights",
			label: "Right favours Highlights"
		}]
	}]
};
function Fe(e) {
	return e === "shadows" || e === "highlights" ? e : null;
}
function Ie(e) {
	return e === "full" || e === "simple" ? e : null;
}
function Le() {
	return Ie(J().settings.get("mixView", "full")) ?? "full";
}
function Re() {
	return Fe(J().settings.get("balanceDirection", "shadows")) ?? "shadows";
}
function ze(e) {
	return e === "shadows" ? "Right spreads the Shadows colour into lighter tones; left spreads the Highlights colour into darker tones" : "Right spreads the Highlights colour into darker tones; left spreads the Shadows colour into lighter tones";
}
//#endregion
//#region src/store.ts
var Be = null;
function Ve() {
	Be = J().stores.create((e) => ({
		target: !1,
		auto: "idle",
		balanceDirection: je,
		mixViewPref: Ne,
		mixViewPick: null,
		mixColour: 0,
		setTarget: (t) => e({ target: t }),
		setAuto: (t) => e({ auto: t }),
		setBalanceDirection: (t) => e({ balanceDirection: t }),
		setMixViewPref: (t) => e({
			mixViewPref: t,
			mixViewPick: null
		}),
		pickMixView: (t) => e({ mixViewPick: t }),
		setMixColour: (t) => e({ mixColour: t })
	}));
}
function $() {
	if (!Be) throw Error("[black-and-white] store() called before activate()");
	return Be;
}
//#endregion
//#region src/Panel.ts
var He = "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)";
function Ue(e) {
	return e ? `Press ${e} or choose Black & White.` : "Choose Black & White to convert this photo.";
}
var We = "Choose Black & White to convert inside this mask.";
function Ge(e) {
	let [t, n, r] = U(e);
	return `Normalized: R ${t.toFixed(2)} · G ${n.toFixed(2)} · B ${r.toFixed(2)}`;
}
async function Ke(e = ke) {
	$().getState().setAuto("busy");
	let t = !1;
	try {
		t = await e();
	} catch (e) {
		console.warn("[black-and-white] Auto failed:", e);
	} finally {
		$().getState().setAuto("idle");
	}
	t || J().ui.notify({
		message: "Auto couldn't read the photo",
		tone: "warning"
	});
}
function qe() {
	let { Slider: e, AutoButton: a, PickerIcon: o } = J().components, { Button: s, Select: l, SegmentedControl: u, Section: d, Row: f, Stack: p, ColourField: m, ColourSwatches: h } = J().ui, g = J().develop.useParamScope(), _ = g.maskId !== null, v = J().stores.useDevelopStore((e) => e.photoId), y = $()((e) => e.target), b = $()((e) => e.auto), x = $()((e) => e.balanceDirection), S = $()((e) => e.mixViewPick ?? e.mixViewPref), C = $()((e) => e.mixColour), w = M(g.getParams()), T = () => M(g.getParams()), E = (e) => g.setParams(e), D = (e) => g.commit(`Black & White ${e}`), O = (t, n, r, i, { track: a, history: o = t.toLowerCase(), title: s, reversed: c = !1 } = {}) => {
		let l = (e) => (c ? -e : e) || 0;
		return Y(e, {
			key: n,
			label: t,
			value: l(w[n]),
			min: r,
			max: i,
			step: 1,
			defaultValue: l(te[n]),
			trackBackground: a,
			title: s,
			onChange: (e) => E(F(n, l(e))),
			onCommit: () => D(o)
		});
	}, k = (e, t, n) => n && Y("div", {
		key: e,
		role: "group",
		"aria-label": t
	}, n), A = { paramBag: N(!1) }, j = (e, t, n) => Y(m, {
		key: `colour-${t}`,
		label: e,
		hue: w[t],
		...n ? { saturation: w[n] } : {},
		pick: A,
		title: n ? `Choose the ${e.toLowerCase()} colour, or pick it from the photo` : "Choose the colour to keep, or pick it from the photo",
		onChange: (e) => E({
			...F(t, e.hue),
			...n && e.saturation !== void 0 ? F(n, e.saturation) : {}
		}),
		onCommit: () => D(n ? `${e.toLowerCase()} colour` : "hue")
	}), I = (e, t, n, r) => {
		let i = t.toLowerCase();
		return k(e, t, Y(p, { gap: 2 }, j(t, n, r), O("Hue", n, 0, 360, {
			track: He,
			history: `${i} hue`
		}), O("Saturation", r, 0, 100, { history: `${i} saturation` })));
	}, L = (e, t) => {
		let n = [...T().bands];
		n[e] = t, E(P({ bands: n }));
	}, ne = (t, n) => Y(e, {
		key: `band${n}`,
		label: t,
		value: w.bands[n],
		min: -100,
		max: 100,
		step: 1,
		defaultValue: 0,
		onChange: (e) => L(n, e),
		onCommit: () => D(`${t.toLowerCase()} mix`)
	}), R = (e) => Math.round(w.bands[e] * 2) / 100 || 0, re = Y(h, {
		key: "swatches",
		ariaLabel: "Colour",
		items: r.map((e, t) => ({
			id: String(t),
			label: e,
			colour: i[t]
		})),
		value: String(C),
		onChange: (e) => $().getState().setMixColour(Number(e))
	}), ie = Y(e, {
		key: "weight",
		label: "Weight (EV)",
		ariaLabel: `${r[C]} weight`,
		title: "How many stops this colour lightens (positive) or darkens (negative) in grey, at full saturation",
		value: R(C),
		min: -2,
		max: 2,
		step: 2 / 100,
		defaultValue: 0,
		onChange: (e) => L(C, Math.round(e / 2 * 100) || 0),
		onCommit: () => D(`${r[C].toLowerCase()} mix`)
	}), ae = [{
		value: "full",
		label: "Full",
		title: "A slider for each of the eight colours"
	}, {
		value: "simple",
		label: "Simple",
		title: "Pick a colour, then set its weight in stops"
	}], z = Y("div", {
		role: "group",
		"aria-label": "Mix layout"
	}, Y(u, {
		size: "sm",
		value: S,
		options: ae,
		onChange: (e) => {
			let t = ae.find((t) => t.value === e);
			t && $().getState().pickMixView(t.value);
		}
	})), B = (e, t, n, r) => Y(l, {
		key: t,
		value: String(w[t]),
		ariaLabel: e,
		title: n,
		options: r.map((e, t) => ({
			value: String(t),
			label: e.label
		})),
		onChange: (n) => {
			let i = Number(n);
			i !== T()[t] && (E(F(t, i)), D(`${e.toLowerCase()}: ${r[i]?.label ?? n}`));
		}
	}), V = (e) => {
		e !== T().on && (E(N(e)), g.commit(e ? Z : Q));
	}, H = Y(u, {
		key: "treatment",
		value: w.on ? "bw" : "colour",
		size: "sm",
		options: [{
			value: "colour",
			label: "Colour"
		}, {
			value: "bw",
			label: "Black & White",
			title: _ ? We : Ue(J().keybindings.getBinding(ee))
		}],
		onChange: (e) => V(e === "bw")
	}), U = _ ? void 0 : { padding: 12 };
	if (!w.on) return Y(p, {
		gap: 6,
		style: U
	}, H);
	let W = w.response === 6, G = W ? Ge(w) : void 0, oe = _ ? null : Y(f, {
		key: "tools",
		justify: "space-between",
		align: "flex-start"
	}, Y(s, {
		size: "sm",
		active: y,
		"aria-pressed": y,
		disabled: !v,
		title: "Drag up or down over a colour in the photo to lighten or darken it (Esc ends)",
		onClick: () => $().getState().setTarget(!y)
	}, Y(o, {}), "Target"), Y(a, {
		disabled: !v || b === "busy",
		title: "Set the eight colours so the photo's colour contrast survives in grey",
		onClick: () => void Ke()
	}));
	return Y(p, {
		gap: 6,
		style: U
	}, H, Y(d, {
		key: "response",
		title: "Response"
	}, Y(p, { gap: 4 }, B("Response", "response", "How the film turns each colour into grey", t), W ? k("weights", "Custom response", Y(p, { gap: 2 }, O("Red", "mixR", -200, 200, { title: G }), O("Green", "mixG", -200, 200, { title: G }), O("Blue", "mixB", -200, 200, { title: G }))) : null)), Y(d, {
		key: "filter",
		title: "Filter"
	}, Y(p, { gap: 4 }, B("Filter", "filterType", "A coloured filter over the lens: it lightens its own colour and darkens the opposite", n), w.filterType === 0 ? null : k("strength", "Filter", O("Strength", "filterStrength", 0, 100, { history: "filter strength" })))), Y(d, {
		key: "mix",
		title: "Mix",
		right: z
	}, Y(p, { gap: 4 }, oe, S === "simple" ? Y(p, { gap: 4 }, re, k("bands", "Mix", ie)) : k("bands", "Mix", Y(p, { gap: 2 }, ...r.map((e, t) => ne(e, t)))))), Y(d, {
		key: "keep",
		title: "Selective colour"
	}, k("keep", "Selective colour", Y(p, { gap: 2 }, j("Colour", "keepHue"), O("Hue", "keepHue", 0, 360, { track: He }), O("Range", "keepRange", 5, 90), O("Amount", "keepAmount", 0, 100)))), Y(d, {
		key: "toning",
		title: "Toning"
	}, Y(p, { gap: 4 }, B("Toner", "toner", "A toner recipe that tints the print by tone", c), w.toner === 0 ? null : k("strength", "Toner", O("Strength", "tonerStrength", 0, 100, { history: "toner strength" })), I("hi", "Highlights", "hiHue", "hiSat"), I("sh", "Shadows", "shHue", "shSat"), O("Balance", "balance", -100, 100, {
		title: ze(x),
		reversed: x === "highlights"
	}), I("paper", "Paper", "paperHue", "paperSat"))));
}
//#endregion
//#region src/glsl.ts
var Je = "float bwHue(vec3 e) {\n  float mx = max(e.r, max(e.g, e.b));\n  float d = mx - min(e.r, min(e.g, e.b));\n  if (d < 1e-6) return 0.0;\n  float h;\n  if (e.r >= e.g && e.r >= e.b) h = mod((e.g - e.b) / d, 6.0);\n  else if (e.g >= e.b) h = (e.b - e.r) / d + 2.0;\n  else h = (e.r - e.g) / d + 4.0;\n  return h * 60.0;\n}", Ye = "vec2 bwHueChroma(vec3 rgb) {\n  float m = max(rgb.r, max(rgb.g, rgb.b));\n  if (m <= 1e-6) return vec2(0.0);\n  vec3 e = linearToSrgb(max(rgb, vec3(0.0)) / m);\n  float sat = 1.0 - min(e.r, min(e.g, e.b));\n  return vec2(bwHue(e), smoothstep(0.0, 0.5, sat));\n}", Xe = "float bwBandWeight(float hue, float centre, float dPrev, float dNext) {\n  float d = mod(hue - centre + 540.0, 360.0) - 180.0;\n  float t;\n  if (d <= 0.0) {\n    if (d <= -dPrev) return 0.0;\n    t = (d + dPrev) / dPrev;\n  } else {\n    if (d >= dNext) return 0.0;\n    t = 1.0 - d / dNext;\n  }\n  return t * t * (3.0 - 2.0 * t);\n}", Ze = [
	"lo.x",
	"lo.y",
	"lo.z",
	"lo.w",
	"hi.x",
	"hi.y",
	"hi.z",
	"hi.w"
];
function Qe() {
	return `float bwMixAmount(float hue, vec4 lo, vec4 hi) {
  float a = 0.0;
${Ze.map((e, t) => `  a += (${e} / 100.0) * bwBandWeight(hue, ${f(a[t])}, ${f(o[t])}, ${f(s[t])});`).join("\n")}
  return a;
}`;
}
var $e = "float bwHueWindow(float hue, float centre, float halfWidth) {\n  float d = abs(mod(hue - centre + 540.0, 360.0) - 180.0);\n  if (d >= halfWidth) return 0.0;\n  float t = 1.0 - d / halfWidth;\n  return t * t * (3.0 - 2.0 * t);\n}";
function et() {
	return `vec3 bwResponse(int id, vec3 custom) {
${t.flatMap((e, t) => e.weights ? [`  if (id == ${t}) return ${p(e.weights)};`] : []).join("\n")}
  if (id == 6) return custom;
  return ${p(e)};
}`;
}
function tt() {
	return `vec3 bwFilter(int id) {
${n.slice(1).map((e, t) => `  if (id == ${t + 1}) return ${p(e.transmission)};`).join("\n")}
  return vec3(1.0);
}`;
}
var nt = `vec3 bwWeights(int responseId, vec3 custom, int filterId, float strength) {
  float s = clamp(strength / 100.0, 0.0, 1.0);
  vec3 v = bwResponse(responseId, custom) * (vec3(1.0) + (bwFilter(filterId) - vec3(1.0)) * s);
  return v / max(v.r + v.g + v.b, ${f(d)});
}`, rt = [
	Je,
	Ye,
	Xe,
	Qe(),
	$e,
	et(),
	tt(),
	nt
].join("\n\n"), it = `if (on > 0.5) {
  vec3 bwW = bwWeights(response, vec3(mixR, mixG, mixB) / 100.0, filterType, filterStrength);
  vec2 bwHc = bwHueChroma(lin);
  float bwY = max(dot(bwW, lin), 0.0);
  bwY *= exp2(${f(2)} * bwHc.y * bwMixAmount(bwHc.x, vec4(band0, band1, band2, band3), vec4(band4, band5, band6, band7)));
  float bwKeep = clamp(keepAmount / 100.0, 0.0, 1.0) * bwHueWindow(bwHc.x, keepHue, keepRange) * bwHc.y;
  float bwL = luma(lin);
  vec3 bwColoured = bwL > 1e-6 ? lin * (bwY / bwL) : vec3(bwY);
  lin = vec3(bwY) * (1.0 - bwKeep) + bwColoured * bwKeep;
}`, at = "vec3 bwHueRgb(float hue) {\n  return clamp(abs(mod(hue / 60.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);\n}", ot = "vec3 bwTintDir(float hue) {\n  vec3 h = bwHueRgb(hue);\n  vec3 d = h - vec3(luma(h));\n  return d / max(abs(d.r), max(abs(d.g), abs(d.b)));\n}";
function st() {
	return `vec2 bwTonerNode(int id, int k) {
${c.slice(1).map((e, t) => {
		let [n, r, i, a] = e.nodes.map(([e, t]) => `vec2(${f(e)}, ${f(t)})`);
		return `  if (id == ${t + 1}) { if (k == 0) return ${n}; if (k == 1) return ${r}; if (k == 2) return ${i}; return ${a}; }`;
	}).join("\n")}
  return vec2(0.0);
}`;
}
var ct = `vec3 bwRecipeTint(int id, float lum) {
  float x = clamp(lum, 0.0, 1.0) * 3.0;
  int k = int(min(floor(x), 2.0));
  float f = x - float(k);
  vec2 a = bwTonerNode(id, k);
  vec2 b = bwTonerNode(id, k + 1);
  vec3 ta = bwTintDir(a.x) * (a.y * ${f(l)});
  vec3 tb = bwTintDir(b.x) * (b.y * ${f(l)});
  return ta * (1.0 - f) + tb * f;
}`, lt = [
	at,
	ot,
	st(),
	ct,
	"float bwGamutAlpha(vec3 base, vec3 tint) {\n  float a = 1.0;\n  for (int i = 0; i < 3; i++) {\n    if (tint[i] > 0.0) a = min(a, (1.0 - base[i]) / tint[i]);\n    else if (tint[i] < 0.0) a = min(a, base[i] / -tint[i]);\n  }\n  return max(a, 0.0);\n}"
].join("\n\n"), ut = `if (on > 0.5 && (${E.map((e) => `${e.key} != ${e.type === "int" ? "0" : f(0)}`).join(" || ")})) {
  c = clamp(c, 0.0, 1.0);
  float bwL = luma(c);
  float bwPivot = 0.5 + (0.4 * balance) / 100.0;
  float bwHigh = smoothstep(bwPivot - 0.3, bwPivot + 0.3, bwL);
  vec3 bwShadows = bwTintDir(shHue) * ((1.0 - bwHigh) * (shSat / 100.0) * ${f(l)});
  vec3 bwHighs = bwTintDir(hiHue) * (bwHigh * (hiSat / 100.0) * ${f(l)});
  vec3 bwT = bwRecipeTint(toner, bwL) * clamp(tonerStrength / 100.0, 0.0, 1.0) + bwShadows + bwHighs;
  c = clamp(c + bwGamutAlpha(c, bwT) * bwT, 0.0, 1.0);
  if (paperSat > 0.0) {
    vec3 bwPaper = vec3(1.0) - ((paperSat / 100.0) * ${f(u)}) * (vec3(1.0) - bwHueRgb(paperHue));
    float bwW = clamp(bwL, 0.0, 1.0);
    c = c * (vec3(1.0 - bwW) + bwPaper * bwW);
  }
}`;
//#endregion
//#region src/stages.ts
function dt(e) {
	return D.filter((t) => t.stage === e).map((e) => ({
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
function ft() {
	return {
		id: h,
		name: "Black & White",
		phase: "scene-linear",
		priority: 900,
		glsl: it,
		helpers: rt,
		uniforms: dt("convert"),
		presetScope: "global",
		dormantWhen: { on: 0 },
		mask: { maskable: !0 }
	};
}
function pt() {
	return {
		id: g,
		name: "Black & White toning",
		phase: "display-adjust",
		priority: 100,
		glsl: ut,
		helpers: lt,
		uniforms: dt("tone"),
		presetScope: "global",
		dormantWhen: { on: 0 },
		space: { encoding: "perceptual" },
		mask: { maskable: !0 }
	};
}
function mt() {
	return [ft(), pt()];
}
//#endregion
//#region src/target.ts
var ht = .5;
function gt(e, t) {
	if (!e || !t) return null;
	let n = oe(e, t.x, t.y);
	return n ? V(n) : null;
}
function _t(e, t, n) {
	return t.chroma < .05 ? [...e] : e.map((e, r) => Math.max(-100, Math.min(100, e - n * ht * H(t.hue, r) * t.chroma)));
}
var vt = "Black & White target";
function yt(e, t, n) {
	if (!e || e.width <= 0 || e.height <= 0) return null;
	let r = gt(e.sample, {
		x: t.x / e.width,
		y: t.y / e.height
	});
	return !r || r.chroma < .05 ? null : {
		at: r,
		scale: n && n.h > 0 ? n.h / e.height : 1
	};
}
function bt(e) {
	let t = null, n = null, r = (t) => {
		t.read && t.last !== null && (t.moved = !0, e.write(_t(t.start, t.read.at, (t.last - t.y) * t.read.scale)));
	}, i = (t) => {
		t.moved && e.commit(vt);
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
var xt = null;
function St() {
	let e = J().stores.useDevelopStore;
	return {
		bands: () => [...M(e.getState().paramBag).bands],
		sample: async (e) => yt(await ye(256), e, xt),
		write: (t) => e.getState().setDynParams(P({ bands: t })),
		commit: (t) => void e.getState().commitEdit(t)
	};
}
function Ct(e = St()) {
	let t = bt(e);
	return $().subscribe((e, n) => {
		e.target !== n.target && (e.target ? J().develop.setPickDrag(t) : (t.end(), J().develop.setPickDrag(null)));
	});
}
function wt() {
	let { useEffect: e } = J().react, t = $()((e) => e.target), n = L(J().stores.useDevelopStore((e) => e.paramBag)), r = J().develop.usePickDragHeld(), { rect: i } = J().develop.useDevelopOverlay();
	return e(() => {
		xt = i;
	}, [i]), e(() => {
		t && (!n || !r) && $().getState().setTarget(!1);
	}, [
		t,
		n,
		r
	]), e(() => () => $().getState().setTarget(!1), []), null;
}
//#endregion
//#region src/index.ts
var Tt = null, Et = null, Dt = null;
function Ot() {
	let e = J().stores.useDevelopStore.getState();
	e.setDynParams(I()), e.commitEdit("Black & White reset");
}
function kt(e) {
	me(e), Ve();
	for (let t of mt()) e.registerProcessingStage(t);
	e.registerPanel({
		id: _,
		title: "Black & White",
		component: qe,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 12,
			width: 280
		},
		modules: ["develop"],
		onReset: Ot,
		mask: {
			component: qe,
			owns: D.map(O)
		}
	}), e.registerSettings(Pe), $().getState().setBalanceDirection(Re()), $().getState().setMixViewPref(Le()), Dt = e.settings.onChange((e, t) => {
		let n = e === "balanceDirection" ? Fe(t) : null;
		n && $().getState().setBalanceDirection(n);
		let r = e === "mixView" ? Ie(t) : null;
		r && $().getState().setMixViewPref(r);
	}), e.registerSlot({
		id: v,
		slot: "develop-canvas-overlay",
		component: wt,
		order: 60
	}), Et = Ct(), e.registerKeybinding({
		id: ee,
		label: "Toggle Black & White",
		category: "Develop",
		defaultCombo: "V",
		handler: () => Ce()
	}), e.registerGridMenuItem({
		id: `${m}.to-bw`,
		label: De("Convert to Black & White"),
		onClick: (e) => void Ee(e, !0, we())
	}), e.registerGridMenuItem({
		id: `${m}.to-colour`,
		label: De("Convert to Colour"),
		onClick: (e) => void Ee(e, !1, we())
	}), Tt = e.stores.useDevelopStore.subscribe((e, t) => {
		if (e.paramBag === t.paramBag) return;
		let n = ne(e.paramBag);
		n && e.setDynParams(n);
	});
}
function At() {
	Tt?.(), Tt = null, Dt?.(), Dt = null;
	try {
		$().getState().setTarget(!1), Et?.(), Et = null;
		let e = J();
		for (let t of mt()) e.unregisterProcessingStage(t.id);
		e.unregisterSlot(v);
	} catch {}
}
//#endregion
export { kt as activate, At as deactivate };

//# sourceMappingURL=index.js.map