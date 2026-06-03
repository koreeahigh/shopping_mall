import styles from '../AdminPage.module.css';

const COUPONS = [
  { id: 1, name: '신규 가입 10% 할인', type: '정률', value: '10%', minOrder: '50,000원', expiry: '2026-06-30', used: 42, total: 200 },
  { id: 2, name: '봄 시즌 5,000원 할인', type: '정액', value: '5,000원', minOrder: '80,000원', expiry: '2026-05-31', used: 18, total: 100 },
];

const EVENTS = [
  { id: 1, name: '2026 S/S 신상품 기획전', period: '2026-04-01 ~ 2026-04-30', status: '진행중' },
  { id: 2, name: '봄맞이 아우터 세일', period: '2026-03-15 ~ 2026-04-15', status: '종료' },
];

function Marketing() {
  return (
    <>
      <div className={styles.panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className={styles.panelTitle} style={{ marginBottom: 0 }}>쿠폰 관리</div>
          <button className={styles.btnPrimary}>+ 쿠폰 생성</button>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>쿠폰명</th>
                <th>유형</th>
                <th>할인</th>
                <th>최소 주문</th>
                <th>만료일</th>
                <th>사용 현황</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {COUPONS.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td><span className={`${styles.badge} ${styles.badgeBlue}`}>{c.type}</span></td>
                  <td><strong>{c.value}</strong></td>
                  <td>{c.minOrder}</td>
                  <td style={{ fontSize: 12, color: '#888' }}>{c.expiry}</td>
                  <td style={{ fontSize: 12 }}>{c.used} / {c.total}</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className={styles.btnSmall}>수정</button>
                    <button className={styles.btnSmall}>삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className={styles.panelTitle} style={{ marginBottom: 0 }}>이벤트 / 기획전</div>
          <button className={styles.btnPrimary}>+ 이벤트 등록</button>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>이벤트명</th><th>기간</th><th>상태</th><th>관리</th></tr>
            </thead>
            <tbody>
              {EVENTS.map((e) => (
                <tr key={e.id}>
                  <td>{e.name}</td>
                  <td style={{ fontSize: 12, color: '#888' }}>{e.period}</td>
                  <td>
                    <span className={`${styles.badge} ${e.status === '진행중' ? styles.badgeGreen : styles.badgeGray}`}>
                      {e.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className={styles.btnSmall}>수정</button>
                    <button className={styles.btnSmall}>삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className={styles.panelTitle} style={{ marginBottom: 0 }}>팝업 / 공지사항</div>
          <button className={styles.btnPrimary}>+ 공지 등록</button>
        </div>
        <div style={{ fontSize: 13, color: '#aaa', padding: '20px 0', textAlign: 'center' }}>
          등록된 공지사항이 없습니다.
        </div>
      </div>
    </>
  );
}

export default Marketing;
