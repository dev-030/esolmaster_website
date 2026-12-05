/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  GapMCQQuestion,
  MatchingQuestion,
  MCQQuestion,
  TextInputQuestion,
  WordBoxMatchQuestion,
  OrderingQuestion,
} from "./question_type";
import { BaseQuestion } from "@/types/attempt";


const InstructionQuestion = ({ question }: { question: any }) => {
  const heading = question.config?.heading || question.content || "Instruction";
  const instruction = question.config?.instruction || question.explanation || "";

  return (
    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-slate-800">
      <h3 className="text-base font-semibold text-slate-800 leading-snug">{heading}</h3>
      {instruction && (
        <p className="text-sm font-medium text-slate-600 leading-relaxed">{instruction}</p>
      )}
    </div>
  );
};

// Registry — add new types here only
const QUESTION_COMPONENTS = {
  mcq: MCQQuestion,
  true_false: MCQQuestion,
  gap_fill: GapMCQQuestion, // ✅ FIXED
  question_answer: TextInputQuestion,
  matching: MatchingQuestion,
  word_box_match: WordBoxMatchQuestion,
  ordering: OrderingQuestion,
  instruction: InstructionQuestion,
} as const;

interface QuestionRendererProps {
  question: BaseQuestion<any>; // ✅ CHANGED
  userAnswer?: any;
  setAnswer: (answer: any) => void;
  submitted?: boolean;
  attemptId?: string;
}
export const QuestionRenderer = ({
  question,
  userAnswer,
  setAnswer,
  submitted,
  attemptId,
}: QuestionRendererProps) => {
  // Mock tests' own copy of the learner question screens (activities keep theirs unchanged).
  // Mock writing tasks use MockExam's WritingScreen, so there is no writing-practice branch here.
  const Component: any = QUESTION_COMPONENTS[question.type.toLowerCase() as keyof typeof QUESTION_COMPONENTS];

  if (!Component) {
    return (
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
        Unknown question type: <strong>{question.type}</strong>
      </div>
    );
  }

  return (
    <Component
      question={question}
      userAnswer={userAnswer}
      setAnswer={setAnswer}
      submitted={submitted}
      attemptId={attemptId}
    />
  );
};
