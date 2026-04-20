import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/db";
import { flashcards, studyMaterials } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateFlashcards } from "@/lib/ai-engine";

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
    const result = await db
      .select()
      .from(flashcards)
      .where(eq(flashcards.subjectId, parseInt(subjectId)));

    return NextResponse.json({ flashcards: result });
  } catch (error) {
    console.error("Get flashcards error:", error);
    return NextResponse.json({ error: "Failed to fetch flashcards" }, { status: 500 });
  }
}

export async function POST(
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
    const generated = await generateFlashcards(allContent, 10);

    // Save generated flashcards
    const savedFlashcards = [];
    for (const card of generated) {
      const result = await db
        .insert(flashcards)
        .values({
          subjectId: parseInt(subjectId),
          question: card.question,
          answer: card.answer,
          difficulty: card.difficulty,
        })
        .returning();
      savedFlashcards.push(result[0]);
    }

    return NextResponse.json({ flashcards: savedFlashcards }, { status: 201 });
  } catch (error) {
    console.error("Generate flashcards error:", error);
    return NextResponse.json({ error: "Failed to generate flashcards" }, { status: 500 });
  }
}
