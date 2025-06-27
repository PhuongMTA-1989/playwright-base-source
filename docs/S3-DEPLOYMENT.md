# S3 Test Reports Deployment Setup

This guide explains how to set up S3 deployment for your test reports, which is perfect for private repositories where GitHub Pages isn't available.

## 🚀 **Quick Setup**

### 1. **Create AWS S3 Bucket**

```bash
# Create bucket (replace with your bucket name)
aws s3 mb s3://your-test-reports-bucket --region us-east-1

# Enable static website hosting
aws s3 website s3://your-test-reports-bucket \
  --index-document index.html \
  --error-document index.html

# Set bucket policy for public read (optional)
cat > bucket-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-test-reports-bucket/*"
    }
  ]
}
EOF

aws s3api put-bucket-policy --bucket your-test-reports-bucket --policy file://bucket-policy.json
```

### 2. **Create IAM User for GitHub Actions**

```bash
# Create IAM user
aws iam create-user --user-name github-actions-s3

# Create policy
cat > s3-policy.json << EOF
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
        "arn:aws:s3:::your-test-reports-bucket",
        "arn:aws:s3:::your-test-reports-bucket/*"
      ]
    }
  ]
}
EOF

aws iam create-policy --policy-name GitHubActionsS3Policy --policy-document file://s3-policy.json

# Attach policy to user
aws iam attach-user-policy --user-name github-actions-s3 --policy-arn arn:aws:iam::YOUR_ACCOUNT_ID:policy/GitHubActionsS3Policy

# Create access keys
aws iam create-access-key --user-name github-actions-s3
```

### 3. **Configure GitHub Repository**

#### **Secrets** (Repository Settings → Secrets and variables → Actions)
```
AWS_ACCESS_KEY_ID=AKIA..................
AWS_SECRET_ACCESS_KEY=your-secret-key
```

#### **Variables** (Repository Settings → Secrets and variables → Actions)
```
S3_BUCKET_NAME=your-test-reports-bucket
AWS_REGION=us-east-1
S3_PUBLIC_ACCESS=true
REPORTS_DOMAIN=your-test-reports-bucket.s3-website-us-east-1.amazonaws.com
```

### 4. **Update Workflow**

Replace your current `ci.yml` with `ci-s3.yml`:

```bash
# Rename current workflow
mv .github/workflows/ci.yml .github/workflows/ci-backup.yml

# Use S3 workflow
mv .github/workflows/ci-s3.yml .github/workflows/ci.yml
```

## 📊 **Repository Structure**

```
your-repo/
├── .github/
│   └── workflows/
│       ├── ci.yml              # S3-enabled CI/CD
│       ├── pr-checks.yml       # PR validation
│       └── release.yml         # Release workflow
├── tests/
│   ├── features/
│   └── step-definitions/
└── reports/                    # Generated locally
```

## 🌐 **S3 Structure**

```
s3://your-test-reports-bucket/
└── test-reports/
    ├── index.html              # Main dashboard
    ├── main/
    │   ├── index.html          # Main branch reports
    │   └── 20250627_143022-a1b2c3d/
    │       ├── reports/
    │       │   └── cucumber-report.html
    │       └── playwright-report/
    │           └── index.html
    └── develop/
        ├── index.html          # Develop branch reports
        └── 20250627_144533-e4f5g6h/
            ├── reports/
            └── playwright-report/
```

## 🔗 **Access URLs**

After deployment, your reports will be available at:

- **Dashboard**: `https://your-bucket.s3-website-region.amazonaws.com/test-reports/`
- **Main Branch**: `https://your-bucket.s3-website-region.amazonaws.com/test-reports/main/`
- **Specific Report**: `https://your-bucket.s3-website-region.amazonaws.com/test-reports/main/timestamp-commit/reports/cucumber-report.html`

## 🛡️ **Security Options**

### **Option A: Public Access** (Easiest)
- Set `S3_PUBLIC_ACCESS=true`
- Reports accessible to anyone with the URL
- Good for open-source projects

### **Option B: Private with CloudFront** (Recommended)
- Set `S3_PUBLIC_ACCESS=false`
- Use CloudFront with signed URLs
- More secure, requires additional setup

### **Option C: VPN/Internal Access**
- Keep bucket private
- Access through VPN or internal network
- Most secure option

## 🚀 **Advanced Features**

### **Custom Domain**
1. Set up CloudFront distribution
2. Configure custom domain (e.g., `reports.yourcompany.com`)
3. Update `REPORTS_DOMAIN` variable

### **Retention Policy**
```bash
# Auto-delete old reports after 30 days
aws s3api put-bucket-lifecycle-configuration --bucket your-test-reports-bucket --lifecycle-configuration file://lifecycle.json
```

### **CDN Optimization**
- Use CloudFront for faster global access
- Enable gzip compression
- Set proper cache headers

## 🧪 **Testing the Setup**

1. **Push to main branch**
2. **Check GitHub Actions logs**
3. **Verify S3 upload**
4. **Access report URLs**

## 📱 **GitHub Integration**

The workflow automatically:
- ✅ Uploads reports to S3 after each test run
- ✅ Creates structured directories by branch/timestamp
- ✅ Generates navigation index pages
- ✅ Posts S3 URLs in commit comments
- ✅ Handles both main and develop branches

## 🎯 **Benefits of S3 Deployment**

1. **🔒 Works with private repositories**
2. **💰 Cost-effective storage**
3. **🌍 Global CDN availability** 
4. **📈 Unlimited storage**
5. **🔧 Highly configurable**
6. **📊 Historical report retention**
7. **🚀 Fast deployment**

---

**Ready to deploy?** Follow the setup steps above and your test reports will be automatically deployed to S3 on every push! 🎉
