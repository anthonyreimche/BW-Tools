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
var m = "black-and-white", h = `${m}.convert`, g = `${m}.tone`, _ = `${m}.panel`, v = `${m}.target`, y = `${m}.toggle`;
function b(e, t, n, r, i, a, o = "float", s) {
	return {
		stage: e,
		key: t,
		type: o,
		def: n,
		min: r,
		max: i,
		label: a,
		...s ? { display: s } : {}
	};
}
var x = b("convert", "on", 0, 0, 1, "Black & White"), S = b("tone", "on", 0, 0, 1, "Black & White"), C = r.map((e, t) => b("convert", `band${t}`, 0, -100, 100, e)), w = {
	response: b("convert", "response", 0, 0, 6, "Response", "int", { options: t.map((e) => e.label) }),
	filterType: b("convert", "filterType", 0, 0, 8, "Filter", "int", { options: n.map((e) => e.label) }),
	filterStrength: b("convert", "filterStrength", 100, 0, 100, "Filter strength"),
	mixR: b("convert", "mixR", 21, -200, 200, "Custom red"),
	mixG: b("convert", "mixG", 72, -200, 200, "Custom green"),
	mixB: b("convert", "mixB", 7, -200, 200, "Custom blue"),
	keepHue: b("convert", "keepHue", 0, 0, 360, "Keep hue"),
	keepRange: b("convert", "keepRange", 30, 5, 90, "Keep range"),
	keepAmount: b("convert", "keepAmount", 0, 0, 100, "Keep amount"),
	toner: b("tone", "toner", 0, 0, 7, "Toner", "int", { options: c.map((e) => e.label) }),
	tonerStrength: b("tone", "tonerStrength", 100, 0, 100, "Toner strength"),
	hiHue: b("tone", "hiHue", 40, 0, 360, "Highlights hue"),
	hiSat: b("tone", "hiSat", 0, 0, 100, "Highlights saturation"),
	shHue: b("tone", "shHue", 220, 0, 360, "Shadows hue"),
	shSat: b("tone", "shSat", 0, 0, 100, "Shadows saturation"),
	balance: b("tone", "balance", 0, -100, 100, "Balance"),
	paperHue: b("tone", "paperHue", 40, 0, 360, "Paper hue"),
	paperSat: b("tone", "paperSat", 0, 0, 100, "Paper saturation")
}, T = Object.keys(w), E = (e) => T.map((e) => w[e]).filter((t) => t.stage === e), D = [
	"toner",
	"hiSat",
	"shSat",
	"paperSat"
].map((e) => w[e]), O = [
	x,
	...E("convert"),
	...C,
	S,
	...E("tone")
], k = (e) => `${e.stage === "convert" ? h : g}.${e.key}`, A = {
	convertOn: k(x),
	toneOn: k(S)
};
function j(e, t) {
	return typeof t != "number" || !Number.isFinite(t) ? e.def : Math.round(Math.min(e.max, Math.max(e.min, t)));
}
function M(e, t) {
	return j(t, e[k(t)]);
}
function N(e) {
	return {
		...Object.fromEntries(T.map((t) => [t, M(e, w[t])])),
		on: M(e, x) > .5,
		bands: C.map((t) => M(e, t))
	};
}
var ee = N({});
function P(e) {
	let t = +!!e;
	return {
		[A.convertOn]: t,
		[A.toneOn]: t
	};
}
function F(e) {
	let t = {};
	e.on !== void 0 && Object.assign(t, P(e.on)), e.bands?.forEach((e, n) => {
		t[k(C[n])] = j(C[n], e);
	});
	for (let n of T) {
		let r = e[n];
		r !== void 0 && (t[k(w[n])] = j(w[n], r));
	}
	return t;
}
function I(e, t) {
	return { [k(w[e])]: j(w[e], t) };
}
function L() {
	return F(ee);
}
function R(e) {
	return M(e, x) > .5;
}
function te(e) {
	let t = R(e);
	return t === M(e, S) > .5 ? null : { [A.toneOn]: +!!t };
}
//#endregion
//#region src/model.ts
var z = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function ne(e, t, n) {
	let r = z((n - e) / (t - e));
	return r * r * (3 - 2 * r);
}
function B(e) {
	let t = z(e);
	return t < .0031308 ? t * 12.92 : 1.055 * t ** (1 / 2.4) - .055;
}
function V(e) {
	return e < .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
var H = (e, t) => e - t * Math.floor(e / t);
function U(e) {
	let [t, n, r] = e, i = Math.max(t, n, r) - Math.min(t, n, r);
	if (i < 1e-6) return 0;
	let a;
	return a = t >= n && t >= r ? H((n - r) / i, 6) : n >= r ? (r - t) / i + 2 : (t - n) / i + 4, a * 60;
}
function W(e) {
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
	].map((n) => B(Math.max(e[n], 0) / t)), r = 1 - Math.min(n[0], n[1], n[2]);
	return {
		hue: U(n),
		sat: r,
		chroma: ne(0, .5, r)
	};
}
function G(e, t) {
	let n = H(e - a[t] + 540, 360) - 180, r = o[t], i = s[t], c;
	if (n <= 0) {
		if (n <= -r) return 0;
		c = (n + r) / r;
	} else {
		if (n >= i) return 0;
		c = 1 - n / i;
	}
	return c * c * (3 - 2 * c);
}
function K(e) {
	let r = (t[e.response] ?? t[0]).weights ?? [
		e.mixR / 100,
		e.mixG / 100,
		e.mixB / 100
	], i = (n[e.filterType] ?? n[0]).transmission, a = z(e.filterStrength / 100), o = [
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
var q = Float64Array.from({ length: 256 }, (e, t) => V(t / 255));
function re(e, t) {
	let n = t * 4;
	return [
		q[e.data[n]],
		q[e.data[n + 1]],
		q[e.data[n + 2]]
	];
}
function ie(e, t, n) {
	if (!(t >= 0 && t <= 1 && n >= 0 && n <= 1)) return null;
	let { width: r, height: i } = e, a = Math.min(r - 1, Math.floor(t * r)), o = Math.min(i - 1, Math.floor(n * i)), s = 0, c = 0, l = 0, u = 0;
	for (let t = Math.max(0, o - 2); t <= Math.min(i - 1, o + 2); t++) for (let n = Math.max(0, a - 2); n <= Math.min(r - 1, a + 2); n++) {
		let i = re(e, t * r + n);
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
var J = .05, ae = .02, oe = 3, se = 10;
function ce(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function le(e, t, n = 24301) {
	let { data: r, width: i, height: a } = e, o = i * a, s = K(t), c = new Float64Array(o), l = new Float64Array(o), u = new Float64Array(o * 8);
	for (let t = 0; t < o; t++) {
		let n = re(e, t);
		c[t] = Math.max(s[0] * n[0] + s[1] * n[1] + s[2] * n[2], 0);
		let r = W(n);
		l[t] = r.chroma;
		for (let e = 0; e < 8; e++) u[t * 8 + e] = G(r.hue, e);
	}
	let d = [], f = [], p = (e, t) => {
		let n = Math.hypot(r[e * 4] - r[t * 4], r[e * 4 + 1] - r[t * 4 + 1], r[e * 4 + 2] - r[t * 4 + 2]) / 255 / Math.SQRT2;
		n < .05 || (d.push(e, t), f.push(n));
	}, m = ce(n), h = Int32Array.from({ length: o }, (e, t) => t);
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
function ue(e, t) {
	let n = e.base.length, r = new Float64Array(n);
	for (let i = 0; i < n; i++) {
		let n = 0;
		for (let r = 0; r < 8; r++) n += t[r] / 100 * e.weights[i * 8 + r];
		r[i] = B(e.base[i] * 2 ** (2 * e.chroma[i] * n));
	}
	let i = e.delta.length, a = 0;
	for (let t = 0; t < i; t++) {
		let n = r[e.pairs[2 * t]] - r[e.pairs[2 * t + 1]], i = e.delta[t], o = -((n + i) ** 2) / (J * J), s = -((n - i) ** 2) / (J * J);
		a += Math.max(o, s) + Math.log1p(Math.exp(-Math.abs(o - s)));
	}
	let o = 0;
	for (let e of t) o += (e / 100) ** 2;
	return (i > 0 ? a / i : 0) - ae * o;
}
function de(e, t) {
	let n = le(e, t), r = [
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	], i = ue(n, r);
	for (let e = 0; e < oe; e++) for (let e = 0; e < 8; e++) {
		let t = r[e];
		for (let a = -100; a <= 100; a += se) {
			if (a === r[e]) continue;
			let o = r.slice();
			o[e] = a;
			let s = ue(n, o);
			(s > i + 1e-12 || Math.abs(s - i) <= 1e-12 && Math.abs(a) < Math.abs(t)) && (i = s, t = a);
		}
		r[e] = t;
	}
	return r;
}
//#endregion
//#region src/runtime.ts
var Y = null;
function fe(e) {
	Y = e;
}
var pe = (e, t) => e.replace(/\{(\w+)\}/g, (e, n) => t?.[n] === void 0 ? e : String(t[n]));
function X() {
	if (!Y) throw Error("[black-and-white] api() called before activate()");
	return Y;
}
function Z(e, t, ...n) {
	return X().react.createElement(e, t, ...n);
}
//#endregion
//#region src/sample.ts
var Q = null;
function me(e, t) {
	let { width: n, height: r } = e;
	if (n < 2 || r < 2) return null;
	let i = Math.min(1, t / Math.max(n, r)), a = Math.max(1, Math.round(n * i)), o = Math.max(1, Math.round(r * i));
	Q ||= new OffscreenCanvas(a, o), Q.width !== a && (Q.width = a), Q.height !== o && (Q.height = o);
	let s = Q.getContext("2d", { willReadFrequently: !0 });
	return s ? (s.drawImage(e, 0, 0, a, o), {
		data: s.getImageData(0, 0, a, o).data,
		width: a,
		height: o
	}) : null;
}
function he(e) {
	return {
		...e,
		[A.convertOn]: 0,
		[A.toneOn]: 0
	};
}
function ge() {
	let e = X();
	return {
		develop: () => e.stores.useDevelopStore.getState(),
		render: (t, n, r) => e.develop.renderPhotoFrame(t, n, r),
		readback: me
	};
}
function _e() {
	let e = X();
	return {
		develop: () => e.stores.useDevelopStore.getState(),
		capture: (t, n) => e.develop.captureFrame(t, { paramBag: n }),
		readback: me
	};
}
async function ve(e, t = _e()) {
	let n = t.develop();
	if (!n.photoId) return null;
	let r = await t.capture(n.previewParams ?? n.params, {
		[A.convertOn]: 0,
		[A.toneOn]: 0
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
async function ye(e, t = ge()) {
	let n = t.develop();
	if (!n.photoId) return null;
	let r = await t.render(n.photoId, n.previewParams ?? n.params, he(n.paramBag));
	if (!r) return null;
	try {
		return t.readback(r, e);
	} finally {
		r.close();
	}
}
//#endregion
//#region src/actions.ts
var be = "Black & White", xe = "Colour";
function Se() {
	return X().navigation.current() === "develop";
}
function Ce() {
	return {
		develop: X().stores.useDevelopStore,
		inDevelop: Se
	};
}
function we(e = Ce()) {
	if (!e.inDevelop()) return;
	let t = e.develop.getState();
	if (!t.photoId) return;
	let n = !R(t.paramBag);
	t.setDynParams(P(n)), t.commitEdit(n ? be : xe, { detail: n ? "On" : "Off" });
}
function Te() {
	let e = X(), t = e.stores.useCatalogStore, n = (e) => t.getState().photos.find((t) => t.id === e);
	return {
		develop: e.stores.useDevelopStore,
		asShot: (e) => n(e)?.exif.colorTemperature,
		restoreId: t.getState().activePhotoId ?? e.stores.useDevelopStore.getState().photoId,
		inDevelop: Se,
		photoName: (e) => n(e)?.filename ?? e,
		warn: (t) => {
			e.ui.notify({
				message: t,
				tone: "warning"
			});
		},
		yieldToUi: () => new Promise((e) => setTimeout(e, 0)),
		t: (t, n) => e.i18n.t(t, n)
	};
}
var Ee = !1;
async function De(e, t, n) {
	let r = [], i = [], a = n.t ?? pe;
	if (Ee) return n.warn(a("A conversion is already running.")), {
		converted: r,
		failed: i
	};
	Ee = !0;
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
					a = c, R(e.paramBag) !== t && (e.setDynParams(P(t)), await e.commitEdit(t ? be : xe, { detail: t ? "On" : "Off" }), r.push(c));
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
		Ee = !1;
	}
	return i.length > 0 && n.warn(a("{count} photo(s) couldn't be converted: {names}", {
		count: i.length,
		names: i.map((e) => n.photoName(e)).join(", ")
	})), {
		converted: r,
		failed: i
	};
}
var Oe = (e, t = pe) => (n) => n.length > 1 ? t(`${e} ({count})`, { count: n.length }) : t(e);
function ke() {
	return {
		develop: X().stores.useDevelopStore,
		render: () => ye(64)
	};
}
async function Ae(e = ke()) {
	let t = e.develop.getState().photoId;
	if (!t) return !1;
	let n;
	try {
		n = await e.render();
	} catch {
		return !1;
	}
	if (!n) return !1;
	let i = e.develop.getState();
	if (i.photoId !== t) return !1;
	let a = de(n, N(i.paramBag));
	return i.setDynParams(F({ bands: a })), await i.commitEdit("Black & White Auto", { detail: r.map((e, t) => `${e} ${a[t]}`).join(" · ") }), !0;
}
//#endregion
//#region src/prefs.ts
var je = "balanceDirection", Me = "shadows", Ne = "mixView", Pe = "full", Fe = {
	title: "Black & White",
	keywords: [
		"split toning",
		"balance",
		"toning",
		"mix",
		"colour mix"
	],
	fields: [{
		key: Ne,
		label: "Mix layout",
		hint: "Full shows a slider for each of the eight colours; Simple shows a row of colour swatches and one Weight slider, in stops, for the colour picked. Both edit the same mix.",
		type: "select",
		default: Pe,
		options: [{
			value: "full",
			label: "Full"
		}, {
			value: "simple",
			label: "Simple"
		}]
	}, {
		key: je,
		label: "Split-toning Balance",
		hint: "Which colour moving Balance to the right spreads across more of the tones. Only the slider's direction changes; edits keep their look.",
		type: "select",
		default: Me,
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
function Le(e) {
	return e === "full" || e === "simple" ? e : null;
}
function Re() {
	return Le(X().settings.get("mixView", "full")) ?? "full";
}
function ze() {
	return Ie(X().settings.get("balanceDirection", "shadows")) ?? "shadows";
}
function Be(e) {
	return e === "shadows" ? "Right spreads the Shadows colour into lighter tones; left spreads the Highlights colour into darker tones" : "Right spreads the Highlights colour into darker tones; left spreads the Shadows colour into lighter tones";
}
//#endregion
//#region src/store.ts
var Ve = null;
function He() {
	Ve = X().stores.create((e) => ({
		target: !1,
		auto: "idle",
		balanceDirection: Me,
		mixViewPref: Pe,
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
	if (!Ve) throw Error("[black-and-white] store() called before activate()");
	return Ve;
}
//#endregion
//#region src/Panel.ts
var Ue = () => X().ui.gradients.hue({ stops: 7 });
function We(e, t = pe) {
	let [n, r, i] = K(e);
	return t("Normalized: R {r} · G {g} · B {b}", {
		r: n.toFixed(2),
		g: r.toFixed(2),
		b: i.toFixed(2)
	});
}
async function Ge(e = Ae) {
	$().getState().setAuto("busy");
	let t = !1;
	try {
		t = await e();
	} catch (e) {
		console.warn("[black-and-white] Auto failed:", e);
	} finally {
		$().getState().setAuto("idle");
	}
	t || X().ui.notify({
		message: X().i18n.t("Auto couldn't read the photo"),
		tone: "warning"
	});
}
function Ke() {
	let { Slider: e, AutoButton: a, PickerIcon: o } = X().components, { Button: s, Select: l, SegmentedControl: u, Section: d, Row: f, Stack: p, ColourField: m, ColourSwatches: h } = X().ui, g = X().develop.useParamScope(), _ = X().i18n.useT(), v = g.maskId !== null, y = X().stores.useDevelopStore((e) => e.photoId), b = $()((e) => e.target), x = $()((e) => e.auto), S = $()((e) => e.balanceDirection), C = $()((e) => e.mixViewPick ?? e.mixViewPref), w = $()((e) => e.mixColour), T = N(g.getParams()), E = () => N(g.getParams()), D = (e) => g.setParams(e), O = (e, t) => g.commit(`Black & White ${e}`, t ? { detail: t } : void 0), k = (t, n, r, i, { track: a, history: o = t.toLowerCase(), title: s, reversed: c = !1 } = {}) => {
		let l = (e) => (c ? -e : e) || 0;
		return Z(e, {
			key: n,
			label: _(t),
			value: l(T[n]),
			min: r,
			max: i,
			step: 1,
			defaultValue: l(ee[n]),
			trackBackground: a,
			title: s,
			onChange: (e) => D(I(n, l(e))),
			onCommit: () => O(o)
		});
	}, A = (e, t, n) => n && Z("div", {
		key: e,
		role: "group",
		"aria-label": _(t)
	}, n), j = { paramBag: P(!1) }, M = (e, t, n) => Z(m, {
		key: `colour-${t}`,
		label: _(e),
		hue: T[t],
		...n ? { saturation: T[n] } : {},
		pick: j,
		title: _(n ? `Choose the ${e.toLowerCase()} colour, or pick it from the photo` : "Choose the colour to keep, or pick it from the photo"),
		onChange: (e) => D({
			...I(t, e.hue),
			...n && e.saturation !== void 0 ? I(n, e.saturation) : {}
		}),
		onCommit: () => {
			let r = E();
			n ? O(`${e.toLowerCase()} colour`, `Hue ${r[t]}° · Saturation ${r[n]}`) : O("hue");
		}
	}), L = (e, t, n, r) => {
		let i = t.toLowerCase();
		return A(e, t, Z(p, { gap: 2 }, M(t, n, r), k("Hue", n, 0, 360, {
			track: Ue(),
			history: `${i} hue`
		}), k("Saturation", r, 0, 100, { history: `${i} saturation` })));
	}, R = (e, t) => {
		let n = [...E().bands];
		n[e] = t, D(F({ bands: n }));
	}, te = (t, n) => Z(e, {
		key: `band${n}`,
		label: _(t),
		value: T.bands[n],
		min: -100,
		max: 100,
		step: 1,
		defaultValue: 0,
		onChange: (e) => R(n, e),
		onCommit: () => O(`${t.toLowerCase()} mix`)
	}), z = (e) => Math.round(T.bands[e] * 2) / 100 || 0, ne = Z(h, {
		key: "swatches",
		ariaLabel: _("Colour"),
		items: r.map((e, t) => ({
			id: String(t),
			label: _(e),
			colour: i[t]
		})),
		value: String(w),
		onChange: (e) => $().getState().setMixColour(Number(e))
	}), B = Z(e, {
		key: "weight",
		label: _("Weight (EV)"),
		ariaLabel: _("{colour} weight", { colour: _(r[w]) }),
		title: _("How many stops this colour lightens (positive) or darkens (negative) in grey, at full saturation"),
		value: z(w),
		min: -2,
		max: 2,
		step: 2 / 100,
		defaultValue: 0,
		onChange: (e) => R(w, Math.round(e / 2 * 100) || 0),
		onCommit: () => O(`${r[w].toLowerCase()} mix`)
	}), V = [{
		value: "full",
		label: _("Full"),
		title: _("A slider for each of the eight colours")
	}, {
		value: "simple",
		label: _("Simple"),
		title: _("Pick a colour, then set its weight in stops")
	}], H = Z("div", {
		role: "group",
		"aria-label": _("Mix layout")
	}, Z(u, {
		size: "sm",
		value: C,
		options: V,
		onChange: (e) => {
			let t = V.find((t) => t.value === e);
			t && $().getState().pickMixView(t.value);
		}
	})), U = (e, t, n, r) => Z(l, {
		key: t,
		value: String(T[t]),
		ariaLabel: _(e),
		title: _(n),
		options: r.map((e, t) => ({
			value: String(t),
			label: _(e.label)
		})),
		onChange: (n) => {
			let i = Number(n);
			i !== E()[t] && (D(I(t, i)), O(e.toLowerCase(), r[i]?.label ?? n));
		}
	}), W = v ? void 0 : { padding: 12 }, G = T.response === 6, K = G ? We(T, _) : void 0, q = v ? null : Z(f, {
		key: "tools",
		justify: "space-between",
		align: "flex-start"
	}, Z(s, {
		size: "sm",
		active: b,
		"aria-pressed": b,
		disabled: !y,
		title: _("Drag up or down over a colour in the photo to lighten or darken it (Esc ends)"),
		onClick: () => $().getState().setTarget(!b)
	}, Z(o, {}), _("Target")), Z(a, {
		disabled: !y || x === "busy",
		title: _("Set the eight colours so the photo's colour contrast survives in grey"),
		onClick: () => void Ge()
	}));
	return Z(p, {
		gap: 6,
		style: W
	}, Z(d, {
		key: "response",
		title: _("Response")
	}, Z(p, { gap: 4 }, U("Response", "response", "How the film turns each colour into grey", t), G ? A("weights", "Custom response", Z(p, { gap: 2 }, k("Red", "mixR", -200, 200, { title: K }), k("Green", "mixG", -200, 200, { title: K }), k("Blue", "mixB", -200, 200, { title: K }))) : null)), Z(d, {
		key: "filter",
		title: _("Filter")
	}, Z(p, { gap: 4 }, U("Filter", "filterType", "A coloured filter over the lens: it lightens its own colour and darkens the opposite", n), T.filterType === 0 ? null : A("strength", "Filter", k("Strength", "filterStrength", 0, 100, { history: "filter strength" })))), Z(d, {
		key: "mix",
		title: _("Mix"),
		right: H
	}, Z(p, { gap: 4 }, q, C === "simple" ? Z(p, { gap: 4 }, ne, A("bands", "Mix", B)) : A("bands", "Mix", Z(p, { gap: 2 }, ...r.map((e, t) => te(e, t)))))), Z(d, {
		key: "keep",
		title: _("Selective colour")
	}, A("keep", "Selective colour", Z(p, { gap: 2 }, M("Colour", "keepHue"), k("Hue", "keepHue", 0, 360, { track: Ue() }), k("Range", "keepRange", 5, 90), k("Amount", "keepAmount", 0, 100)))), Z(d, {
		key: "toning",
		title: _("Toning")
	}, Z(p, { gap: 4 }, U("Toner", "toner", "A toner recipe that tints the print by tone", c), T.toner === 0 ? null : A("strength", "Toner", k("Strength", "tonerStrength", 0, 100, { history: "toner strength" })), L("hi", "Highlights", "hiHue", "hiSat"), L("sh", "Shadows", "shHue", "shSat"), k("Balance", "balance", -100, 100, {
		title: _(Be(S)),
		reversed: S === "highlights"
	}), L("paper", "Paper", "paperHue", "paperSat"))));
}
//#endregion
//#region src/glsl.ts
var qe = "float bwHue(vec3 e) {\n  float mx = max(e.r, max(e.g, e.b));\n  float d = mx - min(e.r, min(e.g, e.b));\n  if (d < 1e-6) return 0.0;\n  float h;\n  if (e.r >= e.g && e.r >= e.b) h = mod((e.g - e.b) / d, 6.0);\n  else if (e.g >= e.b) h = (e.b - e.r) / d + 2.0;\n  else h = (e.r - e.g) / d + 4.0;\n  return h * 60.0;\n}", Je = "vec2 bwHueChroma(vec3 rgb) {\n  float m = max(rgb.r, max(rgb.g, rgb.b));\n  if (m <= 1e-6) return vec2(0.0);\n  vec3 e = linearToSrgb(max(rgb, vec3(0.0)) / m);\n  float sat = 1.0 - min(e.r, min(e.g, e.b));\n  return vec2(bwHue(e), smoothstep(0.0, 0.5, sat));\n}", Ye = "float bwBandWeight(float hue, float centre, float dPrev, float dNext) {\n  float d = mod(hue - centre + 540.0, 360.0) - 180.0;\n  float t;\n  if (d <= 0.0) {\n    if (d <= -dPrev) return 0.0;\n    t = (d + dPrev) / dPrev;\n  } else {\n    if (d >= dNext) return 0.0;\n    t = 1.0 - d / dNext;\n  }\n  return t * t * (3.0 - 2.0 * t);\n}", Xe = [
	"lo.x",
	"lo.y",
	"lo.z",
	"lo.w",
	"hi.x",
	"hi.y",
	"hi.z",
	"hi.w"
];
function Ze() {
	return `float bwMixAmount(float hue, vec4 lo, vec4 hi) {
  float a = 0.0;
${Xe.map((e, t) => `  a += (${e} / 100.0) * bwBandWeight(hue, ${f(a[t])}, ${f(o[t])}, ${f(s[t])});`).join("\n")}
  return a;
}`;
}
var Qe = "float bwHueWindow(float hue, float centre, float halfWidth) {\n  float d = abs(mod(hue - centre + 540.0, 360.0) - 180.0);\n  if (d >= halfWidth) return 0.0;\n  float t = 1.0 - d / halfWidth;\n  return t * t * (3.0 - 2.0 * t);\n}";
function $e() {
	return `vec3 bwResponse(int id, vec3 custom) {
${t.flatMap((e, t) => e.weights ? [`  if (id == ${t}) return ${p(e.weights)};`] : []).join("\n")}
  if (id == 6) return custom;
  return ${p(e)};
}`;
}
function et() {
	return `vec3 bwFilter(int id) {
${n.slice(1).map((e, t) => `  if (id == ${t + 1}) return ${p(e.transmission)};`).join("\n")}
  return vec3(1.0);
}`;
}
var tt = `vec3 bwWeights(int responseId, vec3 custom, int filterId, float strength) {
  float s = clamp(strength / 100.0, 0.0, 1.0);
  vec3 v = bwResponse(responseId, custom) * (vec3(1.0) + (bwFilter(filterId) - vec3(1.0)) * s);
  return v / max(v.r + v.g + v.b, ${f(d)});
}`, nt = [
	qe,
	Je,
	Ye,
	Ze(),
	Qe,
	$e(),
	et(),
	tt
].join("\n\n"), rt = `if (on > 0.5) {
  vec3 bwW = bwWeights(response, vec3(mixR, mixG, mixB) / 100.0, filterType, filterStrength);
  vec2 bwHc = bwHueChroma(lin);
  float bwY = max(dot(bwW, lin), 0.0);
  bwY *= exp2(${f(2)} * bwHc.y * bwMixAmount(bwHc.x, vec4(band0, band1, band2, band3), vec4(band4, band5, band6, band7)));
  float bwKeep = clamp(keepAmount / 100.0, 0.0, 1.0) * bwHueWindow(bwHc.x, keepHue, keepRange) * bwHc.y;
  float bwL = luma(lin);
  vec3 bwColoured = bwL > 1e-6 ? lin * (bwY / bwL) : vec3(bwY);
  lin = vec3(bwY) * (1.0 - bwKeep) + bwColoured * bwKeep;
}`, it = "vec3 bwHueRgb(float hue) {\n  return clamp(abs(mod(hue / 60.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);\n}", at = "vec3 bwTintDir(float hue) {\n  vec3 h = bwHueRgb(hue);\n  vec3 d = h - vec3(luma(h));\n  return d / max(abs(d.r), max(abs(d.g), abs(d.b)));\n}";
function ot() {
	return `vec2 bwTonerNode(int id, int k) {
${c.slice(1).map((e, t) => {
		let [n, r, i, a] = e.nodes.map(([e, t]) => `vec2(${f(e)}, ${f(t)})`);
		return `  if (id == ${t + 1}) { if (k == 0) return ${n}; if (k == 1) return ${r}; if (k == 2) return ${i}; return ${a}; }`;
	}).join("\n")}
  return vec2(0.0);
}`;
}
var st = `vec3 bwRecipeTint(int id, float lum) {
  float x = clamp(lum, 0.0, 1.0) * 3.0;
  int k = int(min(floor(x), 2.0));
  float f = x - float(k);
  vec2 a = bwTonerNode(id, k);
  vec2 b = bwTonerNode(id, k + 1);
  vec3 ta = bwTintDir(a.x) * (a.y * ${f(l)});
  vec3 tb = bwTintDir(b.x) * (b.y * ${f(l)});
  return ta * (1.0 - f) + tb * f;
}`, ct = [
	it,
	at,
	ot(),
	st,
	"float bwGamutAlpha(vec3 base, vec3 tint) {\n  float a = 1.0;\n  for (int i = 0; i < 3; i++) {\n    if (tint[i] > 0.0) a = min(a, (1.0 - base[i]) / tint[i]);\n    else if (tint[i] < 0.0) a = min(a, base[i] / -tint[i]);\n  }\n  return max(a, 0.0);\n}"
].join("\n\n"), lt = `if (on > 0.5 && (${D.map((e) => `${e.key} != ${e.type === "int" ? "0" : f(0)}`).join(" || ")})) {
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
function ut(e) {
	return O.filter((t) => t.stage === e).map((e) => ({
		key: e.key,
		glslType: e.type,
		default: e.def,
		range: {
			min: e.min,
			max: e.max,
			step: 1
		},
		label: e.label,
		...e.display ? { display: e.display } : {}
	}));
}
function dt() {
	return {
		id: h,
		name: "Black & White",
		phase: "scene-linear",
		priority: 900,
		glsl: rt,
		helpers: nt,
		uniforms: ut("convert"),
		presetScope: "global",
		dormantWhen: { on: 0 },
		mask: { maskable: !0 }
	};
}
function ft() {
	return {
		id: g,
		name: "Black & White toning",
		phase: "display-adjust",
		priority: 100,
		glsl: lt,
		helpers: ct,
		uniforms: ut("tone"),
		presetScope: "global",
		dormantWhen: { on: 0 },
		space: { encoding: "perceptual" },
		mask: { maskable: !0 }
	};
}
function pt() {
	return [dt(), ft()];
}
//#endregion
//#region src/target.ts
var mt = .5;
function ht(e, t) {
	if (!e || !t) return null;
	let n = ie(e, t.x, t.y);
	return n ? W(n) : null;
}
function gt(e, t, n) {
	return t.chroma < .05 ? [...e] : e.map((e, r) => Math.max(-100, Math.min(100, e - n * mt * G(t.hue, r) * t.chroma)));
}
var _t = "Black & White target";
function vt(e, t, n) {
	if (!e || e.width <= 0 || e.height <= 0) return null;
	let r = ht(e.sample, {
		x: t.x / e.width,
		y: t.y / e.height
	});
	return !r || r.chroma < .05 ? null : {
		at: r,
		scale: n && n.h > 0 ? n.h / e.height : 1
	};
}
function yt(e) {
	let t = null, n = null, r = (t) => {
		t.read && t.last !== null && (t.moved = !0, e.write(gt(t.start, t.read.at, (t.last - t.y) * t.read.scale)));
	}, i = (t) => {
		t.moved && e.commit(_t);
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
var bt = null;
function xt() {
	let e = X().stores.useDevelopStore;
	return {
		bands: () => [...N(e.getState().paramBag).bands],
		sample: async (e) => vt(await ve(256), e, bt),
		write: (t) => e.getState().setDynParams(F({ bands: t })),
		commit: (t) => void e.getState().commitEdit(t)
	};
}
function St(e = xt()) {
	let t = yt(e);
	return $().subscribe((e, n) => {
		e.target !== n.target && (e.target ? X().develop.setPickDrag(t) : (t.end(), X().develop.setPickDrag(null)));
	});
}
function Ct() {
	let { useEffect: e } = X().react, t = $()((e) => e.target), n = R(X().stores.useDevelopStore((e) => e.paramBag)), r = X().develop.usePickDragHeld(), { rect: i } = X().develop.useDevelopOverlay();
	return e(() => {
		bt = i;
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
var wt = null, Tt = null, Et = null;
function Dt() {
	let e = X().stores.useDevelopStore.getState();
	e.setDynParams(L()), e.commitEdit("Black & White reset", { detail: "All settings" });
}
function Ot(e) {
	fe(e), He();
	for (let t of pt()) e.registerProcessingStage(t);
	e.registerPanel({
		id: _,
		title: "Black & White",
		component: Ke,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 12,
			width: 280
		},
		modules: ["develop"],
		onReset: Dt,
		switch: {
			param: A.convertOn,
			patch: (e) => ({ [A.toneOn]: +!!e })
		},
		mask: {
			component: Ke,
			owns: O.map(k)
		}
	}), e.registerSettings(Fe), $().getState().setBalanceDirection(ze()), $().getState().setMixViewPref(Re()), Et = e.settings.onChange((e, t) => {
		let n = e === "balanceDirection" ? Ie(t) : null;
		n && $().getState().setBalanceDirection(n);
		let r = e === "mixView" ? Le(t) : null;
		r && $().getState().setMixViewPref(r);
	}), e.registerSlot({
		id: v,
		slot: "develop-canvas-overlay",
		component: Ct,
		order: 60
	}), Tt = St(), e.registerKeybinding({
		id: y,
		label: "Toggle Black & White",
		category: "Develop",
		defaultCombo: "V",
		handler: () => we()
	}), e.registerGridMenuItem({
		id: `${m}.to-bw`,
		label: Oe("Convert to Black & White", (t, n) => e.i18n.t(t, n)),
		onClick: (e) => void De(e, !0, Te())
	}), e.registerGridMenuItem({
		id: `${m}.to-colour`,
		label: Oe("Convert to Colour", (t, n) => e.i18n.t(t, n)),
		onClick: (e) => void De(e, !1, Te())
	}), wt = e.stores.useDevelopStore.subscribe((e, t) => {
		if (e.paramBag === t.paramBag) return;
		let n = te(e.paramBag);
		n && e.setDynParams(n);
	});
}
function kt() {
	wt?.(), wt = null, Et?.(), Et = null;
	try {
		$().getState().setTarget(!1), Tt?.(), Tt = null;
		let e = X();
		for (let t of pt()) e.unregisterProcessingStage(t.id);
		e.unregisterSlot(v);
	} catch {}
}
//#endregion
export { Ot as activate, kt as deactivate };

//# sourceMappingURL=index.js.map