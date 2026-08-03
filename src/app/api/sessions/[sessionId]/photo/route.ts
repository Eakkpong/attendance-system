import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { google } from "googleapis";
import { Readable } from "stream";

export async function POST(req: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;
    const sessionId = resolvedParams.sessionId;
    const dbSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { course: true }
    });

    if (!dbSession) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (dbSession.course.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get the uploaded file
    const formData = await req.formData();
    const file = formData.get("file") as File;
    
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Get teacher's Google account tokens
    const account = await prisma.account.findFirst({
      where: { userId: session.user.id, provider: "google" }
    });

    if (!account || !account.access_token) {
      return NextResponse.json({ error: "No Google account linked. Please login again to grant Drive permissions." }, { status: 403 });
    }

    // Setup Google Drive API client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: account.access_token,
      refresh_token: account.refresh_token,
      expiry_date: account.expires_at ? account.expires_at * 1000 : undefined,
    });

    // If token is expired, oauth2Client will automatically refresh it if refresh_token is present
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    // Convert File to Readable stream for Google Drive API
    const buffer = Buffer.from(await file.arrayBuffer());
    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);

    const fileName = `Teaching_Photo_${dbSession.course.code}_${dbSession.name}_${new Date().toISOString().split('T')[0]}.jpg`;

    // Upload to Google Drive
    const response = await drive.files.create({
      requestBody: {
        name: fileName,
        mimeType: file.type,
      },
      media: {
        mimeType: file.type,
        body: stream,
      },
      fields: 'id, webViewLink, webContentLink'
    });

    const fileId = response.data.id;

    if (!fileId) {
      throw new Error("Failed to get file ID from Google Drive");
    }

    // Optional: Make the file readable by anyone with the link so we can display it if needed
    try {
      await drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        }
      });
    } catch (permError) {
      console.warn("Could not set public permission on Drive file:", permError);
    }

    // Update Session in DB
    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: { driveFileId: fileId }
    });

    return NextResponse.json({ 
      success: true, 
      fileId: fileId, 
      webViewLink: response.data.webViewLink 
    });

  } catch (error: any) {
    console.error("Error uploading to Google Drive:", error);
    return NextResponse.json({ error: error.message || "Failed to upload photo" }, { status: 500 });
  }
}
