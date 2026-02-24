#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Bastion host in the same VPC as RDS. Connect to prod DB locally via:
#   Option A: SSH tunnel (requires key pair)
#   Option B: Session Manager port forwarding (no key, no open SSH port)
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"
[ -f "$SCRIPT_DIR/.rds-output" ] && source "$SCRIPT_DIR/.rds-output"

BASTION_NAME="${APP_NAME}-bastion"
KEY_NAME="${APP_NAME}-bastion-key"
INSTANCE_TYPE="t3.micro"

echo "=== Bastion host for private RDS access ==="

# VPC and subnet (same VPC as RDS)
VPC_ID="${DEFAULT_VPC:-}"
if [ -z "$VPC_ID" ]; then
  VPC_ID=$(aws ec2 describe-vpcs --filters "Name=isDefault,Values=true" --query "Vpcs[0].VpcId" --output text --region "$AWS_REGION")
fi
[ -z "$VPC_ID" ] || [ "$VPC_ID" = "None" ] && { echo "ERROR: No VPC"; exit 1; }

# Use a subnet in an AZ where t3.micro is supported (us-east-1e does not support it)
SUBNET_ID=$(aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC_ID" "Name=availability-zone,Values=${AWS_REGION}a,${AWS_REGION}b,${AWS_REGION}c,${AWS_REGION}d,${AWS_REGION}f" --query "Subnets[0].SubnetId" --output text --region "$AWS_REGION")
[ -z "$SUBNET_ID" ] || [ "$SUBNET_ID" = "None" ] && SUBNET_ID=$(aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC_ID" --query "Subnets[0].SubnetId" --output text --region "$AWS_REGION")
[ -z "$SUBNET_ID" ] || [ "$SUBNET_ID" = "None" ] && { echo "ERROR: No subnet"; exit 1; }

# Bastion security group: SSH from anywhere (restrict to your IP in console if you want)
BASTION_SG=$(aws ec2 describe-security-groups \
  --filters "Name=group-name,Values=${BASTION_NAME}-sg" "Name=vpc-id,Values=$VPC_ID" \
  --query "SecurityGroups[0].GroupId" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")
if [ -z "$BASTION_SG" ] || [ "$BASTION_SG" = "None" ]; then
  BASTION_SG=$(aws ec2 create-security-group \
    --group-name "${BASTION_NAME}-sg" \
    --description "Bastion for Architecto RDS access" \
    --vpc-id "$VPC_ID" --region "$AWS_REGION" --query "GroupId" --output text)
  aws ec2 authorize-security-group-ingress --group-id "$BASTION_SG" \
    --protocol tcp --port 22 --cidr "0.0.0.0/0" --region "$AWS_REGION" 2>/dev/null || true
  echo "Created bastion security group: $BASTION_SG"
fi

# IAM role for Session Manager (so no SSH key needed)
ROLE_NAME="${APP_NAME}-bastion-ssm"
TRUST='{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
POLICY_ARN="arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
aws iam create-role --role-name "$ROLE_NAME" --assume-role-policy-document "$TRUST" 2>/dev/null || true
aws iam attach-role-policy --role-name "$ROLE_NAME" --policy-arn "$POLICY_ARN" 2>/dev/null || true
echo "Waiting for IAM role to be usable..."
sleep 10
INSTANCE_PROFILE="${ROLE_NAME}"
aws iam create-instance-profile --instance-profile-name "$INSTANCE_PROFILE" 2>/dev/null || true
aws iam add-role-to-instance-profile --instance-profile-name "$INSTANCE_PROFILE" --role-name "$ROLE_NAME" 2>/dev/null || true
echo "Waiting for instance profile to be ready..."
for _ in 1 2 3 4 5 6 7 8 9 10; do
  ROLES=$(aws iam get-instance-profile --instance-profile-name "$INSTANCE_PROFILE" --query "InstanceProfile.Roles[0].RoleName" --output text 2>/dev/null || echo "")
  [ -n "$ROLES" ] && [ "$ROLES" != "None" ] && break
  sleep 3
done
sleep 5

# Key pair for SSH (optional; SSM works without it)
KEY_FILE="$SCRIPT_DIR/${KEY_NAME}.pem"
if [ ! -f "$KEY_FILE" ]; then
  if aws ec2 describe-key-pairs --key-names "$KEY_NAME" --region "$AWS_REGION" 2>/dev/null; then
    echo "Key pair $KEY_NAME exists but $KEY_FILE not found. Create it in EC2 console or remove the key pair to recreate."
    exit 1
  fi
  aws ec2 create-key-pair --key-name "$KEY_NAME" --query "KeyMaterial" --output text --region "$AWS_REGION" > "$KEY_FILE"
  chmod 600 "$KEY_FILE"
  echo "Created key pair and saved to $KEY_FILE"
fi

# AMI (Amazon Linux 2, x86_64 to match t3.micro)
AMI_ID=$(aws ec2 describe-images --owners amazon \
  --filters "Name=name,Values=amzn2-ami-hvm-2.0*-x86_64-gp2" "Name=state,Values=available" "Name=architecture,Values=x86_64" \
  --query "sort_by(Images,&CreationDate)[-1].ImageId" --output text --region "$AWS_REGION")
[ -z "$AMI_ID" ] || [ "$AMI_ID" = "None" ] && AMI_ID=$(aws ec2 describe-images --owners amazon \
  --filters "Name=name,Values=amzn2-ami-hvm-*-x86_64*" "Name=state,Values=available" "Name=architecture,Values=x86_64" \
  --query "sort_by(Images,&CreationDate)[-1].ImageId" --output text --region "$AWS_REGION")

# Launch instance
INSTANCE_ID=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=$BASTION_NAME" "Name=instance-state-name,Values=running,pending" \
  --query "Reservations[0].Instances[0].InstanceId" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")
if [ -z "$INSTANCE_ID" ] || [ "$INSTANCE_ID" = "None" ]; then
  USER_DATA=""
  INSTANCE_ID=$(aws ec2 run-instances \
    --image-id "$AMI_ID" \
    --instance-type "$INSTANCE_TYPE" \
    --key-name "$KEY_NAME" \
    --subnet-id "$SUBNET_ID" \
    --security-group-ids "$BASTION_SG" \
    --iam-instance-profile "Name=$INSTANCE_PROFILE" \
    --associate-public-ip-address \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$BASTION_NAME}]" \
    --region "$AWS_REGION" \
    --query "Instances[0].InstanceId" --output text)
  echo "Launched bastion instance: $INSTANCE_ID"
  echo "Waiting for instance to be running..."
  aws ec2 wait instance-running --instance-ids "$INSTANCE_ID" --region "$AWS_REGION"
fi

PUBLIC_IP=$(aws ec2 describe-instances --instance-ids "$INSTANCE_ID" \
  --query "Reservations[0].Instances[0].PublicIpAddress" --output text --region "$AWS_REGION")
RDS_HOST="${RDS_ENDPOINT:-architecto-db.cg9a8qkaw0ft.us-east-1.rds.amazonaws.com}"
LOCAL_PORT=5433

# Save for other scripts
cat > "$SCRIPT_DIR/.bastion-output" <<EOF
BASTION_INSTANCE_ID=$INSTANCE_ID
BASTION_PUBLIC_IP=$PUBLIC_IP
BASTION_KEY_FILE=$KEY_FILE
RDS_ENDPOINT=$RDS_HOST
LOCAL_PORT=$LOCAL_PORT
EOF

echo ""
echo "=== Bastion ready ==="
echo "Instance ID: $INSTANCE_ID"
echo "Public IP:   $PUBLIC_IP"
echo ""
echo "--- Option A: SSH tunnel (use key $KEY_FILE) ---"
echo "  ssh -i \"$KEY_FILE\" -L ${LOCAL_PORT}:${RDS_HOST}:5432 ec2-user@${PUBLIC_IP}"
echo "  Then in DBeaver: Host localhost, Port $LOCAL_PORT"
echo ""
echo "--- Option B: Session Manager port forwarding (no key) ---"
PARAMS="{\"host\":[\"$RDS_HOST\"],\"portNumber\":[\"5432\"],\"localPortNumber\":[\"$LOCAL_PORT\"]}"
echo "  aws ssm start-session --target $INSTANCE_ID --region $AWS_REGION \\"
echo "    --document-name AWS-StartPortForwardingSessionToRemoteHost \\"
echo "    --parameters '$PARAMS'"
echo "  Then in DBeaver: Host localhost, Port $LOCAL_PORT"
echo ""
echo "DB credentials: Host $RDS_HOST (via tunnel use localhost:$LOCAL_PORT), Port 5432, DB ai_architect, User architect, Password from env.sh RDS_PASSWORD"
echo ""
