import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const money = (n) => `${Number(n).toLocaleString('ru-RU')} тг`;

// Корзина и оформление заказа
export default function CartPage() {
  const { items, setQuantity, clear, total } = useCart();
  const { user, logout } = useAuth();
  const [address, setAddress] = useState('');
  const [error, setError] = useState(null); // { message, details: [] }
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <main className="page page--narrow">
        <h1>Корзина</h1>
        <p>Корзина пуста. <Link to="/">Перейти в каталог</Link></p>
      </main>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      // отправляем только id и количество: цену и сумму считает сервер
      const order = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          address,
          items: items.map(({ productId, quantity }) => ({ productId, quantity })),
        }),
      });
      clear();
      navigate(`/orders?created=${order.id}`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      setError({
        message: err.status ? err.message : 'Нет связи с сервером. Попробуйте ещё раз',
        details: err.details ?? [],
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="page page--narrow">
      <h1>Корзина</h1>
      <div className="table-wrap">
        <table className="orders-table">
          <thead>
            <tr><th>Товар</th><th>Цена</th><th>Количество</th><th>Сумма</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.productId}>
                <td>{i.name}</td>
                <td>{money(i.price)}</td>
                <td className="qty">
                  <button type="button" aria-label={`Меньше: ${i.name}`} disabled={i.quantity <= 1}
                    onClick={() => setQuantity(i.productId, i.quantity - 1)}>-</button>
                  <span> {i.quantity} </span>
                  <button type="button" aria-label={`Больше: ${i.name}`}
                    onClick={() => setQuantity(i.productId, i.quantity + 1)}>+</button>
                </td>
                <td>{money(i.price * i.quantity)}</td>
                <td>
                  <button type="button" className="link-button" onClick={() => setQuantity(i.productId, 0)}>
                    Удалить {i.name}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p>Итого: <strong data-testid="cart-total">{money(total)}</strong></p>

      {error && (
        <div className="error" role="alert">
          <p>{error.message}</p>
          {error.details.length > 0 && (
            <ul className="error-list">
              {error.details.map((d) => (
                <li key={d.productId ?? d.field}>
                  {d.message ?? `${d.name}: в наличии ${d.available} шт.`}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {user ? (
        <form className="contact-form" onSubmit={handleSubmit}>
          <label htmlFor="address">Адрес доставки</label>
          <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required minLength={5} />
          <button type="submit" disabled={sending}>{sending ? 'Отправляем...' : 'Оформить заказ'}</button>
        </form>
      ) : (
        <p><Link to="/login">Войдите</Link>, чтобы оформить заказ.</p>
      )}
    </main>
  );
}
