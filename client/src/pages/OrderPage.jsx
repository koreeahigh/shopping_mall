import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import useCartStore from '@/store/cartStore';
import axios from '@/api/axios';
import styles from './OrderPage.module.css';

const PHONE_PREFIXES = ['010', '011', '016', '017', '018', '019'];
const EMAIL_DOMAINS = ['직접입력', 'naver.com', 'gmail.com', 'daum.net', 'kakao.com', 'nate.com'];
const DELIVERY_MSGS = [
  '배송 메세지를 선택해주세요',
  '문 앞에 놓아주세요',
  '경비실에 맡겨주세요',
  '택배함에 넣어주세요',
  '부재 시 연락 바랍니다',
  '직접입력',
];
const PAYMENT_METHODS = [
  { id: 'card', label: '카드 결제' },
  { id: 'kakao_pay', label: '카카오페이' },
  { id: 'bank_transfer', label: '실시간 계좌이체' },
  { id: 'phone', label: '휴대폰 결제' },
  { id: 'virtual', label: '무통장 입금' },
];

function OrderPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { items, total, clearCart } = useCartStore();

  // 포트원 V2 — 페이지 진입 시 SDK 로드 확인
  useEffect(() => {
    if (!window.PortOne) {
      console.error('포트원 V2 SDK가 로드되지 않았습니다.');
    }
  }, []);

  // 고객 정보
  const [custName] = useState(user?.name || '');
  const [custPhonePrefix, setCustPhonePrefix] = useState('010');
  const [custPhoneMid, setCustPhoneMid] = useState('');
  const [custPhoneLast, setCustPhoneLast] = useState('');
  const [emailId, setEmailId] = useState('');
  const [emailDomain, setEmailDomain] = useState('naver.com');
  const [emailDomainInput, setEmailDomainInput] = useState('');

  // 배송 정보
  const [sameAsCustomer, setSameAsCustomer] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [address, setAddress] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [shipPhonePrefix, setShipPhonePrefix] = useState('010');
  const [shipPhoneMid, setShipPhoneMid] = useState('');
  const [shipPhoneLast, setShipPhoneLast] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState(DELIVERY_MSGS[0]);
  const [deliveryMsgInput, setDeliveryMsgInput] = useState('');

  // 결제
  const [paymentMethod, setPaymentMethod] = useState('card');

  const shippingFee = total >= 50000 ? 0 : 3000;
  const totalAmount = total + shippingFee;

  function handleSameAsCustomer(checked) {
    setSameAsCustomer(checked);
    if (checked) {
      setRecipient(custName);
      setShipPhonePrefix(custPhonePrefix);
      setShipPhoneMid(custPhoneMid);
      setShipPhoneLast(custPhoneLast);
    }
  }

  async function handleSubmit() {
    const phone = `${shipPhonePrefix}-${shipPhoneMid}-${shipPhoneLast}`;
    const email = emailDomain === '직접입력'
      ? `${emailId}@${emailDomainInput}`
      : `${emailId}@${emailDomain}`;

    if (!recipient || !zipCode || !address || !shipPhoneMid || !shipPhoneLast) {
      alert('배송 정보를 모두 입력해주세요.');
      return;
    }

    const orderItems = items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.image,
      price: item.price,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }));

    const memo = deliveryMsg === '직접입력' ? deliveryMsgInput : deliveryMsg === DELIVERY_MSGS[0] ? '' : deliveryMsg;

    // 1단계: 서버에 주문 생성
    let order;
    try {
      const res = await axios.post('/orders', {
        items: orderItems,
        shippingAddress: { recipient, phone, zipCode, address, addressDetail, memo },
        paymentMethod,
      });
      order = res.data;
    } catch (err) {
      alert(err.response?.data?.message || '주문 생성 중 오류가 발생했습니다.');
      return;
    }

    // 2단계: 포트원 V2 결제 호출
    const payMethodMap = {
      card: 'CARD',
      kakao_pay: 'EASY_PAY',
      bank_transfer: 'TRANSFER',
      phone: 'MOBILE',
      virtual: 'VIRTUAL_ACCOUNT',
    };

    const PortOne = window.PortOne;
    const response = await PortOne.requestPayment({
      storeId: 'store-dd975c96-dcfb-4ea8-a319-055c0d3d356c',
      channelKey: 'channel-key-1cabf6c7-6aa5-4328-a22e-6bf50dc47939',
      paymentId: `payment-${order.orderNumber}`,
      orderName: orderItems.length === 1
        ? orderItems[0].name
        : `${orderItems[0].name} 외 ${orderItems.length - 1}건`,
      totalAmount: order.totalAmount,
      currency: 'KRW',
      payMethod: payMethodMap[paymentMethod] || 'CARD',
      customer: {
        fullName: custName,
        phoneNumber: `${custPhonePrefix}${custPhoneMid}${custPhoneLast}`,
        email,
      },
    });

    if (response?.code) {
      // 결제 실패/취소 시 생성한 주문 삭제
      await axios.delete(`/orders/${order._id}`).catch(() => {});
      navigate('/order/fail', { state: { message: response.message || '결제가 취소되었습니다.' } });
      return;
    }

    // 결제 성공 → 서버에서 결제 검증
    try {
      const verifyRes = await axios.post(`/orders/${order._id}/verify`, {
        paymentId: `payment-${order.orderNumber}`,
      });
      await axios.delete('/cart');
      clearCart();
      navigate('/order/complete', { state: { order: verifyRes.data } });
    } catch (err) {
      navigate('/order/fail', { state: { message: err.response?.data?.message || '결제 검증 중 오류가 발생했습니다.' } });
    }
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <p>장바구니가 비어있습니다.</p>
        <button onClick={() => navigate('/')}>쇼핑 계속하기</button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        {/* ── 왼쪽: 제품 정보 ── */}
        <aside className={styles.productPanel}>
          <h2 className={styles.sectionTitle}>제품 정보</h2>
          <div className={styles.productList}>
            {items.map((item, i) => (
              <div key={i} className={styles.productItem}>
                <div className={styles.productImg}>
                  {item.product.image
                    ? <img src={item.product.image} alt={item.product.name} />
                    : <span>👔</span>
                  }
                </div>
                <div className={styles.productInfo}>
                  <p className={styles.productName}>{item.product.name}</p>
                  <p className={styles.productMeta}>
                    {item.size && `사이즈 : ${item.size} (${item.size})`}
                  </p>
                  <div className={styles.productPriceRow}>
                    <span className={styles.productQty}>수량<br />{item.quantity}</span>
                    <span className={styles.productPrice}>가격<br />{item.price.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* ── 오른쪽: 주문 폼 ── */}
        <div className={styles.formPanel}>

          {/* 고객 정보 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>고객 정보</h2>
            <div className={styles.field}>
              <label className={styles.label}>이름</label>
              <input className={styles.input} value={custName} readOnly />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>휴대폰 번호</label>
              <div className={styles.phoneRow}>
                <select className={styles.select} value={custPhonePrefix} onChange={(e) => setCustPhonePrefix(e.target.value)}>
                  {PHONE_PREFIXES.map((p) => <option key={p}>{p}</option>)}
                </select>
                <span className={styles.dash}>-</span>
                <input className={styles.phoneInput} maxLength={4} value={custPhoneMid} onChange={(e) => setCustPhoneMid(e.target.value.replace(/\D/g, ''))} />
                <span className={styles.dash}>-</span>
                <input className={styles.phoneInput} maxLength={4} value={custPhoneLast} onChange={(e) => setCustPhoneLast(e.target.value.replace(/\D/g, ''))} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>이메일 주소</label>
              <div className={styles.emailRow}>
                <input className={styles.emailInput} value={emailId} onChange={(e) => setEmailId(e.target.value)} />
                <span className={styles.at}>@</span>
                {emailDomain === '직접입력'
                  ? <input className={styles.emailDomainInput} value={emailDomainInput} onChange={(e) => setEmailDomainInput(e.target.value)} />
                  : <input className={styles.emailDomainInput} value={emailDomain} readOnly />
                }
                <select className={styles.emailDomainSelect} value={emailDomain} onChange={(e) => setEmailDomain(e.target.value)}>
                  {EMAIL_DOMAINS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* 배송 정보 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>배송 정보</h2>
            <div className={styles.checkboxRow}>
              <label className={styles.checkLabel}>
                <input type="checkbox" checked={sameAsCustomer} onChange={(e) => handleSameAsCustomer(e.target.checked)} />
                주문자 정보와 동일
              </label>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>이름</label>
              <input className={styles.input} value={recipient} onChange={(e) => setRecipient(e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>배송지</label>
              <div className={styles.zipRow}>
                <input className={styles.zipInput} placeholder="우편번호" value={zipCode} onChange={(e) => setZipCode(e.target.value)} />
                <button className={styles.zipBtn}>우편번호 찾기</button>
              </div>
              <input className={styles.input} style={{ marginTop: 8 }} placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
              <input className={styles.input} style={{ marginTop: 8 }} placeholder="상세 주소" value={addressDetail} onChange={(e) => setAddressDetail(e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>휴대폰 번호</label>
              <div className={styles.phoneRow}>
                <select className={styles.select} value={shipPhonePrefix} onChange={(e) => setShipPhonePrefix(e.target.value)}>
                  {PHONE_PREFIXES.map((p) => <option key={p}>{p}</option>)}
                </select>
                <span className={styles.dash}>-</span>
                <input className={styles.phoneInput} maxLength={4} value={shipPhoneMid} onChange={(e) => setShipPhoneMid(e.target.value.replace(/\D/g, ''))} />
                <span className={styles.dash}>-</span>
                <input className={styles.phoneInput} maxLength={4} value={shipPhoneLast} onChange={(e) => setShipPhoneLast(e.target.value.replace(/\D/g, ''))} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>배송 메세지</label>
              <select className={styles.selectFull} value={deliveryMsg} onChange={(e) => setDeliveryMsg(e.target.value)}>
                {DELIVERY_MSGS.map((m) => <option key={m}>{m}</option>)}
              </select>
              {deliveryMsg === '직접입력' && (
                <textarea
                  className={styles.textarea}
                  placeholder="배송 메세지를 입력해주세요"
                  value={deliveryMsgInput}
                  onChange={(e) => setDeliveryMsgInput(e.target.value)}
                />
              )}
            </div>
          </section>

          {/* 결제 정보 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>결제 정보</h2>
            <div className={styles.priceRow}>
              <span>합계 금액</span>
              <span>KRW {total.toLocaleString()}</span>
            </div>
            <div className={styles.priceRow}>
              <span>총 할인 금액</span>
              <span>- 0</span>
            </div>
            <div className={styles.priceRow}>
              <span>배송비</span>
              <span>{shippingFee === 0 ? '무료 배송' : `${shippingFee.toLocaleString()}원`}</span>
            </div>
            <div className={`${styles.priceRow} ${styles.priceTotal}`}>
              <span>결제 금액</span>
              <span>{totalAmount.toLocaleString()}</span>
            </div>
          </section>

          {/* 결제 방법 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>결제 방법</h2>
            <div className={styles.paymentMethods}>
              {PAYMENT_METHODS.map((m) => (
                <label key={m.id} className={styles.payLabel}>
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                  />
                  {m.label}
                </label>
              ))}
            </div>
          </section>

          <button className={styles.submitBtn} onClick={handleSubmit}>
            지금 결제하기
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderPage;
