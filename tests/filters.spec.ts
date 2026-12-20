import { expect, test } from "@playwright/test";
import { FILTERS, getFilter } from "../lib/filters";

const apply = (rows: readonly number[], rgb: number[]) =>
	[0, 1, 2].map(
		(row) =>
			rows[row * 4] * rgb[0] +
			rows[row * 4 + 1] * rgb[1] +
			rows[row * 4 + 2] * rgb[2] +
			rows[row * 4 + 3],
	);

test("filter presets map colors as intended", () => {
	expect(apply(getFilter("none").rows, [0.2, 0.5, 0.9])).toEqual([
		0.2, 0.5, 0.9,
	]);
	const [r, g, b] = apply(getFilter("mono").rows, [0.8, 0.3, 0.1]);
	expect(r).toBeCloseTo(g);
	expect(g).toBeCloseTo(b);
	// Polaroid lifts blacks and warms the image.
	const black = apply(getFilter("polaroid").rows, [0, 0, 0]);
	expect(black[0]).toBeGreaterThan(0.05);
	const gray = apply(getFilter("polaroid").rows, [0.5, 0.5, 0.5]);
	expect(gray[0]).toBeGreaterThan(gray[2]);
	expect(getFilter("unknown").id).toBe("none");
	for (const filter of FILTERS) expect(filter.rows).toHaveLength(12);
	expect(getFilter("grain").grain).toBeGreaterThan(0);
	// Cinematic: teal shadows, orange highlights.
	const shadow = apply(getFilter("cinematic").rows, [0.1, 0.1, 0.1]);
	expect(shadow[2]).toBeGreaterThan(shadow[0]);
	const highlight = apply(getFilter("cinematic").rows, [0.8, 0.8, 0.8]);
	expect(highlight[0]).toBeGreaterThan(highlight[2]);
	expect(getFilter("none").grain).toBe(0);
});
