const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')

async function exportPDF() {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'})
  try {
    const page = await browser.newPage({reducedMotion:'reduce'})
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',message=>{if(message.type()==='error') console.error(message.text())})
    // Use the checked-in portrait for a reproducible build without external requests.
    await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/') ? route.continue() : route.abort())
    await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'})
    assert.equal(await page.locator('#rows article').count(),await page.evaluate(()=>career.length))
    const [download] = await Promise.all([
      page.waitForEvent('download',{timeout:15000}),
      page.locator('.pdf').click()
    ])
    assert.ok(download.url().startsWith('blob:'),'Expected a newly generated PDF')
    assert.deepEqual(errors,[])
    const bytes=fs.readFileSync(await download.path())
    assert.equal(bytes.subarray(0,5).toString(),'%PDF-')
    assert.ok(bytes.length>20000)
    fs.writeFileSync('Artem-Dmitrich.pdf',bytes)
  } finally { await browser.close() }
}
exportPDF().catch(error=>{console.error(error);process.exitCode=1})
