import React, { useState } from 'react';
import styled from 'styled-components';
import {
  ProfessionalCard,
  ProfessionalInput,
  ProfessionalButton,
  Icon,
  createValidationRules,
} from '../ui';

const StepContainer = styled.div`
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const WelcomeSection = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const WelcomeTitle = styled.h1`
  color: #667eea;
  font-size: 2rem;
  margin-bottom: 1rem;
  font-weight: 700;
`;

const WelcomeSubtitle = styled.p`
  color: #6c757d;
  font-size: 1.1rem;
  line-height: 1.6;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid #e9ecef;
`;

const Tab = styled.button`
  flex: 1;
  padding: 1rem;
  background: none;
  border: none;
  border-bottom: 3px solid ${props => props.$active ? '#667eea' : 'transparent'};
  color: ${props => props.$active ? '#667eea' : '#6c757d'};
  font-size: 1.1rem;
  font-weight: ${props => props.$active ? '700' : '500'};
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Yekan Bakh', sans-serif;
  margin-bottom: -2px;

  &:hover {
    color: #667eea;
    background: linear-gradient(135deg, #f8f9ff 0%, #e8f4fd 100%);
  }
`;

const FormGrid = styled.div`
  display: grid;
  gap: 1.5rem;
`;

const OTPContainer = styled.div`
  background: linear-gradient(135deg, #e8f4fd 0%, #f8f9ff 100%);
  border: 2px solid #667eea;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  margin-top: 2rem;
`;

const OTPTitle = styled.h3`
  color: #667eea;
  margin-bottom: 1rem;
`;

const OTPInput = styled.input`
  width: 100%;
  max-width: 300px;
  padding: 1rem;
  font-size: 1.5rem;
  text-align: center;
  border: 2px solid #667eea;
  border-radius: 8px;
  font-family: 'Yekan Bakh', sans-serif;
  letter-spacing: 0.5rem;
  margin: 1rem auto;

  &:focus {
    outline: none;
    border-color: #764ba2;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const ResendButton = styled.button`
  background: none;
  border: none;
  color: #667eea;
  text-decoration: underline;
  cursor: pointer;
  font-family: 'Yekan Bakh', sans-serif;
  font-size: 0.9rem;
  margin-top: 1rem;

  &:hover {
    color: #764ba2;
  }

  &:disabled {
    color: #9ca3af;
    cursor: not-allowed;
  }
`;

const Timer = styled.div`
  color: #6c757d;
  font-size: 0.9rem;
  margin-top: 0.5rem;
`;

const RegisterStep = ({ onRegisterComplete }) => {
  const [mode, setMode] = useState('register'); // 'register' or 'login'
  const [step, setStep] = useState('form'); // 'form', 'otp', 'password'
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    password: '',
  });
  const [otp, setOtp] = useState('');
  const [receivedOTP, setReceivedOTP] = useState(''); // OTP received from API (for testing)
  const [timer, setTimer] = useState(120); // 2 minutes
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validation rules
  const validationRules = {
    fullName: [
      createValidationRules.required('نام کامل الزامی است'),
      createValidationRules.minLength(3, 'نام کامل باید حداقل 3 کاراکتر باشد'),
    ],
    mobile: [
      createValidationRules.required('شماره همراه الزامی است'),
      createValidationRules.pattern(/^09\d{9}$/, 'شماره همراه باید با 09 شروع شده و 11 رقم باشد'),
    ],
    password: [
      createValidationRules.required('رمز عبور الزامی است'),
      createValidationRules.minLength(6, 'رمز عبور باید حداقل 6 کاراکتر باشد'),
    ],
  };

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle mode switch
  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setStep('form');
    setOtp('');
    setReceivedOTP(''); // Reset received OTP
    setFormData({
      fullName: '',
      mobile: formData.mobile, // Keep mobile if already entered
      password: '',
    });
  };

  // Start timer
  React.useEffect(() => {
    if (step === 'otp' && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [step, timer]);

  // Format timer
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle register - send OTP
  const handleSendOTP = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5522'}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          mobile: formData.mobile,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        // Store OTP for testing (TODO: Remove in production)
        if (data.otp) {
          setReceivedOTP(data.otp);
        }
        setStep('otp');
        setTimer(120);
        setCanResend(false);
      } else {
        alert(data.message || 'خطا در ارسال کد تایید. لطفاً دوباره تلاش کنید.');
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      alert('خطا در ارسال کد تایید. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  // Handle verify OTP
  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      alert('کد تایید باید 6 رقم باشد');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5522'}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: formData.mobile,
          otp: otp,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // OTP verified, now ask for password
        setStep('password');
      } else {
        const errorMsg = data.message || 'کد تایید نادرست است';
        alert(`خطا: ${errorMsg}`);
      }
    } catch (error) {
      console.error('❌ Error verifying OTP:', error);
      alert('خطا در تایید کد. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  // Handle set password after OTP verification
  const handleSetPassword = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5522'}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          mobile: formData.mobile,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const userData = {
          fullName: data.user?.fullName || formData.fullName,
          mobile: data.user?.mobile || formData.mobile,
        };

        localStorage.setItem('userToken', data.token);
        localStorage.setItem('userData', JSON.stringify(userData));
        
        alert('✅ ثبت نام با موفقیت انجام شد!');
        onRegisterComplete(userData);
      } else {
        const errorMsg = data.message || 'خطا در ثبت نام';
        alert(`خطا: ${errorMsg}`);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      alert('خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  // Handle login with password
  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5522'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: formData.mobile,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const userData = {
          fullName: data.user?.fullName || formData.fullName,
          mobile: data.user?.mobile || formData.mobile,
        };

        localStorage.setItem('userToken', data.token);
        localStorage.setItem('userData', JSON.stringify(userData));
        
        alert('✅ ورود موفقیت‌آمیز بود!');
        onRegisterComplete(userData);
      } else {
        const errorMsg = data.message || 'خطا در ورود';
        alert(`خطا: ${errorMsg}`);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      alert('خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  // Handle resend OTP
  const handleResendOTP = async () => {
    setCanResend(false);
    setTimer(120);
    await handleSendOTP();
  };

  return (
    <StepContainer>
      <WelcomeSection>
        <WelcomeTitle>خوش آمدید به سیستم استعلام آسانسور</WelcomeTitle>
        <WelcomeSubtitle>
          {step === 'form' 
            ? 'برای شروع، لطفاً اطلاعات خود را وارد کنید'
            : step === 'otp'
            ? 'کد تایید ارسال شد'
            : 'رمز عبور خود را تعیین کنید'
          }
        </WelcomeSubtitle>
      </WelcomeSection>

      {step === 'form' ? (
        <>
          <TabContainer>
            <Tab $active={mode === 'register'} onClick={() => handleModeSwitch('register')}>
              ثبت‌نام
            </Tab>
            <Tab $active={mode === 'login'} onClick={() => handleModeSwitch('login')}>
              ورود
            </Tab>
          </TabContainer>

          <ProfessionalCard
            title={mode === 'register' ? 'ثبت‌نام' : 'ورود'}
            subtitle={mode === 'register' ? 'حساب کاربری جدید ایجاد کنید' : 'با رمز عبور خود وارد شوید'}
            icon={<Icon name={mode === 'register' ? 'user' : 'key'} size="xl" />}
            iconVariant="primary"
            elevation="medium"
          >
            <FormGrid>
              {mode === 'register' && (
                <ProfessionalInput
                  label="نام کامل"
                  required
                  value={formData.fullName}
                  onChange={(value) => handleInputChange('fullName', value)}
                  placeholder="نام و نام خانوادگی خود را وارد کنید"
                  validationRules={validationRules.fullName}
                />
              )}

              <ProfessionalInput
                label="شماره همراه"
                required
                helpText="مثال: 09123456789"
                value={formData.mobile}
                onChange={(value) => handleInputChange('mobile', value)}
                placeholder="09123456789"
                type="tel"
                maxLength={11}
                validationRules={validationRules.mobile}
              />

              {mode === 'login' && (
                <ProfessionalInput
                  label="رمز عبور"
                  required
                  helpText="رمز عبور خود را وارد کنید"
                  value={formData.password}
                  onChange={(value) => handleInputChange('password', value)}
                  placeholder="رمز عبور"
                  type="password"
                  validationRules={validationRules.password}
                />
              )}

              <div style={{ marginTop: '1rem' }}>
                <ProfessionalButton
                  variant="primary"
                  onClick={mode === 'register' ? handleSendOTP : handleLogin}
                  disabled={
                    loading ||
                    !formData.mobile ||
                    !/^09\d{9}$/.test(formData.mobile) ||
                    (mode === 'register' && (!formData.fullName || formData.fullName.length < 3)) ||
                    (mode === 'login' && (!formData.password || formData.password.length < 6))
                  }
                  fullWidth
                >
                  {loading ? 'در حال پردازش...' : mode === 'register' ? 'ارسال کد تایید' : 'ورود'}
                </ProfessionalButton>
              </div>
            </FormGrid>
          </ProfessionalCard>
        </>
      ) : step === 'otp' ? (
        <ProfessionalCard
          title="تایید شماره همراه"
          subtitle={`کد تایید به شماره ${formData.mobile} ارسال شد`}
          icon={<Icon name="lock" size="xl" />}
          iconVariant="success"
          elevation="medium"
        >
          <OTPContainer>
            <OTPTitle>کد تایید 6 رقمی را وارد کنید</OTPTitle>
            {/* Display OTP for testing - TODO: Remove in production */}
            {receivedOTP && (
              <div style={{
                background: '#fff',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                border: '2px dashed #667eea'
              }}>
                <div style={{ color: '#6c757d', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  کد تایید (فقط برای تست):
                </div>
                <div style={{
                  color: '#667eea',
                  fontSize: '1.8rem',
                  fontWeight: 'bold',
                  letterSpacing: '0.3rem',
                  fontFamily: 'monospace'
                }}>
                  {receivedOTP}
                </div>
              </div>
            )}
            <OTPInput
              type="text"
              value={otp}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '');
                if (value.length <= 6) {
                  setOtp(value);
                }
              }}
              placeholder="------"
              maxLength={6}
            />
            <Timer>زمان باقیمانده: {formatTimer(timer)}</Timer>
            <ResendButton onClick={handleResendOTP} disabled={!canResend || loading}>
              {canResend ? 'ارسال مجدد کد' : 'لطفاً صبر کنید...'}
            </ResendButton>
          </OTPContainer>

          <div style={{ marginTop: '2rem' }}>
            <ProfessionalButton
              variant="success"
              onClick={handleVerifyOTP}
              disabled={loading || otp.length !== 6}
              fullWidth
            >
              {loading ? 'در حال بررسی...' : 'تایید کد'}
            </ProfessionalButton>
          </div>
        </ProfessionalCard>
      ) : (
        <ProfessionalCard
          title="تعیین رمز عبور"
          subtitle="رمز عبور خود را برای ورودهای بعدی تعیین کنید"
          icon={<Icon name="key" size="xl" />}
          iconVariant="primary"
          elevation="medium"
        >
          <FormGrid>
            <ProfessionalInput
              label="رمز عبور"
              required
              helpText="حداقل 6 کاراکتر"
              value={formData.password}
              onChange={(value) => handleInputChange('password', value)}
              placeholder="رمز عبور خود را وارد کنید"
              type="password"
              validationRules={validationRules.password}
            />

            <div style={{ marginTop: '1rem' }}>
              <ProfessionalButton
                variant="primary"
                onClick={handleSetPassword}
                disabled={loading || !formData.password || formData.password.length < 6}
                fullWidth
              >
                {loading ? 'در حال ثبت...' : 'تکمیل ثبت نام'}
              </ProfessionalButton>
            </div>
          </FormGrid>
        </ProfessionalCard>
      )}
    </StepContainer>
  );
};

export default RegisterStep;
