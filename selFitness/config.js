/* ================================================
   config.js — Auto-detect backend API URL
   Works in: localhost dev, Replit preview, production
   ================================================ */
(function () {
    var loc = window.location;
    var api;

    if (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
        /* Local development — frontend on 5000, backend on 3000 */
        api = loc.protocol + '//' + loc.hostname + ':3000';
    } else if (loc.hostname.indexOf('-5000.') !== -1) {
        /* Replit dev preview — port encoded in subdomain */
        api = loc.origin.replace(/-5000\./, '-3000.');
    } else {
        /* Production — frontend and API are served from the same origin */
        api = loc.origin;
    }

    window.API_URL = api;
})();
