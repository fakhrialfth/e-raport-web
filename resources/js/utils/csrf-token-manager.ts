// Enhanced CSRF Token Management Utility
let tokenRefreshPromise: Promise<string> | null = null;
let lastTokenRefresh: number = 0;
const TOKEN_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface CSROptions {
    forceRefresh?: boolean;
    showToast?: boolean;
}

export const csrfTokenManager = {
    /**
     * Get CSRF token with automatic refresh and caching
     */
    async getToken(options: CSROptions = {}): Promise<string> {
        const now = Date.now();
        const { forceRefresh = false, showToast = true } = options;

        // If we have a recent token and not forcing refresh, use cached token
        if (!forceRefresh && tokenRefreshPromise && (now - lastTokenRefresh < TOKEN_CACHE_DURATION)) {
            try {
                const token = await tokenRefreshPromise;
                if (token && this.isTokenValid(token)) {
                    return token;
                }
            } catch (error) {
                console.warn('Cached token failed, fetching new one:', error);
            }
        }

        // Get new token
        tokenRefreshPromise = this.fetchNewToken();
        lastTokenRefresh = now;

        try {
            const token = await tokenRefreshPromise;
            if (token) {
                this.updateMetaTag(token);
                return token;
            }
        } catch (error) {
            console.error('Failed to get CSRF token:', error);
            if (showToast) {
                const { toast } = await import('sonner');
                toast.error('Gagal mengambil token keamanan. Silakan refresh halaman.', {
                    duration: 5000,
                    action: {
                        label: 'Refresh',
                        onClick: () => window.location.reload()
                    }
                });
            }
            throw error;
        }

        // Fallback to meta tag
        const metaToken = this.getMetaToken();
        if (metaToken) {
            return metaToken;
        }

        throw new Error('CSRF token not available');
    },

    /**
     * Fetch new CSRF token from server
     */
    async fetchNewToken(): Promise<string> {
        try {
            const response = await fetch('/csrf-token', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            if (!data.token) {
                throw new Error('No token in response');
            }

            return data.token;
        } catch (error) {
            console.error('Failed to fetch CSRF token:', error);
            throw error;
        }
    },

    /**
     * Get token from meta tag
     */
    getMetaToken(): string | null {
        const metaTag = document.querySelector('meta[name="csrf-token"]');
        return metaTag?.getAttribute('content') || null;
    },

    /**
     * Update meta tag with new token
     */
    updateMetaTag(token: string): void {
        let metaTag = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement;

        if (!metaTag) {
            metaTag = document.createElement('meta');
            metaTag.name = 'csrf-token';
            document.head.appendChild(metaTag);
        }

        metaTag.content = token;
    },

    /**
     * Check if token is valid (non-empty)
     */
    isTokenValid(token: string | null): boolean {
        return token !== null && token.trim() !== '';
    },

    /**
     * Refresh token proactively
     */
    async refreshToken(): Promise<void> {
        await this.getToken({ forceRefresh: true, showToast: false });
    },

    /**
     * Setup automatic token refresh on page visibility change
     */
    setupAutoRefresh(): void {
        if (typeof document === 'undefined') return;

        // Refresh token when page becomes visible again
        document.addEventListener('visibilitychange', async () => {
            if (!document.hidden && this.shouldRefreshOnVisibility()) {
                try {
                    await this.refreshToken();
                    console.log('CSRF token refreshed on page visibility change');
                } catch (error) {
                    console.warn('Failed to refresh token on visibility change:', error);
                }
            }
        });

        // Refresh token on focus
        window.addEventListener('focus', async () => {
            if (this.shouldRefreshOnVisibility()) {
                try {
                    await this.refreshToken();
                    console.log('CSRF token refreshed on window focus');
                } catch (error) {
                    console.warn('Failed to refresh token on focus:', error);
                }
            }
        });
    },

    /**
     * Check if token should be refreshed based on age
     */
    shouldRefreshOnVisibility(): boolean {
        const now = Date.now();
        const timeSinceLastRefresh = now - lastTokenRefresh;

        // Refresh if token is older than 2 minutes or never refreshed
        return timeSinceLastRefresh > 2 * 60 * 1000 || lastTokenRefresh === 0;
    },

    /**
     * Enhanced fetch wrapper with automatic CSRF token handling
     */
    async enhancedFetch(url: string, options: RequestInit = {}): Promise<Response> {
        // Ensure we have a fresh token
        const token = await this.getToken();

        // Prepare headers
        const headers = new Headers(options.headers || {});
        headers.set('X-CSRF-TOKEN', token);
        headers.set('X-Requested-With', 'XMLHttpRequest');

        if (!headers.has('Accept')) {
            headers.set('Accept', 'application/json');
        }
        if (!headers.has('Content-Type') && options.body) {
            headers.set('Content-Type', 'application/json');
        }

        const enhancedOptions = {
            ...options,
            headers,
            credentials: 'same-origin' as RequestCredentials,
        };

        let response: Response;
        try {
            response = await fetch(url, enhancedOptions);
        } catch (error) {
            console.error('Fetch error:', error);
            throw error;
        }

        // Handle CSRF token mismatch
        if (this.isCsrfError(response)) {
            console.log('CSRF token mismatch detected, refreshing token and retrying...');

            try {
                // Force refresh token
                const newToken = await this.getToken({ forceRefresh: true, showToast: false });
                headers.set('X-CSRF-TOKEN', newToken);

                // Retry request with new token
                const retryOptions = {
                    ...options,
                    headers,
                    credentials: 'same-origin' as RequestCredentials,
                };

                response = await fetch(url, retryOptions);

                if (!response.ok && this.isCsrfError(response)) {
                    throw new Error('CSRF token still invalid after refresh');
                }

                console.log('Request succeeded with refreshed token');
            } catch (retryError) {
                console.error('Failed to retry with fresh token:', retryError);

                // Show user-friendly error with automatic refresh option
                const { toast } = await import('sonner');
                toast.error('Session keamanan telah expired. Menyegarkan halaman...', {
                    duration: 3000,
                });

                // Auto-refresh after a short delay
                setTimeout(() => {
                    window.location.reload();
                }, 1000);

                throw retryError;
            }
        }

        return response;
    },

    /**
     * Check if response indicates CSRF error
     */
    isCsrfError(response: Response): boolean {
        return response.status === 419 || response.status === 403;
    },
};

// Auto-setup when module loads
if (typeof window !== 'undefined') {
    csrfTokenManager.setupAutoRefresh();
}

// Export default for backward compatibility
export default csrfTokenManager;