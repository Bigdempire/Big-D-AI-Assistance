import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/db";
import { studyMaterials } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateStudyGuide } from "@/lib/ai-engine";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    const payload = await getCurrentUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { subjectId } = await params;

    // Get all materials for this subject
    const materials = await db
      .select()
      .from(studyMaterials)
      .where(eq(studyMaterials.subjectId, parseInt(subjectId)));

    if (materials.length === 0) {
      return NextResponse.json(
        { error: "No study materials found. Upload materials first." },
        { status: 404 }
      );
    }

    const allContent = materials.map((m) => m.content).join("\n\n");
    const studyGuide = await generateStudyGuide(allContent);

    return NextResponse.json({ studyGuide });
  } catch (error) {
    console.error("Generate study guide error:", error);
    return NextResponse.json({ error: "Failed to generate study guide" }, { status: 500 });
  }
}
