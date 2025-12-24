// API Configuration
// Backend API URL - update localhost to your server IP if accessing remotely
const API_BASE_URL = "http://localhost:5001/api";

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API_BASE_URL };
}

