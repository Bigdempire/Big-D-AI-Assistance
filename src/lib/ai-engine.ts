// AI Engine for content processing and generation
// Uses Vercel AI SDK for intelligent content generation

import { generateText, Output } from "ai";
import { z } from "zod";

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

const StudyGuideSchema = z.object({
  title: z.string().describe("A descriptive title for the study guide"),
  sections: z.array(
    z.object({
      title: z.string().describe("Section title"),
      bulletPoints: z.array(z.string()).describe("Key points for this section"),
    })
  ),
  summary: z.string().describe("A brief summary of the entire content"),
});

const FlashcardsSchema = z.object({
  flashcards: z.array(
    z.object({
      question: z.string().describe("The question or prompt"),
      answer: z.string().describe("The answer"),
      difficulty: z.enum(["easy", "medium", "hard"]).describe("Difficulty level"),
    })
  ),
});

const QuizSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().describe("The quiz question"),
      options: z.array(z.string()).describe("Four multiple choice options"),
      correctAnswer: z.string().describe("The correct answer (must match one of the options exactly)"),
      difficulty: z.enum(["easy", "medium", "hard"]).describe("Difficulty level"),
    })
  ),
});

export async function generateStudyGuide(content: string): Promise<{
  title: string;
  sections: StudyGuideSection[];
  summary: string;
}> {
  try {
    const result = await generateText({
      model: "openai/gpt-4o-mini",
      output: Output.object({ schema: StudyGuideSchema }),
      prompt: `You are an expert educator. Analyze the following study material and create a comprehensive study guide.

Create a well-structured study guide with:
1. A clear, descriptive title
2. Multiple sections covering key topics (3-6 sections)
3. Each section should have 3-5 bullet points with key concepts
4. A brief summary (2-3 sentences) of the entire material

Study Material:
${content}

Generate a study guide that helps students understand and remember the key concepts.`,
    });

    if (result.object) {
      return result.object;
    }

    throw new Error("Failed to generate study guide");
  } catch (error) {
    console.error("AI Study Guide Error:", error);
    // Fallback to basic extraction
    return {
      title: "Study Guide",
      sections: [
        {
          title: "Overview",
          bulletPoints: ["Review the uploaded material for key concepts."],
        },
      ],
      summary: "Please review the source material.",
    };
  }
}

export async function generateFlashcards(
  content: string,
  count: number = 10
): Promise<Flashcard[]> {
  try {
    const result = await generateText({
      model: "openai/gpt-4o-mini",
      output: Output.object({ schema: FlashcardsSchema }),
      prompt: `You are an expert educator creating flashcards for effective studying.

Create ${count} flashcards from the following study material. Each flashcard should:
1. Have a clear, specific question
2. Have a concise but complete answer
3. Include a mix of difficulty levels (easy, medium, hard)
4. Cover different aspects of the material

Study Material:
${content}

Create engaging flashcards that test understanding, not just memorization. Include:
- Definition cards (What is X?)
- Concept cards (Explain why X happens)
- Application cards (How would you apply X?)`,
    });

    if (result.object?.flashcards) {
      return result.object.flashcards.slice(0, count);
    }

    throw new Error("Failed to generate flashcards");
  } catch (error) {
    console.error("AI Flashcards Error:", error);
    return [
      {
        question: "What is the main topic of this material?",
        answer: "Please provide more detailed content to generate specific flashcards.",
        difficulty: "easy",
      },
    ];
  }
}

export async function generateQuiz(
  content: string,
  count: number = 10
): Promise<QuizQuestion[]> {
  try {
    const result = await generateText({
      model: "openai/gpt-4o-mini",
      output: Output.object({ schema: QuizSchema }),
      prompt: `You are an expert educator creating a multiple-choice quiz.

Create ${count} multiple-choice questions from the following study material. Each question should:
1. Have a clear question
2. Have exactly 4 options (labeled naturally, not A/B/C/D)
3. Have one clearly correct answer that matches one of the options EXACTLY
4. Include a mix of difficulty levels (easy, medium, hard)

Study Material:
${content}

Create questions that test:
- Factual recall (easy)
- Understanding and application (medium)
- Analysis and synthesis (hard)

IMPORTANT: The correctAnswer must match one of the options exactly.`,
    });

    if (result.object?.questions) {
      return result.object.questions.slice(0, count);
    }

    throw new Error("Failed to generate quiz");
  } catch (error) {
    console.error("AI Quiz Error:", error);
    return [
      {
        question: "No content available for quiz generation. Please upload more material.",
        options: ["N/A", "N/A", "N/A", "N/A"],
        correctAnswer: "N/A",
        difficulty: "easy",
      },
    ];
  }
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

export async function generateRecommendations(
  performances: {
    subjectId: number;
    subjectName: string;
    scores: number[];
    difficulties: string[];
  }[]
): Promise<AdaptiveRecommendation[]> {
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
