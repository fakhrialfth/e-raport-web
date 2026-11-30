import { useCallback } from 'react';

/**
 * Aplikasi dikunci ke light mode: tampilan tidak mengikuti dark mode browser/OS.
 * Tipe dan hook tetap diekspor agar komponen lama tetap bisa dikompilasi.
 */
export type Appearance = 'light' | 'dark' | 'system';

const applyLightTheme = () => {
    if (typeof document === 'undefined') {
        return;
    }

    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
};

export function initializeTheme() {
    // Bersihkan preferensi tema lama yang mungkin tersimpan dari versi sebelumnya
    if (typeof window !== 'undefined') {
        localStorage.removeItem('appearance');
        document.cookie = 'appearance=;path=/;max-age=0;SameSite=Lax';
    }

    applyLightTheme();
}

export function useAppearance() {
    const appearance = 'light' as Appearance;

    // Pilihan mode diabaikan: aplikasi selalu light mode
    const updateAppearance = useCallback((mode?: Appearance) => {
        void mode;
        applyLightTheme();
    }, []);

    return { appearance, updateAppearance } as const;
}
