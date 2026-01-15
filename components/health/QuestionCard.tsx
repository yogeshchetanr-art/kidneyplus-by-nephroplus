import React from 'react';
import { Question, Answer } from '../../types';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  currentAnswer?: Answer;
  onAnswer: (questionId: number, value: number) => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, questionNumber, currentAnswer, onAnswer }) => {
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <p className="font-medium text-text-primary text-sm leading-6">{questionNumber}. {question.text}</p>
      <div className="mt-3 space-y-2">
        {question.options.map((option) => (
          <label key={option.value} className="flex items-center p-2 rounded-md hover:bg-gray-50 transition-colors">
            <input
              type="radio"
              name={`question-${question.id}`}
              value={option.value}
              checked={currentAnswer?.value === option.value}
              onChange={() => onAnswer(question.id, option.value)}
              className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
            />
            <span className="ml-3 text-sm text-text-secondary">{option.text}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;