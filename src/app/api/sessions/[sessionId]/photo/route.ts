import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { google } from "googleapis";
import { Readable } from "stream";

// Helper function to get Drive client
async function getDriveClient(userId: string) {
  const account = await prisma.account.findFirst({
    where: { userId, provider: "google" }
  });

  if (!account || !account.access_token) {
    throw new Error("No Google account linked or no access token. Please login again.");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token,
    expiry_date: account.expires_at ? account.expires_at * 1000 : undefined,
  });

  return google.drive({ version: "v3", auth: oauth2Client });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;
    const sessionId = resolvedParams.sessionId;
    
    // Fetch session and include course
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

    // Limit to 2 photos
    if (dbSession.driveFileIds.length >= 2) {
      return NextResponse.json({ error: "Maximum of 2 photos allowed per session" }, { status: 400 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;
    
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    let drive;
    try {
      drive = await getDriveClient(session.user.id);
    } catch (e: any) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }

    let folderId = dbSession.driveFolderId;

    // Create a folder if it doesn't exist
    if (!folderId) {
      const folderName = `[SMKCC] ${dbSession.course.code} - ${dbSession.name}`;
      
      const folderMetadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: ['root']
      };
      
      try {
        const folder = await drive.files.create({
          requestBody: folderMetadata,
          fields: 'id'
        });
        
        folderId = folder.data.id || null;
        
        // Make the folder readable by anyone so images inside can be viewed
        if (folderId) {
          await drive.permissions.create({
            fileId: folderId,
            requestBody: { role: 'reader', type: 'anyone' }
          });
        }
      } catch (err) {
        console.error("Failed to create folder:", err);
      }
    }

    // Prepare file stream
    const buffer = Buffer.from(await file.arrayBuffer());
    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);

    const fileCount = dbSession.driveFileIds.length + 1;
    const fileName = `Teaching_Photo_${fileCount}_${new Date().toISOString().split('T')[0]}.jpg`;

    // Upload image to Drive
    const fileMetadata: any = {
      name: fileName,
      mimeType: file.type,
    };
    
    if (folderId) {
      fileMetadata.parents = [folderId];
    }

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: { mimeType: file.type, body: stream },
      fields: 'id, webViewLink, webContentLink'
    });

    const fileId = response.data.id;
    if (!fileId) throw new Error("Failed to get file ID from Google Drive");

    // Important: if we didn't put it in a public folder, we must make the file public individually
    if (!folderId) {
      try {
        await drive.permissions.create({
          fileId: fileId,
          requestBody: { role: 'reader', type: 'anyone' }
        });
      } catch (err) {
        console.warn("Could not set public permission on file:", err);
      }
    }

    // Update DB
    const updatedDriveFileIds = [...dbSession.driveFileIds, fileId];
    await prisma.session.update({
      where: { id: sessionId },
      data: { 
        driveFolderId: folderId,
        driveFileIds: updatedDriveFileIds 
      }
    });

    return NextResponse.json({ 
      success: true, 
      fileId: fileId, 
      driveFileIds: updatedDriveFileIds
    });

  } catch (error: any) {
    console.error("Error uploading to Google Drive:", error);
    return NextResponse.json({ error: error.message || "Failed to upload photo" }, { status: 500 });
  }
}

// DELETE method to remove a photo
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;
    const sessionId = resolvedParams.sessionId;
    const url = new URL(req.url);
    const fileIdToRemove = url.searchParams.get("fileId");

    if (!fileIdToRemove) {
      return NextResponse.json({ error: "Missing fileId" }, { status: 400 });
    }

    const dbSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { course: true }
    });

    if (!dbSession) return NextResponse.json({ error: "Session not found" }, { status: 404 });
    if (dbSession.course.teacherId !== session.user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (!dbSession.driveFileIds.includes(fileIdToRemove)) {
      return NextResponse.json({ error: "File not associated with this session" }, { status: 400 });
    }

    let drive;
    try {
      drive = await getDriveClient(session.user.id);
    } catch (e: any) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }

    // Delete from Google Drive
    try {
      await drive.files.delete({ fileId: fileIdToRemove });
    } catch (err) {
      console.warn("Could not delete from Drive, maybe already deleted?", err);
    }

    // Remove from DB
    const updatedDriveFileIds = dbSession.driveFileIds.filter(id => id !== fileIdToRemove);
    await prisma.session.update({
      where: { id: sessionId },
      data: { driveFileIds: updatedDriveFileIds }
    });

    return NextResponse.json({ success: true, driveFileIds: updatedDriveFileIds });

  } catch (error: any) {
    console.error("Error deleting from Google Drive:", error);
    return NextResponse.json({ error: error.message || "Failed to delete photo" }, { status: 500 });
  }
}
