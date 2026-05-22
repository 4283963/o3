import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import { useBeadStore } from '@/store/beadStore';
import { Save, X } from 'lucide-react';

const MATERIAL_OPTIONS = ['且末料', '青海料', '和田籽料', '俄料', '韩料', '其他'];

export default function BeadForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { currentBead, fetchBead, createBead, updateBead, loading } = useBeadStore();

  const [form, setForm] = useState({
    name: '',
    material: '',
    origin: '',
    count: 0,
    size: '',
    weight: 0,
    color: '',
    texture: '',
    notes: '',
  });

  useEffect(() => {
    if (isEdit && id) {
      fetchBead(parseInt(id));
    }
  }, [isEdit, id, fetchBead]);

  useEffect(() => {
    if (isEdit && currentBead) {
      setForm({
        name: currentBead.name || '',
        material: currentBead.material || '',
        origin: currentBead.origin || '',
        count: currentBead.count || 0,
        size: currentBead.size || '',
        weight: currentBead.weight || 0,
        color: currentBead.color || '',
        texture: currentBead.texture || '',
        notes: currentBead.notes || '',
      });
    }
  }, [isEdit, currentBead]);

  const handleChange = (key: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (isEdit && id) {
      await updateBead(parseInt(id), form);
    } else {
      const bead = await createBead(form);
      navigate(`/bead/${bead.id}`);
      return;
    }
    navigate(`/bead/${id}`);
  };

  if (isEdit && loading && !currentBead) {
    return (
      <div className="min-h-screen bg-cream-100">
        <Header showBack />
        <div className="max-w-3xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-cream-200 rounded-lg" />
            <div className="h-12 bg-cream-200 rounded-lg" />
            <div className="h-12 bg-cream-200 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100">
      <Header showBack />

      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-serif font-bold text-jade-800">
            {isEdit ? '编辑档案' : '新增玉石档案'}
          </h1>
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-cream-200 rounded-lg transition-colors"
          >
            <X size={24} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-card p-8 border border-cream-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">名称 *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="例如：且末糖白手串"
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">料种</label>
              <select
                value={form.material}
                onChange={(e) => handleChange('material', e.target.value)}
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all bg-white"
              >
                <option value="">请选择料种</option>
                {MATERIAL_OPTIONS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">产地</label>
              <input
                type="text"
                value={form.origin}
                onChange={(e) => handleChange('origin', e.target.value)}
                placeholder="例如：新疆且末"
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">颗数</label>
              <input
                type="number"
                min="0"
                value={form.count}
                onChange={(e) => handleChange('count', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">尺寸 (mm)</label>
              <input
                type="text"
                value={form.size}
                onChange={(e) => handleChange('size', e.target.value)}
                placeholder="例如：8mm / 10x8mm"
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">重量 (g)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.weight}
                onChange={(e) => handleChange('weight', parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">颜色描述</label>
              <input
                type="text"
                value={form.color}
                onChange={(e) => handleChange('color', e.target.value)}
                placeholder="例如：糖白、青黄、白玉"
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">质地描述</label>
              <input
                type="text"
                value={form.texture}
                onChange={(e) => handleChange('texture', e.target.value)}
                placeholder="例如：细腻油润、有棉絮感"
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">备注</label>
              <textarea
                value={form.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="其他需要记录的信息..."
                rows={4}
                className="w-full px-4 py-3 border border-cream-300 rounded-lg focus:ring-2 focus:ring-jade-500 focus:border-transparent outline-none transition-all resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-cream-200">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 text-gray-600 hover:bg-cream-100 rounded-lg transition-colors font-medium"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 bg-jade-600 hover:bg-jade-500 text-white rounded-lg transition-colors shadow-soft font-medium"
            >
              <Save size={18} />
              {isEdit ? '保存修改' : '创建档案'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
