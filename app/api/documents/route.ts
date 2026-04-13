import { NextRequest, NextResponse } from "next/server";
import { uploadDocument, listDocuments } from "@/lib/documents";

export async function GET() {
  try {
    const documents = await listDocuments();
    return NextResponse.json({ documents });
  } catch (error) {
    console.error("Failed to list documents:", error);
    return NextResponse.json(
      { error: "Failed to list documents" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const allowedTypes = ["pdf", "txt", "docx"];
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !allowedTypes.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type: .${ext}. Allowed: ${allowedTypes.join(", ")}` },
        { status: 400 }
      );
    }

    const document = await uploadDocument(file);
    return NextResponse.json({ document }, { status: 201 });
  } catch (error) {
    console.error("Failed to upload document:", error);
    const message =
      error instanceof Error ? error.message : "Failed to upload document";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
