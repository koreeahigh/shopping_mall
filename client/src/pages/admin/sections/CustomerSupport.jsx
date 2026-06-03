import { useState } from 'react';
import styles from '../AdminPage.module.css';

const QNA = [
  { id: 1, product: '슬림핏 울 블렌드 코트', customer: '김민준', question: 'XL 사이즈 재입고 예정인가요?', date: '2026-04-12', answered: false },
  { id: 2, product: '오버사이즈 캐시미어 니트', customer: '이서연', question: '세탁 방법이 궁금합니다.', date: '2026-04-11', answered: true },
  { id: 3, product: '크롭 레더 재킷', customer: '박지호', question: '컬러가 사진과 동일한가요?', date: '2026-04-10', answered: false },
];

const REVIEWS = [
  { id: 1, product: '하이웨이스트 와이드 팬츠', customer: '최수아', rating: 5, content: '핏이 정말 예뻐요! 재구매 의사 있습니다.', date: '2026-04-11', best: false },
  { id: 2, product: '슬림핏 울 블렌드 코트', customer: '정우진', rating: 4, content: '소재가 고급스럽고 따뜻합니다.', date: '2026-04-09', best: true },
];

const TABS = ['상품 문의(Q&A)', '리뷰 관리'];

function CustomerSupport() {
  const [tab, setTab] = useState(0);

  return (
    <>
      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '2px solid #e5e5e5' }}>
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            style={{
              padding: '10px 20px',
              background: 'none',
              border: 'none',
              borderBottom: tab === i ? '2px solid #111' : '2px solid transparent',
              marginBottom: -2,
              fontWeight: tab === i ? 700 : 400,
              color: tab === i ? '#111' : '#888',
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <div className={styles.panel}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr><th>상품명</th><th>고객</th><th>문의내용</th><th>날짜</th><th>답변</th><th>관리</th></tr>
              </thead>
              <tbody>
                {QNA.map((q) => (
                  <tr key={q.id}>
                    <td style={{ fontSize: 12 }}>{q.product}</td>
                    <td>{q.customer}</td>
                    <td>{q.question}</td>
                    <td style={{ fontSize: 12, color: '#888' }}>{q.date}</td>
                    <td>
                      <span className={`${styles.badge} ${q.answered ? styles.badgeGreen : styles.badgeRed}`}>
                        {q.answered ? '답변완료' : '미답변'}
                      </span>
                    </td>
                    <td>
                      <button className={styles.btnSmall}>{q.answered ? '수정' : '답변하기'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 1 && (
        <div className={styles.panel}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr><th>상품명</th><th>고객</th><th>별점</th><th>내용</th><th>날짜</th><th>베스트</th><th>관리</th></tr>
              </thead>
              <tbody>
                {REVIEWS.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontSize: 12 }}>{r.product}</td>
                    <td>{r.customer}</td>
                    <td>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.content}</td>
                    <td style={{ fontSize: 12, color: '#888' }}>{r.date}</td>
                    <td>
                      {r.best
                        ? <span className={`${styles.badge} ${styles.badgeYellow}`}>BEST</span>
                        : <span className={`${styles.badge} ${styles.badgeGray}`}>-</span>
                      }
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button className={styles.btnSmall}>{r.best ? '해제' : 'BEST'}</button>
                      <button className={styles.btnSmall}>삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

export default CustomerSupport;
