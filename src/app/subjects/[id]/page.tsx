"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { fetchWithAuth, getToken, clearAuth } from "@/lib/auth-client";

interface Subject {
  id: number;
  subjectName: string;
  description: string | null;
}

interface Material {
  id: number;
  title: string;
  content: string;
  createdAt: string | null;
}

interface Flashcard {
  id: number;
  question: string;
  answer: string;
  difficulty: string | null;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  difficulty: string | null;
}

interface StudyGuide {
  title: string;
  summary: string;
  sections: { title: string; bulletPoints: string[] }[];
}

type Tab = "materials" | "study-guide" | "flashcards" | "quiz";

export default function SubjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const subjectId = params.id as string;

  const [subject, setSubject] = useState<Subject | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("materials");
  const [loading, setLoading] = useState(true);

  // Materials state
  const [materials, setMaterials] = useState<Material[]>([]);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: "", content: "" });
  const [uploading, setUploading] = useState(false);

  // Study guide state
  const [studyGuide, setStudyGuide] = useState<StudyGuide | null>(null);
  const [generatingGuide, setGeneratingGuide] = useState(false);

  // Flashcards state
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [generatingFlashcards, setGeneratingFlashcards] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [quizComplete, setQuizComplete] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const fetchInitialData = useCallback(async () => {
    try {
      const userRes = await fetchWithAuth("/api/auth/me");
      if (!userRes.ok) {
        router.push("/login");
        return;
      }

      const subjectsRes = await fetchWithAuth("/api/subjects");
      if (subjectsRes.ok) {
        const data = await subjectsRes.json();
        const sub = data.subjects.find((s: Subject) => s.id === parseInt(subjectId));
        if (sub) setSubject(sub);
        else {
          router.push("/subjects");
          return;
        }
      }

      const materialsRes = await fetchWithAuth(`/api/materials?subjectId=${subjectId}`);
      if (materialsRes.ok) {
        const data = await materialsRes.json();
        setMaterials(data.materials);
      }

      // Load existing flashcards
      const flashRes = await fetchWithAuth(`/api/flashcards/${subjectId}`);
      if (flashRes.ok) {
        const data = await flashRes.json();
        setFlashcards(data.flashcards);
      }

      // Load existing quizzes
      const quizRes = await fetchWithAuth(`/api/quizzes/${subjectId}`);
      if (quizRes.ok) {
        const data = await quizRes.json();
        setQuizQuestions(data.quizzes);
      }
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [subjectId, router]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Upload material
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      const res = await fetchWithAuth("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId: parseInt(subjectId), ...uploadForm }),
      });
      if (res.ok) {
        const data = await res.json();
        setMaterials([...materials, data.material]);
        setUploadForm({ title: "", content: "" });
        setShowUploadForm(false);
      }
    } finally {
      setUploading(false);
    }
  };

  // Generate study guide
  const handleGenerateGuide = async () => {
    setGeneratingGuide(true);
    try {
      const res = await fetchWithAuth(`/api/study-guide/${subjectId}`);
      if (res.ok) {
        const data = await res.json();
        setStudyGuide(data.studyGuide);
      }
    } finally {
      setGeneratingGuide(false);
    }
  };

  // Generate flashcards
  const handleGenerateFlashcards = async () => {
    setGeneratingFlashcards(true);
    try {
      const res = await fetchWithAuth(`/api/flashcards/${subjectId}`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setFlashcards(data.flashcards);
        setCurrentCard(0);
        setFlipped(false);
      }
    } finally {
      setGeneratingFlashcards(false);
    }
  };

  // Generate quiz
  const handleGenerateQuiz = async () => {
    setGeneratingQuiz(true);
    try {
      const res = await fetchWithAuth(`/api/quizzes/${subjectId}`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setQuizQuestions(data.quizzes);
        setQuizStarted(false);
        setCurrentQuestion(0);
        setSelectedAnswers({});
        setQuizComplete(false);
      }
    } finally {
      setGeneratingQuiz(false);
    }
  };

  // Submit quiz answer
  const handleAnswerSelect = (questionId: number, answer: string) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: answer });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate score
      let correct = 0;
      quizQuestions.forEach((q) => {
        if (selectedAnswers[q.id] === q.correctAnswer) correct++;
      });
      const score = Math.round((correct / quizQuestions.length) * 100);
      setQuizScore(score);
      setQuizComplete(true);

      // Submit to API
      setSubmittingQuiz(true);
      fetchWithAuth("/api/quizzes/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: parseInt(subjectId),
          quizResults: quizQuestions.map((q) => ({
            quizId: q.id,
            isCorrect: selectedAnswers[q.id] === q.correctAnswer,
            difficulty: q.difficulty,
          })),
        }),
      }).finally(() => setSubmittingQuiz(false));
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

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "materials", label: "Materials", icon: "📤" },
    { key: "study-guide", label: "Study Guide", icon: "📚" },
    { key: "flashcards", label: "Flashcards", icon: "🃏" },
    { key: "quiz", label: "Quiz", icon: "📝" },
  ];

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
              href="/subjects"
              className="text-slate-600 hover:text-primary-600 font-medium transition"
            >
              ← All Subjects
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subject Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black mb-2">{subject?.subjectName}</h1>
          <p className="text-slate-600">{subject?.description || "Manage your study materials and AI-generated content"}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold whitespace-nowrap transition ${
                activeTab === tab.key
                  ? "gradient-bg text-white shadow-lg"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-primary-200"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Materials Tab */}
        {activeTab === "materials" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Study Materials</h2>
              <button
                onClick={() => setShowUploadForm(!showUploadForm)}
                className="gradient-bg text-white px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition"
              >
                {showUploadForm ? "Cancel" : "+ Upload Material"}
              </button>
            </div>

            {showUploadForm && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold mb-4">Upload New Material</h3>
                <form onSubmit={handleUpload} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Title *</label>
                    <input
                      type="text"
                      required
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      placeholder="e.g., Chapter 3 - Photosynthesis"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Content *</label>
                    <textarea
                      required
                      value={uploadForm.content}
                      onChange={(e) => setUploadForm({ ...uploadForm, content: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition h-64 resize-none"
                      placeholder="Paste your notes, syllabus content, or study material here. The more detailed the content, the better the AI-generated materials will be..."
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Tip: Include detailed content for better AI generation. Minimum 50 characters recommended.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="gradient-bg text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50"
                  >
                    {uploading ? "Uploading..." : "Upload Material"}
                  </button>
                </form>
              </div>
            )}

            {materials.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">📤</span>
                <h3 className="text-xl font-bold mb-2">No Materials Yet</h3>
                <p className="text-slate-600 mb-6">
                  Upload your first study material to unlock AI-generated study guides, flashcards, and quizzes.
                </p>
                <button
                  onClick={() => setShowUploadForm(true)}
                  className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold"
                >
                  Upload Your First Material
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {materials.map((mat) => (
                  <div key={mat.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-lg mb-2">{mat.title}</h3>
                    <p className="text-slate-600 text-sm whitespace-pre-wrap line-clamp-4">
                      {mat.content}
                    </p>
                    <div className="text-xs text-slate-400 mt-3">
                      {mat.createdAt ? new Date(mat.createdAt).toLocaleDateString() : ""}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Study Guide Tab */}
        {activeTab === "study-guide" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">AI Study Guide</h2>
              <button
                onClick={handleGenerateGuide}
                disabled={generatingGuide || materials.length === 0}
                className="gradient-bg text-white px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {generatingGuide ? "Generating..." : "🤖 Generate Study Guide"}
              </button>
            </div>

            {materials.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">📚</span>
                <h3 className="text-xl font-bold mb-2">Upload Materials First</h3>
                <p className="text-slate-600 mb-4">Add study materials to generate an AI study guide.</p>
                <button
                  onClick={() => setActiveTab("materials")}
                  className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold"
                >
                  Go to Materials
                </button>
              </div>
            ) : studyGuide ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                <div className="mb-6">
                  <h3 className="text-2xl font-black mb-3 gradient-text">{studyGuide.title}</h3>
                  <div className="bg-primary-50 rounded-xl p-4">
                    <h4 className="font-bold text-primary-700 mb-2">Summary</h4>
                    <p className="text-primary-800">{studyGuide.summary}</p>
                  </div>
                </div>
                {studyGuide.sections.map((section, i) => (
                  <div key={i} className="mb-6 last:mb-0">
                    <h4 className="text-lg font-bold mb-3 flex items-center gap-2">
                      <span className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white text-sm font-bold">
                        {i + 1}
                      </span>
                      {section.title}
                    </h4>
                    <ul className="space-y-2 pl-10">
                      {section.bulletPoints.map((point, j) => (
                        <li key={j} className="text-slate-700 leading-relaxed">
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">🤖</span>
                <h3 className="text-xl font-bold mb-2">Generate Your Study Guide</h3>
                <p className="text-slate-600 mb-4">
                  Our AI will analyze your materials and create a concise study guide with key concepts.
                </p>
                <button
                  onClick={handleGenerateGuide}
                  disabled={generatingGuide}
                  className="gradient-bg text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition"
                >
                  {generatingGuide ? "Generating..." : "Generate Now"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Flashcards Tab */}
        {activeTab === "flashcards" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">AI Flashcards</h2>
              <button
                onClick={handleGenerateFlashcards}
                disabled={generatingFlashcards || materials.length === 0}
                className="gradient-bg text-white px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {generatingFlashcards ? "Generating..." : "🤖 Generate Flashcards"}
              </button>
            </div>

            {materials.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">🃏</span>
                <h3 className="text-xl font-bold mb-2">Upload Materials First</h3>
                <p className="text-slate-600 mb-4">Add study materials to generate AI flashcards.</p>
                <button
                  onClick={() => setActiveTab("materials")}
                  className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold"
                >
                  Go to Materials
                </button>
              </div>
            ) : flashcards.length > 0 ? (
              <div className="max-w-2xl mx-auto">
                {/* Card Counter */}
                <div className="text-center mb-6">
                  <span className="text-sm text-slate-500">
                    Card {currentCard + 1} of {flashcards.length}
                  </span>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                    <div
                      className="gradient-bg h-2 rounded-full transition-all"
                      style={{ width: `${((currentCard + 1) / flashcards.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Flashcard */}
                <div
                  className="flashcard-flip cursor-pointer"
                  onClick={() => setFlipped(!flipped)}
                >
                  <div
                    className={`flashcard-inner relative ${flipped ? "flipped" : ""}`}
                    style={{ minHeight: "300px" }}
                  >
                    {/* Front */}
                    <div className="flashcard-front absolute inset-0 bg-white rounded-2xl p-8 border-2 border-primary-200 shadow-lg flex flex-col items-center justify-center">
                      <span className="text-sm font-semibold text-primary-500 mb-4">QUESTION</span>
                      <p className="text-xl font-bold text-center leading-relaxed">
                        {flashcards[currentCard]?.question}
                      </p>
                      <span className="mt-6 text-sm text-slate-400">Click to flip</span>
                    </div>
                    {/* Back */}
                    <div className="flashcard-back absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 shadow-lg flex flex-col items-center justify-center">
                      <span className="text-sm font-semibold text-primary-200 mb-4">ANSWER</span>
                      <p className="text-xl font-bold text-center text-white leading-relaxed">
                        {flashcards[currentCard]?.answer}
                      </p>
                      <span className="mt-6 text-sm text-primary-300">Click to flip back</span>
                    </div>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                  <button
                    onClick={() => {
                      setCurrentCard(Math.max(0, currentCard - 1));
                      setFlipped(false);
                    }}
                    disabled={currentCard === 0}
                    className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-semibold hover:bg-slate-50 transition disabled:opacity-30"
                  >
                    ← Previous
                  </button>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        flashcards[currentCard]?.difficulty === "easy"
                          ? "bg-green-100 text-green-700"
                          : flashcards[currentCard]?.difficulty === "hard"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {flashcards[currentCard]?.difficulty || "medium"}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentCard(Math.min(flashcards.length - 1, currentCard + 1));
                      setFlipped(false);
                    }}
                    disabled={currentCard === flashcards.length - 1}
                    className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-semibold hover:bg-slate-50 transition disabled:opacity-30"
                  >
                    Next →
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">🤖</span>
                <h3 className="text-xl font-bold mb-2">Generate Flashcards</h3>
                <p className="text-slate-600 mb-4">
                  AI will create Q&A flashcards from your study materials.
                </p>
                <button
                  onClick={handleGenerateFlashcards}
                  disabled={generatingFlashcards}
                  className="gradient-bg text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition"
                >
                  {generatingFlashcards ? "Generating..." : "Generate Now"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quiz Tab */}
        {activeTab === "quiz" && (
          <div className="space-y-6">
            {!quizStarted && !quizComplete && (
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">AI Quiz</h2>
                <button
                  onClick={handleGenerateQuiz}
                  disabled={generatingQuiz || materials.length === 0}
                  className="gradient-bg text-white px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
                >
                  {generatingQuiz ? "Generating..." : "🤖 Generate New Quiz"}
                </button>
              </div>
            )}

            {materials.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">📝</span>
                <h3 className="text-xl font-bold mb-2">Upload Materials First</h3>
                <p className="text-slate-600 mb-4">Add study materials to generate quizzes.</p>
                <button
                  onClick={() => setActiveTab("materials")}
                  className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold"
                >
                  Go to Materials
                </button>
              </div>
            ) : quizComplete ? (
              /* Quiz Results */
              <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center">
                  <div className={`text-7xl font-black mb-4 ${
                    quizScore >= 75 ? "text-green-500" : quizScore >= 50 ? "text-amber-500" : "text-red-500"
                  }`}>
                    {quizScore}%
                  </div>
                  <h3 className="text-2xl font-bold mb-2">
                    {quizScore >= 90
                      ? "Outstanding! 🌟"
                      : quizScore >= 75
                      ? "Great Job! 👏"
                      : quizScore >= 50
                      ? "Good Effort! 💪"
                      : "Keep Practicing! 📚"}
                  </h3>
                  <p className="text-slate-600 mb-6">
                    You got {quizQuestions.filter((q) => selectedAnswers[q.id] === q.correctAnswer).length} out of{" "}
                    {quizQuestions.length} questions correct
                  </p>

                  {/* Answer Review */}
                  <div className="text-left space-y-4 mt-8">
                    {quizQuestions.map((q, i) => {
                      const isCorrect = selectedAnswers[q.id] === q.correctAnswer;
                      return (
                        <div
                          key={q.id}
                          className={`p-4 rounded-xl border ${
                            isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                                isCorrect ? "bg-green-500" : "bg-red-500"
                              }`}
                            >
                              {isCorrect ? "✓" : "✗"}
                            </span>
                            <div className="flex-1">
                              <p className="font-semibold mb-1">{q.question}</p>
                              <p className="text-sm text-slate-600">
                                Your answer: <strong>{selectedAnswers[q.id] || "Not answered"}</strong>
                              </p>
                              {!isCorrect && (
                                <p className="text-sm text-green-700">
                                  Correct answer: <strong>{q.correctAnswer}</strong>
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-8 flex gap-4 justify-center">
                    <button
                      onClick={() => {
                        setQuizStarted(false);
                        setQuizComplete(false);
                        setCurrentQuestion(0);
                        setSelectedAnswers({});
                      }}
                      className="gradient-bg text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition"
                    >
                      Take Another Quiz
                    </button>
                    <Link
                      href="/dashboard"
                      className="bg-white text-slate-700 px-6 py-3 rounded-xl font-bold border border-slate-200 hover:bg-slate-50 transition"
                    >
                      View Dashboard
                    </Link>
                  </div>
                </div>
              </div>
            ) : quizQuestions.length > 0 && quizStarted ? (
              /* Quiz In Progress */
              <div className="max-w-2xl mx-auto">
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-slate-500 mb-2">
                    <span>Question {currentQuestion + 1} of {quizQuestions.length}</span>
                    <span>{Math.round(((currentQuestion + 1) / quizQuestions.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3">
                    <div
                      className="gradient-bg h-3 rounded-full transition-all"
                      style={{
                        width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-6">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        quizQuestions[currentQuestion]?.difficulty === "easy"
                          ? "bg-green-100 text-green-700"
                          : quizQuestions[currentQuestion]?.difficulty === "hard"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {quizQuestions[currentQuestion]?.difficulty || "medium"}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold mb-6">
                    {quizQuestions[currentQuestion]?.question}
                  </h3>

                  <div className="space-y-3">
                    {quizQuestions[currentQuestion]?.options.map((option, i) => {
                      const isSelected =
                        selectedAnswers[quizQuestions[currentQuestion].id] === option;
                      return (
                        <button
                          key={i}
                          onClick={() =>
                            handleAnswerSelect(quizQuestions[currentQuestion].id, option)
                          }
                          className={`w-full text-left p-4 rounded-xl border-2 transition font-medium ${
                            isSelected
                              ? "border-primary-500 bg-primary-50 text-primary-700"
                              : "border-slate-200 hover:border-primary-200 hover:bg-slate-50"
                          }`}
                        >
                          <span className="inline-flex items-center gap-3">
                            <span
                              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                                isSelected
                                  ? "border-primary-500 bg-primary-500 text-white"
                                  : "border-slate-300 text-slate-500"
                              }`}
                            >
                              {String.fromCharCode(65 + i)}
                            </span>
                            {option}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={handleNextQuestion}
                    disabled={!selectedAnswers[quizQuestions[currentQuestion]?.id]}
                    className="mt-6 w-full gradient-bg text-white py-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50"
                  >
                    {currentQuestion < quizQuestions.length - 1 ? "Next Question →" : "Submit Quiz"}
                  </button>
                </div>
              </div>
            ) : quizQuestions.length > 0 ? (
              /* Quiz Ready */
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">📝</span>
                <h3 className="text-xl font-bold mb-2">Quiz Ready!</h3>
                <p className="text-slate-600 mb-6">
                  {quizQuestions.length} questions generated from your materials. Good luck!
                </p>
                <button
                  onClick={() => setQuizStarted(true)}
                  className="gradient-bg text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition"
                >
                  Start Quiz →
                </button>
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <span className="text-6xl block mb-4">🤖</span>
                <h3 className="text-xl font-bold mb-2">Generate a Quiz</h3>
                <p className="text-slate-600 mb-4">
                  AI will create adaptive multiple-choice questions from your materials.
                </p>
                <button
                  onClick={handleGenerateQuiz}
                  disabled={generatingQuiz}
                  className="gradient-bg text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition"
                >
                  {generatingQuiz ? "Generating..." : "Generate Quiz"}
                </button>
              </div>
            )}

            {submittingQuiz && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-2xl p-8 text-center">
                  <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <span className="text-white font-black text-2xl">D</span>
                  </div>
                  <p className="font-bold">Saving your results...</p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
