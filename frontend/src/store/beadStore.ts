import { create } from 'zustand';
import type { Bead, BeadPhoto, CreateBeadDto } from '@/types';
import { beadsApi, photosApi } from '@/services/api';

interface BeadState {
  beads: Bead[];
  currentBead: Bead | null;
  photos: BeadPhoto[];
  loading: boolean;
  error: string | null;

  fetchBeads: () => Promise<void>;
  fetchBead: (id: number) => Promise<void>;
  fetchPhotos: (id: number) => Promise<void>;
  createBead: (data: CreateBeadDto) => Promise<Bead>;
  updateBead: (id: number, data: Partial<CreateBeadDto>) => Promise<void>;
  removeBead: (id: number) => Promise<void>;
  uploadPhoto: (beadId: number, file: File) => Promise<BeadPhoto>;
  removePhoto: (photoId: number) => Promise<void>;
}

export const useBeadStore = create<BeadState>((set, get) => ({
  beads: [],
  currentBead: null,
  photos: [],
  loading: false,
  error: null,

  fetchBeads: async () => {
    set({ loading: true, error: null });
    try {
      const beads = await beadsApi.list();
      set({ beads, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchBead: async (id) => {
    set({ loading: true, error: null });
    try {
      const bead = await beadsApi.get(id);
      set({ currentBead: bead, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchPhotos: async (id) => {
    set({ loading: true, error: null });
    try {
      const photos = await beadsApi.listPhotos(id);
      set({ photos, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  createBead: async (data) => {
    const bead = await beadsApi.create(data);
    set((s) => ({ beads: [bead, ...s.beads] }));
    return bead;
  },

  updateBead: async (id, data) => {
    const bead = await beadsApi.update(id, data);
    set((s) => ({
      currentBead: bead,
      beads: s.beads.map((b) => (b.id === id ? bead : b)),
    }));
  },

  removeBead: async (id) => {
    await beadsApi.remove(id);
    set((s) => ({
      beads: s.beads.filter((b) => b.id !== id),
      currentBead: s.currentBead?.id === id ? null : s.currentBead,
    }));
  },

  uploadPhoto: async (beadId, file) => {
    const photo = await photosApi.upload(beadId, file);
    set((s) => ({ photos: [photo, ...s.photos] }));
    return photo;
  },

  removePhoto: async (photoId) => {
    await photosApi.remove(photoId);
    set((s) => ({ photos: s.photos.filter((p) => p.id !== photoId) }));
  },
}));
