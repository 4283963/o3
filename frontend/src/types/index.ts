export interface Bead {
  id: number;
  name: string;
  material: string;
  origin: string;
  count: number;
  size: string;
  weight: number;
  color: string;
  texture: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface BeadPhoto {
  id: number;
  bead_id: number;
  original_path: string;
  corrected_path: string | null;
  gray_card_detected: boolean;
  dev_r: number | null;
  dev_g: number | null;
  dev_b: number | null;
  color_temp: number | null;
  created_at: string;
}

export interface CreateBeadDto {
  name: string;
  material?: string;
  origin?: string;
  count?: number;
  size?: string;
  weight?: number;
  color?: string;
  texture?: string;
  notes?: string;
}

export interface UploadResponse {
  success?: boolean;
  message?: string;
}
