import axios from 'axios';

// Add school_id to all requests
axios.interceptors.request.use((config) => {
    // Get school data from meta tags or from the page
    const schoolId = document.querySelector('meta[name="current-school-id"]')?.getAttribute('content');

    if (schoolId) {
        // Add school_id to URL parameters
        if (config.method?.toLowerCase() === 'get') {
            config.params = {
                ...config.params,
                current_school_id: schoolId,
            };
        } else {
            // Add to request body for POST, PUT, DELETE
            config.data = {
                ...config.data,
                current_school_id: schoolId,
            };
        }
    }

    return config;
});

export default axios;