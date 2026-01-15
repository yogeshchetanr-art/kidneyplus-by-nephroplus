
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Page, Answer, Pillar, PillarScores } from '../types';
import { HEALTH_SCORE_QUESTIONS } from '../data/healthScoreQuestions';
import { calculatePillarScore, calculateOverallScore } from '../utils/healthScoreCalculations';
import * as db from '../services/dbService';
import PillarSection from '../components/health/PillarSection';
import CrisisAlert from '../components/health/CrisisAlert';
import { ChevronLeftIcon } from '../components/icons';

interface HealthScoreScreenProps {
  setActivePage: (page: Page) => void;
  setHealthScore: (score: number) => void;
  currentSavedScore: number | null;
  userId: string;
}

const HealthScoreScreen: React.FC<HealthScoreScreenProps> = ({ setActivePage, setHealthScore, currentSavedScore, userId }) => {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCrisisAlert, setShowCrisisAlert] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Track when the user last touched the form.
  // This prevents the app from seeing "Old DB Data" and overwriting "New User Data" immediately.
  const lastInteractedRef = useRef<number>(0);

  const loadAnswers = async () => {
      const savedAnswers = await db.getHealthScoreAnswers();
      setAnswers(savedAnswers);
      setIsLoading(false);
  };

  // Fetch initial answers from DB and setup focus listener
  useEffect(() => {
    loadAnswers();
    
    const handleFocus = () => {
        // Only reload if the user hasn't touched the form in the last 10 seconds
        if (Date.now() - lastInteractedRef.current > 10000) {
             loadAnswers();
        }
    };
    window.addEventListener('focus', handleFocus);

    return () => {
        window.removeEventListener('focus', handleFocus);
    };
  }, [userId]); // Add userId dependency

  // Save answers to DB with debounce to prevent race conditions
  useEffect(() => {
    if (isLoading) return;

    if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
        db.saveHealthScoreAnswers(answers).catch(err => console.error("Save answers error", err));
    }, 1000); // 1 second debounce

    return () => {
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [answers, isLoading]);

  const handleAnswer = (questionId: number, value: number) => {
    // Mark interaction to prevent sync
    lastInteractedRef.current = Date.now();

    setAnswers(prev => {
      const existingAnswerIndex = prev.findIndex(a => a.questionId === questionId);
      const newAnswer = { questionId, value };
      if (existingAnswerIndex !== -1) {
        const updatedAnswers = [...prev];
        updatedAnswers[existingAnswerIndex] = newAnswer;
        return updatedAnswers;
      }
      return [...prev, newAnswer];
    });

    const question = HEALTH_SCORE_QUESTIONS.find(q => q.id === questionId);
    if (question?.isCrisisQuestion && value > 1) {
      setShowCrisisAlert(true);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset your assessment? All your answers will be deleted.')) {
      // Mark interaction to prevent immediate sync revert
      lastInteractedRef.current = Date.now();
      setAnswers([]);
      // Force update score immediately in DB to 0
      setHealthScore(0); 
      db.saveHealthScore(0); 
    }
  };

  const pillarScores = useMemo<PillarScores>(() => ({
    'My Wellness Score': calculatePillarScore('My Wellness Score', HEALTH_SCORE_QUESTIONS, answers),
    'My Lifestyle Score': calculatePillarScore('My Lifestyle Score', HEALTH_SCORE_QUESTIONS, answers),
    'My Vital Health Score': calculatePillarScore('My Vital Health Score', HEALTH_SCORE_QUESTIONS, answers),
  }), [answers]);
  
  const overallScore = useMemo(() => calculateOverallScore(pillarScores), [pillarScores]);
  const completionPercentage = (answers.length / HEALTH_SCORE_QUESTIONS.length) * 100;
  
  const scoreColor = overallScore < 50 ? 'bg-accent' : overallScore < 80 ? 'bg-yellow-500' : 'bg-green-500';

  // Update the global health score state whenever local answers change
  useEffect(() => {
    if(!isLoading) {
        const roundedScore = Math.round(overallScore);
        setHealthScore(roundedScore);
        // Explicitly save to DB here to ensure profiles table updates
        db.saveHealthScore(roundedScore);
    }
  }, [overallScore, setHealthScore, isLoading]);

  // Sync logic: If the global score (from DB/Realtime) mismatches our local calculation,
  // it means another device updated the data. We should reload.
  useEffect(() => {
      if (currentSavedScore !== null && !isLoading) {
          // CRITICAL: Don't sync if user just edited (within last 5 seconds)
          const timeSinceInteraction = Date.now() - lastInteractedRef.current;

          if (timeSinceInteraction > 5000) {
              // Use a small buffer or round to integer to avoid floating point mismatches
              if (Math.round(currentSavedScore) !== Math.round(overallScore)) {
                 console.log("Remote score mismatch detected (Remote: " + currentSavedScore + ", Local: " + overallScore + "). Reloading answers...");
                 loadAnswers();
              }
          }
      }
  }, [currentSavedScore, overallScore]); // Added overallScore to dep array

  const questionsByPillar = useMemo(() => ({
    'My Wellness Score': HEALTH_SCORE_QUESTIONS.filter(q => q.pillar === 'My Wellness Score'),
    'My Lifestyle Score': HEALTH_SCORE_QUESTIONS.filter(q => q.pillar === 'My Lifestyle Score'),
    'My Vital Health Score': HEALTH_SCORE_QUESTIONS.filter(q => q.pillar === 'My Vital Health Score'),
  }), []);

  const pillarOffsets = useMemo(() => {
    const wellnessCount = questionsByPillar['My Wellness Score'].length;
    const lifestyleCount = questionsByPillar['My Lifestyle Score'].length;
    return {
      'My Wellness Score': 0,
      'My Lifestyle Score': wellnessCount,
      'My Vital Health Score': wellnessCount + lifestyleCount,
    };
  }, [questionsByPillar]);

  if (isLoading) {
      return <div className="p-4 text-center">Loading assessment...</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {showCrisisAlert && <CrisisAlert />}
      <header className="sticky top-0 bg-white shadow-md z-10 p-4">
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
                <button onClick={() => setActivePage(Page.Home)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-xl font-bold text-text-primary">Health Assessment</h1>
            </div>
            <button onClick={handleReset} className="text-sm font-medium text-accent hover:underline">
                Reset
            </button>
        </div>
        <div className="flex items-center justify-between">
            <div>
                <span className="text-sm font-medium text-text-secondary">Overall Score</span>
                <p className={`text-3xl font-bold ${scoreColor.replace('bg-', 'text-')}`}>{overallScore.toFixed(0)}<span className="text-lg">/100</span></p>
            </div>
            <div className="w-1/2">
                <span className="text-sm font-medium text-text-secondary">Progress</span>
                 <div className="w-full bg-gray-200 rounded-full h-2.5 mt-1">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${completionPercentage}%` }}></div>
                </div>
                <p className="text-xs text-right text-text-secondary mt-1">{completionPercentage.toFixed(0)}% Complete</p>
            </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {(['My Wellness Score', 'My Lifestyle Score', 'My Vital Health Score'] as Pillar[]).map(pillar => (
          <PillarSection
            key={pillar}
            pillar={pillar}
            questions={questionsByPillar[pillar]}
            answers={answers}
            onAnswer={handleAnswer}
            score={pillarScores[pillar]}
            questionNumberOffset={pillarOffsets[pillar]}
          />
        ))}
      </main>
    </div>
  );
};

export default HealthScoreScreen;
