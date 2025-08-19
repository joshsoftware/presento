import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = [
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];
    
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only PPT and PPTX files are accepted." },
        { status: 400 }
      );
    }

    // Validate file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size too large. Maximum size is 50MB" },
        { status: 400 }
      );
    }

    // Forward the request to FastAPI backend
    const fastapiUrl = process.env.FASTAPI_URL || 'http://localhost:8000';
    const response = await fetch(`${fastapiUrl}/api/v1/ppt/files/upload-ppt-to-s3`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: result.detail || "Upload failed" },
        { status: response.status }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error uploading PPT to S3:", error);
    return NextResponse.json(
      { error: "Failed to upload PPT file" },
      { status: 500 }
    );
  }
} 