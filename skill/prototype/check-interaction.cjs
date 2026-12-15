const assert = require("node:assert/strict");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  try {
    const url = process.argv[2] || require("node:url").pathToFileURL(__dirname + "/map.html").href;
    const page = await browser.newPage();
    await page.goto(url);
    await page.locator('nav [data-v="map"]').focus();
    await page.keyboard.press("Tab");
    assert(await page.locator("nav :focus").count(), "tab reaches the next view");
    await page.locator('nav [data-v="sources"]').focus();
    await page.keyboard.press("Tab");
    const focused = page.locator("#map circle:focus");
    assert.equal(await focused.count(), 1);
    const title = await focused.getAttribute("aria-label");
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#card h2").textContent(), title);
    assert.equal(await page.locator("#card .x:focus").count(), 1);
    await page.keyboard.press("Escape");
    assert.equal(await focused.getAttribute("aria-label"), title);
    const mobile = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
    await mobile.goto(url);
    await mobile.locator("#topics .topic").nth(1).tap();
    const point = mobile.locator("#map circle:not(.dim)").first();
    await point.tap({force: true});
    await mobile.locator("#card.on .x").tap();
    assert.equal(await mobile.locator("#card.on").count(), 0);
    await point.tap({force: true});
    await mobile.locator('nav [data-v="claims"]').tap();
    assert.equal(await mobile.locator("#card.on").count(), 0, "map card covers Claims after switching views");
    await mobile.locator("#v-claims summary").first().tap();
    await mobile.locator('nav [data-v="sources"]').tap();
    const filtered = await mobile.locator("#tbl tbody tr").count();
    await mobile.locator("#fclear").tap();
    assert(filtered > 0 && filtered < await mobile.locator("#tbl tbody tr").count());
    await mobile.locator('nav [data-v="map"]').tap();
    assert.equal(await mobile.locator("#map circle.dim").count(), 0);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
