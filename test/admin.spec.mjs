import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import db from '../../forgepods-api/dist/config/database/prismaClient.js';
import { hashPassword } from '../../forgepods-api/dist/modules/auth/auth.service.js';

test.afterAll(() => db.$disconnect());

test('admin can find a user, inspect a workspace, stop it and manage access', async ({ page }) => {
  const password = randomUUID();
  const password_hash = await hashPassword(password);
  const suffix = randomUUID().slice(0, 8);
  const template = await db.template.create({ data: {
    name: suffix, slug: suffix, language: 'js', s3_prefix: 'test', workspace_image: 'test',
  } });
  const users = [];
  async function account(name, is_admin) {
    const username = name + suffix;
    const user = await db.user.create({ data: {
      username, email: username + '@example.test', password_hash, email_verified: true, is_admin,
    } });
    users.push(user.id);
    return user;
  }
  const button = name => page.getByRole('button', { name, exact: true });
  try {
    const admin = await account('admin', true);
    const member = await account('member', false);
    await db.forge.create({ data: {
      owner_id: member.id, name: 'Demo Forge', slug: suffix, station: 1, template_id: template.id,
      status: 'active', workspace: { create: { status: 'ready', desired_state: 'running' } },
    } });
    const response = await page.goto('/admin');
    expect(response.headers()['x-frame-options']).toBe('DENY');
    await expect(page.getByRole('main').getByRole('alert')).toContainText('administrator');
    const login = await page.request.post('/auth/login', { headers: { origin: new URL(page.url()).origin }, data: { email: admin.email, password } });
    expect(login.status()).toBe(204);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Active workspaces' })).toBeVisible();
    await button('Users').click();
    await page.getByLabel('Exact username or email').fill(member.email);
    await button('Search').click();
    await expect(page.locator('article')).toHaveCount(1);
    await button('Forges (1) →').click();
    await page.getByText('Details', { exact: true }).click();
    await expect(page.getByText(/Forge ID/)).toBeVisible();
    page.on('dialog', dialog => dialog.accept());
    await button('Stop').click();
    await expect(page.getByText('stopping', { exact: true })).toBeVisible();
    await page.setViewportSize({ width: 375, height: 760 });
    await button('Users').click();
    const row = page.locator('article').filter({ hasText: member.email });
    await row.getByText('Suspend', { exact: true }).click();
    await expect(row).toContainText('Suspended');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await row.getByText('Reactivate', { exact: true }).click();
    await expect(row).toContainText('Member');
    await db.user.update({ where: { id: admin.id }, data: { is_admin: false } });
    await button('Refresh').click();
    await expect(page.getByRole('main').getByRole('alert')).toContainText('administrator');
    await expect(page.getByText(member.email)).toHaveCount(0);
  } finally {
    await db.user.deleteMany({ where: { id: { in: users } } });
    await db.template.delete({ where: { id: template.id } });
  }
});
