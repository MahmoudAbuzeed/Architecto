# Skill: browse-templates

List reusable system design templates — starting points curated by Architecto (e.g., "simple web app", "event-driven microservices", "realtime chat").

## When to use

Invoke when a user wants a scaffolding or boilerplate design they can adapt. Templates are a strict subset of the public gallery; they are curated by Architecto rather than user-submitted.

## Endpoints

- **List public templates (no auth):** `GET https://www.archeticto.com/api/template/public`
- **Get template by id:** `GET https://www.archeticto.com/api/template/{id}`
- **OpenAPI spec:** <https://www.archeticto.com/api/docs-json>

## Example

```bash
curl 'https://www.archeticto.com/api/template/public'
```

## Response shape

```json
[
  {
    "id": "simple-web-app",
    "title": "Simple Web App",
    "description": "Client + API + DB, minimal infra.",
    "tier": "free"
  }
]
```

## MCP tool equivalent

`list_templates` on the MCP server at `POST https://www.archeticto.com/api/mcp`.
