import { Question, Answer, Pillar, PillarScores } from '../types';

// Normalization formula for a single answer
const normalizeScore = (value: number, scale: 4 | 5): number => {
  if (scale === 4) {
    // Best score is 1, worst is 4. Formula: ((MAX - response) / (MAX - MIN)) * 100
    return ((4 - value) / 3) * 100;
  }
  if (scale === 5) {
    // Best score is 1, worst is 5.
    return ((5 - value) / 4) * 100;
  }
  return 0;
};

// Calculate the score for a single pillar
export const calculatePillarScore = (pillar: Pillar, questions: Question[], answers: Answer[]): number => {
  const pillarQuestions = questions.filter(q => q.pillar === pillar);
  const relevantAnswers = answers.filter(a => pillarQuestions.some(q => q.id === a.questionId));

  if (relevantAnswers.length === 0) {
    return 0;
  }

  let totalWeightedScore = 0;
  let totalWeight = 0;

  relevantAnswers.forEach(answer => {
    const question = pillarQuestions.find(q => q.id === answer.questionId);
    if (question) {
      const normalized = normalizeScore(answer.value, question.scale);
      totalWeightedScore += normalized * question.weight;
      totalWeight += question.weight;
    }
  });
  
  return totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
};

// Calculate the overall score
export const calculateOverallScore = (pillarScores: PillarScores): number => {
  const wellnessWeight = 0.20;
  const lifestyleWeight = 0.40;
  const vitalWeight = 0.40;

  const overallScore = 
    (pillarScores['My Wellness Score'] * wellnessWeight) +
    (pillarScores['My Lifestyle Score'] * lifestyleWeight) +
    (pillarScores['My Vital Health Score'] * vitalWeight);
    
  return overallScore;
};