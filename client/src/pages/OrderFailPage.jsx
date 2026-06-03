import { useLocation, useNavigate } from 'react-router-dom';
import styles from './OrderFailPage.module.css';

function OrderFailPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const message = state?.message || '결제 중 오류가 발생했습니다.';

  return (
    <div className={styles.page}>
      <div className={styles.xIcon}>✕</div>
      <h1 className={styles.title}>결제가 실패했습니다</h1>
      <p className={styles.message}>{message}</p>
      <div className={styles.actions}>
        <button className={styles.btnPrimary} onClick={() => navigate(-1)}>
          다시 시도하기
        </button>
        <button className={styles.btnOutline} onClick={() => navigate('/')}>
          홈으로
        </button>
      </div>
    </div>
  );
}

export default OrderFailPage;
