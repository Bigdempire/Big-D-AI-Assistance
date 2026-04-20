import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/db";
import { performance, subjects } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateRecommendations } from "@/lib/ai-engine";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const payload = await getCurrentUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = await params;

    // Verify the user is requesting their own progress
    if (payload.userId !== parseInt(userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get all subjects for user
    const userSubjects = await db
      .select()
      .from(subjects)
      .where(eq(subjects.userId, parseInt(userId)));

    // Get all performance records
    const allPerformance = await db
      .select()
      .from(performance)
      .where(eq(performance.userId, parseInt(userId)));

    // Group performance by subject
    const performancesBySubject = userSubjects.map((sub) => {
      const subPerf = allPerformance.filter(
        (p) => p.subjectId === sub.id
      );
      return {
        subjectId: sub.id,
        subjectName: sub.subjectName,
        scores: subPerf.map((p) => p.score),
        difficulties: subPerf.map((p) => p.difficulty || "medium"),
        performances: subPerf,
      };
    });

    // Generate adaptive recommendations
    const recommendations = generateRecommendations(performancesBySubject);

    // Calculate overall stats
    const totalQuizzes = allPerformance.length;
    const averageScore =
      totalQuizzes > 0
        ? Math.round(
            allPerformance.reduce((sum, p) => sum + p.score, 0) / totalQuizzes
          )
        : 0;

    // Recent activity (last 10)
    const recentActivity = allPerformance
      .sort(
        (a, b) =>
          new Date(b.completedAt!).getTime() -
          new Date(a.completedAt!).getTime()
      )
      .slice(0, 10);

    // Score trend over time
    const scoreTrend = allPerformance
      .sort(
        (a, b) =>
          new Date(a.completedAt!).getTime() -
          new Date(b.completedAt!).getTime()
      )
      .map((p) => ({
        score: p.score,
        date: p.completedAt,
        subjectId: p.subjectId,
      }));

    // Subject comparison data
    const subjectComparison = performancesBySubject.map((ps) => ({
      subjectId: ps.subjectId,
      subjectName: ps.subjectName,
      averageScore:
        ps.scores.length > 0
          ? Math.round(ps.scores.reduce((a, b) => a + b, 0) / ps.scores.length)
          : 0,
      totalQuizzes: ps.scores.length,
      highestScore: ps.scores.length > 0 ? Math.max(...ps.scores) : 0,
      lowestScore: ps.scores.length > 0 ? Math.min(...ps.scores) : 0,
    }));

    return NextResponse.json({
      overallStats: {
        totalSubjects: userSubjects.length,
        totalQuizzes,
        averageScore,
      },
      subjectComparison,
      scoreTrend,
      recentActivity,
      recommendations,
    });
  } catch (error) {
    console.error("Get progress error:", error);
    return NextResponse.json({ error: "Failed to fetch progress" }, { status: 500 });
  }
}
