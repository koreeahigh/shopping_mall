import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '@/api/axios';
import styles from './RegisterPage.module.css';

const AGREEMENTS = [
  { key: 'age', label: '* 만 14세 이상입니다', required: true },
  { key: 'privacy', label: '* 필수적 개인정보의 수집 및 이용에 대한 동의', required: true },
  { key: 'optional', label: '선택적 개인정보의 수집 및 이용에 대한 동의', required: false },
  { key: 'marketing', label: '광고성 정보 수신에 대한 동의', required: false },
];

function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    email: '',
    name: '',
    password: '',
    passwordConfirm: '',
    user_type: 'customer',
  });
  const [agreements, setAgreements] = useState({
    all: false,
    age: false,
    privacy: false,
    optional: false,
    marketing: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAgreementAll = (e) => {
    const checked = e.target.checked;
    setAgreements({ all: checked, age: checked, privacy: checked, optional: checked, marketing: checked });
  };

  const handleAgreementOne = (e) => {
    const { name, checked } = e.target;
    const updated = { ...agreements, [name]: checked };
    updated.all = AGREEMENTS.every((a) => updated[a.key]);
    setAgreements(updated);
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (!form.email) return setError('이메일을 입력해주세요.');
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.password) return setError('모든 필수 항목을 입력해주세요.');
    if (form.password !== form.passwordConfirm) return setError('비밀번호가 일치하지 않습니다.');
    if (!agreements.age || !agreements.privacy) return setError('필수 약관에 동의해주세요.');

    setLoading(true);
    try {
      const { passwordConfirm, ...submitData } = form;
      await axios.post('/users', submitData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || '회원가입에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formPanel}>
        <div className={styles.formInner}>
          <div className={styles.logo}>LOGO</div>

          {step === 1 ? (
            <>
              <h2 className={styles.title}>회원가입</h2>
              <form onSubmit={handleNextStep} className={styles.form}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>이메일</label>
                  <input
                    className={styles.input}
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </div>
                {error && <p className={styles.error}>{error}</p>}
                <button type="submit" className={styles.btnPrimary}>계속</button>
              </form>

              <div className={styles.divider}><span>또는</span></div>

              <p className={styles.loginLink}>
                이미 계정이 있으신가요?{' '}
                <span onClick={() => navigate('/login')} className={styles.link}>로그인</span>
              </p>
            </>
          ) : (
            <>
              <h2 className={styles.title}>정보 입력</h2>
              <p className={styles.emailDisplay}>{form.email}</p>
              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>이름 *</label>
                  <input
                    className={styles.input}
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>비밀번호 *</label>
                  <input
                    className={styles.input}
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>비밀번호 확인 *</label>
                  <input
                    className={`${styles.input} ${
                      form.passwordConfirm && form.password !== form.passwordConfirm
                        ? styles.inputError
                        : ''
                    }`}
                    type="password"
                    name="passwordConfirm"
                    value={form.passwordConfirm}
                    onChange={handleChange}
                  />
                  {form.passwordConfirm && form.password !== form.passwordConfirm && (
                    <span className={styles.fieldError}>비밀번호가 일치하지 않습니다.</span>
                  )}
                </div>

                {/* 개인정보 동의 */}
                <div className={styles.agreementBox}>
                  <p className={styles.agreementNotice}>휴대폰 인증을 위해 SMS를 보내드립니다.</p>
                  <label className={styles.agreementRow}>
                    <input
                      type="checkbox"
                      name="all"
                      checked={agreements.all}
                      onChange={handleAgreementAll}
                    />
                    <span className={styles.agreementAll}>모든 항목에 동의</span>
                  </label>
                  <div className={styles.agreementDivider} />
                  {AGREEMENTS.map((item) => (
                    <label key={item.key} className={styles.agreementRow}>
                      <input
                        type="checkbox"
                        name={item.key}
                        checked={agreements[item.key]}
                        onChange={handleAgreementOne}
                      />
                      <span className={item.required ? styles.agreementRequired : styles.agreementOptional}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>

                {error && <p className={styles.error}>{error}</p>}
                <button type="submit" className={styles.btnPrimary} disabled={loading}>
                  {loading ? '처리 중...' : '가입 완료'}
                </button>
                <button type="button" className={styles.btnSecondary} onClick={() => setStep(1)}>
                  이전
                </button>
              </form>
            </>
          )}

          <p className={styles.help}>도움말</p>
        </div>
      </div>

      <div className={styles.imagePanel} />
    </div>
  );
}

export default RegisterPage;
