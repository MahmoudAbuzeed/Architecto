// Rewrite well-known OAuth/OIDC discovery paths to the backend routes that serve them.
// Keeps the public-facing URLs that agents discover (/.well-known/*) while reusing the
// existing NestJS controllers (DiscoveryController, JwksController) as the dynamic source.
var MAP = {
    '/.well-known/openid-configuration':       '/api/auth/discovery/openid-configuration',
    '/.well-known/oauth-authorization-server': '/api/auth/discovery/oauth-authorization-server',
    '/.well-known/oauth-protected-resource':   '/api/auth/discovery/oauth-protected-resource',
    '/.well-known/jwks.json':                  '/api/auth/jwks'
};

function handler(event) {
    var request = event.request;
    var target = MAP[request.uri];
    if (target) request.uri = target;
    return request;
}
