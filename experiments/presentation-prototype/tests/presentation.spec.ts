import {test,expect,type Page} from '@playwright/test';

const errors:string[]=[];
test.beforeEach(async({page})=>{
  errors.length=0;
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto('/?test');
  await expect(page.locator('h1')).toBeVisible();
});
test.afterEach(()=>expect(errors).toEqual([]));
async function shot(p:Page,name:string){
  await p.waitForTimeout(650);
  await p.screenshot({path:'test-results/'+name+'.png'});
}
test('garage, settings, controls, dimension selection and responsive title',async({page:p})=>{
  await shot(p,'menu');
  await p.keyboard.press('g');
  await p.locator('[data-car="1"]').click();
  await expect(p.locator('.spec strong')).toHaveText('Apex RS');
  await shot(p,'garage');
  await p.keyboard.press('Escape');
  await p.keyboard.press('s');
  await p.locator('[data-go=weather]').click();
  await p.keyboard.press('Escape');
  await p.reload();
  await p.locator('[data-go=settings]').click();
  await expect(p.locator('[data-go=weather]')).toHaveAttribute('aria-pressed','false');
  await p.keyboard.press('Escape');
  await p.keyboard.press('h');
  await expect(p.locator('.modal')).toContainText('Handbrake');
  await p.keyboard.press('Escape');
  await p.setViewportSize({width:390,height:844});
  await shot(p,'phone');
  await p.locator('nav [data-go=map]').click();
  await expect(p.locator('.region')).toHaveCount(5);
  await p.setViewportSize({width:1440,height:900});
  await p.locator('.regions [data-region=celestial-divide]').click();
  await shot(p,'atlas');
  await p.locator('[data-start]').click();
  await expect(p.locator('.location')).toContainText('Celestial Divide');
});
test('drive, nitro, cockpit, road choice, map pause, resume and exit',async({page:p})=>{
  await p.locator('[data-go=enter]').click();
  await expect(p.locator('#exits button')).toHaveCount(3);
  await p.keyboard.press('1');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.probe().speed>6);
  await p.keyboard.down('Shift');
  await p.waitForFunction(()=>document.querySelector('#nitro').value<93);
  await p.keyboard.up('Shift');
  await shot(p,'drive');
  await p.keyboard.press('c');
  await shot(p,'cockpit');
  await p.keyboard.press('c');
  await p.waitForFunction(()=>window.probe().junctions>=1);
  await expect(p.locator('#leg')).toContainText('JX');
  await p.keyboard.up('w');
  await p.keyboard.press('m');
  const t=await p.evaluate(()=>window.probe().elapsed);
  await p.waitForTimeout(350);
  expect(await p.evaluate(()=>window.probe().elapsed)).toBe(t);
  await p.locator('[data-go=back]').click();
  await p.keyboard.press('Escape');
  await p.locator('[data-go=home]').click();
  await expect(p.locator('h1')).toBeVisible();
});
test('choose a portal and preserve the run on arrival',async({page:p})=>{
  await p.keyboard.press('Enter');
  await p.locator('[data-choice="2"]').click();
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.probe().world==='lost-ages');
  await p.keyboard.up('w');
  await expect(p.locator('.location')).toContainText('Lost Ages');
  expect(await p.evaluate(()=>window.probe().score)).toBeGreaterThan(500);
  await shot(p,'arrival');
});
