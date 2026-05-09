import { create } from 'zustand';
import type { Agency } from '../types';

interface AgencyStore {
  currentAgency: Agency | null;
  setCurrentAgency: (agency: Agency | null) => void;
}

export const useAgencyStore = create<AgencyStore>()((set) => ({
  currentAgency: null,
  setCurrentAgency: (agency) => set({ currentAgency: agency }),
}));