/* ================================================
   config.js — Auto-detect backend API URL
   Works in: localhost dev, Replit preview, production
   ================================================ */
(function () {
    var loc = window.location;
    var api;

    if (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
        /* Local development */
        api = loc.protocol + '//' + loc.hostname + ':3000';
    } else {
        /* Replit preview and production —
           Frontend runs on port 5000, backend on 3000.
           Replit encodes port in subdomain: name-5000.host → name-3000.host */
        api = loc.origin
            .replace(/-5000\./, '-3000.')    /* Replit subdomain pattern */
            .replace(/:5000$/, ':3000');      /* Explicit port fallback    */
    }

    window.API_URL = api;
})();
