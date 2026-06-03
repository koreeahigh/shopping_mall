import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import useCartStore from '@/store/cartStore';
import styles from './Header.module.css';

function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { items, fetchCart, clearCart } = useCartStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (user) fetchCart();
    else clearCart();
  }, [user]);
  const dropdownRef = useRef(null);

  function handleClickOutside(e) {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
      setDropdownOpen(false);
    }
  }

  function handleLogout() {
    logout();
    setDropdownOpen(false);
    navigate('/login');
  }

  function goOrders() {
    setDropdownOpen(false);
    navigate('/orders');
  }

  return (
    <header className={styles.header} onMouseLeave={() => setDropdownOpen(false)}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>SHOPdemo</Link>

        <nav className={styles.nav}>
          <Link to="/products" className={styles.navLink}>전체 상품</Link>
          <Link to="/products" className={styles.navLink}>신상품</Link>
          <Link to="/products" className={styles.navLink}>베스트</Link>
        </nav>

        <div className={styles.right}>
          <Link to="/cart" className={styles.cartBtn}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            {itemCount > 0 && (
              <span className={styles.cartBadge}>{itemCount > 99 ? '99+' : itemCount}</span>
            )}
          </Link>
          {user ? (
            <>
              {user.user_type === 'admin' && (
                <button className={styles.adminBtn} onClick={() => navigate('/admin')}>
                  Admin
                </button>
              )}
              <div className={styles.userWrapper} ref={dropdownRef}>
                <button
                  className={styles.userBtn}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                >
                  {user.name}님 환영합니다.
                  <span className={styles.arrow}>{dropdownOpen ? '▲' : '▼'}</span>
                </button>
                {dropdownOpen && (
                  <div className={styles.dropdown}>
                    <button className={styles.dropdownItem} onClick={goOrders}>
                      주문내역
                    </button>
                    <button className={styles.dropdownItem} onClick={handleLogout}>
                      로그아웃
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button className={styles.registerBtn} onClick={() => navigate('/register')}>
                회원가입
              </button>
              <button className={styles.loginBtn} onClick={() => navigate('/login')}>
                로그인
              </button>
            </>
          )}
        </div>
      </div>
    </header>

  );
}

export default Header;
