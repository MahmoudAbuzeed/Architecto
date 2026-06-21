# Cost-Reduction Migration: ALB + Fargate → one EC2 box (keep RDS)

Replaces the ECS Fargate service + Application Load Balancer with a single EC2 instance
running `deploy/docker-compose.box.yml` (backend image from ECR + Caddy for auto-TLS).
**RDS, S3, CloudFront, Route 53, ECR, and Secrets Manager are unchanged.**

Verified steady-state baseline (May 2026): **$72.32/mo**. Target after this migration:
**~$39/mo** (~$31 with the optional trims at the end).

| Line item | Now | After |
|---|---|---|
| Compute | $18.4 Fargate | ~$12 EC2 t4g.small (+$1.6 EBS) |
| Load balancer | $16.8 ALB | **$0** |
| RDS | $15.7 | $15.7 (kept) |
| Public IPv4 | $11.5 (×3) | ~$3.7 (1 Elastic IP) |

> ⚠️ Run all `aws` commands with a **non-root IAM user/role**. Delete the root access key
> `AKIAVWBICGUY3GJPYRPL` first (IAM → root security credentials) and enable root MFA.

Conventions used below:

```bash
export AWS_REGION=us-east-1
export ACCOUNT=390926054705
export APP=architecto
```

---

## Phase 0 — Discover the existing network (read-only)

```bash
# RDS endpoint + its VPC + the SG that already allows DB access
aws rds describe-db-instances --region $AWS_REGION \
  --query "DBInstances[?contains(DBInstanceIdentifier,'$APP')].{id:DBInstanceIdentifier,ep:Endpoint.Address,vpc:DBSubnetGroup.VpcId,sg:VpcSecurityGroups[0].VpcSecurityGroupId,public:PubliclyAccessible}"

# The RDS SG id (architecto-rds-sg) — the box's SG gets added to its ingress on 5432
RDS_SG=$(aws ec2 describe-security-groups --region $AWS_REGION \
  --filters "Name=group-name,Values=${APP}-rds-sg" \
  --query "SecurityGroups[0].GroupId" --output text)

# A subnet in the RDS VPC to launch the box into (pick one default-for-az subnet)
VPC=<vpc-id from the rds query above>
SUBNET=$(aws ec2 describe-subnets --region $AWS_REGION \
  --filters "Name=vpc-id,Values=$VPC" "Name=default-for-az,Values=true" \
  --query "Subnets[0].SubnetId" --output text)

# Current CloudFront origin we will repoint (confirm the alb-backend origin domain)
aws cloudfront get-distribution-config --id E2VAANDT5QVNNN \
  --query "DistributionConfig.Origins.Items[].{id:Id,domain:DomainName}"
```

---

## Phase 1 — Provision the box (no impact on live prod)

```bash
# 1a. Security group for the box
BOX_SG=$(aws ec2 create-security-group --region $AWS_REGION \
  --group-name ${APP}-box-sg --description "Architecto single box" \
  --vpc-id $VPC --query GroupId --output text)
aws ec2 authorize-security-group-ingress --region $AWS_REGION --group-id $BOX_SG \
  --protocol tcp --port 80  --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --region $AWS_REGION --group-id $BOX_SG \
  --protocol tcp --port 443 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --region $AWS_REGION --group-id $BOX_SG \
  --protocol tcp --port 22  --cidr <YOUR.IP.ADDR.0>/32     # SSH from you only

# 1b. Let the box reach RDS (mirrors the existing ECS-tasks rule)
aws ec2 authorize-security-group-ingress --region $AWS_REGION --group-id $RDS_SG \
  --protocol tcp --port 5432 --source-group $BOX_SG

# 1c. Instance role so the box can read the secret + describe the task def + pull from ECR
aws iam create-role --role-name ${APP}-box-role --assume-role-policy-document '{
  "Version":"2012-10-17","Statement":[{"Effect":"Allow",
  "Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
aws iam put-role-policy --role-name ${APP}-box-role --policy-name box-access --policy-document "{
  \"Version\":\"2012-10-17\",\"Statement\":[
    {\"Effect\":\"Allow\",\"Action\":\"secretsmanager:GetSecretValue\",
     \"Resource\":\"arn:aws:secretsmanager:$AWS_REGION:$ACCOUNT:secret:architecto/prod-*\"},
    {\"Effect\":\"Allow\",\"Action\":[\"ecs:DescribeTaskDefinition\",
     \"ecr:GetAuthorizationToken\",\"ecr:BatchGetImage\",
     \"ecr:GetDownloadUrlForLayer\"],\"Resource\":\"*\"}]}"
aws iam create-instance-profile --instance-profile-name ${APP}-box-profile
aws iam add-role-to-instance-profile --instance-profile-name ${APP}-box-profile \
  --role-name ${APP}-box-role

# 1d. Launch t4g.small (ARM/Graviton, 2 GB) — use the latest Amazon Linux 2023 arm64 AMI
AMI=$(aws ssm get-parameter --region $AWS_REGION \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64 \
  --query Parameter.Value --output text)
aws ec2 run-instances --region $AWS_REGION --image-id $AMI \
  --instance-type t4g.small --subnet-id $SUBNET --security-group-ids $BOX_SG \
  --iam-instance-profile Name=${APP}-box-profile \
  --key-name <your-ec2-keypair> \
  --block-device-mappings 'DeviceName=/dev/xvda,Ebs={VolumeSize=20,VolumeType=gp3}' \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=architecto-box}]'

# 1e. Allocate + associate an Elastic IP (this is the one public IPv4 we keep)
EIP_ALLOC=$(aws ec2 allocate-address --region $AWS_REGION --domain vpc --query AllocationId --output text)
BOX_ID=$(aws ec2 describe-instances --region $AWS_REGION \
  --filters "Name=tag:Name,Values=architecto-box" "Name=instance-state-name,Values=running" \
  --query "Reservations[0].Instances[0].InstanceId" --output text)
aws ec2 associate-address --region $AWS_REGION --instance-id $BOX_ID --allocation-id $EIP_ALLOC
EIP=$(aws ec2 describe-addresses --region $AWS_REGION --allocation-ids $EIP_ALLOC \
  --query "Addresses[0].PublicIp" --output text)
echo "Box Elastic IP: $EIP"
```

