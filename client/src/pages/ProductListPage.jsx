import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '@/api/axios';
import styles from './ProductListPage.module.css';

const CATEGORIES = ['전체', '아우터', '상의', '하의', '신발', '가방'];

function ProductListPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [sort, setSort] = useState('latest');

  useEffect(() => {
    axios.get('/products', { params: { limit: 100 } })
      .then((res) => setProducts(res.data.products ?? res.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() =>
    products
      .filter((p) => selectedCategory === '전체' || p.category === selectedCategory)
      .sort((a, b) => {
        if (sort === 'latest') return new Date(b.createdAt) - new Date(a.createdAt);
        if (sort === 'price_asc') return a.price - b.price;
        if (sort === 'price_desc') return b.price - a.price;
        return 0;
      }),
  [products, selectedCategory, sort]);

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>전체 상품</h1>
        <p className={styles.pageCount}>{filtered.length}개 상품</p>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.categories}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`${styles.categoryBtn} ${selectedCategory === cat ? styles.categoryBtnActive : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <select
          className={styles.sort}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="latest">최신순</option>
          <option value="price_asc">낮은 가격순</option>
          <option value="price_desc">높은 가격순</option>
        </select>
      </div>

      {loading ? (
        <div className={styles.loading}>불러오는 중...</div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🛍️</div>
          <p className={styles.emptyText}>상품이 없습니다.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((product) => (
            <div
              key={product._id}
              className={styles.card}
              onClick={() => navigate(`/products/${product._id}`)}
            >
              <div className={styles.cardImage}>
                {product.image
                  ? <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span className={styles.cardImageIcon}>👔</span>
                }
              </div>
              <div className={styles.cardCategory}>{product.category || 'etc'}</div>
              <div className={styles.cardName}>{product.name}</div>
              <div className={styles.cardPrice}>{product.price.toLocaleString()}원</div>
              {product.stock === 0 && (
                <div className={styles.cardStock}>품절</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductListPage;
