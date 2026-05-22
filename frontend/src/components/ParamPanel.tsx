import { MapPin, Palette, Scale, Ruler, Hash, FileText } from 'lucide-react';
import type { Bead } from '@/types';

interface ParamPanelProps {
  bead: Bead;
}

export default function ParamPanel({ bead }: ParamPanelProps) {
  const params = [
    { icon: MapPin, label: '产地', value: bead.origin || '未标注' },
    { icon: Palette, label: '料种', value: bead.material || '未标注' },
    { icon: Hash, label: '颗数', value: bead.count > 0 ? `${bead.count} 颗` : '未标注' },
    { icon: Ruler, label: '尺寸', value: bead.size || '未标注' },
    { icon: Scale, label: '重量', value: bead.weight > 0 ? `${bead.weight} g` : '未标注' },
    { icon: Palette, label: '颜色', value: bead.color || '未标注' },
    { icon: FileText, label: '质地', value: bead.texture || '未标注' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-cream-200">
      <div className="bg-gradient-to-r from-jade-700 to-jade-800 px-6 py-4">
        <h3 className="text-white font-serif text-lg">档案信息</h3>
        <p className="text-jade-200 text-sm">Bead Parameters</p>
      </div>

      <div className="p-6">
        <div className="mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">名称</div>
          <div className="text-2xl font-serif font-bold text-jade-800">{bead.name}</div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent mb-6" />

        <div className="space-y-4">
          {params.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-jade-50 flex items-center justify-center border border-jade-100">
                <Icon size={16} className="text-jade-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-400">{label}</div>
                <div className="text-sm font-medium text-gray-700">{value}</div>
              </div>
            </div>
          ))}
        </div>

        {bead.notes && (
          <>
            <div className="h-px bg-gradient-to-r from-transparent via-cream-300 to-transparent my-6" />
            <div>
              <div className="text-xs text-gray-400 mb-2">备注</div>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{bead.notes}</p>
            </div>
          </>
        )}

        <div className="mt-6 pt-4 border-t border-cream-200 text-xs text-gray-400">
          创建于 {new Date(bead.created_at).toLocaleString('zh-CN')}
        </div>
      </div>
    </div>
  );
}
