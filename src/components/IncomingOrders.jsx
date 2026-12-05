import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

const money = (n) => `${Number(n).toLocaleString('ru-RU')} тг`;

// Заказы покупателей на товары магазина: GET /api/orders/incoming (только продавец-администратор)
function IncomingOrders() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch('/orders/incoming')
      .then(setRows)
      .catch(() => setError('Не удалось загрузить заказы'));
  }, []);

  return (
    <section className="contact" aria-labelledby="incoming-title">
      <h2 id="incoming-title">Заказы покупателей</h2>
      {!rows && !error && <p className="status">Загрузка...</p>}
      {error && <div className="error" role="alert">{error}</div>}
      {rows && rows.length === 0 && <p className="status">Заказов пока нет</p>}
      {rows && rows.length > 0 && (
        <div className="table-wrap">
          <table className="orders-table">
            <thead>
              <tr><th>Заказ</th><th>Покупатель</th><th>Товар</th><th>Кол-во</th><th>Цена</th><th>Статус</th><th>Адрес</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.orderId}-${r.product}`}>
                  <td>№{r.orderId}</td>
                  <td>{r.buyerName}</td>
                  <td>{r.product}</td>
                  <td>{r.quantity}</td>
                  <td>{money(r.price)}</td>
                  <td>{r.status}</td>
                  <td>{r.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default IncomingOrders;
