# Skill: check-status

Check Architecto API availability and database health.

## When to use

Invoke before making a batch of API calls, or when a previous request failed with a 5xx. Cheap, no-auth health probe.

## Endpoint

- **GET** `https://www.archeticto.com/health`

## Response shape

```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-04-22T12:34:56.789Z"
}
```

Non-200 or a `status` other than `"ok"` indicates degraded service; back off and retry.

## MCP tool equivalent

`health_check` on the MCP server at `POST https://www.archeticto.com/api/mcp`.
