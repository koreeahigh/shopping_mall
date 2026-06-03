import { useLocation, useNavigate } from 'react-router-dom';
import styles from './OrderCompletePage.module.css';

function OrderCompletePage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const order = state?.order;

  if (!order) {
    return (
      <div className={styles.empty}>
        <p>주문 정보를 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/')}>홈으로</button>
      </div>
    );
  }

  const paymentMethodLabel = {
    card: '카드 결제',
    kakao_pay: '카카오페이',
    bank_transfer: '실시간 계좌이체',
    phone: '휴대폰 결제',
    virtual: '무통장 입금',
  };

  return (
    <div className={styles.page}>
      {/* 완료 헤더 */}
      <div className={styles.header}>
        <div className={styles.checkIcon}>✓</div>
        <h1 className={styles.title}>주문이 완료되었습니다</h1>
        <p className={styles.orderNumber}>주문번호 : {order.orderNumber}</p>
      </div>

      <div className={styles.layout}>
        {/* 주문 상품 */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>주문 상품</h2>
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
        </section>

        {/* 배송 정보 */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>배송 정보</h2>
          <div className={styles.infoGrid}>
            <span className={styles.infoLabel}>받는 사람</span>
            <span>{order.shippingAddress.recipient}</span>
            <span className={styles.infoLabel}>연락처</span>
            <span>{order.shippingAddress.phone}</span>
            <span className={styles.infoLabel}>주소</span>
            <span>
              ({order.shippingAddress.zipCode}) {order.shippingAddress.address}
              {order.shippingAddress.addressDetail && ` ${order.shippingAddress.addressDetail}`}
            </span>
            {order.shippingAddress.memo && (
              <>
                <span className={styles.infoLabel}>배송 메모</span>
                <span>{order.shippingAddress.memo}</span>
              </>
            )}
          </div>
        </section>

        {/* 결제 정보 */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>결제 정보</h2>
          <div className={styles.infoGrid}>
            <span className={styles.infoLabel}>결제 수단</span>
            <span>{paymentMethodLabel[order.paymentMethod] || order.paymentMethod}</span>
            <span className={styles.infoLabel}>상품 금액</span>
            <span>{order.itemsTotal.toLocaleString()}원</span>
            <span className={styles.infoLabel}>배송비</span>
            <span>{order.shippingFee === 0 ? '무료' : `${order.shippingFee.toLocaleString()}원`}</span>
            <span className={styles.infoLabel}>최종 결제 금액</span>
            <span className={styles.totalAmount}>{order.totalAmount.toLocaleString()}원</span>
          </div>
        </section>
      </div>

      {/* 버튼 */}
      <div className={styles.actions}>
        <button className={styles.btnPrimary} onClick={() => navigate('/')}>
          쇼핑 계속하기
        </button>
        <button className={styles.btnOutline} onClick={() => navigate('/orders')}>
          주문 내역 보기
        </button>
      </div>
    </div>
  );
}

export default OrderCompletePage;
