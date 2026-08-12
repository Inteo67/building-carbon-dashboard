/* 验证脚本：启动真实浏览器打开看板，检查图表/筛选/结论是否正常。
 *
 * 运行方式（Windows PowerShell，需先启动本地服务器）：
 *   python -m http.server 8000
 *   $env:NODE_PATH = "$env:LOCALAPPDATA\npm-cache\_npx\<hash>\node_modules"
 *   node scripts/verify_dashboard.cjs
 *
 * 说明：要求本机已通过 npx 使用过 playwright（会在 npm 缓存中留下包），
 * 浏览器复用已安装的 Microsoft Edge，无需额外下载。
 */

const { chromium } = require("playwright");

const BASE = process.env.DASH_BASE || "http://localhost:8000";

(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push("PAGEERROR: " + e.message));

  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "看板截图.png", fullPage: true });

  const report = {
    yearOptions: await page.$$eval("#yearSel option", els => els.map(e => e.value)),
    provinceOptionCount: await page.$$eval("#provSel option", els => els.length),
    chartCanvasCount: await page.$$eval("canvas", els => els.length),
    summary: await page.$eval("#summary", e => e.textContent.trim()),
    chartTitles: await page.$$eval(".chart-card h2", els => els.map(e => e.textContent.trim())),
    findings: await page.$$eval("#findingsList li", els => els.map(e => e.textContent.trim())),
    consoleErrors: errors
  };
  console.log("INITIAL_STATE");
  console.log(JSON.stringify(report, null, 2));

  /* 交互验证：选中“广东”，确认汇总与环形图标题联动更新 */
  await page.selectOption("#provSel", "广东");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "广东筛选效果.png", fullPage: true });
  console.log("AFTER_SELECT_GUANGDONG");
  console.log(JSON.stringify({
    summary: await page.$eval("#summary", e => e.textContent.trim()),
    donutTitle: await page.$eval("#donutTitle", e => e.textContent.trim()),
    barTitle: await page.$eval("#barTitle", e => e.textContent.trim())
  }, null, 2));

  await browser.close();
  if (errors.length) process.exit(2);
})().catch(e => {
  console.error("VERIFY_FAIL", e);
  process.exit(1);
});
