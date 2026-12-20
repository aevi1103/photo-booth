import { readdir } from "node:fs/promises";
import { expect, test } from "./fixtures";

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		if (localStorage.getItem("photo-booth-preferences")) return;
		localStorage.setItem(
			"photo-booth-preferences",
			JSON.stringify({ state: { autoCapture: false }, version: 0 }),
		);
	});
});

for (const viewport of [
	{ width: 1280, height: 800 },
	{ width: 390, height: 844 },
	{ width: 844, height: 390 },
]) {
	test(`bundled frame gallery selects No frame and switches at ${viewport.width}px`, async ({
		page,
	}) => {
		const files = (await readdir("public/frames"))
			.filter((name) => /\.(png|webp)$/i.test(name))
			.sort((a, b) => a.localeCompare(b));
		await page.setViewportSize(viewport);
		await page.goto("/");
		const picker = page.getByRole("region", { name: "Choose a frame" });
		const frames = picker.getByRole("button");
		await expect(frames).toHaveCount(files.length + 1);
		await expect(frames.first()).toHaveAccessibleName("No frame");
		await expect(frames.first()).toHaveAttribute("aria-pressed", "true");
		for (const [index, file] of files.entries()) {
			await expect(frames.nth(index + 1).locator("img")).toHaveAttribute(
				"src",
				`/frames/${encodeURIComponent(file)}`,
			);
		}
		const capture = page.getByRole("button", { name: "Capture", exact: true });
		await picker.scrollIntoViewIfNeeded();
		const pickerBox = await picker.boundingBox();
		const captureBox = await capture.boundingBox();
		if (!pickerBox || !captureBox)
			throw new Error("Booth controls are missing.");
		if (viewport.width >= 801 && viewport.height >= 600) {
			// Desktop: frames sit in a column to the left of the preview.
			const previewBox = await page.locator(".preview").boundingBox();
			if (!previewBox) throw new Error("Preview is missing.");
			expect(pickerBox.x + pickerBox.width).toBeLessThanOrEqual(previewBox.x);
		} else {
			expect(pickerBox.y).toBeGreaterThan(captureBox.y + captureBox.height);
		}
		await frames.nth(1).click();
		await expect(frames.nth(1)).toHaveAttribute("aria-pressed", "true");
		await expect(frames.first()).toHaveAttribute("aria-pressed", "false");
		await frames.nth(1).click();
		await expect(frames.nth(1)).toHaveAttribute("aria-pressed", "true");
		await frames.nth(1).focus();
		await page.keyboard.press("ArrowLeft");
		await expect(frames.first()).toBeFocused();
		await page.keyboard.press("Space");
		await expect(frames.first()).toHaveAttribute("aria-pressed", "true");
		await expect(capture).toHaveText("Capture");
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
		await frames.nth(1).click();
		await page.reload();
		await expect(frames.first()).toHaveAttribute("aria-pressed", "true");
	});
}

test("retrying the backdrop list does not overwrite a guest's frame selection", async ({
	page,
}) => {
	let fail = true;
	await page.route("**/api/backdrops", (route) =>
		fail
			? route.fulfill({ status: 503, json: { error: "Backdrops unavailable" } })
			: route.fulfill({
					json: {
						backdrops: [
							{
								name: "Uploaded default",
								url: "/frames/photo-frame-single.png",
								isDefault: true,
							},
							{
								name: "Another frame",
								url: "/frames/photo-frame-single.png?another",
							},
						],
					},
				}),
	);
	await page.goto("/");
	const picker = page.getByRole("region", { name: "Choose a frame" });
	const selected = picker.getByRole("button", {
		name: "photo frame",
		exact: true,
	});
	await selected.click();
	await expect(
		page.getByRole("button", { name: "Retry backdrops" }),
	).toBeVisible();
	fail = false;
	await page.getByRole("button", { name: "Retry backdrops" }).click();
	await expect(
		picker.getByRole("button", { name: "Another frame" }),
	).toBeVisible();
	await expect(selected).toHaveAttribute("aria-pressed", "true");
});

for (const { name, shots } of [
	{ name: "photo frame single", shots: 1 },
	{ name: "photo frame", shots: 3 },
]) {
	test(`selecting ${name} captures its ${shots} openings and locks selection through review`, async ({
		page,
	}) => {
		test.setTimeout(45_000);
		await page.goto("/");
		const picker = page.getByRole("region", { name: "Choose a frame" });
		const frame = picker.getByRole("button", { name, exact: true });
		await frame.click();
		await page.getByRole("button", { name: "Connect", exact: true }).click();
		const capture = page.getByRole("button", { name: "Capture", exact: true });
		await expect(capture).toBeEnabled();
		await capture.click();
		for (const option of await picker.getByRole("button").all())
			await expect(option).toBeDisabled();
		if (shots > 1) {
			for (let shot = 1; shot <= shots; shot++) {
				await expect(page.getByText(`Photo ${shot} of ${shots}`)).toBeVisible({
					timeout: 15_000,
				});
			}
		}
		await expect(page.getByRole("button", { name: "Save photo" })).toBeVisible({
			timeout: 15_000,
		});
		await expect(frame).toHaveAttribute("aria-pressed", "true");
		for (const option of await picker.getByRole("button").all())
			await expect(option).toBeDisabled();
	});
}
