import {test,expect} from '@playwright/test';
import path from 'node:path';
async function projectDetails(page){
  await page.getByLabel('Project name',{exact:true}).fill('Launch verification project');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.getByLabel('What would you like to build?',{exact:true}).fill('A synthetic website launch check to verify the customer request journey and secure database persistence.');
  await page.getByRole('combobox',{name:'Rough timeline',exact:true}).selectOption('flexible');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.getByLabel('Your name',{exact:true}).fill('Cyventura local QA');
  await page.getByLabel('Email address',{exact:true}).fill('local-qa@example.com');
  await page.getByRole('checkbox').check();
}
test('all services preselect the right option and privacy is available',async({page})=>{
  await page.goto('/');
  const links=page.locator('.service-row');await expect(links).toHaveCount(5);
  await page.getByRole('link',{name:'Request local systems',exact:true}).click();
  await expect(page.getByRole('radio',{name:/Local system/})).toBeChecked();
  await page.getByRole('link',{name:'Back to home',exact:true}).click();
  await page.getByRole('link',{name:'Privacy',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Where requests are stored'})).toBeVisible();
});
test('real Cloudflare Worker and local D1 save a complete request',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/request?service=mobile-app');
  await expect(page.getByRole('radio',{name:/Mobile application/})).toBeChecked();await projectDetails(page);
  const responsePromise=page.waitForResponse(r=>r.url().endsWith('/api/requests')&&r.request().method()==='POST');
  await page.getByRole('button',{name:'Send project request',exact:true}).click();const response=await responsePromise;expect(response.status()).toBe(201);
  await expect(page.getByRole('heading',{name:'Your idea is in.'})).toBeVisible();await expect(page.locator('.reference')).toHaveText(/^CYV-[A-F0-9]{12}$/);expect(errors).toEqual([]);
});
test('validation keeps the current step and back navigation preserves the draft',async({page})=>{
  await page.goto('/request');await page.getByRole('button',{name:'Continue',exact:true}).click();await expect(page.getByText('Step 1 of 3 · Your project')).toBeVisible();
  await page.getByLabel('Project name',{exact:true}).fill('<img src=x onerror=alert(1)>');await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.getByLabel('What would you like to build?',{exact:true}).fill('A meaningful custom software description with enough detail to start discussing a project.');await page.getByRole('button',{name:'Continue',exact:true}).click();
  await expect(page.locator('.request-summary')).toContainText('<img src=x onerror=alert(1)>');await expect(page.locator('img')).toHaveCount(0);
  await page.getByRole('button',{name:'Back',exact:true}).click();await expect(page.getByLabel('What would you like to build?',{exact:true})).toHaveValue(/meaningful custom software/);
});
test('server failure keeps contact details and permits retry',async({page})=>{
  await page.goto('/request');await projectDetails(page);await page.route('**/api/requests',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Temporarily unavailable. Please try again.'})}));
  await page.getByRole('button',{name:'Send project request',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Temporarily unavailable');await expect(page.getByLabel('Email address',{exact:true})).toHaveValue('local-qa@example.com');await expect(page.getByRole('button',{name:'Send project request',exact:true})).toBeEnabled();
});
test('responsive home and request screenshots have no overflow or script errors',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await expect(page.locator('.hero-visual img')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:path.resolve('docs',`${info.project.name}-home.png`),fullPage:true});
  await page.goto('/request');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:path.resolve('docs',`${info.project.name}-request.png`),fullPage:true});expect(errors).toEqual([]);
});
