# S3 Integration Setup Guide

This guide explains how to set up S3 integration for uploading PPT files to the cloud.

## Prerequisites

1. AWS Account with S3 access
2. S3 bucket created
3. AWS credentials (Access Key ID and Secret Access Key)

## Environment Variables

Add the following environment variables to your `.env` file or set them in your environment:

```bash
# S3 Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key_here
S3_BUCKET_NAME=your_s3_bucket_name_here
AWS_REGION=us-east-1  # or your preferred region
```

## S3 Bucket Setup

1. **Create an S3 Bucket:**
   - Go to AWS S3 Console
   - Click "Create bucket"
   - Choose a unique bucket name
   - Select your preferred region
   - Keep default settings for now

2. **Configure Bucket Permissions:**
   - Go to your bucket's "Permissions" tab
   - Update the bucket policy to allow uploads:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "AllowPPTUploads",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::YOUR_ACCOUNT_ID:user/YOUR_IAM_USER"
            },
            "Action": [
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
        }
    ]
}
```

3. **IAM User Setup:**
   - Create an IAM user with programmatic access
   - Attach the `AmazonS3FullAccess` policy (or create a custom policy)
   - Generate Access Key ID and Secret Access Key

## Docker Setup

If using Docker, add the environment variables to your `docker-compose.yml`:

```yaml
environment:
  - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
  - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
  - S3_BUCKET_NAME=${S3_BUCKET_NAME}
  - AWS_REGION=${AWS_REGION}
```

## Testing the Integration

1. Start your application
2. Navigate to the upload page
3. Use the "Upload PPT to S3" section
4. Upload a PPT/PPTX file
5. Check your S3 bucket for the uploaded file

## Troubleshooting

### Common Issues:

1. **"S3 service is not available"**
   - Check that all environment variables are set
   - Verify AWS credentials are correct
   - Ensure the S3 bucket exists and is accessible

2. **"Access denied" errors**
   - Verify IAM user has proper S3 permissions
   - Check bucket policy allows uploads
   - Ensure bucket name is correct

3. **File upload fails**
   - Check file size (max 50MB)
   - Verify file type (PPT/PPTX only)
   - Check network connectivity to AWS

### Debug Steps:

1. Check application logs for detailed error messages
2. Verify environment variables are loaded correctly
3. Test S3 access using AWS CLI:
   ```bash
   aws s3 ls s3://your-bucket-name
   ```

## Security Considerations

1. **Never commit AWS credentials to version control**
2. **Use IAM roles when possible instead of access keys**
3. **Limit S3 permissions to only what's necessary**
4. **Consider using AWS KMS for additional encryption**
5. **Regularly rotate access keys**

## Cost Optimization

1. **S3 Standard** for frequently accessed files
2. **S3 Intelligent-Tiering** for automatic cost optimization
3. **S3 Lifecycle policies** to move old files to cheaper storage
4. **Monitor usage** with AWS Cost Explorer

## Support

If you encounter issues:
1. Check the application logs
2. Verify your AWS configuration
3. Test with AWS CLI to isolate S3 issues
4. Check AWS Service Health Dashboard 