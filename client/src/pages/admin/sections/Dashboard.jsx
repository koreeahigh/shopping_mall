import styles from '../AdminPage.module.css';

const CHART_DATA = [
  { label: '4/6', value: 40 },
  { label: '4/7', value: 65 },
  { label: '4/8', value: 50 },
  { label: '4/9', value: 80 },
  { label: '4/10', value: 55 },
  { label: '4/11', value: 90 },
  { label: '4/12', value: 72 },
];

const maxVal = Math.max(...CHART_DATA.map((d) => d.value));

const POPULAR = [
  { rank: 1, name: '슬림핏 울 블렌드 코트', views: 1240, orders: 38 },
  { rank: 2, name: '오버사이즈 캐시미어 니트', views: 980, orders: 27 },
  { rank: 3, name: '하이웨이스트 와이드 팬츠', views: 870, orders: 22 },
  { rank: 4, name: '크롭 레더 재킷', views: 760, orders: 19 },
  { rank: 5, name: '스트라이프 옥스포드 셔츠', views: 640, orders: 15 },
];

function Dashboard() {
  return (
    <>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>신규 주문</div>
          <div className={styles.statValue}>24</div>
          <div className={styles.statSub}><span className={styles.statUp}>▲ 12%</span> 어제 대비</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>결제 완료</div>
          <div className={styles.statValue}>18</div>
          <div className={styles.statSub}><span className={styles.statUp}>▲ 8%</span> 어제 대비</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>배송 준비</div>
          <div className={styles.statValue}>9</div>
          <div className={styles.statSub}><span className={styles.statDown}>▼ 3%</span> 어제 대비</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>취소 / 반품</div>
          <div className={styles.statValue}>3</div>
          <div className={styles.statSub}><span className={styles.statDown}>▼ 1건</span> 어제 대비</div>
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelTitle}>주간 매출 (최근 7일)</div>
        <div className={styles.chartBox}>
          {CHART_DATA.map((d, i) => (
            <div
              key={d.label}
              className={`${styles.chartBar} ${i === CHART_DATA.length - 1 ? styles.chartBarActive : ''}`}
              style={{ height: `${(d.value / maxVal) * 100}%` }}
              title={`${d.label}: ${(d.value * 10000).toLocaleString()}원`}
            />
          ))}
        </div>
        <div className={styles.chartLabels}>
          {CHART_DATA.map((d) => (
            <div key={d.label} className={styles.chartLabel}>{d.label}</div>
          ))}
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelTitle}>인기 상품 TOP 5</div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>순위</th>
                <th>상품명</th>
                <th>조회수</th>
                <th>주문수</th>
              </tr>
            </thead>
            <tbody>
              {POPULAR.map((p) => (
                <tr key={p.rank}>
                  <td><strong>{p.rank}</strong></td>
                  <td>{p.name}</td>
                  <td>{p.views.toLocaleString()}</td>
                  <td>{p.orders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
