import React, { useState } from 'react';
import { Question, Answer, Pillar } from '../../types';
import QuestionCard from './QuestionCard';
import { ChevronDownIcon } from '../icons';

interface PillarSectionProps {
  pillar: Pillar;
  questions: Question[];
  answers: Answer[];
  onAnswer: (questionId: number, value: number) => void;
  score: number;
  questionNumberOffset: number;
}

const PillarSection: React.FC<PillarSectionProps> = ({ pillar, questions, answers, onAnswer, score, questionNumberOffset }) => {
  const [isOpen, setIsOpen] = useState(pillar === 'My Wellness Score');

  const pillarColor = score < 50 ? 'text-accent' : score < 80 ? 'text-yellow-500' : 'text-green-500';

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 text-left"
      >
        <div>
          <h3 className="text-lg font-bold text-text-primary">{pillar}</h3>
          <p className={`text-2xl font-bold ${pillarColor}`}>{score.toFixed(0)} <span className="text-sm font-normal text-text-secondary">/ 100</span></p>
        </div>
        <ChevronDownIcon className={`w-6 h-6 text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-200 space-y-4 bg-gray-50">
          {questions.map((q, index) => (
            <QuestionCard
              key={q.id}
              question={q}
              questionNumber={questionNumberOffset + index + 1}
              currentAnswer={answers.find(a => a.questionId === q.id)}
              onAnswer={onAnswer}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PillarSection;