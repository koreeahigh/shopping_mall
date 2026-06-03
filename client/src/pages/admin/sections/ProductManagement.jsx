import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '@/api/axios';
import styles from '../AdminPage.module.css';
import pStyles from './ProductManagement.module.css';

function ProductManagement() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, hasNext: false, hasPrev: false, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchProducts(1);
  }, []);

  async function fetchProducts(page) {
    setLoading(true);
    try {
      const res = await axios.get('/products', { params: { page, limit: 2 } });
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch {
      // 조회 실패 시 빈 목록 유지
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`"${name}" 을(를) 삭제하시겠습니까?`)) return;
    try {
      await axios.delete(`/products/${id}`);
      fetchProducts(pagination.page);
    } catch (err) {
      alert(err.response?.data?.message || '삭제에 실패했습니다.');
    }
  }

  const filtered = products.filter((p) =>
    p.name.includes(search) || p.sku.includes(search)
  );

  return (
    <>
      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          placeholder="상품명 또는 SKU 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className={styles.btnPrimary} onClick={() => navigate('/admin/products/new')}>
          + 상품 등록
        </button>
      </div>

      <div className={styles.panel}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>SKU</th>
                <th>이미지</th>
                <th>상품명</th>
                <th>카테고리</th>
                <th>판매가</th>
                <th>상태</th>
                <th>관리</th>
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
                    {search ? '검색 결과가 없습니다.' : '등록된 상품이 없습니다.'}
                  </td>
                </tr>
              )}
              {!loading && filtered.map((p) => (
                <tr key={p._id}>
                  <td style={{ color: '#888', fontSize: 12 }}>{p.sku}</td>
                  <td>
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 3, background: '#f0f0f0' }}
                      />
                    ) : (
                      <div style={{ width: 40, height: 40, background: '#f0f0f0', borderRadius: 3 }} />
                    )}
                  </td>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.price.toLocaleString()}원</td>
                  <td>
                    <span className={`${styles.badge} ${p.status === '신상품' ? styles.badgeBlue : styles.badgeGreen}`}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '6px' }}>
                    <button className={styles.btnSmall} onClick={() => navigate(`/admin/products/${p._id}/edit`)}>
                      수정
                    </button>
                    <button
                      className={styles.btnSmall}
                      style={{ color: '#e74c3c', borderColor: '#e74c3c' }}
                      onClick={() => handleDelete(p._id, p.name)}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 페이지네이션 */}
        {!loading && pagination.totalPages > 1 && (
          <div className={pStyles.pagination}>
            <button
              className={pStyles.pageBtn}
              disabled={!pagination.hasPrev}
              onClick={() => fetchProducts(pagination.page - 1)}
            >
              ← 이전
            </button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`${pStyles.pageBtn} ${p === pagination.page ? pStyles.pageBtnActive : ''}`}
                onClick={() => fetchProducts(p)}
              >
                {p}
              </button>
            ))}

            <button
              className={pStyles.pageBtn}
              disabled={!pagination.hasNext}
              onClick={() => fetchProducts(pagination.page + 1)}
            >
              다음 →
            </button>
          </div>
        )}

        <div className={pStyles.pageInfo}>
          전체 {pagination.total}개 · {pagination.page} / {pagination.totalPages} 페이지
        </div>
      </div>
    </>
  );
}

export default ProductManagement;
