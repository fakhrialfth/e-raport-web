import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';
import { Toaster } from './components/ui/sonner';

const appName = import.meta.env.VITE_APP_NAME || 'e-Rapor';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        // Add school data to meta tags
        const schoolId = props.initialPage.props.current_school_id;
        if (schoolId && typeof document !== 'undefined') {
            let meta = document.querySelector('meta[name="current-school-id"]');
            if (!meta) {
                meta = document.createElement('meta');
                meta.name = 'current-school-id';
                document.head.appendChild(meta);
            }
            meta.setAttribute('content', schoolId);
        }

        root.render(
            <>
                <App {...props} />
                <Toaster position='top-center' />
            </>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
