import { useState, useEffect } from 'react';
import axios from '@/api/axios';
import styles from '../AdminPage.module.css';

const STATUS_OPTIONS = ['주문완료', '결제완료', '배송준비', '배송중', '배송완료', '취소', '반품'];

const STATUS_BADGE = {
  '주문완료': 'badgeGray',
  '결제완료': 'badgeBlue',
  '배송준비': 'badgeYellow',
  '배송중':   'badgeYellow',
  '배송완료': 'badgeGreen',
  '취소':     'badgeRed',
  '반품':     'badgeRed',
};

const PAYMENT_BADGE = {
  pending:  'badgeGray',
  paid:     'badgeGreen',
  failed:   'badgeRed',
  refunded: 'badgeRed',
};

const PAYMENT_LABEL = {
  pending: '미결제',
  paid: '결제완료',
  failed: '실패',
  refunded: '환불',
};

const FILTERS = ['전체', ...STATUS_OPTIONS];

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('전체');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const res = await axios.get('/orders');
      setOrders(res.data);
    } catch {
      // 조회 실패 시 빈 목록 유지
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(order, status) {
    if (status === order.status) return;
    setUpdatingId(order._id);
    try {
      const res = await axios.put(`/orders/${order._id}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === order._id ? res.data : o)));
    } catch (err) {
      alert(err.response?.data?.message || '상태 변경에 실패했습니다.');
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = filter === '전체' ? orders : orders.filter((o) => o.status === filter);

  return (
    <>
      <div className={styles.toolbar}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`${styles.btnOutline} ${filter === f ? styles.btnPrimary : ''}`}
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => setFilter(f)}
            >
              {f}
              {f !== '전체' && ` (${orders.filter((o) => o.status === f).length})`}
            </button>
          ))}
        </div>
        <button className={styles.btnOutline} onClick={fetchOrders}>새로고침</button>
      </div>

      <div className={styles.panel}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>주문번호</th>
                <th>주문일</th>
                <th>받는 사람</th>
                <th>상품</th>
                <th>결제금액</th>
                <th>결제상태</th>
                <th>주문상태</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#aaa', padding: '32px 0' }}>
                    불러오는 중...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#aaa', padding: '32px 0' }}>
                    {filter === '전체' ? '주문이 없습니다.' : '해당 상태의 주문이 없습니다.'}
                  </td>
                </tr>
              )}
              {!loading && filtered.map((o) => (
                <tr key={o._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{o.orderNumber}</td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{o.shippingAddress?.recipient || '-'}</td>
                  <td>
                    {o.items?.[0]?.name || '-'}
                    {o.items?.length > 1 && (
                      <span style={{ color: '#aaa', fontSize: 12 }}> 외 {o.items.length - 1}건</span>
                    )}
                  </td>
                  <td>{o.totalAmount.toLocaleString()}원</td>
                  <td>
                    <span className={`${styles.badge} ${styles[PAYMENT_BADGE[o.paymentStatus]]}`}>
                      {PAYMENT_LABEL[o.paymentStatus] || o.paymentStatus}
                    </span>
                  </td>
                  <td style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`${styles.badge} ${styles[STATUS_BADGE[o.status]]}`}>
                      {o.status}
                    </span>
                    <select
                      value={o.status}
                      disabled={updatingId === o._id}
                      onChange={(e) => handleStatusChange(o, e.target.value)}
                      style={{ padding: '4px 6px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4 }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '14px 4px', fontSize: 13, color: '#888' }}>
          전체 {orders.length}건
          {filter !== '전체' && ` · ${filter} ${filtered.length}건`}
        </div>
      </div>
    </>
  );
}

export default OrderManagement;
