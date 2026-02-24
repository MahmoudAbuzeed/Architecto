# Connect to production DB from DBeaver (RDS stays private)

Use a **bastion host** in the same VPC as RDS and connect through a tunnel. RDS is never exposed to the internet.

---

## 1. One-time: create the bastion

From the repo root:

```bash
cd deploy
./setup-bastion.sh
```

This creates a small EC2 (t3.micro) in your VPC, a key pair (saved as `deploy/architecto-bastion-key.pem`), and prints the exact commands for Option A and B below. Run it once; the bastion stays running (you pay a few $/month until you terminate it).

---

## 2. Start a tunnel (each time you want to use DBeaver)

### Option A: SSH tunnel (uses the `.pem` key)

```bash
ssh -i deploy/architecto-bastion-key.pem -L 5433:architecto-db.cg9a8qkaw0ft.us-east-1.rds.amazonaws.com:5432 ec2-user@<BASTION_PUBLIC_IP>
```

Use the **Public IP** printed by `./setup-bastion.sh` (or from `deploy/.bastion-output`). Leave this terminal open while you use DBeaver.

### Option B: Session Manager port forwarding (no SSH key, no open port 22)

Install the [Session Manager plugin](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-install-plugin.html) for AWS CLI, then:

```bash
aws ssm start-session --target <BASTION_INSTANCE_ID> --region us-east-1 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters '{"host":["architecto-db.cg9a8qkaw0ft.us-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5433"]}'
```

Use the **Instance ID** from `./setup-bastion.sh` or `deploy/.bastion-output`. Leave this terminal open while you use DBeaver.

---

## 3. DBeaver connection (through the tunnel)

With the tunnel running (Option A or B), connect to **localhost** and port **5433** (the local end of the tunnel):

| Field      | Value |
|-----------|--------|
| **Host**  | `localhost` |
| **Port**  | `5433` |
| **Database** | `ai_architect` |
| **Username** | `architect` |
| **Password** | *(from `deploy/env.sh`: `RDS_PASSWORD`)* |

1. **New connection** → **PostgreSQL**.
2. Host: **localhost**, Port: **5433**, Database: **ai_architect**, Username: **architect**, Password: from `env.sh`.
3. **Test connection**.

---

## Credentials summary

- **Host (via tunnel)** : `localhost`
- **Port (via tunnel)** : `5433`
- **Database** : `ai_architect`
- **Username** : `architect`
- **Password** : in `deploy/env.sh` as **`RDS_PASSWORD`** (do not commit; use only locally).

---

## Cost and cleanup

- The bastion EC2 (t3.micro) costs a few dollars per month while it runs.
- To stop: AWS Console → EC2 → Instances → select `architecto-bastion` → Instance state → Stop (or Terminate to remove it).

---

## Alternative: temporary public RDS

If you prefer not to use a bastion, you can temporarily make RDS public and allow your IP:

- `./rds-allow-dbeaver.sh open` — then connect in DBeaver to the RDS host and port 5432.
- `./rds-allow-dbeaver.sh close` — when finished (RDS back to private).

RDS stays on the internet while “open”; the bastion approach keeps RDS private at all times.
