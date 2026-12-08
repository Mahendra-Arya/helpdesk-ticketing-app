// src/pages/Register.jsx
import React, { useState } from 'react';
import { Headset, Eye, EyeOff, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password) {
      setErrorMsg('Nama, email, dan password wajib diisi.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password minimal harus terdiri dari 8 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);

    try {
      const response = await API.post('/auth/register', {
        name: cleanName,
        email: cleanEmail,
        password
      });

      setSuccessMsg(response.data?.message || 'Registrasi berhasil! Mengalihkan ke halaman login...');
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');

      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-130">
        {/* Panel Kiri: Form Register */}
        <div className="bg-[#0256B3] text-white p-8 md:p-10 flex flex-col justify-center relative overflow-hidden">
          <div className="relative z-10 max-w-sm mx-auto w-full">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-2 tracking-tight">Daftar Akun</h2>
            <p className="text-blue-100 text-xs mb-6">
              Buat akun Employee untuk mengajukan dan memantau tiket bantuan IT.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-[#E52E42] text-white text-xs font-semibold rounded-xl">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-600 text-white text-xs font-semibold rounded-xl">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
              <input
                type="text"
                placeholder="Nama Lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
                className="w-full bg-white/10 border border-white/20 rounded-full px-5 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-60"
              />

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="w-full bg-white/10 border border-white/20 rounded-full px-5 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-60"
              />

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password (Min. 8 Karakter)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  disabled={loading}
                  className="w-full bg-white/10 border border-white/20 rounded-full pl-5 pr-12 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white transition focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Konfirmasi Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  disabled={loading}
                  className="w-full bg-white/10 border border-white/20 rounded-full pl-5 pr-12 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white transition focus:outline-none cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#E52E42] hover:bg-red-600 text-white font-bold px-8 py-3 rounded-full shadow-lg transition active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Mendaftarkan...' : 'Sign Up'}
                </button>
              </div>
            </form>

            <div className="mt-6 pt-4 border-t border-white/15 text-center text-xs text-blue-100">
              Sudah punya akun?{' '}
              <Link to="/login" className="text-white font-bold underline hover:text-blue-200 transition">
                Sign In di sini
              </Link>
            </div>
          </div>
        </div>

        {/* Panel Kanan: Branding */}
        <div className="p-8 md:p-10 flex flex-col justify-between items-center text-center bg-slate-50">
          <div className="flex items-center gap-2 self-end text-[#0256B3] font-bold text-xs">
            <div className="w-7 h-7 bg-linear-to-tr from-indigo-600 to-blue-500 rounded-full flex items-center justify-center text-white shadow-md">
              <Headset className="w-3.5 h-3.5" />
            </div>
            HELPDESK PRO
          </div>

          <div className="my-auto flex flex-col items-center">
            <div className="w-48 h-36 bg-blue-50/80 border border-blue-100 rounded-2xl flex items-center justify-center shadow-inner mb-6">
              <UserPlus className="w-20 h-20 text-[#0256B3]" />
            </div>
            <h1 className="text-xl font-black text-[#0256B3] tracking-wider uppercase">Employee Portal</h1>
            <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-semibold">
              Registrasi Pengguna Baru
            </p>
          </div>

          <p className="text-[10px] text-slate-400">Beta v1.0 • Internal System</p>
        </div>
      </div>
    </div>
  );
};

export default Register;