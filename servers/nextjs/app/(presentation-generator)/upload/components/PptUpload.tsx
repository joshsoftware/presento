'use client'

import React, { useRef, useState } from 'react'
import { File, X, Upload, Cloud, CheckCircle, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface PptUploadProps {
    onUploadSuccess?: (s3Url: string, filename: string) => void;
    onUploadError?: (error: string) => void;
}

interface UploadResult {
    s3_url: string;
    s3_key: string;
    filename: string;
    size: number;
    content_type: string;
}

const PptUpload = ({ onUploadSuccess, onUploadError }: PptUploadProps) => {
    const [isDragging, setIsDragging] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadedFile, setUploadedFile] = useState<UploadResult | null>(null)
    const [uploadError, setUploadError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const formatFileSize = (bytes: number): string => {
        if (!bytes || bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, isDragging: boolean) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(isDragging)
    }

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)

        const droppedFiles = Array.from(e.dataTransfer.files);
        if (droppedFiles.length > 0) {
            handleFileUpload(droppedFiles[0]);
        }
    }

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            handleFileUpload(selectedFile);
        }
    }

    const handleFileUpload = async (file: File) => {
        // Validate file type
        const validTypes = [
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        ];
        
        if (!validTypes.includes(file.type)) {
            setUploadError('Please upload only PPT or PPTX files');
            toast.error('Invalid file type', {
                description: 'Please upload only PPT or PPTX files',
            });
            return;
        }

        // Validate file size (50MB limit)
        if (file.size > 50 * 1024 * 1024) {
            setUploadError('File size should be less than 50MB');
            toast.error('File too large', {
                description: 'File size should be less than 50MB',
            });
            return;
        }

        try {
            setIsUploading(true);
            setUploadError(null);

            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload-ppt-to-s3', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.detail || 'Upload failed');
            }

            setUploadedFile(result);
            toast.success('PPT file uploaded successfully to S3!', {
                description: `${file.name} has been uploaded to the cloud`,
            });

            // Call success callback if provided
            if (onUploadSuccess) {
                onUploadSuccess(result.s3_url, result.filename);
            }

        } catch (err: any) {
            const errorMessage = err.message || 'Failed to upload PPT file. Please try again.';
            setUploadError(errorMessage);
            toast.error('Upload failed', {
                description: errorMessage,
            });

            // Call error callback if provided
            if (onUploadError) {
                onUploadError(errorMessage);
            }
        } finally {
            setIsUploading(false);
        }
    }

    const removeFile = () => {
        setUploadedFile(null);
        setUploadError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    const resetUpload = () => {
        setUploadedFile(null);
        setUploadError(null);
        setIsUploading(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    return (
        <div className="w-full">
            <h2 className="text-[#444] font-instrument_sans pt-4 text-lg mb-4">
                Upload PPT to S3
                <span className="ml-2 text-sm text-gray-500 font-normal">
                    (Cloud Storage)
                </span>
            </h2>
            
            {!uploadedFile && !uploadError && (
                <div
                    onClick={() => !isUploading && fileInputRef.current?.click()}
                    className={cn(
                        "w-full border-2 border-dashed border-gray-400 rounded-lg",
                        "transition-all duration-300 ease-in-out bg-white",
                        "min-h-[300px] flex flex-col mb-8",
                        isDragging && "border-purple-400 bg-purple-50",
                        isUploading && "border-gray-300 bg-gray-50 cursor-wait"
                    )}
                    onDragOver={(e) => handleDragEvents(e, true)}
                    onDragLeave={(e) => handleDragEvents(e, false)}
                    onDrop={handleDrop}
                >
                    <div className="flex-1 flex flex-col items-center justify-center p-6">
                        {isUploading ? (
                            <>
                                <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4" />
                                <p className="text-gray-600 text-center mb-2">
                                    Uploading to S3...
                                </p>
                                <p className="text-gray-400 text-sm text-center">
                                    Please wait while we upload your file to the cloud
                                </p>
                            </>
                        ) : (
                            <>
                                <Cloud className={cn(
                                    "w-12 h-12 text-gray-400 mb-4",
                                    isDragging && "text-purple-400"
                                )} />

                                <p className="text-gray-600 text-center mb-2">
                                    {isDragging
                                        ? 'Drop your PPT file here'
                                        : 'Drag and drop your PPT file here or click below button'
                                    }
                                </p>
                                <p className="text-gray-400 text-sm text-center mb-4">
                                    Supports PPT and PPTX files (Max 50MB)
                                </p>

                                <input
                                    type="file"
                                    accept=".ppt,.pptx"
                                    onChange={handleFileInput}
                                    className="hidden"
                                    ref={fileInputRef}
                                    disabled={isUploading}
                                />

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        if (!isUploading) {
                                            fileInputRef.current?.click()
                                        }
                                    }}
                                    disabled={isUploading}
                                    className={cn(
                                        "px-6 py-2 bg-purple-600 text-white rounded-full",
                                        "hover:bg-purple-700 transition-colors duration-200",
                                        "font-medium text-sm",
                                        isUploading && "opacity-50 cursor-not-allowed"
                                    )}
                                >
                                    Choose PPT File
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {uploadedFile && (
                <div className="w-full border border-green-200 rounded-lg bg-green-50 p-6 mb-8">
                    <div className="flex items-start space-x-4">
                        <CheckCircle className="w-8 h-8 text-green-600 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                            <h3 className="text-lg font-medium text-green-800 mb-2">
                                Upload Successful!
                            </h3>
                            <div className="space-y-2 text-sm text-green-700">
                                <p><strong>Filename:</strong> {uploadedFile.filename}</p>
                                <p><strong>Size:</strong> {formatFileSize(uploadedFile.size)}</p>
                                <p><strong>S3 Key:</strong> {uploadedFile.s3_key}</p>
                                <p><strong>S3 URL:</strong> 
                                    <a 
                                        href={uploadedFile.s3_url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:underline ml-2"
                                    >
                                        View File
                                    </a>
                                </p>
                            </div>
                            <button
                                onClick={resetUpload}
                                className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 text-sm"
                            >
                                Upload Another File
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {uploadError && (
                <div className="w-full border border-red-200 rounded-lg bg-red-50 p-6 mb-8">
                    <div className="flex items-start space-x-4">
                        <AlertCircle className="w-8 h-8 text-red-600 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                            <h3 className="text-lg font-medium text-red-800 mb-2">
                                Upload Failed
                            </h3>
                            <p className="text-red-700 mb-4">{uploadError}</p>
                            <button
                                onClick={resetUpload}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PptUpload 