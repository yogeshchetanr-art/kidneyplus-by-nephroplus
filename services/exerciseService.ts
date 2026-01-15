import { ExerciseVideo } from '../types';

// Define the mock data with user-provided URLs
const MOCK_VIDEOS: ExerciseVideo[] = [
    {
        id: 'vid1',
        title: "Dumbbell Curl",
        stage: "Less Active",
        duration_sec: 20,
        video_url: "https://storage.googleapis.com/ckd_exercise_videos/Dumble_Curl_ckd.mp4",
        thumbnail_url: "https://storage.googleapis.com/ckd_exercise_videos/Dumble_curl_ckd_thumnail.jpeg",
        description: "Strengthen arms; exhale up, inhale down; 8–10 reps × 2 sets.",
        created_at: new Date().toISOString()
    },
    {
        id: 'vid2',
        title: "Chair Yoga – Neck Stretch",
        stage: "Less Active",
        duration_sec: 30,
        video_url: "https://storage.googleapis.com/ckd_exercise_videos/WhatsApp%20Video%202025-10-30%20at%202.52.37%20PM.mp4",
        thumbnail_url: "https://storage.googleapis.com/ckd_exercise_videos/WhatsApp%20Image%202025-10-30%20at%202.52.45%20PM.jpeg",
        description: "Gentle neck mobility; slow range; 30s.",
        created_at: new Date().toISOString()
    }
];

export interface VideoFilters {
    stage?: 'Less Active' | 'Moderately Active' | 'Active' | 'All';
    search?: string;
}

// Mock implementation using local storage for actions
const getStoredActions = (): Record<string, { liked: boolean; bookmarked: boolean }> => {
    try {
        const stored = localStorage.getItem('exercise_actions');
        return stored ? JSON.parse(stored) : {};
    } catch {
        return {};
    }
};

const saveStoredActions = (actions: Record<string, { liked: boolean; bookmarked: boolean }>) => {
    try {
        localStorage.setItem('exercise_actions', JSON.stringify(actions));
    } catch (error) {
        console.error("Could not save exercise actions to local storage", error);
    }
};

export const getVideos = async (filters: VideoFilters): Promise<ExerciseVideo[]> => {
    console.log("Fetching mock videos with filters:", filters);
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network delay

    let filteredVideos = [...MOCK_VIDEOS];

    if (filters.stage && filters.stage !== 'All') {
        filteredVideos = filteredVideos.filter(v => v.stage === filters.stage);
    }
    if (filters.search) {
        filteredVideos = filteredVideos.filter(v => v.title.toLowerCase().includes(filters.search!.toLowerCase()));
    }

    return filteredVideos;
};

export const getVideoActions = async (videoIds: string[]): Promise<Record<string, { liked: boolean; bookmarked: boolean }>> => {
    if (videoIds.length === 0) return {};
    const allActions = getStoredActions();
    const result: Record<string, { liked: boolean; bookmarked: boolean }> = {};
    videoIds.forEach(id => {
        if (allActions[id]) {
            result[id] = allActions[id];
        }
    });
    return result;
};

export const setVideoAction = async (videoId: string, type: 'liked' | 'bookmarked', value: boolean): Promise<any> => {
    const allActions = getStoredActions();
    if (!allActions[videoId]) {
        allActions[videoId] = { liked: false, bookmarked: false };
    }
    allActions[videoId][type] = value;
    saveStoredActions(allActions);
    return allActions[videoId];
};