import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_SETTINGS, type AppSettings } from './settings';

interface SettingsState extends AppSettings {
    update: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
    reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            ...DEFAULT_SETTINGS,
            update: (key, value) => set({ [key]: value }),
            reset: () => set({ ...DEFAULT_SETTINGS }),
        }),
        {
            name: 'gitwrite-settings',
            // Only persist the settings fields, not the functions
            partialize: (state) => {
                const { update, reset, ...rest } = state;
                return rest;
            },
        }
    )
);
