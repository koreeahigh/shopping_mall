import { memo, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '@/api/axios';
import styles from './HomePage.module.css';

const CATEGORIES = [
  { icon: '🧥', label: '남성' },
  { icon: '👗', label: '여성' },
  { icon: '💍', label: '악세서리' },
];

const ProductCard = memo(function ProductCard({ product }) {
  const navigate = useNavigate();
  return (
    <div className={styles.productCard} onClick={() => navigate(`/products/${product._id}`)}>
      <div className={styles.productImage}>
        {product.status === '신상품' && (
          <span className={styles.productBadge}>NEW</span>
        )}
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <span className={styles.productImageIcon}>👔</span>
        )}
      </div>
      <div className={styles.productBrand}>{product.category}</div>
      <div className={styles.productName}>{product.name}</div>
      <div className={styles.productPriceRow}>
        <span className={styles.productPrice}>{product.price.toLocaleString()}원</span>
      </div>
    </div>
  );
});

function ProductGrid({ products, loading }) {
  if (loading) {
    return (
      <div className={styles.productGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.skeletonCard}>
            <div className={styles.skeletonImage} />
            <div className={styles.skeletonLine} style={{ width: '40%' }} />
            <div className={styles.skeletonLine} style={{ width: '80%' }} />
            <div className={styles.skeletonLine} style={{ width: '30%' }} />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <p className={styles.emptyText}>등록된 상품이 없습니다.</p>;
  }

  return (
    <div className={styles.productGrid}>
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('/products', { params: { limit: 100 } })
      .then((res) => setProducts(res.data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const newProducts = products.filter((p) => p.status === '신상품').slice(0, 4);
  const bestProducts = products.slice(0, 4);

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.heroTag}>2026 Spring / Summer</p>
          <h1 className={styles.heroTitle}>
            New Season<br />Arrivals
          </h1>
          <p className={styles.heroDesc}>
            미니멀한 디자인과 고품질 소재로 완성한<br />
            새로운 시즌 컬렉션을 만나보세요.
          </p>
          <div className={styles.heroActions}>
            <button className={styles.heroPrimaryBtn} onClick={() => navigate('/products')}>
              신상품 보기
            </button>
            <button className={styles.heroSecondaryBtn} onClick={() => navigate('/products')}>
              전체 상품
            </button>
          </div>
        </div>
        <div className={styles.heroImageBox}>
          {products[0]?.image ? (
            <img
              src={products[0].image}
              alt="hero"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div className={styles.heroImagePlaceholder}>
              <span>🧥</span>
              <p>COLLECTION 2026</p>
            </div>
          )}
        </div>
      </section>

      {/* 카테고리 */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>카테고리</h2>
        </div>
        <div className={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <div
              key={cat.label}
              className={styles.categoryCard}
              onClick={() => navigate('/products')}
            >
              <span className={styles.categoryIcon}>{cat.icon}</span>
              <span className={styles.categoryLabel}>{cat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 신상품 */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>신상품</h2>
          <a className={styles.sectionMore} onClick={() => navigate('/products')}>전체보기 →</a>
        </div>
        <ProductGrid products={newProducts} loading={loading} />
      </section>

      {/* 베스트 */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>베스트</h2>
          <a className={styles.sectionMore} onClick={() => navigate('/products')}>전체보기 →</a>
        </div>
        <ProductGrid products={bestProducts} loading={loading} />
      </section>
    </div>
  );
}

export default HomePage;
