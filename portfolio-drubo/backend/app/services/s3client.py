# [PART 23] S3 client wrapper - supports custom endpoint for MinIO
import os
import boto3
from botocore.client import Config
from app.core.config import S3_BUCKET, S3_REGION, S3_ACCESS_KEY, S3_SECRET_KEY, S3_ENDPOINT

def _client():
    if S3_ENDPOINT:
        return boto3.client('s3',
                            region_name=S3_REGION,
                            aws_access_key_id=S3_ACCESS_KEY,
                            aws_secret_access_key=S3_SECRET_KEY,
                            endpoint_url=S3_ENDPOINT,
                            config=Config(signature_version='s3v4'))
    return boto3.client('s3',
                       region_name=S3_REGION,
                       aws_access_key_id=S3_ACCESS_KEY,
                       aws_secret_access_key=S3_SECRET_KEY)

def get_presigned_put(key, content_type='application/octet-stream', expires_in=3600):
    client = _client()
    url = client.generate_presigned_url('put_object',
                                        Params={'Bucket': S3_BUCKET, 'Key': key, 'ContentType': content_type},
                                        ExpiresIn=expires_in)
    public = f'{S3_ENDPOINT.rstrip("/")}/{S3_BUCKET}/{key}' if S3_ENDPOINT else f'https://{S3_BUCKET}.s3.amazonaws.com/{key}'
    return url, public
