import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

const money = (n) => `${Number(n).toLocaleString('ru-RU')} тг`;
const STATUS = { new: 'новый', confirmed: 'подтверждён', shipped: 'отправлен', cancelled: 'отменён' };

// Мои заказы: GET /api/orders/my, отмена нового заказа
export default function OrdersPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const created = searchParams.get('created');
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setOrders(await apiFetch('/orders/my'));
    } catch {
      setError('Не удалось загрузить заказы');
    }
  }, []);

  useEffect(() => {
    if (user) {
      load();
    }
  }, [user, load]);

  async function cancel(id) {
    try {
      await apiFetch(`/orders/${id}/cancel`, { method: 'POST' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="page page--narrow">
      <h1>Мои заказы</h1>
      {created && <p className="success">Заказ №{created} оформлен</p>}

      {!orders && !error && <p className="status">Загрузка...</p>}
      {error && <div className="error" role="alert">{error}</div>}
      {orders && orders.length === 0 && (
        <p className="status">Заказов пока нет. <Link to="/">Перейти в каталог</Link></p>
      )}

      {orders?.map((order) => (
        <article key={order.id} className="card order-card" data-testid="order">
          <h3>Заказ №{order.id}: {STATUS[order.status] ?? order.status}</h3>
          <ul>
            {order.items.map((i) => (
              <li key={i.productId}>{i.name}: {i.quantity} x {money(i.price)}</li>
            ))}
          </ul>
          <p>Итого: {money(order.total)}. Адрес: {order.address}</p>
          {order.status === 'new' && (
            <button type="button" onClick={() => cancel(order.id)}>Отменить заказ №{order.id}</button>
          )}
        </article>
      ))}
    </main>
  );
}
