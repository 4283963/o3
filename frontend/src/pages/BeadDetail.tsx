import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from '@/components/Header';
import ImageCompare from '@/components/ImageCompare';
import ParamPanel from '@/components/ParamPanel';
import { useBeadStore } from '@/store/beadStore';
import { photosApi, getUploadUrl, type BeadAnalysisResult } from '@/services/api';
import { Edit2, Trash2, Upload, Camera, X, ScanEye, Loader2 } from 'lucide-react';

export default function BeadDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const beadId = parseInt(id || '0');
  const { currentBead, photos, loading, fetchBead, fetchPhotos, uploadPhoto, removeBead, removePhoto } = useBeadStore();
  const [showUpload, setShowUpload] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<BeadAnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    if (beadId) {
      fetchBead(beadId);
      fetchPhotos(beadId);
    }
  }, [beadId, fetchBead, fetchPhotos]);

  useEffect(() => {
    if (photos.length > 0 && selectedPhoto === null) {
      setSelectedPhoto(photos[0].id);
    }
  }, [photos, selectedPhoto]);

  useEffect(() => {
    setAnalysis(null);
    setAnalysisError(null);
  }, [selectedPhoto]);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !beadId) return;
    try {
      const photo = await uploadPhoto(beadId, file);
      setSelectedPhoto(photo.id);
      setShowUpload(false);
    } catch (err) {
      console.error('Upload failed:', err);
    }
  }, [beadId, uploadPhoto]);

  const handleDelete = useCallback(async () => {
    if (!confirm('确定要删除这条档案吗？所有照片也将被删除。')) return;
    await removeBead(beadId);
    navigate('/');
  }, [beadId, removeBead, navigate]);

  const handleAnalyze = useCallback(async () => {
    if (!selectedPhoto) return;
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const result = await photosApi.analyze(selectedPhoto);
      setAnalysis(result);
    } catch (err) {
      setAnalysisError((err as Error).message || '分析失败');
    } finally {
      setAnalyzing(false);
    }
  }, [selectedPhoto]);

  const currentPhoto = photos.find((p) => p.id === selectedPhoto);

  if (loading || !currentBead) {
    return (
      <div className="min-h-screen bg-cream-100">
        <Header showBack />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-96 bg-cream-200 rounded-2xl" />
            <div className="h-64 bg-cream-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100">
      <Header showBack />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-jade-800">{currentBead.name}</h1>
            <p className="text-gray-500 mt-1">{currentBead.material || '未标注料种'}</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {currentPhoto && (
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:bg-amber-400 text-white rounded-lg transition-colors shadow-soft"
              >
                {analyzing ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <ScanEye size={18} />
                )}
                {analyzing ? '分析中...' : '一键测色差'}
              </button>
            )}
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 px-4 py-2 bg-jade-600 hover:bg-jade-500 text-white rounded-lg transition-colors shadow-soft"
            >
              <Upload size={18} />
              上传照片
            </button>
            <Link
              to={`/bead/${beadId}/edit`}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-cream-50 text-jade-700 rounded-lg transition-colors border border-cream-200 shadow-soft"
            >
              <Edit2 size={18} />
              编辑
            </Link>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-red-50 text-red-600 rounded-lg transition-colors border border-red-100 shadow-soft"
            >
              <Trash2 size={18} />
              删除
            </button>
          </div>
        </div>

        {analysisError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            ⚠️ 分析失败: {analysisError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            {currentPhoto ? (
              <div className="bg-white rounded-2xl shadow-card p-6 border border-cream-200">
                <ImageCompare photo={currentPhoto} analysis={analysis} />
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-card p-12 border border-cream-200 text-center">
                <Camera size={64} className="mx-auto text-cream-300 mb-4" />
                <h3 className="text-lg font-serif text-jade-700 mb-2">暂无照片</h3>
                <p className="text-gray-500 mb-4">上传一张带灰卡的微距照片进行色彩校正</p>
                <button
                  onClick={() => setShowUpload(true)}
                  className="px-6 py-2 bg-jade-600 hover:bg-jade-500 text-white rounded-lg transition-colors"
                >
                  上传照片
                </button>
              </div>
            )}

            {photos.length > 0 && (
              <div className="bg-white rounded-2xl shadow-card p-4 border border-cream-200">
                <h4 className="text-sm font-semibold text-jade-800 mb-3">照片列表</h4>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {photos.map((photo) => (
                    <button
                      key={photo.id}
                      onClick={() => setSelectedPhoto(photo.id)}
                      className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                        selectedPhoto === photo.id
                          ? 'border-jade-500 shadow-md'
                          : 'border-cream-200 hover:border-jade-300'
                      }`}
                    >
                      <img
                        src={photo.original_path ? getUploadUrl(photo.original_path) : ''}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      {photo.gray_card_detected && (
                        <div className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <ParamPanel bead={currentBead} />
          </div>
        </div>
      </main>

      {showUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowUpload(false)}>
          <div className="bg-white rounded-2xl shadow-elevated p-8 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-serif font-bold text-jade-800">上传照片</h3>
              <button onClick={() => setShowUpload(false)} className="p-2 hover:bg-cream-100 rounded-lg">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <label className="block">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="border-2 border-dashed border-cream-300 rounded-xl p-12 text-center cursor-pointer hover:border-jade-400 hover:bg-jade-50/50 transition-colors">
                <Upload size={48} className="mx-auto text-cream-400 mb-3" />
                <p className="text-gray-600 font-medium">点击选择照片</p>
                <p className="text-gray-400 text-sm mt-1">支持 PNG、JPG、JPEG 等格式</p>
                <p className="text-gold-600 text-xs mt-3">建议包含标准灰卡以获得最佳校正效果</p>
              </div>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
