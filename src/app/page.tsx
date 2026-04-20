import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <span className="text-white font-black text-lg">D</span>
              </div>
              <span className="font-extrabold text-xl">
                <span className="gradient-text">BIG D</span>
                <span className="text-slate-600"> AI</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-slate-600 hover:text-primary-700 font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="gradient-bg text-white px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary-400/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "3s" }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              AI-Powered Adaptive Learning
            </div>
            <h1 className="text-5xl sm:text-7xl font-black tracking-tight mb-6">
              <span className="gradient-text">BIG D</span>
              <br />
              <span className="text-slate-900">AI Assistance</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              Transform your study experience with AI-generated study guides, 
              intelligent flashcards, and adaptive quizzes that learn and grow with you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="gradient-bg text-white px-8 py-4 rounded-xl text-lg font-bold hover:opacity-90 transition-all animate-pulse-glow"
              >
                Start Learning Free →
              </Link>
              <Link
                href="/login"
                className="bg-white text-slate-700 px-8 py-4 rounded-xl text-lg font-bold border-2 border-slate-200 hover:border-primary-300 transition-all"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">
              Everything You Need to <span className="gradient-text">Excel</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Our AI engine analyzes your curriculum and creates personalized learning materials
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: "📚",
                title: "Smart Study Guides",
                desc: "AI-powered summaries that extract key concepts from your curriculum and present them in clear, digestible formats.",
                color: "bg-primary-100",
              },
              {
                icon: "🃏",
                title: "Auto Flashcards",
                desc: "Intelligent Q&A cards generated from your notes, with adaptive difficulty that focuses on your weak areas.",
                color: "bg-blue-100",
              },
              {
                icon: "📝",
                title: "Adaptive Quizzes",
                desc: "Multiple-choice quizzes that scale in difficulty based on your performance, ensuring optimal learning progression.",
                color: "bg-green-100",
              },
              {
                icon: "📊",
                title: "Progress Dashboard",
                desc: "Visual analytics showing your strengths, weaknesses, and improvement trends across all subjects.",
                color: "bg-amber-100",
              },
              {
                icon: "🎯",
                title: "Weak Area Detection",
                desc: "Our adaptive algorithm identifies topics where you struggle and recommends targeted practice sessions.",
                color: "bg-rose-100",
              },
              {
                icon: "⚡",
                title: "Instant Generation",
                desc: "Upload your syllabus or notes and get complete study materials generated in seconds, not hours.",
                color: "bg-cyan-100",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="card-hover bg-white rounded-2xl p-8 border border-slate-200 shadow-sm"
              >
                <div
                  className={`w-14 h-14 ${feature.color} rounded-xl flex items-center justify-center text-2xl mb-5`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: "1",
                title: "Sign Up",
                desc: "Create your profile with grade level and subjects",
              },
              {
                step: "2",
                title: "Upload Content",
                desc: "Add your syllabus, notes, or topic descriptions",
              },
              {
                step: "3",
                title: "AI Generates",
                desc: "Study guides, flashcards, and quizzes are created",
              },
              {
                step: "4",
                title: "Learn & Grow",
                desc: "Practice with adaptive learning and track progress",
              },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center text-white text-2xl font-black mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="gradient-bg rounded-3xl p-12 text-white">
            <h2 className="text-4xl font-black mb-4">
              Ready to Transform Your Learning?
            </h2>
            <p className="text-lg text-white/80 mb-8">
              Join thousands of students using AI to study smarter, not harder.
            </p>
            <Link
              href="/register"
              className="inline-block bg-white text-primary-700 px-8 py-4 rounded-xl text-lg font-bold hover:bg-primary-50 transition-colors"
            >
              Get Started Now — It&apos;s Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <span className="text-white font-black text-sm">D</span>
            </div>
            <span className="font-bold text-white">BIG D AI Assistance</span>
          </div>
          <p className="text-sm">
            © {new Date().getFullYear()} BIG D AI Assistance. AI-powered learning for everyone.
          </p>
        </div>
      </footer>
    </div>
  );
}
