# CI deploy IAM — scoped user (replace root keys)

The GitHub Actions backend deploy (`.github/workflows/deploy-backend.yml`) needs
AWS credentials to push to ECR and roll the ECS service. It must **not** use root
or broad admin keys. This sets up a dedicated least-privilege user.

Least-privilege policy: [`deploy/ci-deploy-iam-policy.json`](ci-deploy-iam-policy.json)
— exactly the ECR push + ECS register/update + `iam:PassRole` (for
`architecto-ecs-exec-role`) that the workflow performs, nothing more.

## One-time setup

Run with an admin identity (locally, not in CI):

```bash
ACCOUNT=390926054705
REGION=us-east-1

# 1. Create the managed policy from the checked-in JSON.
aws iam create-policy \
  --policy-name architecto-ci-deploy \
  --policy-document file://deploy/ci-deploy-iam-policy.json

# 2. Create the CI user and attach the policy.
aws iam create-user --user-name architecto-ci-deploy
aws iam attach-user-policy \
  --user-name architecto-ci-deploy \
  --policy-arn "arn:aws:iam::${ACCOUNT}:policy/architecto-ci-deploy"

# 3. Mint an access key (capture the output — the secret is shown once).
aws iam create-access-key --user-name architecto-ci-deploy
```

## Wire into GitHub

Set the repo secrets to the new key (GitHub → repo → Settings → Secrets and
variables → Actions), or with the `gh` CLI:

```bash
gh secret set AWS_ACCESS_KEY_ID     --body '<new AKIA...>'
gh secret set AWS_SECRET_ACCESS_KEY --body '<new secret>'
```

## Then rotate/kill the root keys

The root key `AKIA…YRPL` was used during the ECS cutover and pasted in chat —
delete it now:

```bash
aws iam list-access-keys --user-name <root-or-admin-user>
aws iam delete-access-key --user-name <root-or-admin-user> --access-key-id AKIA...YRPL
```

Also remove the plaintext secrets committed in `deploy/env.sh` from the repo
(and rotate each one) — see the launch follow-ups.

## Trigger the deploy

Once the CI secrets point at `architecto-ci-deploy`:

- GitHub UI: Actions → **Deploy Backend** → **Run workflow** → `main`, or
- `gh workflow run deploy-backend.yml --ref main`

The workflow builds arm64 → pushes to ECR → clones the active
`architecto-backend` task def with the new image → rolling-updates
`architecto-backend-svc` → waits for stability → smoke-tests
`https://api.archeticto.com/api`.

> If the ECS step ever returns `AccessDenied` on `UpdateService`/`DescribeServices`,
> confirm the account uses the long ECS ARN format (`service/<cluster>/<service>`,
> the mandatory default since 2021) — the policy's service ARN depends on it.
