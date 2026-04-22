# Skill: search-gallery

Browse and search the Architecto public design gallery. Returns system design writeups, architecture diagrams, and commentary published by the community.

## When to use

Invoke when a user asks for examples of system designs, architecture patterns, or published designs covering a particular topic (e.g., "show me URL shortener designs", "find examples of microservices architectures").

## Endpoints

- **Browse (no auth):** `GET https://www.archeticto.com/api/gallery?search={query}&category={cat}&sort={popular|recent|most-forked}&page={n}&limit={n}`
- **Read a single design (no auth):** `GET https://www.archeticto.com/api/gallery/{slug}`
- **OpenAPI spec:** <https://www.archeticto.com/api/docs-json>

## Parameters

| Name     | Type   | Description                                                |
|----------|--------|------------------------------------------------------------|
| search   | string | Free-text search query (optional)                          |
| category | string | Filter by category slug (optional)                         |
| sort     | enum   | `popular` \| `recent` \| `most-forked` (default: popular)  |
| page     | number | 1-based page (default 1)                                   |
| limit    | number | Results per page (default 20)                              |
| slug     | string | URL-safe identifier for a specific design                  |

## Example

```bash
curl 'https://www.archeticto.com/api/gallery?search=url+shortener&limit=5'
curl 'https://www.archeticto.com/api/gallery/tinyurl-reference-design'
```

## Response shape

```json
{
  "designs": [
    {
      "slug": "tinyurl-reference-design",
      "title": "TinyURL Reference Design",
      "summary": "A short-link service sized for 100M daily URLs.",
      "author": "Architecto",
      "tags": ["cache", "shard", "base62"],
      "diagramUrl": "https://..."
    }
  ],
  "total": 1
}
```

## MCP tool equivalent

Same capability is exposed via the MCP server at `POST https://www.archeticto.com/api/mcp` as tool `search_gallery`. See <https://www.archeticto.com/.well-known/mcp/server-card.json>.
