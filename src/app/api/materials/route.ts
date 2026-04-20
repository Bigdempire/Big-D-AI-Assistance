import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/db";
import { studyMaterials, subjects } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const payload = await getCurrentUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get("subjectId");

    if (subjectId) {
      const result = await db
        .select()
        .from(studyMaterials)
        .where(eq(studyMaterials.subjectId, parseInt(subjectId)));
      return NextResponse.json({ materials: result });
    }

    // Get all materials for user's subjects
    const userSubjects = await db
      .select({ id: subjects.id })
      .from(subjects)
      .where(eq(subjects.userId, payload.userId));

    const subjectIds = userSubjects.map((s) => s.id);
    const allMaterials = [];
    for (const sid of subjectIds) {
      const mats = await db
        .select()
        .from(studyMaterials)
        .where(eq(studyMaterials.subjectId, sid));
      allMaterials.push(...mats);
    }

    return NextResponse.json({ materials: allMaterials });
  } catch (error) {
    console.error("Get materials error:", error);
    return NextResponse.json({ error: "Failed to fetch materials" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = await getCurrentUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { subjectId, title, content } = await req.json();

    if (!subjectId || !content) {
      return NextResponse.json(
        { error: "Subject ID and content are required" },
        { status: 400 }
      );
    }

    // Verify subject belongs to user
    const sub = await db
      .select()
      .from(subjects)
      .where(and(eq(subjects.id, subjectId), eq(subjects.userId, payload.userId)));

    if (sub.length === 0) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    const result = await db
      .insert(studyMaterials)
      .values({
        subjectId,
        title: title || "Untitled Material",
        content,
      })
      .returning();

    return NextResponse.json({ material: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Upload material error:", error);
    return NextResponse.json({ error: "Failed to upload material" }, { status: 500 });
  }
}
