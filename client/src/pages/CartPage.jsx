import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import useCartStore from '@/store/cartStore';
import axios from '@/api/axios';
import styles from './CartPage.module.css';

function CartPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { items, total, fetchCart, setCart } = useCartStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchCart().finally(() => setLoading(false));
  }, [user]);

  async function handleQuantityChange(item, delta) {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    try {
      const res = await axios.put(`/cart/${item.product._id}`, {
        quantity: newQty,
        size: item.size,
        color: item.color,
      });
      setCart(res.data.items, res.data.total);
    } catch {}
  }

  async function handleRemove(item) {
    try {
      const params = new URLSearchParams();
      if (item.size) params.set('size', item.size);
      if (item.color) params.set('color', item.color);
      const res = await axios.delete(`/cart/${item.product._id}?${params}`);
      setCart(res.data.items, res.data.total);
    } catch {}
  }

  async function handleClear() {
    try {
      const res = await axios.delete('/cart');
      setCart(res.data.items, res.data.total);
    } catch {}
  }

  if (loading) {
    return <div className={styles.empty}><p className={styles.emptyText}>장바구니를 불러오는 중...</p></div>;
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyText}>장바구니가 비어있습니다.</p>
        <button className={styles.goShopBtn} onClick={() => navigate('/')}>
          쇼핑 계속하기
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>장바구니</h1>
        <button className={styles.clearBtn} onClick={handleClear}>전체 삭제</button>
      </div>

      <div className={styles.layout}>
        {/* 아이템 목록 */}
        <div className={styles.itemList}>
          {items.filter((item) => item.product != null).map((item, i) => (
            <div key={i} className={styles.item}>
              <div
                className={styles.itemImage}
                onClick={() => navigate(`/products/${item.product._id}`)}
              >
                {item.product.image
                  ? <img src={item.product.image} alt={item.product.name} />
                  : <span>👔</span>
                }
              </div>
              <div className={styles.itemInfo}>
                <div className={styles.itemName}>{item.product.name}</div>
                <div className={styles.itemOptions}>
                  {item.size && <span>{item.size}</span>}
                  {item.color && <span>{item.color}</span>}
                </div>
                <div className={styles.itemPrice}>₩{item.price.toLocaleString()}</div>
                <div className={styles.itemBottom}>
                  <div className={styles.qtyControl}>
                    <button onClick={() => handleQuantityChange(item, -1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => handleQuantityChange(item, +1)}>+</button>
                  </div>
                  <button className={styles.removeBtn} onClick={() => handleRemove(item)}>삭제</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 결제 요약 */}
        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>주문 요약</h2>
          <div className={styles.summaryRow}>
            <span>상품 금액</span>
            <span>₩{total.toLocaleString()}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>배송비</span>
            <span>{total >= 50000 ? '무료' : '₩3,000'}</span>
          </div>
          <div className={styles.summaryDivider} />
          <div className={styles.summaryTotal}>
            <span>총 결제 금액</span>
            <span>₩{(total + (total >= 50000 ? 0 : 3000)).toLocaleString()}</span>
          </div>
          <button className={styles.checkoutBtn} onClick={() => navigate('/order')}>구매하기</button>
          <button className={styles.continueBtn} onClick={() => navigate('/')}>
            쇼핑 계속하기
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
