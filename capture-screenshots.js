const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 }
  });

  const base = 'http://localhost:5173';
  const out = path.join(__dirname, 'docs', 'screenshots');
  fs.mkdirSync(out, { recursive: true });

  async function openRoute(route) {
    await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1200);
  }

  async function capture(name) {
    await page.screenshot({
      path: path.join(out, name),
      fullPage: true
    });
    console.log('Saved:', name);
  }

  try {
    // 1. Dashboard
    await openRoute('/');
    await capture('01-dashboard.png');

    // 2. Dashboard mobile view
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await capture('02-dashboard-mobile.png');
    await page.setViewportSize({ width: 1440, height: 1000 });

    // 3. Incidents list
    await openRoute('/incidents');
    await capture('03-incidents.png');

    // 4. Incident detail / timeline, if an incident exists
    const incidentLink = page.locator('a[href^="/incidents/"]').first();
    if (await incidentLink.count()) {
      const href = await incidentLink.getAttribute('href');
      if (href && href !== '/incidents') {
        await openRoute(href);
        await capture('04-incident-timeline.png');
      }
    } else {
      console.log('Skipped timeline: no incident detail link found.');
    }

    // 5. Services list
    await openRoute('/services');
    await capture('05-services.png');

    // 6. Services filtered by production environment
    const environment = page.getByRole('combobox', { name: 'Environment' });
    await environment.selectOption('production');
    await page.waitForTimeout(1200);
    await capture('06-services-production-filter.png');

    // 7. Services filtered by status
    await environment.selectOption('');
    await page.getByRole('combobox', { name: 'Status' }).selectOption('degraded');
    await page.waitForTimeout(1200);
    await capture('07-services-status-filter.png');

    // 8. New service form
    await page.getByRole('combobox', { name: 'Status' }).selectOption('');
    await page.getByRole('button', { name: /New service/i }).click();
    await page.waitForTimeout(500);
    await capture('08-new-service-form.png');

    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.waitForTimeout(400);

    // 9. Edit service form, if an editable service exists
    const editButton = page.getByRole('button', { name: 'Edit', exact: true }).first();
    if (await editButton.count()) {
      await editButton.click();
      await page.waitForTimeout(500);
      await capture('09-edit-service-form.png');
    } else {
      console.log('Skipped edit form: no editable service found.');
    }

    console.log('\nScreenshot capture finished.');
    console.log('Folder:', out);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
