// Color looks applied in the compositor shader, so they show live and are baked into the photo.
// Each step maps rgb to M·rgb + t; rows are [m0, m1, m2, t] for red, green, blue.
type Affine = number[];

const identity: Affine = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const luma = [0.2126, 0.7152, 0.0722];

/** Applies `next` after `prev`. */
function then(prev: Affine, next: Affine): Affine {
	const out: Affine = [];
	for (let row = 0; row < 3; row++) {
		const n = next.slice(row * 4, row * 4 + 4);
		for (let col = 0; col < 4; col++) {
			let value = col === 3 ? n[3] : 0;
			for (let k = 0; k < 3; k++) value += n[k] * prev[k * 4 + col];
			out.push(value);
		}
	}
	return out;
}

const saturation = (s: number): Affine =>
	[0, 1, 2].flatMap((row) => [
		...luma.map((weight, col) => (1 - s) * weight + (row === col ? s : 0)),
		0,
	]);
const contrast = (k: number): Affine =>
	[0, 1, 2].flatMap((row) => [
		...[0, 1, 2].map((col) => (row === col ? k : 0)),
		0.5 * (1 - k),
	]);
const tint = (r: number, g: number, b: number): Affine => [
	r,
	0,
	0,
	0,
	0,
	g,
	0,
	0,
	0,
	0,
	b,
	0,
];
const lift = (r: number, g: number, b: number): Affine => [
	1,
	0,
	0,
	r,
	0,
	1,
	0,
	g,
	0,
	0,
	1,
	b,
];
const sepia: Affine = [
	0.393, 0.769, 0.189, 0, 0.349, 0.686, 0.168, 0, 0.272, 0.534, 0.131, 0,
];

const chain = (...steps: Affine[]) => steps.reduce(then, identity);

export const FILTERS = [
	{ id: "none", name: "Original", rows: identity, vignette: 0, grain: 0 },
	{
		id: "vivid",
		name: "Vivid",
		rows: chain(contrast(1.2), saturation(1.35), tint(0.97, 1, 1.06)),
		vignette: 0,
		grain: 0,
	},
	{
		id: "warm",
		name: "Warm",
		rows: chain(saturation(1.15), contrast(1.05), tint(1.08, 1.02, 0.9)),
		vignette: 0.1,
		grain: 0,
	},
	{
		id: "mono",
		name: "Mono",
		rows: chain(saturation(0), contrast(1.15)),
		vignette: 0.2,
		grain: 0,
	},
	{
		id: "vintage",
		name: "Vintage",
		rows: chain(sepia, contrast(0.9), lift(0.04, 0.02, 0)),
		vignette: 0.35,
		grain: 0,
	},
	{
		id: "polaroid",
		name: "Polaroid",
		// Faded blacks, softer contrast and a warm cast.
		rows: chain(
			contrast(0.85),
			saturation(0.85),
			tint(1.05, 1, 0.92),
			lift(0.06, 0.05, 0.04),
		),
		vignette: 0.15,
		grain: 0,
	},
	{
		id: "grain",
		name: "Grain",
		// Film-like: muted color, a little punch, and visible noise.
		rows: chain(saturation(0.8), contrast(1.1), tint(1.02, 1, 0.97)),
		vignette: 0.2,
		grain: 0.12,
	},
	{
		id: "cinematic",
		name: "Cinematic",
		// Teal-orange: the lift tints shadows teal, the tint warms highlights.
		rows: chain(
			contrast(1.15),
			saturation(0.9),
			tint(1.08, 1, 0.88),
			lift(-0.03, 0.01, 0.05),
		),
		vignette: 0.3,
		grain: 0.04,
	},
] as const;

export type FilterId = (typeof FILTERS)[number]["id"];

export function getFilter(id: string) {
	return FILTERS.find((filter) => filter.id === id) ?? FILTERS[0];
}
