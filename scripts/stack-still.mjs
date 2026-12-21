// Renders home's still stack pictures from the 3D scene, one lit for day and one for night, on a transparent background.
// Run after `npm run build`, with `npm run serve` running: node scripts/stack-still.mjs <out-folder>
// Then encode each PNG with the image recipe in docs/DEVELOPMENT.md (stack-light, stack-dark), adding an 800px WebP.
// The picture is the scene's narrow view, 7 by 9.6 units, which styles.css fits into the canvas's box.
import { createRequire } from "node:module";
import { resolve } from "node:path";

const { chromium } = createRequire(resolve("package.json"))("playwright-core");
const out = process.argv[2];
if (!out) throw new Error("usage: node scripts/stack-still.mjs <out-folder>");
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const theme of ["light", "dark"]) {
  // Narrow view (under 1001px), reduced motion so the scene draws its settled frame, and --z 2 (without its page zoom) so it renders at twice the size.
  const page = await browser.newPage({ viewport: { width: 900, height: 1600 }, deviceScaleFactor: 2, reducedMotion: "reduce", colorScheme: theme });
  page.on("pageerror", (e) => { throw e; });
  await page.goto("http://127.0.0.1:8123/", { waitUntil: "load" });
  await page.addStyleTag({ content: ":root{--z:2}html,body{background:transparent!important}body{zoom:1!important}body>*:not(main),main>*:not(.hero),.hero .txt,.areas,.stage:before,.pic3d img{visibility:hidden}.hero .stage .pic3d{width:700px!important;height:960px!important;margin:0}.stage{display:block!important}" });
  await page.evaluate(() => import(document.querySelector(".stage").dataset.scene));
  await page.waitForFunction(() => document.documentElement.classList.contains("drawn"), null, { timeout: 60000 });
  await page.waitForTimeout(1000);
  const box = await page.locator(".pic3d canvas").boundingBox();
  await page.screenshot({ path: `${out}/stack-${theme}.png`, omitBackground: true, clip: { x: Math.round(box.x), y: Math.round(box.y), width: 700, height: 960 } });
  await page.close();
}
await browser.close();
console.log(`stack-still.mjs: wrote stack-light.png and stack-dark.png to ${out}`);
