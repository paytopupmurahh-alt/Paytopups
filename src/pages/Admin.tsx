import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  LayoutDashboard, 
  History, 
  Settings, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Clock,
  TrendingUp,
  Users,
  CreditCard
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export default function Admin() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [markup, setMarkup] = useState(1000);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('transactions');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/transactions');
      setTransactions(res.data.reverse());
    } catch (error) {
      toast.error('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMarkup = async () => {
    try {
      await axios.post('/api/admin/settings', { markup });
      toast.success('Markup berhasil diperbarui');
    } catch (error) {
      toast.error('Gagal memperbarui markup');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID': return <Badge className="bg-blue-600 text-white border-none shadow-[0_0_10px_rgba(59,130,246,0.5)]">PAID</Badge>;
      case 'PENDING': return <Badge variant="outline" className="border-blue-500 text-blue-400">PENDING</Badge>;
      case 'FAILED': return <Badge variant="destructive">FAILED</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase italic">
            Admin <span className="text-blue-400">Dashboard</span>
          </h1>
          <p className="text-text-secondary font-medium text-sm">Kelola transaksi dan pengaturan sistem PAYTOPUP.</p>
        </div>
        <Button onClick={fetchData} className="neon-button h-12 px-6">
          <RefreshCw className={`mr-2 h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        {[
          { label: 'Total Transaksi', value: transactions.length, icon: History, color: 'text-blue-400' },
          { label: 'Transaksi Sukses', value: transactions.filter(t => t.status === 'PAID').length, icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Total Omzet', value: `Rp ${transactions.reduce((acc, t) => acc + (t.status === 'PAID' ? t.amount : 0), 0).toLocaleString('id-ID')}`, icon: TrendingUp, color: 'text-cyan-400' },
          { label: 'Markup Aktif', value: `Rp ${markup.toLocaleString('id-ID')}`, icon: Settings, color: 'text-blue-500' }
        ].map((stat, i) => (
          <div key={i} className="immersive-panel p-6 shadow-xl shadow-blue-500/5 group hover:border-blue-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary">{stat.label}</p>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-black text-white tracking-tighter">{stat.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="transactions" className="space-y-8">
        <TabsList className="glass-morphism p-1.5 rounded-2xl border-white/10 h-14">
          <TabsTrigger value="transactions" className="rounded-xl px-8 h-full data-[state=active]:bg-blue-600 data-[state=active]:text-white font-black text-[10px] uppercase tracking-widest">
            <History className="mr-2 h-4 w-4" />
            Transaksi
          </TabsTrigger>
          <TabsTrigger value="settings" className="rounded-xl px-8 h-full data-[state=active]:bg-blue-600 data-[state=active]:text-white font-black text-[10px] uppercase tracking-widest">
            <Settings className="mr-2 h-4 w-4" />
            Pengaturan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <div className="immersive-panel shadow-2xl shadow-blue-500/5">
            <div className="panel-title">Riwayat Transaksi</div>
            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-4">
                {transactions.map((trx) => (
                  <div key={trx.ref_id} className="immersive-card p-6 group hover:border-blue-500/40">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-white transition-all">
                          <CreditCard className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-black text-white uppercase tracking-tighter">{trx.ref_id}</p>
                          <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{new Date(trx.created_at).toLocaleString('id-ID')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right hidden md:block">
                          <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Total Bayar</p>
                          <p className="text-lg font-black text-blue-400">Rp {trx.amount.toLocaleString('id-ID')}</p>
                        </div>
                        {getStatusBadge(trx.status)}
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-2 gap-6 text-[10px] md:grid-cols-4">
                      <div>
                        <p className="font-black text-text-secondary uppercase tracking-widest mb-1">Produk (SKU)</p>
                        <p className="font-black text-white uppercase tracking-tighter">{trx.sku}</p>
                      </div>
                      <div>
                        <p className="font-black text-text-secondary uppercase tracking-widest mb-1">Customer ID</p>
                        <p className="font-black text-white uppercase tracking-tighter">{trx.customer_no}</p>
                      </div>
                      <div>
                        <p className="font-black text-text-secondary uppercase tracking-widest mb-1">WhatsApp</p>
                        <p className="font-black text-white uppercase tracking-tighter">{trx.phone}</p>
                      </div>
                      <div className="md:hidden">
                        <p className="font-black text-text-secondary uppercase tracking-widest mb-1">Total</p>
                        <p className="font-black text-blue-400 uppercase tracking-tighter">Rp {trx.amount.toLocaleString('id-ID')}</p>
                      </div>
                    </div>
                    
                    {trx.sn && (
                      <div className="mt-4 rounded-xl bg-blue-500/5 border border-blue-500/10 p-3 text-[10px] font-mono text-blue-300 break-all">
                        <span className="font-black text-blue-500 mr-2">SN:</span> {trx.sn}
                      </div>
                    )}
                  </div>
                ))}
                {transactions.length === 0 && (
                  <div className="flex h-64 flex-col items-center justify-center text-text-secondary/30 space-y-4">
                    <Clock className="h-16 w-16 opacity-10" />
                    <p className="font-black uppercase tracking-widest text-xs">Belum ada transaksi</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="immersive-panel shadow-2xl shadow-blue-500/5 max-w-2xl">
            <div className="panel-title">Pengaturan Sistem</div>
            <div className="space-y-8">
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-text-secondary">Markup Harga (Rp)</Label>
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Input 
                      type="number" 
                      value={markup} 
                      onChange={(e) => setMarkup(Number(e.target.value))}
                      className="immersive-input h-14"
                    />
                  </div>
                  <Button onClick={handleUpdateMarkup} className="neon-button h-14 px-10">
                    Simpan
                  </Button>
                </div>
                <p className="text-[10px] font-medium text-text-secondary/60 leading-relaxed">
                  Markup ini akan ditambahkan secara otomatis ke harga modal dari Digiflazz untuk semua produk yang ditampilkan di website.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
