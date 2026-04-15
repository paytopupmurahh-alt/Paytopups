import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { ChevronRight, CreditCard, Info, Loader2, CheckCircle2, QrCode, Gamepad2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

import { GAMES } from '../constants';

export default function Product() {
  const { category } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [nickname, setNickname] = useState('');
  const [checkingNickname, setCheckingNickname] = useState(false);
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState<any>(null);

  const game = GAMES.find(g => g.slug === category);
  const needsZoneId = game?.name === 'Mobile Legends: Bang Bang' || category === 'mobile-legends';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/products');
        // Flexible matching for Digiflazz products using mapped fields
        const filtered = res.data.filter((p: any) => 
          p.brand.toLowerCase().replace(/\s+/g, '-').includes(category?.toLowerCase() || '') ||
          p.name.toLowerCase().replace(/\s+/g, '-').includes(category?.toLowerCase() || '')
        );
        setProducts(filtered.sort((a: any, b: any) => a.price - b.price));
      } catch (error) {
        toast.error('Gagal mengambil data produk');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category]);

  // Auto Check Nickname with Debounce
  useEffect(() => {
    if (!userId) {
      setNickname('');
      return;
    }

    if (needsZoneId && !zoneId) {
      setNickname('');
      return;
    }

    const timer = setTimeout(() => {
      handleCheckNickname();
    }, 500);

    return () => clearTimeout(timer);
  }, [userId, zoneId]);

  const handleCheckNickname = async () => {
    setCheckingNickname(true);
    setNickname('');
    try {
      const res = await axios.post('/api/check-nickname', { 
        userId: userId,
        zoneId: zoneId || undefined,
        game: game?.name || category
      });
      
      if (res.data && res.data.success) {
        setNickname(res.data.nickname || 'User Found');
      } else {
        setNickname('ID tidak valid');
      }
    } catch (error) {
      setNickname('ID tidak valid');
    } finally {
      setCheckingNickname(false);
    }
  };

  const handleBuy = async () => {
    const token = localStorage.getItem('token');
    const phone = localStorage.getItem('phone');
    
    if (!token) {
      toast.error('Silakan login terlebih dahulu');
      return navigate('/login');
    }
    
    if (!userId || !selectedProduct) {
      return toast.error('Lengkapi data pesanan');
    }

    setLoading(true);
    try {
      const res = await axios.post('/api/create-transaction', {
        phone,
        sku: selectedProduct.id,
        customer_no: zoneId ? `${userId}${zoneId}` : userId,
        amount: selectedProduct.price,
        customer_name: nickname || 'Customer'
      });
      
      if (res.data.success) {
        setPaymentData(res.data.data);
        setPaymentModal(true);
      }
    } catch (error) {
      toast.error('Gagal membuat transaksi');
    } finally {
      setLoading(false);
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[350px_1fr_380px] pb-20 relative z-10">
        <div className="radial-glow" />
        
        {/* Section 1: Games Info */}
      <div className="immersive-panel space-y-10 shadow-2xl shadow-blue-500/5 h-fit">
        <div className="space-y-8">
          <div className="panel-title">Informasi Game</div>
          <div className="bg-white/5 border border-white/10 p-6 flex flex-col items-center text-center gap-6 rounded-[2rem] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="h-32 w-32 rounded-3xl overflow-hidden border-2 border-white/10 shrink-0 shadow-2xl relative z-10 group-hover:border-blue-500/50 transition-colors">
              <img 
                src={game?.image || `https://picsum.photos/seed/${category}/400/400`} 
                alt={game?.name || category} 
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-3 relative z-10">
              <h4 className="font-black text-2xl text-white uppercase tracking-tighter drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]">{game?.name || category}</h4>
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse" />
                <p className="text-[10px] text-blue-300 font-black uppercase tracking-[2px]">Online 24/7</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="space-y-6 pt-8 border-t border-white/10">
          <div className="panel-title text-[10px]">Cara Top Up</div>
          <div className="space-y-5">
            {[
              'Masukkan User ID & Zone ID',
              'Pilih Nominal Top Up',
              'Pilih Metode Pembayaran',
              'Klik Beli Sekarang & Bayar'
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-4 group">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-xs font-black text-blue-400 border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-white transition-all">
                  {i + 1}
                </div>
                <p className="text-xs font-bold text-text-secondary leading-tight pt-1.5">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Nominals */}
      <div className="immersive-panel space-y-8 shadow-2xl shadow-blue-500/5">
        <div className="panel-title">Pilih Nominal Top Up</div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {products.length === 0 ? (
            <div className="col-span-full py-10 text-center space-y-4">
              <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                <Gamepad2 className="h-8 w-8 text-text-secondary opacity-20" />
              </div>
              <p className="text-sm font-bold text-text-secondary uppercase tracking-widest">Produk tidak tersedia</p>
            </div>
          ) : (
            products.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className={`relative overflow-hidden p-5 rounded-2xl border-2 transition-all text-left group ${
                  selectedProduct?.id === p.id
                    ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]'
                    : 'bg-white/5 border-white/5 hover:border-white/20'
                }`}
              >
                <div className="space-y-3 relative z-10">
                  <p className={`text-[10px] font-black uppercase tracking-widest ${selectedProduct?.id === p.id ? 'text-blue-300' : 'text-text-secondary'}`}>
                    {p.brand}
                  </p>
                  <h5 className="font-black text-sm text-white leading-tight uppercase tracking-tighter">{p.name}</h5>
                  <p className="text-blue-400 font-black text-xs">
                    Rp {p.price.toLocaleString()}
                  </p>
                </div>
                {selectedProduct?.id === p.id && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-400" />
                  </div>
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Section 3: User Data & Checkout */}
      <div className="space-y-8">
        <div className="immersive-panel space-y-8 shadow-2xl shadow-blue-500/5">
          <div className="panel-title">Data Akun</div>
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-widest text-text-secondary">User ID</Label>
              <div className="relative group/input">
                <div className="absolute -inset-0.5 bg-blue-500/20 rounded-2xl blur opacity-0 group-focus-within/input:opacity-100 transition-opacity" />
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within/input:text-blue-400 transition-colors z-10" />
                <Input 
                  placeholder="Masukkan User ID" 
                  className={`immersive-input pl-12 h-14 relative z-0 ${nickname === 'ID tidak valid' ? 'border-red-500/50' : nickname ? 'border-emerald-500/50' : ''}`}
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                />
              </div>
            </div>
            
            {needsZoneId && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3"
              >
                <Label className="text-[10px] font-black uppercase tracking-widest text-text-secondary">Zone ID</Label>
                <div className="relative group/input">
                  <div className="absolute -inset-0.5 bg-blue-500/20 rounded-2xl blur opacity-0 group-focus-within/input:opacity-100 transition-opacity" />
                  <Gamepad2 className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within/input:text-blue-400 transition-colors z-10" />
                  <Input 
                    placeholder="Masukkan Zone ID" 
                    className={`immersive-input pl-12 h-14 relative z-0 ${nickname === 'ID tidak valid' ? 'border-red-500/50' : nickname ? 'border-emerald-500/50' : ''}`}
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                  />
                </div>
              </motion.div>
            )}

            {checkingNickname && (
              <div className="flex items-center gap-2 text-blue-400 text-[10px] font-black uppercase tracking-widest animate-pulse">
                <Loader2 className="h-3 w-3 animate-spin" />
                Mengecek nickname...
              </div>
            )}
            
            {nickname && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border flex items-center gap-3 ${nickname === 'ID tidak valid' ? 'bg-red-500/10 border-red-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}
              >
                <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white font-black text-xs ${nickname === 'ID tidak valid' ? 'bg-red-500' : 'bg-emerald-500'}`}>
                  {nickname === 'ID tidak valid' ? '!' : nickname.charAt(0)}
                </div>
                <div>
                  <p className={`text-[10px] font-black uppercase tracking-widest ${nickname === 'ID tidak valid' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {nickname === 'ID tidak valid' ? 'Error' : 'Nickname Ditemukan'}
                  </p>
                  <p className={`text-sm font-black uppercase tracking-tighter ${nickname === 'ID tidak valid' ? 'text-red-200' : 'text-white'}`}>
                    {nickname}
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <div className="immersive-panel space-y-8 shadow-2xl shadow-blue-500/5">
          <div className="panel-title">Checkout</div>
          <div className="space-y-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary font-bold">Total Pembayaran</span>
              <span className="text-xl font-black text-blue-400">
                Rp {selectedProduct ? selectedProduct.price.toLocaleString() : '0'}
              </span>
            </div>
            <Button 
              onClick={handleBuy}
              disabled={loading || !selectedProduct || !userId}
              className="neon-button w-full h-16 text-lg"
            >
              {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : 'Beli Sekarang 🚀'}
            </Button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <Dialog open={paymentModal} onOpenChange={setPaymentModal}>
        <DialogContent className="border-white/10 bg-black/90 backdrop-blur-2xl text-white sm:max-w-md rounded-[2rem] shadow-[0_0_50px_rgba(59,130,246,0.2)]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black tracking-tight uppercase italic">Selesaikan <span className="text-blue-400">Pembayaran</span></DialogTitle>
            <DialogDescription className="text-text-secondary text-xs font-medium">
              Silakan scan QRIS di bawah ini untuk menyelesaikan transaksi otomatis.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center space-y-8 py-6">
            <div className="relative group">
              <div className="absolute -inset-4 bg-blue-500/20 blur-2xl rounded-full group-hover:bg-blue-500/30 transition-all" />
              <div className="relative rounded-3xl bg-white p-6 shadow-2xl">
                <img 
                  src={paymentData?.qr_url || `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${paymentData?.reference}`} 
                  alt="QRIS" 
                  className="h-64 w-64"
                />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-[10px] uppercase tracking-[3px] text-text-secondary font-black">Total Tagihan</p>
              <p className="text-4xl font-black text-blue-400 drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
                Rp {paymentData?.amount?.toLocaleString('id-ID')}
              </p>
              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                <p className="text-[9px] font-mono text-blue-300 uppercase tracking-widest">REF: {paymentData?.reference}</p>
              </div>
            </div>
            <Button 
              className="neon-button w-full h-14"
              onClick={() => window.open(paymentData?.checkout_url, '_blank')}
            >
              Buka di Tab Baru 🔗
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
