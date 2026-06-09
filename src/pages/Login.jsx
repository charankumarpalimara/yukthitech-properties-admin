import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { sendOtp, verifyOtp, clearError } from '../redux/slices/authSlice';
import { requestNotificationPermission } from '../service/firebaseNotifications';
import { getDefaultHomePath } from '../utils/authPermissions';
import AdminLoginScreen from '../components/auth/AdminLoginScreen';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoading, error, user, devOtp } = useSelector((state) => state.auth) || {};

  const [step, setStep] = useState('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');

  useEffect(() => {
    document.body.classList.add('admin-panel');
    document.documentElement.style.fontSize = '14px';
    return () => {
      document.body.classList.remove('admin-panel');
      document.documentElement.style.fontSize = '';
    };
  }, []);

  useEffect(() => {
    if (user) {
      requestNotificationPermission();
      navigate(getDefaultHomePath(user));
    }
  }, [user, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (devOtp) {
      toast.success(`Dev OTP: ${devOtp}`, { duration: 10000, icon: '🔑' });
    }
  }, [devOtp]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (mobile.length !== 10) return toast.error('Enter a valid 10-digit mobile number');

    const result = await dispatch(sendOtp({ mobile }));
    if (!result.error) {
      toast.success('OTP sent to your mobile number');
      setStep('otp');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 4) return toast.error('Enter a valid 4-digit OTP');

    const result = await dispatch(verifyOtp({ mobile, otp }));
    if (!result.error) {
      toast.success('Logged in successfully!');
      navigate(getDefaultHomePath(result.payload));
    }
  };

  const handleBack = () => {
    setStep('mobile');
    setOtp('');
    dispatch(clearError());
  };

  return (
    <AdminLoginScreen
      step={step}
      mobile={mobile}
      otp={otp}
      setMobile={setMobile}
      setOtp={setOtp}
      isLoading={isLoading}
      error={error}
      onSendOtp={handleSendOtp}
      onVerify={handleVerify}
      onBack={handleBack}
    />
  );
}
