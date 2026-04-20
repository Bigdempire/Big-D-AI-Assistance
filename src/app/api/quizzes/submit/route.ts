import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/db";
import { performance } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    const payload = await getCurrentUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { subjectId, quizResults } = await req.json();

    if (!subjectId || !quizResults) {
      return NextResponse.json(
        { error: "Subject ID and quiz results are required" },
        { status: 400 }
      );
    }

    // Calculate score
    const totalQuestions = quizResults.length;
    const correctAnswers = quizResults.filter(
      (r: { isCorrect: boolean }) => r.isCorrect
    ).length;
    const score = Math.round((correctAnswers / totalQuestions) * 100);

    // Determine overall difficulty
    const difficulties = quizResults.map(
      (r: { difficulty: string }) => r.difficulty || "medium"
    );
    const mostCommonDifficulty = difficulties.sort(
      (a: string, b: string) =>
        difficulties.filter((v: string) => v === a).length -
        difficulties.filter((v: string) => v === b).length
    )[0];

    // Save performance record
    const result = await db
      .insert(performance)
      .values({
        userId: payload.userId,
        subjectId,
        quizId: quizResults[0]?.quizId || null,
        score,
        totalQuestions,
        difficulty: mostCommonDifficulty,
      })
      .returning();

    return NextResponse.json(
      {
        performance: result[0],
        score,
        correctAnswers,
        totalQuestions,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Submit quiz error:", error);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
