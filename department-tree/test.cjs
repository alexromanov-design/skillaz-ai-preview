const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||require('node:url').pathToFileURL(__dirname+'/index.html').href
async function test(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:1180,height:840}})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.on('response',response=>{if(!response.ok())errors.push(response.url())})
    const list=page.locator('.list')
    const branches=page.locator('button[aria-expanded]:visible')
    async function position(x,max=x){
      await page.waitForFunction(([x,max])=>{
        const el=document.querySelector('.list')
        return el.scrollLeft===x && el.scrollWidth-el.clientWidth===max
      },[x,max],{timeout:3000})
      assert(await page.locator('label:visible').evaluateAll(labels=>labels.every(label=>
        Math.abs(label.getBoundingClientRect().right-document.querySelector('.list').getBoundingClientRect().right)<1)))
    }
    async function checkEllipsis(row){
      const size=await row.locator('span').evaluate(el=>({
        height:el.clientHeight,
        text:el.textContent,
        full:el.dataset.full,
        contentHeight:el.scrollHeight,
        line:parseFloat(getComputedStyle(el).lineHeight)
      }))
      assert.equal(size.height,3*size.line)
      const parts=size.text.split('…')
      assert.equal(parts.length,2)
      assert(parts.every(part=>part.trim().length>0))
      assert(size.full.startsWith(parts[0]))
      assert(size.full.endsWith(parts[1].trim()))
      assert.equal(size.height,size.contentHeight)
    }
    await page.goto(base)
    await page.evaluate(()=>document.fonts.ready)
    await checkEllipsis(branches.first())
    await page.locator('article').screenshot({path:'/private/tmp/tree-clamped.png'})
    await position(0)
    const background=()=>branches.first().evaluate(el=>getComputedStyle(el).backgroundColor)
    const initial=await background()
    await branches.first().hover()
    assert.equal(await background(),initial)
    // Верхний отступ строки раскрывает ветку, отступ зоны выбора меняет чекбокс.
    await branches.first().click({position:{x:4,y:3}})
    await position(24)
    assert.equal(await page.locator('input:checked').count(),0)
    await checkEllipsis(branches.first())
    await page.locator('label').first().click({position:{x:3,y:3}})
    assert.equal(await page.locator('input:checked').count(),1)
    assert.equal(await branches.first().getAttribute('aria-expanded'),'true')
    await checkEllipsis(branches.first())
    await page.locator('label').first().click()
    await branches.nth(1).click()
    await position(48)
    await page.screenshot({path:'/private/tmp/department-web.png'})
    await branches.nth(1).click()
    await position(24)
    await branches.first().click()
    await position(0)
    await page.emulateMedia({reducedMotion:'reduce'})
    for(const width of [320,360,390]){
      await page.setViewportSize({width,height:800})
      await page.goto(base+'?level=10')
      await page.evaluate(()=>document.fonts.ready)
      await position(120)
      await checkEllipsis(page.locator('.row:has(input:checked)'))
      if(width===320)await page.locator('article').screenshot({path:'/private/tmp/tree-deep-middle.png'})
      await list.evaluate(el=>el.scrollLeft=0)
      await branches.last().click()
      await position(24,120)
      await branches.last().click()
      await position(0,120)
      await list.evaluate(el=>el.scrollLeft=72)
      const search=page.getByRole('searchbox')
      await search.fill('внутреннего контроля')
      await position(0)
      assert.equal(await page.locator('label:visible').count(),2)
      await page.locator('label').first().click()
      await search.fill('')
      await position(72,120)
      assert.equal(await page.locator('input:checked').count(),2)
      await page.locator('.apply').click()
      await page.locator('.open').click()
      assert.equal(await page.locator('input:checked').count(),2)
      await page.goto(base+'?level=6')
      await position(120)
    }
    assert.deepEqual(errors,[])
    console.log('OK',base)
  }finally{await browser.close()}
}
test()
