import { ExerciseVideo } from '../types';

export type LearningCategory = 'Wellness' | 'CKD' | 'Diet';

export const getLearningVideos = async (category: LearningCategory): Promise<ExerciseVideo[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log(`Fetching mock videos for category: ${category}`);
    
    // Return empty arrays as the user will provide video content later.
    // This allows the UI to show a "Coming Soon" message.
    return [];
};
