import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, Mail, Lock, User, MapPin, Briefcase, CheckCircle2, Circle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'vendor',
    companyName: '',
    address: '',
    vendorId: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const { sendOtp, registerWithOtp } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    let newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Full Name is required';

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      newErrors.email = 'Invalid email format (e.g. valid@example.com)';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.password)) {
      newErrors.password = 'Please meet all password strength requirements';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company Name is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for the field when typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      await sendOtp(registerData);
      setShowOtpScreen(true);
    } catch (error) {
      console.error('OTP Send error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      alert('Please enter a 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await registerWithOtp(formData.email, otpValue);
      navigate('/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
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
          <span className="font-semibold cursor-pointer border-b-2 border-white">Register</span>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-grow flex items-center justify-center p-4">
        {!showOtpScreen ? (
          <div className="max-w-2xl w-full bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-b from-gray-100 to-white pt-8 pb-4 text-center border-b border-gray-100 relative">
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
                <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full">
                  <path fill="#4A5568" fillOpacity="1" d="M0,96L80,112C160,128,320,160,480,154.7C640,149,800,107,960,101.3C1120,96,1280,128,1360,144L1440,160L1440,0L1360,0C1280,0,1120,0,960,0C800,0,640,0,480,0C320,0,160,0,80,0L0,0Z"></path>
                </svg>
              </div>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full border border-gray-200 shadow-sm mb-3 relative z-10">
                <User className="h-8 w-8 text-slate-700" />
              </div>
              <h2 className="text-2xl font-bold text-slate-700 relative z-10">REGISTRATION</h2>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="John Doe"
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="your.email@example.com"
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setPasswordFocused(true)}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter password"
                  />
                  {(passwordFocused || formData.password.length > 0) && !errors.password && (
                    <p className={`text-xs mt-1.5 ${
                      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.password)
                        ? 'text-green-600 font-medium'
                        : 'text-amber-600'
                    }`}>
                      {/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.password)
                        ? '✓ Password is strong'
                        : `Password needs: ${[
                            formData.password.length < 8 ? '8+ chars' : '',
                            !/[A-Z]/.test(formData.password) ? '1 uppercase letter' : '',
                            !/[a-z]/.test(formData.password) ? '1 lowercase letter' : '',
                            !/\d/.test(formData.password) ? '1 number' : '',
                            !/[@$!%*?&]/.test(formData.password) ? '1 special character' : '',
                          ].filter(Boolean).join(', ')}`}
                    </p>
                  )}
                  {errors.password && <p className="text-red-500 text-xs mt-1.5">{errors.password}</p>}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Confirm password"
                  />
                  {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500"
                  >
                    <option value="vendor">Vendor</option>
                    <option value="auditor">Auditor</option>
                  </select>
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.companyName ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="ABC Corporation"
                  />
                  {errors.companyName && <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>}
                </div>

                {/* Vendor ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vendor ID (if applicable)
                  </label>
                  <input
                    type="text"
                    name="vendorId"
                    value={formData.vendorId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500"
                    placeholder="VEN-001"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-slate-500 ${errors.address ? 'border-red-500' : 'border-gray-300'}`}
                  rows="2"
                  placeholder="Enter full address"
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-md transition-colors disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Register'}
                </button>
              </div>
            </form>

            <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-600">
                Already registered?{' '}
                <Link to="/login" className="text-blue-600 hover:underline">
                  Login Here
                </Link>
              </p>
            </div>
          </div>
        ) : (
          /* OTP Screen */
          <div className="max-w-md w-full bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-b from-gray-100 to-white pt-8 pb-4 text-center border-b border-gray-100 relative">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full border border-gray-200 shadow-sm mb-3">
                <Mail className="h-8 w-8 text-slate-700" />
              </div>
              <h2 className="text-2xl font-bold text-slate-700">VERIFY OTP</h2>
              <p className="text-sm text-gray-500 mt-2 px-4">
                Please enter the 6-digit OTP sent to <br /><span className="font-semibold text-gray-700">{formData.email}</span>
              </p>
            </div>

            <form onSubmit={handleVerifyOtp} className="p-8">
              <div className="flex justify-center gap-2 mb-6">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="w-10 h-12 text-center text-xl font-bold border border-gray-300 rounded-md focus:outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-md transition-colors disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify & Complete Registration'}
              </button>

              <div className="mt-4 text-center">
                <button type="button" onClick={() => setShowOtpScreen(false)} className="text-sm text-blue-600 hover:underline">
                  Back to Registration
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-slate-600 text-center py-3 text-white text-xs">
        Copyright © 2026 | NEEPCO (North Eastern Electric Power Corporation Limited) | All rights reserved.
      </footer>
    </div>
  );
};

export default Register;

