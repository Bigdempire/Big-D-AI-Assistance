import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  gradeLevel: varchar("grade_level", { length: 50 }),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subjects
export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  subjectName: varchar("subject_name", { length: 100 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Study Materials
export const studyMaterials = pgTable("study_materials", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id")
    .references(() => subjects.id)
    .notNull(),
  title: varchar("title", { length: 255 }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Flashcards
export const flashcards = pgTable("flashcards", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id")
    .references(() => subjects.id)
    .notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  difficulty: varchar("difficulty", { length: 20 }).default("medium"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Quizzes
export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id")
    .references(() => subjects.id)
    .notNull(),
  title: varchar("title", { length: 255 }),
  question: text("question").notNull(),
  options: jsonb("options").notNull(),
  correctAnswer: varchar("correct_answer", { length: 255 }).notNull(),
  difficulty: varchar("difficulty", { length: 20 }).default("medium"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Performance Tracking
export const performance = pgTable("performance", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  subjectId: integer("subject_id")
    .references(() => subjects.id)
    .notNull(),
  quizId: integer("quiz_id")
    .references(() => quizzes.id),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  difficulty: varchar("difficulty", { length: 20 }).default("medium"),
  completedAt: timestamp("completed_at").defaultNow(),
});
