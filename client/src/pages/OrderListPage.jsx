import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import axios from '@/api/axios';
import styles from './OrderListPage.module.css';

const paymentMethodLabel = {
  card: '카드 결제',
  kakao_pay: '카카오페이',
  bank_transfer: '실시간 계좌이체',
  phone: '휴대폰 결제',
  virtual: '무통장 입금',
};

const statusClass = {
  주문완료: styles.statusPending,
  결제완료: styles.statusPaid,
  배송준비: styles.statusPaid,
  배송중: styles.statusPaid,
  배송완료: styles.statusDone,
  취소: styles.statusCancel,
  반품: styles.statusCancel,
};

const TABS = [
  { key: 'all', label: '전체', match: null },
  { key: '주문완료', label: '주문완료', match: ['주문완료'] },
  { key: '결제완료', label: '결제완료', match: ['결제완료'] },
  { key: '배송준비', label: '배송준비', match: ['배송준비'] },
  { key: '배송중', label: '배송중', match: ['배송중'] },
  { key: '배송완료', label: '배송완료', match: ['배송완료'] },
  { key: '취소/반품', label: '취소/반품', match: ['취소', '반품'] },
];

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd}`;
}

function OrderListPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    axios
      .get('/orders')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className={styles.empty}>
        <p>주문 내역을 불러오는 중...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className={styles.empty}>
        <p>주문 내역이 없습니다.</p>
        <button onClick={() => navigate('/')}>쇼핑 계속하기</button>
      </div>
    );
  }

  const countByTab = (tab) =>
    tab.match ? orders.filter((o) => tab.match.includes(o.status)).length : orders.length;

  const activeMatch = TABS.find((t) => t.key === activeTab)?.match;
  const filteredOrders = activeMatch
    ? orders.filter((o) => activeMatch.includes(o.status))
    : orders;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>주문 내역</h1>
        <p className={styles.subtitle}>총 {orders.length}건</p>
      </div>

      {/* 주문 상태 탭 */}
      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            <span className={styles.tabCount}>{countByTab(tab)}</span>
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className={styles.tabEmpty}>해당 상태의 주문이 없습니다.</div>
      ) : (
      <div className={styles.list}>
        {filteredOrders.map((order) => (
          <div key={order._id} className={styles.card}>
            {/* 카드 헤더 */}
            <div className={styles.cardHeader}>
              <div className={styles.cardHeaderLeft}>
                <span className={styles.orderDate}>{formatDate(order.createdAt)}</span>
                <span className={styles.orderNumber}>{order.orderNumber}</span>
              </div>
              <span className={`${styles.status} ${statusClass[order.status] || ''}`}>
                {order.status}
              </span>
            </div>

            {/* 상품 목록 */}
            <div className={styles.itemList}>
              {order.items.map((item, i) => (
                <div key={i} className={styles.item}>
                  <div className={styles.itemImg}>
                    {item.image
                      ? <img src={item.image} alt={item.name} />
                      : <span>👔</span>
                    }
                  </div>
                  <div className={styles.itemInfo}>
                    <p className={styles.itemName}>{item.name}</p>
                    <p className={styles.itemMeta}>
                      {item.size && `사이즈: ${item.size}`}
                      {item.size && item.color && ' / '}
                      {item.color && `색상: ${item.color}`}
                    </p>
                    <p className={styles.itemPrice}>
                      {item.price.toLocaleString()}원 × {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* 카드 푸터 */}
            <div className={styles.cardFooter}>
              <span className={styles.payMethod}>
                {paymentMethodLabel[order.paymentMethod] || order.paymentMethod}
              </span>
              <span className={styles.cardTotal}>
                총 {order.totalAmount.toLocaleString()}원
              </span>
            </div>
          </div>
        ))}
      </div>
      )}

      <div className={styles.actions}>
        <button className={styles.btnOutline} onClick={() => navigate('/')}>
          쇼핑 계속하기
        </button>
      </div>
    </div>
  );
}

export default OrderListPage;
