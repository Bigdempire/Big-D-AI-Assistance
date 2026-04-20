"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchWithAuth, getToken, clearAuth } from "@/lib/auth-client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface UserData {
  id: number;
  name: string;
  email: string;
  gradeLevel: string | null;
}

interface ProgressData {
  overallStats: {
    totalSubjects: number;
    totalQuizzes: number;
    averageScore: number;
  };
  subjectComparison: {
    subjectId: number;
    subjectName: string;
    averageScore: number;
    totalQuizzes: number;
    highestScore: number;
    lowestScore: number;
  }[];
  scoreTrend: { score: number; date: string | null; subjectId: number }[];
  recentActivity: {
    id: number;
    subjectId: number;
    score: number;
    totalQuestions: number;
    difficulty: string | null;
    completedAt: string | null;
  }[];
  recommendations: {
    subjectId: number;
    subjectName: string;
    weakTopics: string[];
    recommendedAction: string;
    suggestedDifficulty: string;
    averageScore: number;
    totalQuizzes: number;
  }[];
}

interface Subject {
  id: number;
  subjectName: string;
  description: string | null;
}

const COLORS = ["#7c3aed", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#ec4899"];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "subjects" | "progress">("overview");

  useEffect(() => {
    // Check if user has a stored token
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const userRes = await fetchWithAuth("/api/auth/me");
        if (!userRes.ok) {
          clearAuth();
          router.push("/login");
          return;
        }
        const userData = await userRes.json();
        setUser(userData.user);

        const [progressRes, subjectsRes] = await Promise.all([
          fetchWithAuth(`/api/progress/${userData.user.id}`),
          fetchWithAuth("/api/subjects"),
        ]);

        if (progressRes.ok) {
          const progressData = await progressRes.json();
          setProgress(progressData);
        }
        if (subjectsRes.ok) {
          const subjectsData = await subjectsRes.json();
          setSubjects(subjectsData.subjects);
        }
      } catch {
        clearAuth();
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  const handleLogout = async () => {
    clearAuth();
    await fetchWithAuth("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white font-black text-2xl">D</span>
          </div>
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Nav */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-6">
              <Link href="/dashboard" className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center">
                  <span className="text-white font-black">D</span>
                </div>
                <span className="font-extrabold text-lg gradient-text">BIG D AI</span>
              </Link>
              <div className="hidden md:flex gap-1">
                {(["overview", "subjects", "progress"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg font-semibold capitalize transition ${
                      activeTab === tab
                        ? "bg-primary-100 text-primary-700"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600 hidden sm:block">
                {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="text-slate-500 hover:text-red-500 font-medium text-sm transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black mb-2">
            Welcome back, {user?.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-slate-600">
            {user?.gradeLevel ? `${user.gradeLevel} Student` : "Learner"} •{" "}
            {progress?.overallStats.totalSubjects || 0} Subjects •{" "}
            {progress?.overallStats.totalQuizzes || 0} Quizzes Completed
          </p>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-slate-500">Average Score</span>
                  <span className="text-2xl">📊</span>
                </div>
                <div className="text-3xl font-black text-primary-600">
                  {progress?.overallStats.averageScore || 0}%
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-slate-500">Subjects</span>
                  <span className="text-2xl">📚</span>
                </div>
                <div className="text-3xl font-black text-blue-600">
                  {progress?.overallStats.totalSubjects || 0}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-slate-500">Quizzes Taken</span>
                  <span className="text-2xl">📝</span>
                </div>
                <div className="text-3xl font-black text-green-600">
                  {progress?.overallStats.totalQuizzes || 0}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-slate-500">Recommendations</span>
                  <span className="text-2xl">🎯</span>
                </div>
                <div className="text-3xl font-black text-amber-600">
                  {progress?.recommendations.length || 0}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link
                  href="/subjects"
                  className="flex items-center gap-4 p-4 rounded-xl bg-primary-50 hover:bg-primary-100 transition"
                >
                  <span className="text-3xl">📚</span>
                  <div>
                    <div className="font-bold text-primary-700">Manage Subjects</div>
                    <div className="text-sm text-primary-600">Add or view subjects</div>
                  </div>
                </Link>
                <Link
                  href="/subjects"
                  className="flex items-center gap-4 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition"
                >
                  <span className="text-3xl">📤</span>
                  <div>
                    <div className="font-bold text-blue-700">Upload Material</div>
                    <div className="text-sm text-blue-600">Add study content</div>
                  </div>
                </Link>
                <Link
                  href="/subjects"
                  className="flex items-center gap-4 p-4 rounded-xl bg-green-50 hover:bg-green-100 transition"
                >
                  <span className="text-3xl">🃏</span>
                  <div>
                    <div className="font-bold text-green-700">Practice Flashcards</div>
                    <div className="text-sm text-green-600">Review your cards</div>
                  </div>
                </Link>
              </div>
            </div>

            {/* AI Recommendations */}
            {progress?.recommendations && progress.recommendations.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold mb-4">🤖 AI Recommendations</h2>
                <div className="space-y-4">
                  {progress.recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 hover:border-primary-200 transition"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-lg">{rec.subjectName}</h3>
                          <span
                            className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                              rec.suggestedDifficulty === "easy"
                                ? "bg-green-100 text-green-700"
                                : rec.suggestedDifficulty === "medium"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {rec.suggestedDifficulty} difficulty
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-black text-primary-600">
                            {rec.averageScore}%
                          </div>
                          <div className="text-xs text-slate-500">
                            {rec.totalQuizzes} quiz{rec.totalQuizzes !== 1 ? "zes" : ""}
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-600 text-sm mb-2">{rec.recommendedAction}</p>
                      <div className="flex flex-wrap gap-2">
                        {rec.weakTopics.map((topic, j) => (
                          <span
                            key={j}
                            className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Subjects Tab */}
        {activeTab === "subjects" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Your Subjects</h2>
              <Link
                href="/subjects"
                className="gradient-bg text-white px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition"
              >
                + Add Subject
              </Link>
            </div>
            {subjects.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl mb-4 block">📚</span>
                <h3 className="text-xl font-bold mb-2">No Subjects Yet</h3>
                <p className="text-slate-600 mb-6">
                  Add your first subject to start generating AI study materials
                </p>
                <Link
                  href="/subjects"
                  className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
                >
                  Add Your First Subject
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subjects.map((subject) => {
                  const comp = progress?.subjectComparison.find(
                    (c) => c.subjectId === subject.id
                  );
                  return (
                    <Link
                      key={subject.id}
                      href={`/subjects/${subject.id}`}
                      className="card-hover bg-white rounded-2xl p-6 border border-slate-200 shadow-sm block"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-lg font-bold">{subject.subjectName}</h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            (comp?.averageScore || 0) >= 75
                              ? "bg-green-100 text-green-700"
                              : (comp?.averageScore || 0) >= 50
                              ? "bg-amber-100 text-amber-700"
                              : comp
                              ? "bg-red-100 text-red-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {comp ? `${comp.averageScore}%` : "New"}
                        </span>
                      </div>
                      <p className="text-slate-500 text-sm mb-4">
                        {subject.description || "No description"}
                      </p>
                      <div className="flex gap-4 text-sm text-slate-500">
                        <span>{comp?.totalQuizzes || 0} quizzes</span>
                        <span>
                          {comp?.highestScore ? `Best: ${comp.highestScore}%` : ""}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Progress Tab */}
        {activeTab === "progress" && (
          <div className="space-y-8">
            {/* Subject Comparison Bar Chart */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold mb-4">Subject Performance</h2>
              {progress?.subjectComparison && progress.subjectComparison.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={progress.subjectComparison}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subjectName" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="averageScore" fill="#7c3aed" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="highestScore" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  Complete some quizzes to see your performance chart
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Score Trend Line Chart */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold mb-4">Score Trend</h2>
                {progress?.scoreTrend && progress.scoreTrend.length > 1 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={progress.scoreTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(val: string) =>
                          val ? new Date(val).toLocaleDateString() : ""
                        }
                      />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#7c3aed"
                        strokeWidth={3}
                        dot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    Take more quizzes to see your progress trend
                  </div>
                )}
              </div>

              {/* Radar Chart */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold mb-4">Strengths & Weaknesses</h2>
                {progress?.subjectComparison && progress.subjectComparison.length >= 3 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={progress.subjectComparison}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subjectName" />
                      <PolarRadiusAxis domain={[0, 100]} />
                      <Radar
                        dataKey="averageScore"
                        stroke="#7c3aed"
                        fill="#7c3aed"
                        fillOpacity={0.3}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    Add at least 3 subjects with quiz data to see the radar chart
                  </div>
                )}
              </div>
            </div>

            {/* Pie Chart - Subject Distribution */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold mb-4">Quiz Distribution</h2>
              {progress?.subjectComparison &&
              progress.subjectComparison.some((s) => s.totalQuizzes > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={progress.subjectComparison.filter((s) => s.totalQuizzes > 0)}
                      dataKey="totalQuizzes"
                      nameKey="subjectName"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, percent }: { name?: string; percent?: number }) =>
                        `${name || ""} (${((percent || 0) * 100).toFixed(0)}%)`
                      }
                    >
                      {progress.subjectComparison.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  Complete quizzes to see distribution
                </div>
              )}
            </div>

            {/* Recent Activity */}
            {progress?.recentActivity && progress.recentActivity.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
                <div className="space-y-3">
                  {progress.recentActivity.map((activity, i) => {
                    const subject = subjects.find((s) => s.id === activity.subjectId);
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between p-4 rounded-xl bg-slate-50"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold ${
                              activity.score >= 75
                                ? "bg-green-500"
                                : activity.score >= 50
                                ? "bg-amber-500"
                                : "bg-red-500"
                            }`}
                          >
                            {activity.score}%
                          </div>
                          <div>
                            <div className="font-semibold">{subject?.subjectName || "Unknown"}</div>
                            <div className="text-sm text-slate-500">
                              {activity.totalQuestions} questions • {activity.difficulty}
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-slate-500">
                          {activity.completedAt
                            ? new Date(activity.completedAt).toLocaleDateString()
                            : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
