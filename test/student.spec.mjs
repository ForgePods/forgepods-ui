import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import db from '../../forgepods-api/dist/config/database/prismaClient.js';
import { deliverOne } from '../../forgepods-api/dist/jobs/recovery-mail.js';

test.afterAll(() => db.$disconnect());

test('public help pages work on a phone', async ({ page }) => {
  await page.setViewportSize({width: 375, height: 760});
  for (const path of ['/privacy', '/terms', '/support']) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('footer a[href="mailto:forgepods@gmail.com"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('verify email, sign in, create a Forge and recover from a failed save', async ({ page }) => {
  const name = 'student_' + randomUUID().slice(0, 8);
  const email = name + '@example.test';
  const password = randomUUID();
  const click = label => page.getByRole('button', {name: label, exact: true}).click();
  const template = await db.template.create({data: {
    name, slug: name, language: 'js', s3_prefix: 'test', workspace_image: 'test',
  }});
  try {
    await page.goto('/signup');
    await page.locator('[name=username]').fill(name);
    await page.locator('[name=email]').fill(email);
    await page.locator('[name=password]').fill(password);
    await click('Create account');
    await expect(page.getByRole('heading', {name:'Check your inbox'})).toBeVisible();
    // Capture the real mail worker link without sending an external email.
    let link;
    await deliverOne(async (recipient, url) => {
      expect(recipient).toBe(email);
      link = url;
    });
    await page.goto(link);
    await click('Verify email');
    await expect(page.getByText('Email verified', {exact:true})).toBeVisible();
    await page.goto('/login');
    await page.locator('[name=email]').fill(email);
    await page.locator('[name=password]').fill(password);
    await click('Log in');
    let profileReads = 0;
    page.on('request', req => {
      if (req.method() === 'GET' && new URL(req.url()).pathname === '/auth/me') profileReads++;
    });
    await page.getByText('Enter Circuit Yard').click();
    await click('Registration');
    await click('Registration desk');
    await page.getByLabel('Forge name').fill('My first Forge');
    await page.locator('select[name=templateId]').selectOption(template.id);
    await click('Register Forge & restore desktop');
    await click('Pocket receipt');
    expect(profileReads).toBe(0);

    // Simulate the worker retaining a volume after an upload failure.
    const forge = await db.forge.findFirstOrThrow({where: {template_id: template.id}});
    await db.forge.update({where: {id: forge.id}, data: {
      status: 'active', workspace: {update: {status: 'error', desired_state: 'stopped'}},
    }});
    await page.reload();
    await click('Station 1: My first Forge');
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('finish saving');
    await expect(page.getByText('Open editor', {exact:true})).toBeDisabled();
    await click('Retry save');
    await expect(page.getByRole('dialog')).toContainText('Saving files');
  } finally {
    await db.user.deleteMany({where: {email}});
    await db.template.delete({where: {id: template.id}});
  }
});
