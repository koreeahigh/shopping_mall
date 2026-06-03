import { useState } from 'react';
import styles from '../AdminPage.module.css';

const MEMBERS = [
  { id: 1, name: '김민준', email: 'minjun@example.com', grade: 'VIP', totalPurchase: 1240000, joinDate: '2025-01-15', lastLogin: '2026-04-12' },
  { id: 2, name: '이서연', email: 'seoyeon@example.com', grade: '일반', totalPurchase: 320000, joinDate: '2025-03-22', lastLogin: '2026-04-10' },
  { id: 3, name: '박지호', email: 'jiho@example.com', grade: '우수', totalPurchase: 680000, joinDate: '2025-02-08', lastLogin: '2026-04-11' },
  { id: 4, name: '최수아', email: 'sua@example.com', grade: '일반', totalPurchase: 98000, joinDate: '2026-01-30', lastLogin: '2026-04-09' },
  { id: 5, name: '정우진', email: 'woojin@example.com', grade: '우수', totalPurchase: 540000, joinDate: '2025-06-17', lastLogin: '2026-04-08' },
];

const GRADE_BADGE = { '일반': 'badgeGray', '우수': 'badgeBlue', 'VIP': 'badgeYellow' };

function MemberManagement() {
  const [search, setSearch] = useState('');
  const filtered = MEMBERS.filter((m) => m.name.includes(search) || m.email.includes(search));

  return (
    <>
      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          placeholder="이름 또는 이메일 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className={styles.btnOutline}>엑셀 다운로드</button>
      </div>

      <div className={styles.panel}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>이름</th>
                <th>이메일</th>
                <th>등급</th>
                <th>총 구매액</th>
                <th>가입일</th>
                <th>최근 접속</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong></td>
                  <td style={{ color: '#888', fontSize: 12 }}>{m.email}</td>
                  <td>
                    <span className={`${styles.badge} ${styles[GRADE_BADGE[m.grade]]}`}>{m.grade}</span>
                  </td>
                  <td>{m.totalPurchase.toLocaleString()}원</td>
                  <td style={{ fontSize: 12, color: '#888' }}>{m.joinDate}</td>
                  <td style={{ fontSize: 12, color: '#888' }}>{m.lastLogin}</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className={styles.btnSmall}>상세</button>
                    <button className={styles.btnSmall}>포인트</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelTitle}>회원 등급 기준</div>
        <table className={styles.table}>
          <thead>
            <tr><th>등급</th><th>조건 (누적 구매액)</th><th>혜택</th></tr>
          </thead>
          <tbody>
            <tr><td><span className={`${styles.badge} ${styles.badgeGray}`}>일반</span></td><td>0원 이상</td><td>기본 혜택</td></tr>
            <tr><td><span className={`${styles.badge} ${styles.badgeBlue}`}>우수</span></td><td>500,000원 이상</td><td>5% 할인</td></tr>
            <tr><td><span className={`${styles.badge} ${styles.badgeYellow}`}>VIP</span></td><td>1,000,000원 이상</td><td>10% 할인 + 무료배송</td></tr>
          </tbody>
        </table>
      </div>
    </>
  );
}

export default MemberManagement;
