# Code Execution (Piston) — setup & operations

The interview + screening code runner executes candidate code through
[**Piston**](https://github.com/engineer-man/piston). The backend talks to it via
`PISTON_API_URL` (see `backend/src/code-execution/code-execution.service.ts`).

## ⚠️ Do not use the public emkc.org endpoint

Historically `PISTON_API_URL` was unset, so it fell back to the public demo API
`https://emkc.org/api/v2/piston`. That endpoint rate-limits aggressively and now
**rejects anonymous requests with `401`**, which surfaced in the app as
`Code execution service unavailable (401)` on every test case. **Always point
`PISTON_API_URL` at an instance we control.**

## Local dev

`docker-compose.yml` runs a `piston` sidecar and defaults the backend to
`http://piston:2000/api/v2`. Piston ships with **no language runtimes** — install
them once after the container is up (they persist in the `piston_packages` volume):

```bash
docker compose up -d piston
./deploy/piston-install-runtimes.sh        # installs node/ts/python/java/gcc/go
```

Running the backend on the host (not in compose)? Set
`PISTON_API_URL=http://localhost:2000/api/v2` in `backend/.env`.

The installed versions **must match** `LANGUAGE_MAP` in
`backend/src/code-execution/code-execution.service.ts`. `piston-install-runtimes.sh`
is the single source of truth for that list — update both together.

## Production

Prod backend runs on **ECS Fargate** (see the HA migration notes). Fargate does
**not** allow `privileged` containers, and Piston requires privileged mode for its
sandbox — so **Piston cannot run as a Fargate sidecar**. Run it separately, on a
host inside the backend VPC, and point the ECS tasks at it privately:

1. **Host Piston** on an EC2 instance in the VPC (the warm fallback box already
   qualifies, or a small dedicated `t4g.small`). Docker:
   ```bash
   docker run -d --name piston --restart unless-stopped --privileged \
     -p 2000:2000 -v piston_packages:/piston/packages \
     --tmpfs /piston/jobs:exec,uid=1000,gid=1000 \
     -e PISTON_RUN_TIMEOUT=30000 -e PISTON_COMPILE_TIMEOUT=30000 \
     ghcr.io/engineer-man/piston:latest
   PISTON_URL=http://localhost:2000 ./deploy/piston-install-runtimes.sh
   ```
   The two `-e` timeouts are **required**: Piston's stock caps (run 3000ms /
   compile 10000ms) are below what the backend requests per test case
   (`run_timeout` up to `min(TestCase.timeLimit, 30000)`, default 5000, and
   `compile_timeout` 15000). Without them Piston 400s every over-cap request and
   the backend surfaces it as `CODE_EXECUTION_UNAVAILABLE` — a reachable-but-
   misconfigured Piston looks identical to an outage. (The compose sidecar sets
   these already.)
2. **Lock down the SG** so only the backend SG (`sg-0f2d96f01adaf7885`) can reach
   the host on `:2000`. Do **not** expose 2000 publicly — there is no auth.
3. **Set `PISTON_API_URL`** to the host's private address, e.g.
   `http://<piston-private-ip>:2000/api/v2`, so the ECS tasks use it:
   - Add/merge the key in Secrets Manager `architecto/prod` (Console → Retrieve →
     Edit → add → Save — this **merges**; never run `rotate-secrets.sh`), **and**
   - Export `PISTON_API_URL` before regenerating the task def with
     `fix-ecs-config.sh` (its `environment` block now reads `${PISTON_API_URL:-…}`;
     the emkc.org fallback remains only as a last resort).
4. **Redeploy** the backend so the new task def takes effect.

### Verify

```bash
curl -fsS http://<piston-host>:2000/api/v2/runtimes | jq '.[].language' | sort -u
# expect: c++, go, java, javascript, python, typescript
```

Then run any coding question's **Run** in the app — test cases should execute
instead of returning `Code execution service unavailable`.

## Failure behavior (by design)

If the executor is unreachable/returns an error, the backend raises a `503` with
`code: CODE_EXECUTION_UNAVAILABLE`. Consequences:

- **No credits are charged** (the deduction is skipped — the run aborts first).
- The frontend shows a calm "temporarily unavailable" banner in the Result panel
  rather than fake per-test-case failures.

This replaced the old behavior where a Piston outage silently marked every case
failed **and still billed 50 credits per run**.
