import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from '@/api/axios';
import useAuthStore from '@/store/authStore';
import useCartStore from '@/store/cartStore';
import styles from './ProductDetailPage.module.css';

function Accordion({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.accordion}>
      <button className={styles.accordionHeader} onClick={() => setOpen((v) => !v)}>
        <span>{label}</span>
        <span className={styles.accordionIcon}>{open ? '−' : '+'}</span>
      </button>
      {open && <div className={styles.accordionBody}>{children}</div>}
    </div>
  );
}

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [mainImage, setMainImage] = useState(null);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', msg }

  const { user } = useAuthStore();
  const { setCart } = useCartStore();

  useEffect(() => {
    axios
      .get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        setMainImage(res.data.image);
      })
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className={styles.loading}>불러오는 중...</div>;
  if (notFound || !product) return (
    <div className={styles.error}>
      <p>상품을 찾을 수 없습니다.</p>
      <button className={styles.backBtn} onClick={() => navigate('/products')}>← 목록으로</button>
    </div>
  );

  const allImages = [product.image, ...(product.extraImages || [])].filter(Boolean);

  async function handleAddToCart() {
    if (!user) {
      navigate('/login');
      return;
    }
    if (product.sizes?.length > 0 && !selectedSize) {
      setFeedback({ type: 'error', msg: '사이즈를 선택해주세요.' });
      return;
    }
    setAdding(true);
    try {
      const res = await axios.post('/cart', {
        productId: product._id,
        quantity: 1,
        size: selectedSize,
        color: product.colors?.[selectedColorIdx] ?? null,
      });
      setCart(res.data.items, res.data.total);
      setFeedback({ type: 'success', msg: '장바구니에 담았습니다.' });
    } catch {
      setFeedback({ type: 'error', msg: '오류가 발생했습니다. 다시 시도해주세요.' });
    } finally {
      setAdding(false);
      setTimeout(() => setFeedback(null), 2500);
    }
  }

  return (
    <div className={styles.page}>
      {/* 상단 레이아웃: 이미지 + 정보 */}
      <div className={styles.layout}>
        {/* 왼쪽: 메인 이미지 */}
        <div className={styles.imageSection}>
          <div className={styles.mainImageBox}>
            {mainImage ? (
              <img src={mainImage} alt={product.name} className={styles.mainImage} />
            ) : (
              <span className={styles.imageIcon}>👔</span>
            )}
          </div>
        </div>

        {/* 오른쪽: 상품 정보 */}
        <div className={styles.info}>
          {/* 상품명 */}
          <h1 className={styles.name}>{product.name}</h1>

          {/* 소재 요약 */}
          {product.description && (
            <p className={styles.materialSummary}>{product.description}</p>
          )}

          {/* 색상 선택 */}
          {product.colors?.length > 0 && (
            <div className={styles.colorSection}>
              <div className={styles.colorLabel}>
                PINK COLOR
                <span className={styles.colorName}>{product.colors[selectedColorIdx]}</span>
              </div>
              <div className={styles.colorThumbs}>
                {allImages.map((src, i) => (
                  <button
                    key={i}
                    className={`${styles.colorThumb} ${selectedColorIdx === i ? styles.colorThumbActive : ''}`}
                    onClick={() => { setSelectedColorIdx(i); setMainImage(src); }}
                  >
                    <img src={src} alt={`color-${i}`} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 가격 */}
          <div className={styles.price}>
            ₩{product.price.toLocaleString()}
          </div>

          {/* 사이즈 선택 */}
          {product.sizes?.length > 0 && (
            <div className={styles.sizeSection}>
              <div className={styles.sizeLabel}>SIZE</div>
              <div className={styles.sizeGrid}>
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    className={`${styles.sizeBtn} ${selectedSize === s ? styles.sizeBtnActive : ''}`}
                    onClick={() => setSelectedSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 피드백 메시지 */}
          {feedback && (
            <div className={`${styles.feedback} ${feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError}`}>
              {feedback.msg}
            </div>
          )}

          {/* 버튼 영역 */}
          <div className={styles.btnRow}>
            <button className={styles.cartAddBtn} onClick={handleAddToCart} disabled={adding}>
              {adding ? '담는 중...' : '장바구니'}
            </button>
            <button className={styles.purchaseBtn} onClick={handleAddToCart} disabled={adding}>
              구매하기
            </button>
          </div>

          {/* 구분선 */}
          <div className={styles.divider} />

          {/* 아코디언 */}
          <Accordion label="소재정보">
            <p>Goodcell Cotton EPA, Nylon 10%</p>
            <p className={styles.accordionText}>고품질 소재로 제작되어 편안한 착용감을 제공합니다.</p>
          </Accordion>
          <Accordion label="배송/교환/반품">
            <p className={styles.accordionText}>배송: 주문일 기준 2~3 영업일 이내 출고</p>
            <p className={styles.accordionText}>교환/반품: 수령 후 7일 이내 가능</p>
            <p className={styles.accordionText}>단, 착용 후 세탁된 상품은 교환/반품 불가</p>
          </Accordion>
          <Accordion label="사이즈 정보">
            <p className={styles.accordionText}>상품 상세 이미지 내 사이즈 표를 참고해 주세요.</p>
          </Accordion>

          {/* SKU */}
          {product.sku && (
            <div className={styles.sku}>SKU · {product.sku}</div>
          )}
        </div>
      </div>

      {/* 추가 이미지 (전체 너비) */}
      {product.extraImages?.length > 0 && (
        <div className={styles.extraSection}>
          {product.extraImages.map((src, i) => (
            <div key={i} className={styles.extraImageBox}>
              <img src={src} alt={`detail-${i + 1}`} className={styles.extraImage} />
            </div>
          ))}
        </div>
      )}

      {/* 브랜드 정보 */}
      <div className={styles.brandSection}>
        <div className={styles.brandName}>코딩알려주는누나</div>
        <div className={styles.brandInfo}>
          <p>유튜브 강의는 코딩알려주는누나가 처음인데 정말 탁월한 선택이었던 것 같습니다. 👍</p>
          <p>감사합니다.</p>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
