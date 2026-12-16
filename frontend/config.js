/*
 * PeopleDesk API Configuration
 *
 * - Local development (localhost / 127.0.0.1): uses local Spring Boot API on port 8083.
 * - Production (Vercel): update `production` below with your deployed Render/Railway backend URL
 *   ending in /api (for example: "https://peopledesk-api.onrender.com/api").
 */
(function () {
    const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);

    window.API_CONFIG = {
        local: "http://localhost:8083/api",
        production: ""
    };

    window.API_BASE_URL = isLocalHost
        ? window.API_CONFIG.local
        : window.API_CONFIG.production;
})();
