# [PART 06] Storage helpers (S3 via boto3)
# - This provides presigned URL generation. For local dev you can use MinIO.
import os
import boto3

S3_BUCKET = os.getenv('S3_BUCKET', 'portfolio-bucket')
S3_REGION = os.getenv('S3_REGION', 'us-east-1')

s3 = boto3.client('s3',
                  region_name=S3_REGION,
                  aws_access_key_id=os.getenv('S3_ACCESS_KEY'),
                  aws_secret_access_key=os.getenv('S3_SECRET_KEY'))

def generate_presigned_put(key, content_type='application/octet-stream', expires_in=3600):
    """Return (url, public_url) - frontend PUTs to url."""
    url = s3.generate_presigned_url(
        ClientMethod='put_object',
        Params={'Bucket': S3_BUCKET, 'Key': key, 'ContentType': content_type},
        ExpiresIn=expires_in
    )
    public_url = f'https://{S3_BUCKET}.s3.amazonaws.com/{key}'
    return url, public_url
