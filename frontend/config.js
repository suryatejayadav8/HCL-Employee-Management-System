/*
 * PeopleDesk API Configuration
 *
 * - Local development (localhost / 127.0.0.1): uses local Spring Boot API on port 8083.
 * - Production (Vercel): uses live Railway Spring Boot API over HTTPS.
 */
(function () {
    const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);

    window.API_CONFIG = {
        local: "http://localhost:8083/api",
        production: "https://peopledesk-backend-production.up.railway.app/api"
    };

    window.API_BASE_URL = isLocalHost
        ? window.API_CONFIG.local
        : window.API_CONFIG.production;
})();
