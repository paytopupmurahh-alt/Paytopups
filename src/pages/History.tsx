import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, Search, Filter, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import axios from 'axios';

export default function History() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchHistory = async () => {
      try {
        const phone = localStorage.getItem('phone');
        const res = await axios.get('/api/admin/transactions'); // For now using admin endpoint, but should be filtered by phone
        const userTrx = res.data.filter((t: any) => t.phone === phone);
        setTransactions(userTrx.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      } catch (error) {
        console.error('Failed to fetch history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [navigate]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase italic">Riwayat <span className="text-blue-400">Transaksi</span></h1>
          <p className="text-[10px] text-text-secondary uppercase tracking-[4px] font-black">Pantau semua top-up Anda</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary group-focus-within:text-blue-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Cari transaksi..."
              className="bg-white/5 border border-white/10 rounded-full pl-11 pr-6 py-3 text-xs text-white focus:outline-none focus:border-blue-500/50 transition-all w-full md:w-64"
            />
          </div>
          <button className="h-11 w-11 flex items-center justify-center bg-white/5 border border-white/10 rounded-full text-text-secondary hover:text-white transition-all">
            <Filter className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-12 w-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : transactions.length === 0 ? (
        <div className="immersive-panel py-20 text-center">
          <div className="h-20 w-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <HistoryIcon className="h-10 w-10 text-text-secondary" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Belum Ada Transaksi</h3>
          <p className="text-sm text-text-secondary">Anda belum melakukan pembelian apapun.</p>
          <button 
            onClick={() => navigate('/')}
            className="mt-8 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-xs font-black uppercase tracking-wider transition-all"
          >
            Top Up Sekarang 🚀
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {transactions.map((trx) => (
            <motion.div 
              key={trx.ref_id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="immersive-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-center gap-5">
                <div className={`h-14 w-14 rounded-2xl flex items-center justify-center ${
                  trx.status === 'PAID' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
                }`}>
                  <HistoryIcon className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black text-white uppercase tracking-wider">{trx.sku}</span>
                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${
                      trx.status === 'PAID' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {trx.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-text-secondary font-medium">ID: {trx.customer_no} • {new Date(trx.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-8">
                <div className="text-right">
                  <p className="text-[10px] font-black text-text-secondary uppercase tracking-wider mb-1">Total Bayar</p>
                  <p className="text-lg font-black text-white">Rp {trx.amount.toLocaleString()}</p>
                </div>
                <a 
                  href={trx.payment_url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="h-12 w-12 flex items-center justify-center bg-blue-600/10 text-blue-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all"
                >
                  <ExternalLink className="h-5 w-5" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
