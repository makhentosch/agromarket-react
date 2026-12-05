import { test, expect } from '@playwright/test';

// Заказ пишет в базу и списывает остаток: только локальный API с базой для разработки

test('покупатель кладёт товар в корзину и оформляет заказ', async ({ page }) => {
  const email = `buyer${Date.now()}@test.kz`;
  await page.goto('/register');
  await page.getByLabel('Имя').fill('E2E Покупатель');
  await page.getByLabel(/e-mail/i).fill(email);
  await page.getByLabel(/пароль/i).fill('12345678');
  await page.getByRole('button', { name: /зарегистр/i }).click();
  await expect(page.locator('header').getByText('E2E Покупатель')).toBeVisible();

  // первая карточка, товар которой есть в наличии
  await page.goto('/');
  const card = page.getByTestId('product-card')
    .filter({ has: page.getByRole('button', { name: 'В корзину', disabled: false }) })
    .first();
  const name = await card.getByRole('link').first().innerText();
  await card.getByRole('button', { name: 'В корзину' }).click();

  await page.getByRole('link', { name: /корзина \(1\)/i }).click();
  await expect(page.getByRole('cell', { name, exact: true })).toBeVisible();
  await page.getByLabel(/адрес доставки/i).fill('Астана, ул. Женис, 62');
  await page.getByRole('button', { name: /оформить заказ/i }).click();

  await expect(page).toHaveURL(/\/orders\?created=\d+/);
  await expect(page.getByText(name).first()).toBeVisible(); // заказ есть в «Моих заказах»
});

test('гость отправляет оптовую заявку из формы на главной', async ({ page }) => {
  await page.goto('/');

  const order = page.locator('#contact');
  await order.getByLabel('Имя / организация').fill('E2E Покупатель');
  await order.getByLabel('Email').fill(`e2e${Date.now()}@test.kz`);
  await order.getByLabel('Объём заказа, кг').fill('20');
  await order.getByLabel('Комментарий').fill('Автотест Playwright');
  await order.getByRole('button', { name: 'Отправить заявку' }).click();

  await expect(order.getByText('Заявка отправлена! Мы свяжемся с вами.')).toBeVisible();
});
