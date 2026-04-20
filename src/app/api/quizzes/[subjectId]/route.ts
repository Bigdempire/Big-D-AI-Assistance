import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/db";
import { quizzes, studyMaterials } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateQuiz } from "@/lib/ai-engine";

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
      .from(quizzes)
      .where(eq(quizzes.subjectId, parseInt(subjectId)));

    return NextResponse.json({ quizzes: result });
  } catch (error) {
    console.error("Get quizzes error:", error);
    return NextResponse.json({ error: "Failed to fetch quizzes" }, { status: 500 });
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
    const generated = await generateQuiz(allContent, 10);

    // Save generated quizzes
    const savedQuizzes = [];
    for (const q of generated) {
      const result = await db
        .insert(quizzes)
        .values({
          subjectId: parseInt(subjectId),
          title: "AI Generated Quiz",
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          difficulty: q.difficulty,
        })
        .returning();
      savedQuizzes.push(result[0]);
    }

    return NextResponse.json({ quizzes: savedQuizzes }, { status: 201 });
  } catch (error) {
    console.error("Generate quiz error:", error);
    return NextResponse.json({ error: "Failed to generate quiz" }, { status: 500 });
  }
}
