#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

echo "=== Setting Up RDS PostgreSQL ==="

# Get default VPC
DEFAULT_VPC=$(aws ec2 describe-vpcs \
  --filters "Name=isDefault,Values=true" \
  --query "Vpcs[0].VpcId" --output text --region "$AWS_REGION")

if [ "$DEFAULT_VPC" = "None" ] || [ -z "$DEFAULT_VPC" ]; then
  echo "ERROR: No default VPC found. Create one or specify a VPC ID."
  exit 1
fi
echo "Using VPC: $DEFAULT_VPC"

# Create security group for RDS
RDS_SG_NAME="${APP_NAME}-rds-sg"
RDS_SG_ID=$(aws ec2 describe-security-groups \
  --filters "Name=group-name,Values=${RDS_SG_NAME}" "Name=vpc-id,Values=${DEFAULT_VPC}" \
  --query "SecurityGroups[0].GroupId" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")

if [ "$RDS_SG_ID" = "None" ] || [ -z "$RDS_SG_ID" ]; then
  RDS_SG_ID=$(aws ec2 create-security-group \
    --group-name "$RDS_SG_NAME" \
    --description "Security group for Architecto RDS" \
    --vpc-id "$DEFAULT_VPC" \
    --query "GroupId" --output text --region "$AWS_REGION")
  echo "Created RDS security group: $RDS_SG_ID"
else
  echo "RDS security group exists: $RDS_SG_ID"
fi

# Allow inbound PostgreSQL from anywhere in the VPC
VPC_CIDR=$(aws ec2 describe-vpcs --vpc-ids "$DEFAULT_VPC" \
  --query "Vpcs[0].CidrBlock" --output text --region "$AWS_REGION")

aws ec2 authorize-security-group-ingress \
  --group-id "$RDS_SG_ID" \
  --protocol tcp --port 5432 \
  --cidr "$VPC_CIDR" \
  --region "$AWS_REGION" 2>/dev/null || echo "Ingress rule already exists."

# Get subnet IDs for the default VPC
SUBNET_IDS=$(aws ec2 describe-subnets \
  --filters "Name=vpc-id,Values=${DEFAULT_VPC}" \
  --query "Subnets[*].SubnetId" --output text --region "$AWS_REGION")

# Create DB subnet group
aws rds create-db-subnet-group \
  --db-subnet-group-name "${APP_NAME}-db-subnet" \
  --db-subnet-group-description "Architecto DB subnets" \
  --subnet-ids $SUBNET_IDS \
  --region "$AWS_REGION" 2>/dev/null || echo "DB subnet group already exists."

# Create RDS instance (free-tier eligible: db.t3.micro)
echo "Creating RDS instance (this takes 5-10 minutes)..."
aws rds create-db-instance \
  --db-instance-identifier "$RDS_INSTANCE_ID" \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version "16" \
  --master-username "$RDS_USERNAME" \
  --master-user-password "$RDS_PASSWORD" \
  --allocated-storage 20 \
  --storage-type gp3 \
  --db-name "$RDS_DB_NAME" \
  --vpc-security-group-ids "$RDS_SG_ID" \
  --db-subnet-group-name "${APP_NAME}-db-subnet" \
  --no-multi-az \
  --no-publicly-accessible \
  --backup-retention-period 1 \
  --storage-encrypted \
  --region "$AWS_REGION" 2>/dev/null || echo "RDS instance already exists or is being created."

echo ""
echo "Waiting for RDS to become available..."
aws rds wait db-instance-available \
  --db-instance-identifier "$RDS_INSTANCE_ID" \
  --region "$AWS_REGION"

# Get the endpoint
RDS_ENDPOINT=$(aws rds describe-db-instances \
  --db-instance-identifier "$RDS_INSTANCE_ID" \
  --query "DBInstances[0].Endpoint.Address" --output text --region "$AWS_REGION")

echo ""
echo "=== RDS Ready ==="
echo "Endpoint: ${RDS_ENDPOINT}"
echo "Port: 5432"
echo "Database: ${RDS_DB_NAME}"
echo "Username: ${RDS_USERNAME}"
echo ""
echo "DATABASE_URL: postgresql://${RDS_USERNAME}:${RDS_PASSWORD}@${RDS_ENDPOINT}:5432/${RDS_DB_NAME}?schema=public"
echo ""
echo "Security Group ID: ${RDS_SG_ID}"

# Save outputs for other scripts
cat > "$SCRIPT_DIR/.rds-output" <<EOF
RDS_ENDPOINT=${RDS_ENDPOINT}
RDS_SG_ID=${RDS_SG_ID}
DEFAULT_VPC=${DEFAULT_VPC}
EOF
echo "Saved RDS outputs to deploy/.rds-output"
