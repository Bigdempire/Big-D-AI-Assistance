// AI Engine for content processing and generation
// Simulates NLP-based content generation with intelligent text processing

interface StudyGuideSection {
  title: string;
  bulletPoints: string[];
}

interface Flashcard {
  question: string;
  answer: string;
  difficulty: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  difficulty: string;
}

function extractKeySentences(text: string, maxSentences: number = 15): string[] {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  // Score sentences by word count and presence of key terms
  const keyTerms = [
    "important",
    "key",
    "define",
    "means",
    "process",
    "result",
    "function",
    "cause",
    "effect",
    "because",
    "therefore",
    "however",
    "significant",
    "essential",
    "primary",
    "main",
    "crucial",
    "fundamental",
    "note",
    "remember",
  ];

  const scored = sentences.map((sentence) => {
    let score = sentence.split(/\s+/).length;
    keyTerms.forEach((term) => {
      if (sentence.toLowerCase().includes(term)) score += 3;
    });
    return { sentence, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxSentences).map((s) => s.sentence);
}

function identifyTopics(text: string): string[] {
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  const topics: string[] = [];

  lines.forEach((line) => {
    const trimmed = line.trim();
    // Detect headers or numbered items
    if (
      trimmed.match(/^#{1,4}\s/) ||
      trimmed.match(/^\d+\.\s+[A-Z]/) ||
      trimmed.match(/^(Chapter|Section|Topic|Unit|Lesson)\s/i) ||
      (trimmed.length < 80 && trimmed.endsWith(":"))
    ) {
      topics.push(trimmed.replace(/^#+\s*/, "").replace(/:$/, ""));
    }
  });

  return topics.length > 0 ? topics : ["General Overview"];
}

export function generateStudyGuide(content: string): {
  title: string;
  sections: StudyGuideSection[];
  summary: string;
} {
  const topics = identifyTopics(content);
  const keySentences = extractKeySentences(content);

  // Split key sentences into sections
  const sectionsPerTopic = Math.ceil(keySentences.length / Math.max(topics.length, 1));
  const sections: StudyGuideSection[] = topics.map((topic, i) => {
    const start = i * sectionsPerTopic;
    const sectionSentences = keySentences.slice(start, start + sectionsPerTopic);
    return {
      title: topic,
      bulletPoints:
        sectionSentences.length > 0
          ? sectionSentences.map((s) => `• ${s}`)
          : ["Review the source material for key concepts in this section."],
    };
  });

  // Generate a brief summary
  const summarySentences = keySentences.slice(0, 3);
  const summary = summarySentences.join(". ") + ".";

  return {
    title: "AI-Generated Study Guide",
    sections,
    summary,
  };
}

export function generateFlashcards(content: string, count: number = 10): Flashcard[] {
  const sentences = content
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15 && s.split(/\s+/).length > 3);

  if (sentences.length === 0) {
    return [
      {
        question: "What is the main topic of this material?",
        answer: "Please provide more detailed content to generate specific flashcards.",
        difficulty: "easy",
      },
    ];
  }

  const flashcards: Flashcard[] = [];
  const usedSentences = new Set<number>();

  // Strategy 1: Definition-based cards
  sentences.forEach((sentence, idx) => {
    if (flashcards.length >= count) return;
    if (usedSentences.has(idx)) return;

    const isMatch = sentence.toLowerCase().includes(" is ") ||
      sentence.toLowerCase().includes(" are ") ||
      sentence.toLowerCase().includes(" refers to ") ||
      sentence.toLowerCase().includes(" defined as ") ||
      sentence.toLowerCase().includes(" means ");

    if (isMatch) {
      const parts = sentence.split(/\s+(is|are|refers to|defined as|means)\s+/i);
      if (parts.length >= 3) {
        flashcards.push({
          question: `What ${parts[1]?.toLowerCase() || "is"} ${parts[0].trim()}?`,
          answer: parts.slice(2).join(" ").trim(),
          difficulty: "easy",
        });
        usedSentences.add(idx);
      }
    }
  });

  // Strategy 2: Fill-in-the-blank style
  sentences.forEach((sentence, idx) => {
    if (flashcards.length >= count) return;
    if (usedSentences.has(idx)) return;

    const words = sentence.split(/\s+/);
    if (words.length > 5) {
      // Pick a significant word (longer words tend to be more important)
      const significantWords = words.filter(
        (w) => w.length > 4 && !["which", "their", "there", "these", "those", "about", "would", "could", "should", "because"].includes(w.toLowerCase())
      );
      if (significantWords.length > 0) {
        const targetWord = significantWords[Math.floor(Math.random() * significantWords.length)];
        const blanked = sentence.replace(targetWord, "________");
        flashcards.push({
          question: `Fill in the blank: ${blanked}`,
          answer: targetWord,
          difficulty: "medium",
        });
        usedSentences.add(idx);
      }
    }
  });

  // Strategy 3: "Why" and "How" questions
  sentences.forEach((sentence, idx) => {
    if (flashcards.length >= count) return;
    if (usedSentences.has(idx)) return;

    if (sentence.toLowerCase().includes("because") || sentence.toLowerCase().includes("due to") || sentence.toLowerCase().includes("results in")) {
      flashcards.push({
        question: `Explain the following: "${sentence.substring(0, Math.min(100, sentence.length))}${sentence.length > 100 ? "..." : ""}"`,
        answer: sentence,
        difficulty: "hard",
      });
      usedSentences.add(idx);
    }
  });

  // Strategy 4: General comprehension
  sentences.forEach((sentence, idx) => {
    if (flashcards.length >= count) return;
    if (usedSentences.has(idx)) return;

    const words = sentence.split(/\s+/);
    if (words.length > 4) {
      flashcards.push({
        question: `Describe or explain the concept mentioned in: "${sentence.substring(0, Math.min(80, sentence.length))}${sentence.length > 80 ? "..." : ""}"`,
        answer: sentence,
        difficulty: "medium",
      });
      usedSentences.add(idx);
    }
  });

  return flashcards.slice(0, count);
}

export function generateQuiz(content: string, count: number = 10): QuizQuestion[] {
  const sentences = content
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15 && s.split(/\s+/).length > 4);

  if (sentences.length === 0) {
    return [
      {
        question: "No content available for quiz generation. Please upload more material.",
        options: ["N/A", "N/A", "N/A", "N/A"],
        correctAnswer: "N/A",
        difficulty: "easy",
      },
    ];
  }

  const questions: QuizQuestion[] = [];

  // Extract significant words for distractors
  const allWords = content
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .map((w) => w.replace(/[^a-zA-Z0-9-]/g, ""))
    .filter((w) => w.length > 3);
  const uniqueWords = [...new Set(allWords)];

  sentences.forEach((sentence, idx) => {
    if (questions.length >= count) return;

    const words = sentence.split(/\s+/);
    const significantWords = words.filter((w) => w.length > 4);

    if (significantWords.length === 0) return;

    // Pick a target word to create a question about
    const targetIdx = Math.floor(Math.random() * significantWords.length);
    const targetWord = significantWords[targetIdx];

    // Create distractors from other words in the content
    const distractors = uniqueWords
      .filter((w) => w !== targetWord && w.length > 3)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    if (distractors.length < 3) return;

    const blanked = sentence.replace(targetWord, "________");

    // Shuffle options
    const options = [targetWord, ...distractors].sort(() => Math.random() - 0.5);

    questions.push({
      question: `Complete the following: "${blanked}"`,
      options,
      correctAnswer: targetWord,
      difficulty: idx % 3 === 0 ? "easy" : idx % 3 === 1 ? "medium" : "hard",
    });
  });

  // If we need more questions, add true/false style
  if (questions.length < count) {
    sentences.forEach((sentence, idx) => {
      if (questions.length >= count) return;

      const isTrue = Math.random() > 0.5;
      let modifiedSentence = sentence;

      if (!isTrue && sentence.split(/\s+/).length > 5) {
        const words = sentence.split(/\s+/);
        const replaceIdx = Math.floor(Math.random() * words.length);
        const replacementWord = uniqueWords[Math.floor(Math.random() * uniqueWords.length)];
        words[replaceIdx] = replacementWord;
        modifiedSentence = words.join(" ");
      }

      questions.push({
        question: `True or False: "${modifiedSentence}"`,
        options: ["True", "False", "Cannot be determined", "Partially true"],
        correctAnswer: isTrue ? "True" : "False",
        difficulty: "medium",
      });
    });
  }

  return questions.slice(0, count);
}

export interface AdaptiveRecommendation {
  subjectId?: number;
  subjectName?: string;
  weakTopics: string[];
  recommendedAction: string;
  suggestedDifficulty: string;
  averageScore: number;
  totalQuizzes: number;
}

export function generateRecommendations(
  performances: {
    subjectId: number;
    subjectName: string;
    scores: number[];
    difficulties: string[];
  }[]
): AdaptiveRecommendation[] {
  return performances.map((perf) => {
    const avgScore =
      perf.scores.length > 0
        ? perf.scores.reduce((a, b) => a + b, 0) / perf.scores.length
        : 0;

    const weakTopics: string[] = [];
    let suggestedDifficulty = "medium";

    if (avgScore < 40) {
      suggestedDifficulty = "easy";
      weakTopics.push("Fundamental concepts need review");
      weakTopics.push("Start with basic flashcard review");
    } else if (avgScore < 60) {
      suggestedDifficulty = "easy";
      weakTopics.push("Core understanding needs strengthening");
      weakTopics.push("Review study guide before attempting quizzes");
    } else if (avgScore < 75) {
      suggestedDifficulty = "medium";
      weakTopics.push("Good progress, but some gaps remain");
      weakTopics.push("Focus on flashcards for missed concepts");
    } else if (avgScore < 90) {
      suggestedDifficulty = "hard";
      weakTopics.push("Strong performance, minor improvements needed");
      weakTopics.push("Try advanced difficulty quizzes");
    } else {
      suggestedDifficulty = "hard";
      weakTopics.push("Excellent mastery!");
      weakTopics.push("Challenge yourself with harder material");
    }

    let recommendedAction = "";
    if (avgScore < 50) {
      recommendedAction =
        "Re-read the study guide, then practice with flashcards before retaking quizzes.";
    } else if (avgScore < 75) {
      recommendedAction =
        "Review flashcards for weak areas and retake quizzes at medium difficulty.";
    } else if (avgScore < 90) {
      recommendedAction =
        "Great work! Try hard-difficulty quizzes to push your limits.";
    } else {
      recommendedAction =
        "Outstanding! Consider helping peers or exploring advanced topics.";
    }

    return {
      subjectId: perf.subjectId,
      subjectName: perf.subjectName,
      weakTopics,
      recommendedAction,
      suggestedDifficulty,
      averageScore: Math.round(avgScore),
      totalQuizzes: perf.scores.length,
    };
  });
}
