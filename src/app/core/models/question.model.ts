/**
 * Question Models - Used for local quiz (legacy) and API-based exam
 * This file maintains backward compatibility with existing QuizComponent
 */

// ===== Legacy Question Model (Local Quiz) =====
export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

// ===== API Question Model (Backend) =====
// For API-based questions, use ExamQuestion from exam.model.ts
