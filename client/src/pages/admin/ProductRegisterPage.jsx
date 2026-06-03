import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import axios from '@/api/axios';
import adminStyles from './AdminPage.module.css';
import styles from './ProductRegisterPage.module.css';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'FREE'];
const CATEGORIES = ['남성', '여성', '악세서리'];
const STATUSES = ['신상품', '재고있음'];

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

function ProductRegisterPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [form, setForm] = useState({
    sku: '',
    name: '',
    price: '',
    category: '',
    status: '신상품',
    sizes: [],
    colors: [],
    description: '',
  });
  const [colorInput, setColorInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cloudinary에서 받은 URL을 바로 저장 (미리보기 겸용)
  const [mainImage, setMainImage] = useState(null);
  const [extraImages, setExtraImages] = useState([]);

  const mainWidgetRef = useRef(null);
  const extraWidgetRef = useRef(null);

  // Cloudinary 위젯 초기화
  useEffect(() => {
    if (!window.cloudinary) return;

    mainWidgetRef.current = window.cloudinary.createUploadWidget(
      {
        cloudName: CLOUD_NAME,
        uploadPreset: UPLOAD_PRESET,
        multiple: false,
        sources: ['local', 'url', 'camera'],
        language: 'ko',
        styles: { palette: { window: '#FFFFFF', sourceBg: '#F4F4F5', windowBorder: '#90A0B3', tabIcon: '#111111', inactiveTabIcon: '#69778A', menuIcons: '#111111', link: '#111111', action: '#111111', inProgress: '#0078FF', complete: '#20B832', error: '#FC262E', textDark: '#000000', textLight: '#FCFFFD' } },
      },
      (error, result) => {
        if (!error && result.event === 'success') {
          setMainImage(result.info.secure_url);
        }
      }
    );

    extraWidgetRef.current = window.cloudinary.createUploadWidget(
      {
        cloudName: CLOUD_NAME,
        uploadPreset: UPLOAD_PRESET,
        multiple: true,
        maxFiles: 6,
        sources: ['local', 'url', 'camera'],
        language: 'ko',
        styles: { palette: { window: '#FFFFFF', sourceBg: '#F4F4F5', windowBorder: '#90A0B3', tabIcon: '#111111', inactiveTabIcon: '#69778A', menuIcons: '#111111', link: '#111111', action: '#111111', inProgress: '#0078FF', complete: '#20B832', error: '#FC262E', textDark: '#000000', textLight: '#FCFFFD' } },
      },
      (error, result) => {
        if (!error && result.event === 'success') {
          setExtraImages((prev) => [...prev, result.info.secure_url]);
        }
      }
    );

    return () => {
      mainWidgetRef.current?.destroy();
      extraWidgetRef.current?.destroy();
    };
  }, []);

  if (!user || user.user_type !== 'admin') {
    return (
      <div className={adminStyles.denied}>
        <div className={adminStyles.deniedIcon}>🔒</div>
        <p className={adminStyles.deniedText}>관리자 권한이 필요합니다.</p>
        <button className={adminStyles.btnPrimary} onClick={() => navigate('/')}>홈으로</button>
      </div>
    );
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSizeToggle(size) {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  }

  function handleColorKeyDown(e) {
    if ((e.key === 'Enter' || e.key === ',') && colorInput.trim()) {
      e.preventDefault();
      const newColor = colorInput.trim().replace(/,$/, '');
      if (newColor && !form.colors.includes(newColor)) {
        setForm((prev) => ({ ...prev, colors: [...prev.colors, newColor] }));
      }
      setColorInput('');
    }
  }

  function removeColor(color) {
    setForm((prev) => ({ ...prev, colors: prev.colors.filter((c) => c !== color) }));
  }

  function removeExtraImage(idx) {
    setExtraImages((prev) => prev.filter((_, i) => i !== idx));
  }

  function openMainWidget() {
    if (!mainWidgetRef.current) return alert('Cloudinary 위젯을 불러오는 중입니다. 잠시 후 다시 시도하세요.');
    mainWidgetRef.current.open();
  }

  function openExtraWidget() {
    if (!extraWidgetRef.current) return alert('Cloudinary 위젯을 불러오는 중입니다. 잠시 후 다시 시도하세요.');
    extraWidgetRef.current.open();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!mainImage) return setError('메인 이미지를 업로드해주세요.');

    setLoading(true);
    setError(null);
    try {
      await axios.post('/products', {
        ...form,
        price: Number(form.price),
        image: mainImage,
        extraImages,
      });
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || '상품 등록에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={adminStyles.layout}>
      <aside className={adminStyles.sidebar}>
        <div className={adminStyles.sideGroup}>
          <div className={adminStyles.sideGroupTitle}>상품</div>
          <button
            className={adminStyles.sideItem}
            onClick={() => navigate('/admin')}
          >
            상품 관리
          </button>
          <button className={`${adminStyles.sideItem} ${adminStyles.sideItemActive}`}>
            상품 등록
          </button>
        </div>
      </aside>

      <main className={adminStyles.main}>
        <div className={styles.header}>
          <h1 className={adminStyles.pageTitle} style={{ margin: 0 }}>새 상품 등록</h1>
          <div className={styles.headerActions}>
            <button className={adminStyles.btnOutline} onClick={() => navigate('/admin')}>
              취소
            </button>
            <button className={adminStyles.btnPrimary} type="submit" form="productForm" disabled={loading}>
              {loading ? '등록 중...' : '등록하기'}
            </button>
          </div>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <form id="productForm" onSubmit={handleSubmit}>
          <div className={styles.formLayout}>
            {/* 왼쪽 */}
            <div className={styles.formLeft}>
              {/* 기본 정보 */}
              <div className={adminStyles.panel}>
                <div className={adminStyles.panelTitle}>기본 정보</div>
                <div className={styles.fieldGroup}>
                  <div className={styles.row2}>
                    <div className={adminStyles.formField}>
                      <label className={adminStyles.formLabel}>SKU *</label>
                      <input
                        className={adminStyles.formInput}
                        name="sku"
                        value={form.sku}
                        onChange={handleChange}
                        placeholder="예: TOP-001"
                        required
                      />
                    </div>
                    <div className={adminStyles.formField}>
                      <label className={adminStyles.formLabel}>상품명 *</label>
                      <input
                        className={adminStyles.formInput}
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="상품명을 입력하세요"
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.row2}>
                    <div className={adminStyles.formField}>
                      <label className={adminStyles.formLabel}>판매가격 *</label>
                      <input
                        className={adminStyles.formInput}
                        name="price"
                        type="number"
                        min="0"
                        value={form.price}
                        onChange={handleChange}
                        placeholder="0"
                        required
                      />
                    </div>
                    <div className={adminStyles.formField}>
                      <label className={adminStyles.formLabel}>카테고리 *</label>
                      <select
                        className={adminStyles.formInput}
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="">선택하세요</option>
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className={adminStyles.formField}>
                    <label className={adminStyles.formLabel}>상품 상태 *</label>
                    <div className={styles.radioGroup}>
                      {STATUSES.map((s) => (
                        <label key={s} className={styles.radioLabel}>
                          <input
                            type="radio"
                            name="status"
                            value={s}
                            checked={form.status === s}
                            onChange={handleChange}
                          />
                          {s}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 상품 옵션 */}
              <div className={adminStyles.panel}>
                <div className={adminStyles.panelTitle}>상품 옵션</div>
                <div className={styles.fieldGroup}>
                  <div className={adminStyles.formField}>
                    <label className={adminStyles.formLabel}>사이즈</label>
                    <div className={styles.sizeGroup}>
                      {SIZES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className={`${styles.sizeBtn} ${form.sizes.includes(s) ? styles.sizeBtnActive : ''}`}
                          onClick={() => handleSizeToggle(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={adminStyles.formField}>
                    <label className={adminStyles.formLabel}>
                      색상 <span className={styles.inputHint}>(입력 후 Enter 또는 , 로 추가)</span>
                    </label>
                    <div className={styles.tagInputWrap}>
                      {form.colors.map((c) => (
                        <span key={c} className={styles.tag}>
                          {c}
                          <button
                            type="button"
                            className={styles.tagRemove}
                            onClick={() => removeColor(c)}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <input
                        className={styles.tagInput}
                        placeholder={form.colors.length === 0 ? '예: 블랙, 화이트' : ''}
                        value={colorInput}
                        onChange={(e) => setColorInput(e.target.value)}
                        onKeyDown={handleColorKeyDown}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 상품 설명 */}
              <div className={adminStyles.panel}>
                <div className={adminStyles.panelTitle}>상품 설명</div>
                <textarea
                  className={adminStyles.formTextarea}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="상품 설명을 입력하세요 (선택)"
                  style={{ width: '100%', minHeight: 140, boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* 오른쪽 - 이미지 */}
            <div className={styles.formRight}>
              {/* 메인 이미지 */}
              <div className={adminStyles.panel}>
                <div className={adminStyles.panelTitle}>메인 이미지 *</div>
                <div className={styles.mainImageBox} onClick={openMainWidget}>
                  {mainImage ? (
                    <img src={mainImage} alt="메인 이미지" className={styles.imagePreview} />
                  ) : (
                    <div className={styles.imagePlaceholder}>
                      <span className={styles.imagePlaceholderIcon}>↑</span>
                      <span>클릭하여 업로드</span>
                      <span className={styles.imagePlaceholderSub}>Cloudinary 위젯 사용</span>
                    </div>
                  )}
                </div>
                {mainImage && (
                  <button
                    type="button"
                    className={adminStyles.btnOutline}
                    style={{ marginTop: 8, width: '100%', fontSize: 12 }}
                    onClick={() => setMainImage(null)}
                  >
                    이미지 제거
                  </button>
                )}
              </div>

              {/* 추가 이미지 */}
              <div className={adminStyles.panel}>
                <div className={adminStyles.panelTitle}>추가 이미지</div>
                <div className={styles.extraImageGrid}>
                  {extraImages.map((src, i) => (
                    <div key={i} className={styles.extraImageItem}>
                      <img src={src} alt={`추가 이미지 ${i + 1}`} className={styles.extraImageThumb} />
                      <button
                        type="button"
                        className={styles.extraImageRemove}
                        onClick={() => removeExtraImage(i)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <div className={styles.extraImageAdd} onClick={openExtraWidget}>
                    +
                  </div>
                </div>
                <p className={styles.imageHint}>최대 6장 · Cloudinary 위젯으로 업로드</p>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

export default ProductRegisterPage;
