// 'use client'; // Removed to allow server component usage if possible, but keep if hooks are used. 
// Actually I18nextProvider might need client context. Safe to keep 'use client' but remove the block.

'use client';

import { I18nextProvider } from 'react-i18next';
import { Toaster } from 'react-hot-toast';
import i18n from '@/i18n/config';
// import { useAuthStore } from '@/store/useAuthStore'; // Not used in this file? It was imported but unused in the original code snippet I saw? 
// Wait, the previous `view_file` showed it imported but not used in the render? 
// Ah, the original code had: import { useAuthStore } from '@/store/useAuthStore';
// but didn't use it in the component body.

export function ClientProviders({ children }: { children: React.ReactNode }) {
    return (
        <I18nextProvider i18n={i18n}>
            {children}
            <Toaster position="top-right" />
        </I18nextProvider>
    );
}
