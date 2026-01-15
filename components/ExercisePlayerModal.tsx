
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExerciseVideo } from '../types';
import { XIcon, HeartIcon, BookmarkIcon, ShareIcon } from './icons';

interface ExercisePlayerModalProps {
    video: ExerciseVideo | null;
    actions: { liked: boolean; bookmarked: boolean };
    onClose: () => void;
    onLike: (videoId: string) => void;
    onBookmark: (videoId: string) => void;
}

const backdropVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 } };
// FIX: Added 'as const' to the transition type to satisfy TypeScript's expected AnimationGeneratorType.
const modalVariants = { hidden: { y: "100%", opacity: 0 }, visible: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 30 } } };

const ExercisePlayerModal: React.FC<ExercisePlayerModalProps> = ({ video, actions, onClose, onLike, onBookmark }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    useEffect(() => {
        if(video && videoRef.current) {
            videoRef.current.play().catch(error => console.log("Autoplay was prevented:", error));
        }
    }, [video]);

    if (!video) return null;
    
    const handleShare = () => {
        navigator.clipboard.writeText(video.video_url)
            .then(() => alert('Video link copied to clipboard!'))
            .catch(() => alert('Could not copy link.'));
    };

    return (
        <AnimatePresence>
            {video && (
                <motion.div 
                    {...{
                        variants: backdropVariants,
                        initial: "hidden",
                        animate: "visible",
                        exit: "hidden",
                        className: "fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4",
                        onClick: onClose
                    } as any}
                >
                    <motion.div 
                        {...{
                            variants: modalVariants,
                            className: "bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] grid grid-rows-[auto_1fr]",
                            onClick: (e: React.MouseEvent) => e.stopPropagation()
                        } as any}
                    >
                        <div className="relative aspect-video">
                            <video ref={videoRef} src={video.video_url} controls muted autoPlay playsInline className="w-full h-full object-cover rounded-t-2xl bg-black" />
                            <button onClick={onClose} className="absolute top-3 right-3 bg-black bg-opacity-50 text-white rounded-full p-1.5 hover:bg-opacity-75"><XIcon className="w-5 h-5"/></button>
                        </div>
                        <div className="p-4 overflow-y-auto space-y-3">
                            <h2 className="text-xl font-bold text-text-primary">{video.title}</h2>
                            <p className="text-sm text-text-secondary">{video.description}</p>
                            <div className="text-xs p-2 bg-yellow-50 text-yellow-800 rounded-md">
                                <strong>Safety Tip:</strong> Always consult your doctor before starting any new exercise. Stop if you feel pain or dizziness.
                            </div>
                            <div className="flex justify-around items-center pt-3 border-t">
                                <button onClick={() => onLike(video.id)} className={`flex items-center space-x-1.5 text-sm font-semibold ${actions.liked ? 'text-accent' : 'text-text-secondary'}`}>
                                    <HeartIcon isFilled={actions.liked} /><span>Like</span>
                                </button>
                                <button onClick={() => onBookmark(video.id)} className={`flex items-center space-x-1.5 text-sm font-semibold ${actions.bookmarked ? 'text-primary' : 'text-text-secondary'}`}>
                                    <BookmarkIcon isFilled={actions.bookmarked} /><span>Bookmark</span>
                                </button>
                                <button onClick={handleShare} className="flex items-center space-x-1.5 text-sm font-semibold text-text-secondary">
                                    <ShareIcon /><span>Share</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ExercisePlayerModal;
