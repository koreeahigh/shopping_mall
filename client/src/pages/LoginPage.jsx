import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '@/api/axios';
import useAuthStore from '@/store/authStore';
import styles from './LoginPage.module.css';

function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailNext = (e) => {
    e.preventDefault();
    if (!email) return setError('이메일을 입력해주세요.');
    setError('');
    setStep(2);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password) return setError('비밀번호를 입력해주세요.');
    setLoading(true);
    try {
      const res = await axios.post('/auth/login', { email, password });
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formPanel}>
        <div className={styles.formInner}>

          {/* 로고 */}
          <div className={styles.logo}>SHOPdemo</div>

          <h2 className={styles.title}>로그인 또는 등록</h2>

          {step === 1 ? (
            <form onSubmit={handleEmailNext} className={styles.form}>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>이메일</label>
                <input
                  className={styles.input}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  autoFocus
                />
              </div>
              {error && <p className={styles.error}>{error}</p>}
              <button type="submit" className={styles.btnPrimary}>계속</button>
              <button type="button" className={styles.btnQr}>
                <span className={styles.qrIcon}>▦</span> QR 코드로 로그인
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className={styles.form}>
              <p className={styles.emailDisplay}>{email}</p>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>비밀번호</label>
                <input
                  className={styles.input}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                />
              </div>
              {error && <p className={styles.error}>{error}</p>}
              <button type="submit" className={styles.btnPrimary} disabled={loading}>
                {loading ? '처리 중...' : '로그인'}
              </button>
              <button type="button" className={styles.btnSecondary} onClick={() => { setStep(1); setError(''); }}>
                이전
              </button>
            </form>
          )}

          {/* 소셜 로그인 */}
          <div className={styles.socialSection}>
            <p className={styles.socialLabel}>다음을 통해 액세스:</p>
            <p className={styles.socialDesc}>
              소셜 계정을 통해 로그인함으로써 다음과 같이 내 계정을 연결하는 데 동의합니다.{' '}
              <span className={styles.link}>개인정보 보호 정책</span>
            </p>
            <button className={`${styles.socialBtn} ${styles.kakao}`}>
              <span>● 다음을 통해 계속 진행: KAKAO</span>
            </button>
            <button className={`${styles.socialBtn} ${styles.naver}`}>
              <span>N 다음을 통해 계속 진행: NAVER</span>
            </button>
            <button className={`${styles.socialBtn} ${styles.google}`}>
              <span>G 다음을 통해 계속 진행: GOOGLE</span>
            </button>
          </div>

          <p className={styles.help}>도움말</p>
        </div>
      </div>

      <div className={styles.imagePanel} />
    </div>
  );
}

export default LoginPage;