import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, Flame, ChevronRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

import { GAMES, FILTERS } from '../constants';

// Fuzzy search helper (Levenshtein Distance)
function getLevenshteinDistance(a: string, b: string): number {
  const matrix = Array.from({ length: a.length + 1 }, () =>
    Array.from({ length: b.length + 1 }, () => 0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[a.length][b.length];
}

function getSimilarity(s1: string, s2: string): number {
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  if (longer.length === 0) return 1.0;
  return (longer.length - getLevenshteinDistance(longer, shorter)) / longer.length;
}

export default function Home() {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('SEMUA');
  const [products, setProducts] = useState<any[]>([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('/api/products');
        setProducts(res.data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hasProduct = (gameSlug: string) => {
    return products.some(p => 
      p.brand.toLowerCase().replace(/\s+/g, '-').includes(gameSlug.toLowerCase()) ||
      p.category.toLowerCase().replace(/\s+/g, '-').includes(gameSlug.toLowerCase())
    );
  };

  const getSearchScore = (game: any, query: string) => {
    if (!query) return 1;
    const q = query.toLowerCase().replace(/\s+/g, '');
    const name = game.name.toLowerCase().replace(/\s+/g, '');
    const slug = game.slug.toLowerCase().replace(/\s+/g, '');
    const keywords = (game.keywords || []).map((k: string) => k.toLowerCase().replace(/\s+/g, ''));

    // 1. Exact match or starts with
    if (name === q || slug === q || keywords.includes(q)) return 100;
    if (name.startsWith(q) || slug.startsWith(q)) return 80;

    // 2. Includes
    if (name.includes(q) || slug.includes(q) || keywords.some((k: string) => k.includes(q))) return 60;

    // 3. Fuzzy match
    const similarity = Math.max(
      getSimilarity(name, q),
      getSimilarity(slug, q),
      ...keywords.map((k: string) => getSimilarity(k, q))
    );

    if (similarity > 0.6) return similarity * 50;

    return 0;
  };

  const filteredGames = GAMES
    .map(g => ({ ...g, score: getSearchScore(g, search) }))
    .filter(g => {
      const matchesFilter = activeFilter === 'SEMUA' || g.type === activeFilter;
      return g.score > 0 && matchesFilter;
    })
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="max-w-7xl mx-auto w-full pt-16 pb-12 text-center space-y-12 px-4">
          <div className="space-y-6 relative z-10">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl md:text-8xl font-black tracking-tighter text-white uppercase italic leading-[0.9]"
            >
              TOP UP GAME <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                MURAH & CEPAT ⚡
              </span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-text-secondary max-w-2xl mx-auto text-sm md:text-lg font-medium"
            >
              Platform top-up game paling aman, murah, dan terpercaya di Indonesia. 
              Proses otomatis 24 jam nonstop dengan berbagai metode pembayaran instant.
            </motion.p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap justify-center gap-4 relative z-10"
          >
            {[
              { label: 'Otomatis 24 Jam', icon: Flame },
              { label: 'QRIS Instant', icon: CheckCircle2 },
              { label: 'Aman & Legal', icon: ShieldCheck }
            ].map((item) => (
              <div key={item.label} className="hero-badge">
                <item.icon className="h-3 w-3" />
                {item.label}
              </div>
            ))}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="relative max-w-2xl mx-auto group z-10"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition-opacity" />
            <Search className="absolute left-6 top-1/2 h-6 w-6 -translate-y-1/2 text-text-secondary group-focus-within:text-blue-400 transition-colors z-10" />
            <Input 
              placeholder="Cari game favoritmu (misal: ML, FF, Valo)..." 
              className="immersive-input pl-16 h-16 rounded-2xl border-white/10 bg-black/60 text-lg relative z-0"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 space-y-20">
        {/* Game Grid */}
      <section className="space-y-12 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <h2 className="text-3xl font-black tracking-tighter text-white uppercase italic">
              Daftar <span className="text-blue-400">Game</span>
            </h2>
            <div className="h-[2px] w-24 bg-gradient-to-r from-blue-500 to-transparent hidden md:block" />
          </div>
          
          <div className="flex flex-wrap gap-3">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[2px] transition-all border ${
                  activeFilter === f 
                    ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] scale-105' 
                    : 'bg-white/5 border-white/10 text-text-secondary hover:border-blue-500/50 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-6">
          {loading ? (
            Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-3xl bg-white/5 animate-pulse border border-white/10" />
            ))
          ) : (
            filteredGames.map((game, idx) => {
              const available = hasProduct(game.slug);
              return (
                <motion.div
                  key={game.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="game-card group"
                >
                  <Link to={available ? `/product/${encodeURIComponent(game.slug)}` : '#'}>
                    <div className="relative aspect-[4/5]">
                      <img 
                        src={game.image} 
                        alt={game.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                      
                      {game.isPopular && (
                        <div className="absolute top-4 left-4">
                          <Badge className="bg-blue-600 text-white border-none text-[9px] font-black uppercase tracking-tighter px-3 py-1 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                            🔥 Populer
                          </Badge>
                        </div>
                      )}

                      {!available && (
                        <div className="absolute top-4 right-4">
                          <Badge className="bg-white/10 text-white border border-white/20 text-[9px] font-black uppercase tracking-tighter px-3 py-1 rounded-xl backdrop-blur-md">
                            Soon
                          </Badge>
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-5 space-y-2">
                        <h4 className="font-black text-xs md:text-sm text-white leading-tight uppercase tracking-tighter line-clamp-2 group-hover:text-blue-300 transition-colors">{game.name}</h4>
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor] animate-pulse ${available ? 'bg-blue-400 text-blue-400' : 'bg-gray-500 text-gray-500'}`} />
                          <p className={`text-[9px] font-black uppercase tracking-widest ${available ? 'text-blue-400' : 'text-gray-500'}`}>
                            {available ? 'Instant ⚡' : 'Offline'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>
        
        {!loading && filteredGames.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-text-secondary space-y-6 glass-morphism rounded-[3rem]"
          >
            <div className="p-8 bg-white/5 rounded-full border border-white/10">
              <Search className="h-16 w-16 opacity-20 text-blue-400" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-2xl font-black text-white uppercase tracking-tighter">Game tidak ditemukan</p>
              <p className="text-sm font-medium opacity-60">Coba gunakan kata kunci lain seperti "ML" atau "FF"</p>
            </div>
          </motion.div>
        )}
      </section>
      </div>
    </div>
  );
}