### 1f. On the box (SSH in): install Docker + bring the stack up

```bash
sudo dnf install -y docker git jq
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user            # re-login for group to take effect
# docker compose plugin:
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-aarch64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

# Get the deploy assets onto the box (clone the repo or scp the deploy/ dir)
git clone <repo-url> architecto && cd architecto/deploy

# Generate secrets.env + box.env straight from AWS (uses the instance role)
chmod +x fetch-secrets.sh && ./fetch-secrets.sh

# Log Docker into ECR, then start
aws ecr get-login-password --region us-east-1 \
  | docker login --username AWS --password-stdin $ACCOUNT.dkr.ecr.us-east-1.amazonaws.com
docker compose -f docker-compose.box.yml up -d
docker compose -f docker-compose.box.yml logs -f backend   # watch migrate/seed + boot
```

> Caddy will **fail to get certs until DNS points at the box** (Phase 2). That's expected —
> bring DNS over first, or test via `curl --resolve` against the EIP.

---

## Phase 2 — Cutover (brief, controlled — same RDS, no DB migration)

```bash
# 2a. Point the API + WS subdomains at the box (Route 53). Get your hosted zone id:
ZONE=$(aws route53 list-hosted-zones-by-name --dns-name archeticto.com \
  --query "HostedZones[0].Id" --output text)
# Create/UPSERT A records api.archeticto.com and ws.archeticto.com -> $EIP (TTL 60).
# (Use change-resource-record-sets with an UPSERT batch for both names.)

# 2b. Once DNS resolves, Caddy issues certs automatically. Verify:
curl -I https://api.archeticto.com/api          # expect 200, valid Let's Encrypt cert

# 2c. Repoint CloudFront's `alb-backend` origin from the ALB DNS to api.archeticto.com.
#     get-distribution-config -> edit Origins.Items[id=alb-backend].DomainName = api.archeticto.com,
#     set CustomOriginConfig.OriginProtocolPolicy = https-only -> update-distribution (pass ETag).
aws cloudfront create-invalidation --distribution-id E2VAANDT5QVNNN --paths '/api/*'
```

Then **monitor for 24–48h**. The ALB + ECS service are still alive = instant rollback.

---

## Phase 3 — Teardown (this is where the money is saved)

Only after Phase 2 is verified healthy:

```bash
# Scale down + delete the ECS service and cluster
aws ecs update-service --cluster ${APP}-cluster --service ${APP}-backend-svc \
  --desired-count 0 --region $AWS_REGION
aws ecs delete-service --cluster ${APP}-cluster --service ${APP}-backend-svc \
  --force --region $AWS_REGION
aws ecs delete-cluster --cluster ${APP}-cluster --region $AWS_REGION

# Delete the ALB + target group  → removes $16.75/mo + 2 public IPv4
ALB_ARN=$(aws elbv2 describe-load-balancers --names ${APP}-alb \
  --query "LoadBalancers[0].LoadBalancerArn" --output text --region $AWS_REGION)
aws elbv2 delete-load-balancer --load-balancer-arn $ALB_ARN --region $AWS_REGION
TG_ARN=$(aws elbv2 describe-target-groups --names ${APP}-backend-tg \
  --query "TargetGroups[0].TargetGroupArn" --output text --region $AWS_REGION)
aws elbv2 delete-target-group --target-group-arn $TG_ARN --region $AWS_REGION

# Confirm no stray Elastic IPs remain unassociated (unattached EIPs are billed)
aws ec2 describe-addresses --region $AWS_REGION \
  --query "Addresses[?AssociationId==null].[PublicIp,AllocationId]" --output table
```

Keep: RDS, S3, CloudFront, Route 53, ECR, Secrets Manager.

---

## Phase 4 — CI/CD

`.github/workflows/deploy-backend.yml` now builds an **arm64** image (to match the Graviton
box) via buildx+QEMU and deploys by SSH-ing to the box to run `docker compose pull && up -d`.
Note: QEMU cross-build is slower than native — if it drags, switch the `deploy` job to an
`ubuntu-24.04-arm` runner and drop the QEMU step. Add these GitHub repo **secrets** before the
next backend push:

| Secret | Value |
|---|---|
| `EC2_HOST` | the Elastic IP (or api.archeticto.com) |
| `EC2_USER` | `ec2-user` |
| `EC2_SSH_KEY` | private key for `<your-ec2-keypair>` |

---

## Optional extra trims (→ ~$31/mo)

```bash
# 1-yr Compute Savings Plan covering the t4g.small  (~$12 → ~$7/mo)
#   Cost Management → Savings Plans → purchase "Compute Savings Plan", 1yr, no upfront.

# RDS → Graviton db.t4g.micro  (~$15.7 → ~$14/mo). Brief restart; do off-peak.
aws rds modify-db-instance --region $AWS_REGION \
  --db-instance-identifier <rds-id> --db-instance-class db.t4g.micro --apply-immediately
```

---

## Rollback (any time during Phase 2 monitoring)

1. Repoint CloudFront `alb-backend` origin back to the ALB DNS; invalidate `/api/*`.
2. `aws ecs update-service --cluster ${APP}-cluster --service ${APP}-backend-svc --desired-count 1`.

Both survive until you run Phase 3, so rollback is a 2-command operation.
