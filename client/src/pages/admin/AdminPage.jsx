import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import styles from './AdminPage.module.css';

import Dashboard from './sections/Dashboard';
import ProductManagement from './sections/ProductManagement';
import OrderManagement from './sections/OrderManagement';
import MemberManagement from './sections/MemberManagement';
import Marketing from './sections/Marketing';
import CustomerSupport from './sections/CustomerSupport';
import Settings from './sections/Settings';

const MENU = [
  {
    group: '운영 현황',
    items: [{ key: 'dashboard', label: '대시보드' }],
  },
  {
    group: '상품',
    items: [{ key: 'products', label: '상품 관리' }],
  },
  {
    group: '주문',
    items: [{ key: 'orders', label: '주문 / 배송 관리' }],
  },
  {
    group: '고객',
    items: [{ key: 'members', label: '회원 관리' }],
  },
  {
    group: '마케팅',
    items: [{ key: 'marketing', label: '프로모션 / 마케팅' }],
  },
  {
    group: '지원',
    items: [{ key: 'support', label: '고객 지원' }],
  },
  {
    group: '설정',
    items: [{ key: 'settings', label: '기본 설정' }],
  },
];

const PAGE_TITLES = {
  dashboard: '대시보드',
  products: '상품 관리',
  orders: '주문 / 배송 관리',
  members: '회원 관리',
  marketing: '프로모션 / 마케팅',
  support: '고객 지원',
  settings: '기본 설정',
};

function AdminPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [activeKey, setActiveKey] = useState('dashboard');

  if (!user || user.user_type !== 'admin') {
    return (
      <div className={styles.denied}>
        <div className={styles.deniedIcon}>🔒</div>
        <p className={styles.deniedText}>관리자 권한이 필요합니다.</p>
        <button className={styles.btnPrimary} onClick={() => navigate('/')}>홈으로</button>
      </div>
    );
  }

  function renderContent() {
    switch (activeKey) {
      case 'dashboard': return <Dashboard />;
      case 'products':  return <ProductManagement />;
      case 'orders':    return <OrderManagement />;
      case 'members':   return <MemberManagement />;
      case 'marketing': return <Marketing />;
      case 'support':   return <CustomerSupport />;
      case 'settings':  return <Settings />;
      default:          return <Dashboard />;
    }
  }

  return (
    <div className={styles.layout}>
      {/* 사이드바 */}
      <aside className={styles.sidebar}>
        {MENU.map((group, gi) => (
          <div key={group.group} className={styles.sideGroup}>
            {gi !== 0 && <div className={styles.sideDivider} />}
            <div className={styles.sideGroupTitle}>{group.group}</div>
            {group.items.map((item) => (
              <button
                key={item.key}
                className={`${styles.sideItem} ${activeKey === item.key ? styles.sideItemActive : ''}`}
                onClick={() => setActiveKey(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </aside>

      {/* 메인 콘텐츠 */}
      <main className={styles.main}>
        <h1 className={styles.pageTitle}>{PAGE_TITLES[activeKey]}</h1>
        {renderContent()}
      </main>
    </div>
  );
}

export default AdminPage;
