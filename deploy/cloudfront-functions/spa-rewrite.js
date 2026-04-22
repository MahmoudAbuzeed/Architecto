// Rewrite SPA routes to /index.html so S3 never returns 403/404 for paths like /dashboard.
// This allows us to remove CustomErrorResponses (403/404 -> index.html) so API 403/404 pass through as JSON.
// Also handles Markdown-for-Agents negotiation: Accept: text/markdown on the homepage serves /index.md.
function handler(event) {
    var request = event.request;
    var uri = request.uri;
    if (uri.startsWith('/api')) return request;

    // Markdown-for-Agents content negotiation: when an agent sends Accept: text/markdown
    // on the homepage, serve the markdown mirror at /index.md.
    if (uri === '/' || uri === '/index.html') {
        var accept = request.headers['accept'];
        if (accept && accept.value && accept.value.toLowerCase().indexOf('text/markdown') !== -1) {
            request.uri = '/index.md';
            return request;
        }
        return request;
    }

    if (uri.indexOf('.') !== -1) return request; // has extension, e.g. /assets/foo.js, /favicon.svg
    request.uri = '/index.html';
    return request;
}
