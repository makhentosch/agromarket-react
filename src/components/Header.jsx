import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Header() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="site-header">
      <Link to="/" className="logo">🌾 АгроМаркет</Link>
      <nav>
        <ul className="nav-links">
          <li><Link to="/">Каталог</Link></li>
          <li><a href="/#delivery">Доставка</a></li>
          <li><a href="/#contact">Контакты</a></li>
          {user && <li><Link to="/orders">Мои заказы</Link></li>}
          {isAdmin && <li><Link to="/admin">Админка</Link></li>}
        </ul>
      </nav>
      <div className="header-user">
        <Link to="/cart" className="cart">🛒 Корзина ({count})</Link>
        {user ? (
          <>
            <span>
              {user.name}
              {isAdmin && ' (админ)'}
            </span>
            <button type="button" className="header-button" onClick={logout}>Выйти</button>
          </>
        ) : (
          <Link to="/login" className="header-button">Войти</Link>
        )}
      </div>
    </header>
  );
}

export default Header;
