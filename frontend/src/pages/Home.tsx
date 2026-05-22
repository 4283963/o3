import { useEffect } from 'react';
import Header from '@/components/Header';
import BeadCard from '@/components/BeadCard';
import { useBeadStore } from '@/store/beadStore';
import { Gem, Sparkles } from 'lucide-react';

export default function Home() {
  const { beads, loading, fetchBeads } = useBeadStore();

  useEffect(() => {
    fetchBeads();
  }, [fetchBeads]);

  return (
    <div className="min-h-screen bg-cream-100">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="text-gold-500" size={24} />
            <h2 className="text-2xl font-serif font-bold text-jade-800">我的玉石收藏</h2>
          </div>
          <p className="text-gray-500 ml-9">共 {beads.length} 条档案</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-soft border border-cream-200 overflow-hidden animate-pulse">
                <div className="h-48 bg-cream-100" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-cream-200 rounded w-3/4" />
                  <div className="h-4 bg-cream-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : beads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-24 h-24 rounded-full bg-jade-100 flex items-center justify-center mb-6">
              <Gem size={48} className="text-jade-400" />
            </div>
            <h3 className="text-xl font-serif font-semibold text-jade-700 mb-2">暂无玉石档案</h3>
            <p className="text-gray-500 mb-6">点击右上角「新增档案」开始记录您的玉石收藏</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {beads.map((bead) => (
              <BeadCard key={bead.id} bead={bead} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
