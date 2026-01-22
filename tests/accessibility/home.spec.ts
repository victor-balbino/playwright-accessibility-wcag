import { test } from '@playwright/test';
import { runAccessibilityCheck } from '../../utils/accessibility';

test('Home Page must follow WCAG 2.1 guidelines', async ({ page }) => {
  await page.goto('https://connect.apiabroad.com/');
  await runAccessibilityCheck(page, 'apiconnect-homepage');
});