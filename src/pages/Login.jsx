import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, Mail, Lock, User, RefreshCw, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    captcha: '',
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [captchaText, setCaptchaText] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Simple Captcha Generator
  const generateCaptcha = () => {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let captcha = '';
    for (let i = 0; i < 5; i++) {
      captcha += chars[Math.floor(Math.random() * chars.length)];
    }
    setCaptchaText(captcha);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const validateForm = () => {
    let newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    if (!formData.captcha) {
      newErrors.captcha = 'Captcha is required';
    } else if (formData.captcha !== captchaText) {
      newErrors.captcha = 'Invalid Captcha text';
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error full details:', error);
      const errorMessage = error.response?.data?.message || 'Login failed. Please check credentials.';
      setErrors({ submit: errorMessage });
      generateCaptcha(); 
      setFormData({...formData, captcha: ''});
    } finally {
      setLoading(false);
    }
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
          <span className="font-semibold cursor-pointer border-b-2 border-white">Login</span>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-grow flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
          {/* Header section with curves logic */}
          <div className="bg-gradient-to-b from-gray-100 to-white pt-8 pb-4 text-center border-b border-gray-100 relative">
            {/* Background Curve effect */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
              <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full">
                <path fill="#4A5568" fillOpacity="1" d="M0,96L80,112C160,128,320,160,480,154.7C640,149,800,107,960,101.3C1120,96,1280,128,1360,144L1440,160L1440,0L1360,0C1280,0,1120,0,960,0C800,0,640,0,480,0C320,0,160,0,80,0L0,0Z"></path>
              </svg>
            </div>
            
            {/* User Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full border border-gray-200 shadow-sm mb-3 relative z-10">
              <User className="h-8 w-8 text-slate-700" />
            </div>
            <h2 className="text-2xl font-bold text-slate-700 relative z-10">LOGIN</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {errors.submit && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded text-sm">
                {errors.submit}
              </div>
            )}
            {/* Username */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Username (Email)
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Username"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <div className="text-sm">
              <Link to="/forgot-password" className="text-blue-600 hover:underline">
                Forgot Password?
              </Link>
            </div>

            {/* Captcha */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Captcha
              </label>
              <div className="flex items-center gap-3 mb-2">
                {/* Fake Captcha Image */}
                <div className="bg-slate-100 border border-slate-300 px-4 py-2 font-mono text-xl text-slate-800 tracking-widest relative overflow-hidden select-none">
                  {/* Fake Lines */}
                  <div className="absolute top-1/2 left-0 w-full h-[1px] bg-slate-400 rotate-12"></div>
                  <div className="absolute top-1/3 left-0 w-full h-[1px] bg-slate-400 -rotate-6"></div>
                  <span className="relative z-10 font-bold italic" style={{ padding: '0 5px' }}>{captchaText}</span>
                </div>
                <button
                  type="button"
                  onClick={generateCaptcha}
                  className="p-2 bg-slate-500 text-white rounded hover:bg-slate-600 transition-colors"
                >
                  <RefreshCw className="h-5 w-5" />
                </button>
              </div>
              <input
                type="text"
                name="captcha"
                value={formData.captcha}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.captcha ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter the text displayed above"
              />
              {errors.captcha && <p className="text-red-500 text-xs mt-1">{errors.captcha}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-md transition-colors disabled:opacity-50 font-semibold"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600">
              Not Registered?{' '}
              <Link to="/register" className="text-blue-600 hover:underline font-semibold">
                Register Here
              </Link>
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

export default Login;

