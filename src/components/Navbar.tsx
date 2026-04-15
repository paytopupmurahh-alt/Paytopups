import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, LayoutDashboard, LogOut, History, UserCircle, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [username, setUsername] = useState<string | null>(localStorage.getItem('username'));
  const [role, setRole] = useState<string | null>(localStorage.getItem('role'));
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const LOGO_URL = "https://res.cloudinary.com/dey3ylteq/image/upload/f_auto,q_auto/file_00000000c53c720b85cfd32d77bd66cb_hrmmfc";

  useEffect(() => {
    setToken(localStorage.getItem('token'));
    setUsername(localStorage.getItem('username'));
    setRole(localStorage.getItem('role'));
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('phone');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    setToken(null);
    setUsername(null);
    setRole(null);
    setShowDropdown(false);
    toast.success('Berhasil keluar');
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-black/20 backdrop-blur-xl border-b border-white/5">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4">
        {/* Left: Logo & Brand */}
        <div 
          className="nav-left flex cursor-pointer items-center gap-2 group"
          onClick={() => navigate('/')}
        >
          <div className="relative">
            <div className="absolute -inset-4 bg-blue-500/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <img 
              src={LOGO_URL} 
              alt="PAYTOPUP" 
              className="logo h-14 md:h-16 w-auto object-contain relative z-10 transition-transform group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-lg font-black tracking-tighter text-white uppercase italic">
            PAY<span className="text-blue-400">TOPUP</span>
          </span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {role === "admin" && (
            <Link to="/admin" className="hidden sm:block">
              <Button variant="ghost" size="icon" className="text-text-secondary hover:text-white hover:bg-white/5 rounded-full transition-all">
                <LayoutDashboard className="h-5 w-5" />
              </Button>
            </Link>
          )}
          
          {token ? (
            <div className="relative" ref={dropdownRef}>
              <Button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="neon-button h-11 px-6 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-2 group/btn"
              >
                <UserCircle className="h-4 w-4" />
                {username || 'AKUN SAYA'}
                <ChevronDown className={`h-3 w-3 transition-transform duration-300 ${showDropdown ? 'rotate-180' : ''}`} />
              </Button>

              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-56 rounded-2xl bg-black/90 backdrop-blur-2xl border border-white/10 p-2 shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-white/5 mb-1">
                      <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Menu Pengguna</p>
                    </div>
                    
                    <button 
                      onClick={() => { navigate('/profile'); setShowDropdown(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-text-secondary hover:text-white hover:bg-white/5 rounded-xl transition-all"
                    >
                      <User className="h-4 w-4 text-blue-400" />
                      Profil
                    </button>
                    
                    <button 
                      onClick={() => { navigate('/history'); setShowDropdown(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-text-secondary hover:text-white hover:bg-white/5 rounded-xl transition-all"
                    >
                      <History className="h-4 w-4 text-blue-400" />
                      Riwayat Transaksi
                    </button>
                    
                    {role === "admin" && (
                      <button 
                        onClick={() => { navigate('/admin'); setShowDropdown(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-text-secondary hover:text-white hover:bg-white/5 rounded-xl transition-all"
                      >
                        <LayoutDashboard className="h-4 w-4 text-blue-400" />
                        Admin Dashboard
                      </button>
                    )}
                    
                    <div className="h-[1px] bg-white/5 my-1" />
                    
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button className="neon-button h-11 px-8 rounded-full text-[10px] font-black uppercase tracking-wider shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all">
                  MASUK / DAFTAR
                </Button>
              </motion.div>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
