import { test } from "./fixtures";
test("shot", async ({ page }) => {
	page.on("console", (m) => m.type() === "error" && console.log(m.text()));
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/");
	await page.waitForTimeout(12000);
	await page.screenshot({ path: process.env.SHOT });
});
