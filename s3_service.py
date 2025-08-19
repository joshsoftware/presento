import boto3
import os
from typing import Optional
from botocore.exceptions import ClientError, NoCredentialsError
from loguru import logger


class S3Service:
    def __init__(self):
        self.s3_client = None
        self.bucket_name = os.getenv("S3_BUCKET_NAME")
        self.region_name = os.getenv("AWS_REGION", "us-east-1")
        self._initialize_s3_client()

    def _initialize_s3_client(self):
        """Initialize S3 client with credentials from environment variables"""
        try:
            # Check if AWS credentials are available
            aws_access_key_id = os.getenv("AWS_ACCESS_KEY_ID")
            aws_secret_access_key = os.getenv("AWS_SECRET_ACCESS_KEY")
            
            if not aws_access_key_id or not aws_secret_access_key:
                logger.warning("AWS credentials not found in environment variables")
                return
            
            if not self.bucket_name:
                logger.warning("S3_BUCKET_NAME not found in environment variables")
                return

            self.s3_client = boto3.client(
                's3',
                aws_access_key_id=aws_access_key_id,
                aws_secret_access_key=aws_secret_access_key,
                region_name=self.region_name
            )
            
            # Test the connection
            self.s3_client.head_bucket(Bucket=self.bucket_name)
            logger.info(f"S3 client initialized successfully for bucket: {self.bucket_name}")
            
        except NoCredentialsError:
            logger.error("AWS credentials not found or invalid")
        except ClientError as e:
            error_code = e.response['Error']['Code']
            if error_code == '404':
                logger.error(f"Bucket {self.bucket_name} does not exist")
            elif error_code == '403':
                logger.error(f"Access denied to bucket {self.bucket_name}")
            else:
                logger.error(f"Error accessing S3: {e}")
        except Exception as e:
            logger.error(f"Unexpected error initializing S3 client: {e}")

    def upload_file(self, file_path: str, s3_key: str, content_type: Optional[str] = None) -> Optional[str]:
        """
        Upload a file to S3
        
        Args:
            file_path: Local path to the file
            s3_key: S3 key (path) where the file should be stored
            content_type: MIME type of the file
            
        Returns:
            S3 URL of the uploaded file if successful, None otherwise
        """
        if not self.s3_client or not self.bucket_name:
            logger.warning("S3 client not initialized or bucket name not configured")
            return None
            
        try:
            extra_args = {}
            if content_type:
                extra_args['ContentType'] = content_type
                
            self.s3_client.upload_file(
                file_path, 
                self.bucket_name, 
                s3_key,
                ExtraArgs=extra_args
            )
            
            # Generate the S3 URL
            s3_url = f"https://{self.bucket_name}.s3.{self.region_name}.amazonaws.com/{s3_key}"
            logger.info(f"File uploaded successfully to S3: {s3_url}")
            return s3_url
            
        except ClientError as e:
            logger.error(f"Error uploading file to S3: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error uploading file to S3: {e}")
            return None

    def upload_file_object(self, file_content: bytes, s3_key: str, content_type: Optional[str] = None) -> Optional[str]:
        """
        Upload file content directly to S3
        
        Args:
            file_content: File content as bytes
            s3_key: S3 key (path) where the file should be stored
            content_type: MIME type of the file
            
        Returns:
            S3 URL of the uploaded file if successful, None otherwise
        """
        if not self.s3_client or not self.bucket_name:
            logger.warning("S3 client not initialized or bucket name not configured")
            return None
            
        try:
            extra_args = {}
            if content_type:
                extra_args['ContentType'] = content_type
                
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=s3_key,
                Body=file_content,
                **extra_args
            )
            
            # Generate the S3 URL
            s3_url = f"https://{self.bucket_name}.s3.{self.region_name}.amazonaws.com/{s3_key}"
            logger.info(f"File content uploaded successfully to S3: {s3_url}")
            return s3_url
            
        except ClientError as e:
            logger.error(f"Error uploading file content to S3: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error uploading file content to S3: {e}")
            return None

    def delete_file(self, s3_key: str) -> bool:
        """
        Delete a file from S3
        
        Args:
            s3_key: S3 key (path) of the file to delete
            
        Returns:
            True if successful, False otherwise
        """
        if not self.s3_client or not self.bucket_name:
            logger.warning("S3 client not initialized or bucket name not configured")
            return False
            
        try:
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=s3_key)
            logger.info(f"File deleted successfully from S3: {s3_key}")
            return True
            
        except ClientError as e:
            logger.error(f"Error deleting file from S3: {e}")
            return False
        except Exception as e:
            logger.error(f"Unexpected error deleting file from S3: {e}")
            return False

    def is_available(self) -> bool:
        """Check if S3 service is available and properly configured"""
        return self.s3_client is not None and self.bucket_name is not None


# Global instance
S3_SERVICE = S3Service() 