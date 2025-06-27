#!/bin/bash

echo "🚀 Setting up S3 Test Reports Deployment"
echo "========================================"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed. Please install it first:"
    echo "   https://aws.amazon.com/cli/"
    exit 1
fi

# Check if user is logged in to AWS
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS CLI is not configured. Please run 'aws configure' first."
    exit 1
fi

echo "✅ AWS CLI is configured"

# Get bucket name from user
read -p "Enter S3 bucket name for test reports: " BUCKET_NAME

if [ -z "$BUCKET_NAME" ]; then
    echo "❌ Bucket name is required"
    exit 1
fi

# Get AWS region
read -p "Enter AWS region (default: us-east-1): " AWS_REGION
AWS_REGION=${AWS_REGION:-us-east-1}

echo ""
echo "🪣 Creating S3 bucket: $BUCKET_NAME in $AWS_REGION"

# Create bucket
if aws s3 mb s3://$BUCKET_NAME --region $AWS_REGION 2>/dev/null; then
    echo "✅ Bucket created successfully"
else
    echo "⚠️  Bucket might already exist or creation failed"
fi

# Enable static website hosting
echo "🌐 Enabling static website hosting..."
aws s3 website s3://$BUCKET_NAME \
  --index-document index.html \
  --error-document index.html

if [ $? -eq 0 ]; then
    echo "✅ Static website hosting enabled"
else
    echo "❌ Failed to enable static website hosting"
fi

# Ask about public access
read -p "Make bucket public for easy access? (y/N): " MAKE_PUBLIC
if [[ $MAKE_PUBLIC =~ ^[Yy]$ ]]; then
    echo "🔓 Setting up public read access..."
    
    # Create bucket policy
    cat > /tmp/bucket-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::$BUCKET_NAME/*"
    }
  ]
}
EOF

    # Apply bucket policy
    if aws s3api put-bucket-policy --bucket $BUCKET_NAME --policy file:///tmp/bucket-policy.json; then
        echo "✅ Public read access configured"
        PUBLIC_ACCESS="true"
        WEBSITE_URL="https://$BUCKET_NAME.s3-website-$AWS_REGION.amazonaws.com"
    else
        echo "❌ Failed to set public access"
        PUBLIC_ACCESS="false"
        WEBSITE_URL="https://$BUCKET_NAME.s3.$AWS_REGION.amazonaws.com"
    fi
    
    # Clean up
    rm -f /tmp/bucket-policy.json
else
    echo "🔒 Keeping bucket private"
    PUBLIC_ACCESS="false"
    WEBSITE_URL="https://$BUCKET_NAME.s3.$AWS_REGION.amazonaws.com"
fi

# Get AWS Account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

echo ""
echo "👤 Creating IAM user for GitHub Actions..."

# Create IAM user
USER_NAME="github-actions-s3-$BUCKET_NAME"
if aws iam create-user --user-name $USER_NAME 2>/dev/null; then
    echo "✅ IAM user created: $USER_NAME"
else
    echo "⚠️  IAM user might already exist"
fi

# Create IAM policy
POLICY_NAME="GitHubActionsS3Policy-$BUCKET_NAME"
cat > /tmp/s3-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::$BUCKET_NAME",
        "arn:aws:s3:::$BUCKET_NAME/*"
      ]
    }
  ]
}
EOF

if aws iam create-policy --policy-name $POLICY_NAME --policy-document file:///tmp/s3-policy.json 2>/dev/null; then
    echo "✅ IAM policy created: $POLICY_NAME"
else
    echo "⚠️  IAM policy might already exist"
fi

# Attach policy to user
POLICY_ARN="arn:aws:iam::$ACCOUNT_ID:policy/$POLICY_NAME"
if aws iam attach-user-policy --user-name $USER_NAME --policy-arn $POLICY_ARN; then
    echo "✅ Policy attached to user"
fi

# Create access keys
echo "🔑 Creating access keys..."
ACCESS_KEY_OUTPUT=$(aws iam create-access-key --user-name $USER_NAME 2>/dev/null)

if [ $? -eq 0 ]; then
    ACCESS_KEY_ID=$(echo $ACCESS_KEY_OUTPUT | jq -r '.AccessKey.AccessKeyId')
    SECRET_ACCESS_KEY=$(echo $ACCESS_KEY_OUTPUT | jq -r '.AccessKey.SecretAccessKey')
    echo "✅ Access keys created"
else
    echo "❌ Failed to create access keys. User might already have keys."
    echo "   Please create them manually in AWS Console"
    ACCESS_KEY_ID="YOUR_ACCESS_KEY_ID"
    SECRET_ACCESS_KEY="YOUR_SECRET_ACCESS_KEY"
fi

# Clean up
rm -f /tmp/s3-policy.json

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 GitHub Repository Configuration:"
echo "=================================="
echo ""
echo "🔐 Secrets (Repository Settings → Secrets and variables → Actions):"
echo "   AWS_ACCESS_KEY_ID = $ACCESS_KEY_ID"
echo "   AWS_SECRET_ACCESS_KEY = $SECRET_ACCESS_KEY"
echo ""
echo "🔧 Variables (Repository Settings → Secrets and variables → Actions):"
echo "   S3_BUCKET_NAME = $BUCKET_NAME"
echo "   AWS_REGION = $AWS_REGION"
echo "   S3_PUBLIC_ACCESS = $PUBLIC_ACCESS"
echo "   REPORTS_DOMAIN = ${WEBSITE_URL#https://}"
echo ""
echo "🌐 Test Reports URL:"
echo "   $WEBSITE_URL/test-reports/"
echo ""
echo "📝 Next steps:"
echo "1. Add the secrets and variables to your GitHub repository"
echo "2. Use the ci-s3.yml workflow (rename ci.yml → ci-backup.yml, then ci-s3.yml → ci.yml)"
echo "3. Push to main branch to test the deployment"
echo ""
echo "📖 For detailed instructions, see: docs/S3-DEPLOYMENT.md"
