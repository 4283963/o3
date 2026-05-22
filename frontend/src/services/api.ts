import type { Bead, BeadPhoto, CreateBeadDto } from '@/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const beadsApi = {
  list: () => request<Bead[]>('/api/beads'),
  get: (id: number) => request<Bead>(`/api/beads/${id}`),
  create: (data: CreateBeadDto) =>
    request<Bead>('/api/beads', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<CreateBeadDto>) =>
    request<Bead>(`/api/beads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: number) =>
    request<{ message: string }>(`/api/beads/${id}`, { method: 'DELETE' }),
  listPhotos: (id: number) => request<BeadPhoto[]>(`/api/beads/${id}/photos`),
};

export const photosApi = {
  get: (id: number) => request<BeadPhoto>(`/api/photos/${id}`),
  upload: (beadId: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<BeadPhoto>(`/api/photos/upload/${beadId}`, {
      method: 'POST',
      body: form,
      headers: {},
    });
  },
  remove: (id: number) =>
    request<{ message: string }>(`/api/photos/${id}`, { method: 'DELETE' }),
  analyze: (id: number) =>
    request<BeadAnalysisResult>(`/api/photos/analyze/${id}`, { method: 'POST' }),
};

export interface BeadInfo {
  center_x: number;
  center_y: number;
  radius: number;
  avg_rgb: number[];
  hue: number;
  saturation: number;
  brightness: number;
  circularity: number;
  area: number;
}

export interface OutlierInfo {
  index: number;
  hue_deviation: number;
}

export interface BeadAnalysisResult {
  status: string;
  count: number;
  hue_std: number;
  hue_mean: number;
  scale: number;
  beads: BeadInfo[];
  outliers: OutlierInfo[];
}

export function getUploadUrl(filepath: string): string {
  const rel = filepath.replace(/^.*?uploads\//, '');
  return `${API_BASE}/uploads/${rel}`;
}
