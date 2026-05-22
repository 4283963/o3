import { Gem, Plus, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Header({ title, showBack }: { title?: string; showBack?: boolean }) {
  const navigate = useNavigate();
  return (
    <header className="bg-jade-800 text-white shadow-soft">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg hover:bg-jade-700 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-jade-400 to-jade-600 flex items-center justify-center shadow-md">
              <Gem size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold tracking-wide">{title || '玉石珠子色彩管理'}</h1>
              <p className="text-xs text-jade-200">Jade Bead Color Management</p>
            </div>
          </Link>
        </div>
        <Link
          to="/bead/new"
          className="flex items-center gap-2 px-4 py-2 bg-gold-600 hover:bg-gold-500 text-white rounded-lg shadow-soft transition-all hover:shadow-card hover:-translate-y-0.5"
        >
          <Plus size={18} />
          <span className="font-medium">新增档案</span>
        </Link>
      </div>
    </header>
  );
}
