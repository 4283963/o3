import { Link } from 'react-router-dom';
import { Gem, Palette, Hash } from 'lucide-react';
import type { Bead } from '@/types';

export default function BeadCard({ bead }: { bead: Bead }) {
  return (
    <Link
      to={`/bead/${bead.id}`}
      className="group bg-white rounded-2xl shadow-soft hover:shadow-elevated transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-cream-200"
    >
      <div className="relative h-48 bg-gradient-to-br from-jade-100 via-jade-50 to-cream-100 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-jade-300 blur-2xl" />
          <div className="absolute bottom-4 left-4 w-16 h-16 rounded-full bg-gold-200 blur-xl" />
        </div>
        <Gem size={56} className="text-jade-600 group-hover:scale-110 transition-transform duration-300" />
        <div className="absolute bottom-3 right-3 px-2 py-1 bg-white/80 backdrop-blur-sm rounded-full text-xs font-medium text-jade-700">
          点击查看
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-serif font-semibold text-jade-800 mb-2 truncate">{bead.name}</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {bead.material && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-jade-50 text-jade-700 rounded-md text-xs font-medium border border-jade-100">
              <Palette size={12} />
              {bead.material}
            </span>
          )}
          {bead.count > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gold-50 text-gold-700 rounded-md text-xs font-medium border border-gold-100">
              <Hash size={12} />
              {bead.count}颗
            </span>
          )}
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{bead.origin || '未标注产地'}</span>
          <span>{new Date(bead.created_at).toLocaleDateString('zh-CN')}</span>
        </div>
      </div>
    </Link>
  );
}
