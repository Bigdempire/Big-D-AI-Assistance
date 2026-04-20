"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchWithAuth, getToken, clearAuth } from "@/lib/auth-client";

interface Subject {
  id: number;
  subjectName: string;
  description: string | null;
  createdAt: string | null;
}

export default function SubjectsPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subjectName: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchSubjects = useCallback(async () => {
    try {
      const res = await fetchWithAuth("/api/subjects");
      if (!res.ok) {
        clearAuth();
        router.push("/login");
        return;
      }
      const data = await res.json();
      setSubjects(data.subjects);
    } catch {
      clearAuth();
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    fetchSubjects();
  }, [fetchSubjects, router]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subjectName) return;
    setSubmitting(true);

    try {
      const res = await fetchWithAuth("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const data = await res.json();
        setSubjects([...subjects, data.subject]);
        setForm({ subjectName: "", description: "" });
        setShowForm(false);
      }
    } catch {
      // handle error
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center animate-pulse">
          <span className="text-white font-black text-2xl">D</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Nav */}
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
            </div>
            <Link
              href="/dashboard"
              className="text-slate-600 hover:text-primary-600 font-medium transition"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black mb-2">Your Subjects</h1>
            <p className="text-slate-600">Manage your subjects and study materials</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="gradient-bg text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition"
          >
            {showForm ? "Cancel" : "+ Add Subject"}
          </button>
        </div>

        {/* Create Subject Form */}
        {showForm && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-8">
            <h2 className="text-xl font-bold mb-4">Create New Subject</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Subject Name *</label>
                <input
                  type="text"
                  required
                  value={form.subjectName}
                  onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., Biology, Mathematics, History..."
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition h-24 resize-none"
                  placeholder="Brief description of the subject..."
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="gradient-bg text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50"
              >
                {submitting ? "Creating..." : "Create Subject"}
              </button>
            </form>
          </div>
        )}

        {/* Subject Cards */}
        {subjects.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-7xl block mb-6">📚</span>
            <h2 className="text-2xl font-bold mb-3">No Subjects Yet</h2>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Create your first subject to start uploading materials and generating AI study content.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="gradient-bg text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition"
            >
              Create Your First Subject
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                href={`/subjects/${subject.id}`}
                className="card-hover bg-white rounded-2xl p-6 border border-slate-200 shadow-sm block"
              >
                <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mb-4">
                  <span className="text-white text-xl">📖</span>
                </div>
                <h3 className="text-xl font-bold mb-2">{subject.subjectName}</h3>
                <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                  {subject.description || "No description provided"}
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Created {subject.createdAt ? new Date(subject.createdAt).toLocaleDateString() : ""}</span>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2">
                  <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-xs font-semibold">
                    Study Guide
                  </span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-semibold">
                    Flashcards
                  </span>
                  <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-semibold">
                    Quizzes
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
