import {test,expect} from '@playwright/test';
test('Porsche body, lamp response, suspension, steering, collision and recovery',async({page:p})=>{
  test.setTimeout(110000);
  const errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('/?test');
  await expect(p.locator('.spec strong')).toHaveText('911 Turbo S',{timeout:45000});
  const probe=()=>p.evaluate(()=>window.probe());
  const rig=(await probe()).rig;
  expect(rig.head).toBeGreaterThan(0);expect(rig.tail).toBeGreaterThan(0);
  expect(rig.spin).toEqual([0,0,0,0]);
  async function shot(name:string){
    await p.waitForTimeout(850);
    await p.screenshot({path:'test-results/911-'+name+'.png'});
  }
  await shot('rear');
  await p.keyboard.press('g');
  async function rotate(amount:number){
    await p.mouse.move(790,375);await p.mouse.down();
    await p.mouse.move(790+amount,375,{steps:6});await p.mouse.up();
  }
  await rotate(-72);await shot('side');
  await rotate(-84);await shot('front');
  await p.keyboard.press('l');expect((await probe()).rig.lit).toBe(false);
  await p.keyboard.press('l');
  await p.locator('[data-go=enter]').click();
  await p.waitForSelector('#speed');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.probe().speed>6);
  await shot('chase');
  const active=(await probe()).rig;
  expect(active.spin.every(s=>s!==0)).toBeTruthy();
  expect(active.axle.some((h,i)=>Math.abs(h-rig.axle[i])>.002)).toBeTruthy();
  await p.keyboard.up('w');await p.keyboard.down('s');
  await p.waitForFunction(()=>window.probe().rig.brake);
  await p.screenshot({path:'test-results/911-brake.png'});
  await p.waitForFunction(()=>window.probe().speed< -1);
  await p.keyboard.up('s');
  await p.keyboard.press('f');await p.keyboard.press('r');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.probe().speed>6);
  await p.keyboard.down('a');
  await p.waitForFunction(()=>Math.abs(window.probe().rig.steer[2])>.08);
  const turn=(await probe()).rig.steer;
  expect(turn.slice(0,2)).toEqual([0,0]);expect(turn[2]).toBe(turn[3]);
  await p.waitForFunction(()=>window.probe().crash>0);
  await p.keyboard.up('a');await p.keyboard.up('w');
  await p.keyboard.down('Space');
  await p.waitForFunction(()=>window.probe().rig.brake);
  await p.keyboard.up('Space');await p.keyboard.press('r');
  await expect.poll(async()=>Math.abs((await probe()).speed)).toBeLessThan(1);
  expect(errors).toEqual([]);
});

test('missing Porsche asset keeps the coupe drivable',async({page:p})=>{
  await p.route(/\.glb($|\?)/,route=>route.abort());
  await p.goto('/?test');
  await expect(p.locator('.spec strong')).toHaveText('Vortex GT',{timeout:30000});
  await p.locator('[data-go=enter]').click();
  await p.waitForSelector('#speed');await p.keyboard.down('w');
  await p.waitForFunction(()=>window.probe().speed>2);
  expect(await p.evaluate(()=>window.probe().rig)).toBeNull();
});
