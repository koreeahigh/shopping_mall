import styles from '../AdminPage.module.css';

function Settings() {
  return (
    <>
      <div className={styles.panel}>
        <div className={styles.panelTitle}>배송 설정</div>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>기본 배송비</label>
            <input className={styles.formInput} defaultValue="3,000" />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>무료 배송 기준 금액</label>
            <input className={styles.formInput} defaultValue="50,000" />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>제주 추가 배송비</label>
            <input className={styles.formInput} defaultValue="3,000" />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>도서산간 추가 배송비</label>
            <input className={styles.formInput} defaultValue="5,000" />
          </div>
        </div>
        <div style={{ marginTop: 20 }}>
          <button className={styles.btnPrimary}>저장</button>
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelTitle}>결제(PG) 설정</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {['카드 결제', '계좌 이체', '카카오페이', '네이버페이', '토스페이'].map((pg) => (
            <div key={pg} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ fontSize: 14 }}>{pg}</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#555' }}>
                <input type="checkbox" defaultChecked={['카드 결제', '카카오페이'].includes(pg)} />
                사용
              </label>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20 }}>
          <button className={styles.btnPrimary}>저장</button>
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelTitle}>관리자 권한 설정</div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>이름</th><th>이메일</th><th>접근 가능 메뉴</th><th>관리</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>홍길동</strong></td>
                <td style={{ fontSize: 12, color: '#888' }}>hong@shopdemo.com</td>
                <td><span className={`${styles.badge} ${styles.badgeBlue}`}>전체 접근</span></td>
                <td><button className={styles.btnSmall}>수정</button></td>
              </tr>
              <tr>
                <td>김영희</td>
                <td style={{ fontSize: 12, color: '#888' }}>kim@shopdemo.com</td>
                <td><span className={`${styles.badge} ${styles.badgeGray}`}>상품/주문만</span></td>
                <td><button className={styles.btnSmall}>수정</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 16 }}>
          <button className={styles.btnOutline}>+ 관리자 추가</button>
        </div>
      </div>
    </>
  );
}

export default Settings;
