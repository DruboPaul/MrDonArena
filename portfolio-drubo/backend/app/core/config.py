# [PART 20] Configuration loader
import os
from dotenv import load_dotenv
load_dotenv()

MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017')
S3_BUCKET = os.getenv('S3_BUCKET', 'portfolio-bucket')
S3_REGION = os.getenv('S3_REGION', 'us-east-1')
S3_ACCESS_KEY = os.getenv('S3_ACCESS_KEY')
S3_SECRET_KEY = os.getenv('S3_SECRET_KEY')
S3_ENDPOINT = os.getenv('S3_ENDPOINT')  # e.g., http://localhost:9000 for MinIO
JWT_SECRET = os.getenv('JWT_SECRET', 'CHANGE_ME')
JWT_ALGO = 'HS256'
