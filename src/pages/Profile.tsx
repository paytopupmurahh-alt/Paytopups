import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Calendar, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const navigate = useNavigate();
  const [username, setUsername] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setUsername(localStorage.getItem('username'));
    setPhone(localStorage.getItem('phone'));
  }, [navigate]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="immersive-panel"
      >
        <div className="flex items-center gap-6 mb-10">
          <div className="h-24 w-24 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.5)]">
            <User className="h-12 w-12 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">Profil <span className="text-blue-400">Saya</span></h1>
            <p className="text-[10px] text-text-secondary uppercase tracking-[4px] font-black">Member Premium PAYTOPUP</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="immersive-card p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center">
              <User className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-wider">Username</p>
              <p className="text-lg font-bold text-white">{username || '-'}</p>
            </div>
          </div>

          <div className="immersive-card p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center">
              <Phone className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-wider">WhatsApp</p>
              <p className="text-lg font-bold text-white">{phone || '-'}</p>
            </div>
          </div>

          <div className="immersive-card p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center">
              <Calendar className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-wider">Status Akun</p>
              <p className="text-lg font-bold text-green-400">Aktif</p>
            </div>
          </div>

          <div className="immersive-card p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-wider">Verifikasi</p>
              <p className="text-lg font-bold text-blue-400">Terverifikasi</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
