import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { MessageSquare, ShieldCheck, ArrowRight, Loader2, User as UserIcon, Lock, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'motion/react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
<<<<<<< HEAD
=======
  const [showPassword, setShowPassword] = useState(false);
>>>>>>> 0c01aa94dff4b488725d38978db00aa7aef809d9
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Form, 2: OTP
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/');
    }
  }, [navigate]);

  const LOGO_URL = "https://res.cloudinary.com/dey3ylteq/image/upload/f_auto,q_auto/file_00000000c53c720b85cfd32d77bd66cb_hrmmfc";

  const handleSendOTP = async () => {
    if (!username) return toast.error('Username tidak boleh kosong');
    if (!password) return toast.error('Kata sandi tidak boleh kosong');
    if (password.length < 6) return toast.error('Kata sandi minimal 6 karakter');
    if (!phone) return toast.error('Masukkan nomor WhatsApp');
    if (!/^\d+$/.test(phone)) return toast.error('Nomor WhatsApp harus berupa angka');
    if (phone.length < 10) return toast.error('Nomor WA minimal 10 digit');

    // Check if admin login
    if (username === "admin") {
      if (!password) return toast.error('Password admin diperlukan');
      if (password !== process.env.ADMIN_PASSWORD) return toast.error('Password admin salah');
      
      // Admin login success
      localStorage.setItem("role", "admin");
      localStorage.setItem("token", "admin-token");
      localStorage.setItem("username", "admin");
      toast.success('Login admin berhasil!');
      navigate('/admin');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('/api/send-otp', { username, password, phone });
      if (res.data.success) {
        if (res.data.isAdmin) {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('username', username);
          localStorage.setItem('role', 'admin');
          toast.success('Login Admin berhasil!');
          navigate('/admin');
        } else {
          toast.success('OTP telah dikirim ke WhatsApp Anda');
          setStep(2);
        }
      } else {
        toast.error('Gagal mengirim OTP atau kredensial salah');
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error('Username atau kata sandi salah');
      } else {
        toast.error('Terjadi kesalahan saat login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) return toast.error('Masukkan kode OTP');
    setLoading(true);
    try {
      const res = await axios.post('/api/verify-otp', { phone, otp });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('phone', phone);
        localStorage.setItem('username', username);
        localStorage.setItem('role', 'user');
        toast.success('Login berhasil!');
        navigate('/');
      } else {
        toast.error('OTP salah atau kadaluarsa');
      }
    } catch (error) {
      toast.error('OTP salah atau kadaluarsa');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[90vh] flex-col items-center justify-center px-4 py-20 relative overflow-hidden">
      <div className="radial-glow" />
      
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="w-full max-w-lg immersive-panel relative z-10 group"
      >
        <div className="login-logo flex flex-col items-center mb-8">
          <div className="relative mb-6">
            <div className="absolute -inset-6 bg-blue-500/20 blur-2xl rounded-full animate-pulse" />
            <img 
              src={LOGO_URL} 
              alt="PAYTOPUP" 
              className="h-[80px] w-auto object-contain relative z-10"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="space-y-4 text-center">
            <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic">
              {step === 1 ? 'Selamat' : 'Verifikasi'} <span className="text-blue-400">{step === 1 ? 'Datang' : 'OTP'}</span>
            </h2>
            <p className="text-[10px] text-text-secondary uppercase tracking-[4px] font-black">
              {step === 1 
                ? 'Masuk ke portal top-up premium' 
                : `Kode telah dikirim ke ${phone}`}
            </p>
          </div>
        </div>
        
        <div className="space-y-8">
          {step === 1 ? (
            <div className="space-y-8">
              <div className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-[2px] text-text-secondary">Username / ID</Label>
                  <div className="relative group/input">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-0 group-focus-within/input:opacity-20 transition-opacity" />
                    <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within/input:text-blue-400 transition-colors z-10" />
                    <Input 
                      placeholder="Masukkan username" 
                      className="immersive-input pl-14 h-16 rounded-2xl border-white/10 bg-black/40 relative z-0"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </div>

                {username === "admin" && (
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-[2px] text-text-secondary">Password Admin</Label>
                    <div className="relative group/input">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-0 group-focus-within/input:opacity-20 transition-opacity" />
                      <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within/input:text-blue-400 transition-colors z-10" />
                      <Input 
                        type="password"
                        placeholder="Masukkan password admin" 
                        className="immersive-input pl-14 h-16 rounded-2xl border-white/10 bg-black/40 relative z-0"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-[2px] text-text-secondary">Kata Sandi</Label>
                  <div className="relative group/input">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-0 group-focus-within/input:opacity-20 transition-opacity" />
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within/input:text-blue-400 transition-colors z-10" />
                    <Input 
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Masukkan kata sandi" 
                      className="immersive-input pl-14 pr-14 h-16 rounded-2xl border-white/10 bg-black/40 relative z-0"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-blue-400 transition-colors z-10"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-[2px] text-text-secondary">Nomor WhatsApp</Label>
                  <div className="relative group/input">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-0 group-focus-within/input:opacity-20 transition-opacity" />
                    <MessageSquare className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within/input:text-blue-400 transition-colors z-10" />
                    <Input 
                      placeholder="Contoh: 08123456789" 
                      className="immersive-input pl-14 h-16 rounded-2xl border-white/10 bg-black/40 relative z-0"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <button 
                className="neon-button w-full h-16 rounded-2xl flex items-center justify-center group/btn"
                onClick={handleSendOTP}
                disabled={loading}
              >
                {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : (
                  <span className="flex items-center gap-3">
                    Lanjut ke Top-Up 🚀
                    <ArrowRight className="h-5 w-5 group-hover/btn:translate-x-1 transition-transform" />
                  </span>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-[2px] text-text-secondary">Kode OTP</Label>
                <div className="relative group/input">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-0 group-focus-within/input:opacity-20 transition-opacity" />
                  <Input 
                    placeholder="000000" 
                    className="immersive-input text-center text-4xl tracking-[0.5em] font-black h-20 rounded-2xl border-white/10 bg-black/40 relative z-0"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
              </div>
              <button 
                className="neon-button w-full h-16 rounded-2xl"
                onClick={handleVerifyOTP}
                disabled={loading}
              >
                {loading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : 'Verifikasi & Masuk 🚀'}
              </button>
              <button 
                className="w-full text-[10px] font-black uppercase tracking-[3px] text-text-secondary hover:text-blue-400 transition-colors"
                onClick={() => setStep(1)}
              >
                Ganti Nomor
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
