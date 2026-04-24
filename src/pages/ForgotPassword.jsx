import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import api from '../utils/api';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: email, 2: token, 3: success
  const [formData, setFormData] = useState({
    email: '',
    resetToken: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const navigate = useNavigate();

  const validateEmail = () => {
    let newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateToken = () => {
    let newErrors = {};
    
    if (!formData.resetToken.trim()) {
      newErrors.resetToken = 'Reset token is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    let newErrors = {};
    
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must be at least 8 characters long, contain 1 uppercase, 1 lowercase, 1 number, and 1 special character';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const handleSendToken = async (e) => {
    e.preventDefault();
    
    if (!validateEmail()) return;
    
    setLoading(true);
    
    try {
      const response = await api.post('/auth/forgot-password', {
        email: formData.email
      });
      
      if (response.data.success) {
        setStep(2);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to send reset token';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (!validateToken() || !validatePassword()) return;
    
    setLoading(true);
    
    try {
      const response = await api.post('/auth/reset-password', {
        resetToken: formData.resetToken,
        newPassword: formData.newPassword
      });
      
      if (response.data.success) {
        setStep(3);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to reset password';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header Bar */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <div className="flex-shrink-0 bg-red-600 rounded-full w-16 h-16 flex items-center justify-center text-white font-bold text-lg border-4 border-red-200">
            NEEPCO
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">PROCUREMENT & VENDOR PAYMENT PORTAL</h1>
            <h2 className="text-sm font-semibold text-gray-600">NORTH EASTERN ELECTRIC POWER CORPORATION LIMITED</h2>
          </div>
        </div>
      </header>

      {/* Blue Nav Bar */}
      <nav className="bg-slate-700 w-full h-10 flex items-center px-8 justify-between text-white text-sm">
        <div className="flex items-center gap-6">
          <span className="cursor-pointer hover:text-gray-300">Home</span>
          <span className="font-semibold cursor-pointer border-b-2 border-white">Forgot Password</span>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-grow flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
          {/* Header section */}
          <div className="bg-gradient-to-b from-gray-100 to-white pt-8 pb-4 text-center border-b border-gray-100 relative">
            {/* Background Curve effect */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
              <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full">
                <path fill="#4A5568" fillOpacity="1" d="M0,96L80,112C160,128,320,160,480,154.7C640,149,800,107,960,101.3C1120,96,1280,128,1360,144L1440,160L1440,0L1360,0C1280,0,1120,0,960,0C800,0,640,0,480,0C320,0,160,0,80,0L0,0Z"></path>
              </svg>
            </div>
            
            {/* Mail Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full border border-gray-200 shadow-sm mb-3 relative z-10">
              <Mail className="h-8 w-8 text-slate-700" />
            </div>
            <h2 className="text-2xl font-bold text-slate-700 relative z-10">
              {step === 1 && 'Forgot Password'}
              {step === 2 && 'Reset Password'}
              {step === 3 && 'Password Reset'}
            </h2>
          </div>

          <div className="p-8">
            {errors.submit && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded text-sm mb-4">
                {errors.submit}
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleSendToken} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter your registered email"
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                <p className="text-sm text-gray-600">
                  Enter your email address and we'll send you a password reset token.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-md transition-colors disabled:opacity-50 font-semibold"
                >
                  {loading ? 'Sending...' : 'Send Reset Token'}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleResetPassword} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Reset Token
                  </label>
                  <input
                    type="text"
                    name="resetToken"
                    value={formData.resetToken}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.resetToken ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter the reset token from your email"
                  />
                  {errors.resetToken && <p className="text-red-500 text-xs mt-1">{errors.resetToken}</p>}
                </div>

                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.newPassword ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.newPassword && <p className="text-red-500 text-xs mt-1">{errors.newPassword}</p>}
                </div>

                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                </div>

                <p className="text-sm text-gray-600">
                  Enter the reset token sent to your email and choose a new password.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-md transition-colors disabled:opacity-50 font-semibold"
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}

            {step === 3 && (
              <div className="text-center space-y-4">
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                  <p className="font-semibold">Password Reset Successful!</p>
                  <p className="text-sm mt-1">Your password has been successfully reset. You can now login with your new password.</p>
                </div>
                
                <button
                  onClick={handleBackToLogin}
                  className="w-full bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-md transition-colors font-semibold"
                >
                  Go to Login
                </button>
              </div>
            )}
          </div>

          <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600">
              <button
                onClick={handleBackToLogin}
                className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <ArrowLeft size={16} />
                Back to Login
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-600 text-center py-3 text-white text-xs mt-auto">
        Copyright © 2026 | NEEPCO (North Eastern Electric Power Corporation Limited) | All rights reserved.
      </footer>
    </div>
  );
};

export default ForgotPassword;
