import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import { renderWithProviders, loginAs } from '../test/utils';
import { buyer, admin } from '../test/handlers';
import App from '../App';

describe('OrdersPage', () => {
  beforeEach(() => loginAs(buyer, 'test-token'));

  test('показывает заказы и сообщение «Заказ №42 оформлен» из ?created', async () => {
    renderWithProviders(<App />, { route: '/orders?created=42' });

    expect(screen.getByText('Заказ №42 оформлен')).toBeInTheDocument();
    expect(await screen.findAllByTestId('order')).toHaveLength(2);
    expect(screen.getByText(/Картофель молодой: 4 x 250 тг/)).toBeInTheDocument();
  });

  test('пока грузится - индикатор, нет заказов - понятное сообщение', async () => {
    server.use(http.get('*/api/orders/my', async () => {
      await delay(150);
      return HttpResponse.json([]);
    }));
    renderWithProviders(<App />, { route: '/orders' });

    expect(screen.getByText(/загрузка/i)).toBeInTheDocument();
    expect(await screen.findByText(/заказов пока нет/i)).toBeInTheDocument();
  });

  test('ошибка сервера - сообщение об ошибке', async () => {
    server.use(http.get('*/api/orders/my', () => HttpResponse.json({ error: 'Internal' }, { status: 500 })));
    renderWithProviders(<App />, { route: '/orders' });

    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить заказы');
  });

  test('кнопка «Отменить» есть только у нового заказа и отправляет отмену', async () => {
    let cancelled;
    server.use(http.post('*/api/orders/:id/cancel', ({ params }) => {
      cancelled = params.id;
      return HttpResponse.json({ id: Number(params.id), status: 'cancelled' });
    }));
    const user = userEvent.setup();
    renderWithProviders(<App />, { route: '/orders' });
    await screen.findAllByTestId('order');

    expect(screen.queryByRole('button', { name: 'Отменить заказ №41' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Отменить заказ №42' }));

    await waitFor(() => expect(cancelled).toBe('42'));
  });

  test('гость на /orders попадает на страницу входа', async () => {
    localStorage.clear();
    renderWithProviders(<App />, { route: '/orders' });

    expect(await screen.findByRole('heading', { name: 'Вход' })).toBeInTheDocument();
  });
});

describe('Шапка: ссылки по ролям', () => {
  test('покупатель видит «Мои заказы», но не «Админку»; корзина со счётчиком', async () => {
    loginAs(buyer, 'test-token');
    localStorage.setItem('cart', JSON.stringify([{ productId: 1, name: 'Мёд', price: 3500, quantity: 3 }]));
    renderWithProviders(<App />, { route: '/' });

    expect(screen.getByRole('link', { name: 'Мои заказы' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Админка' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /корзина \(3\)/i })).toBeInTheDocument();
  });

  test('администратор видит «Заказы покупателей» в админке', async () => {
    loginAs(admin, 'admin-token');
    renderWithProviders(<App />, { route: '/admin' });

    expect(await screen.findByRole('heading', { name: 'Заказы покупателей' })).toBeInTheDocument();
  });
});
