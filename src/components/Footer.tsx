export default function Footer() {
  const payments = [
    { name: 'QRIS', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { name: 'DANA', color: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
    { name: 'OVO', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    { name: 'GOPAY', color: 'bg-green-500/10 text-green-400 border-green-500/20' },
    { name: 'ShopeePay', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  ];

  return (
    <footer className="border-t border-white/5 bg-black/40 backdrop-blur-xl py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 gap-16 md:grid-cols-3">
          <div className="space-y-6">
            <h3 className="text-3xl font-black tracking-tighter text-white uppercase italic">
              PAY<span className="text-blue-400">TOPUP</span>
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed font-medium">
              Platform top-up game terpercaya dengan proses otomatis 24 jam, harga murah, dan pembayaran instan. Aman & Terpercaya di seluruh Indonesia.
            </p>
          </div>
          <div>
            <h4 className="mb-8 font-black text-white uppercase tracking-[3px] text-[10px]">Metode Pembayaran</h4>
            <div className="flex flex-wrap gap-3">
              {payments.map((m) => (
                <span key={m.name} className={`rounded-xl border px-5 py-2 text-[10px] font-black uppercase tracking-wider backdrop-blur-md transition-all hover:scale-110 ${m.color}`}>
                  {m.name}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="mb-8 font-black text-white uppercase tracking-[3px] text-[10px]">Bantuan & Layanan</h4>
            <ul className="space-y-4 text-xs font-bold text-text-secondary uppercase tracking-widest">
              <li><a href="#" className="hover:text-blue-400 transition-all hover:translate-x-2 inline-block">Syarat & Ketentuan</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-all hover:translate-x-2 inline-block">Kebijakan Privasi</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-all hover:translate-x-2 inline-block">Hubungi Kami (WhatsApp)</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-20 border-t border-white/5 pt-10 text-center text-[10px] uppercase tracking-[0.4em] font-black text-text-secondary/30">
          &copy; {new Date().getFullYear()} PAYTOPUP INDONESIA. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  );
}
