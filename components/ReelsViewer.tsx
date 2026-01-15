
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EducationReel, ReelCategory } from '../types';
import { XIcon, HeartIcon, BookmarkIcon, ShareIcon, ChevronUpIcon, ChevronDownIcon, CheckCircleIcon } from './icons';

interface ReelsViewerProps {
  reels: EducationReel[];
  onClose: () => void;
  onReelComplete?: () => void; // Callback when user moves to next reel
  currentCount: number; // Pass in current daily count
}

const reelVariants = {
  enter: (direction: number) => ({
    y: direction > 0 ? '100%' : '-100%',
    opacity: 0,
    scale: 0.8,
  }),
  center: {
    y: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    y: direction < 0 ? '100%' : '-100%',
    opacity: 0,
    scale: 0.8,
  }),
};

const categoryTextColors: Record<ReelCategory, string> = {
    'Lifestyle Habits': 'text-cyan-600',
    'Diet & Nutrition': 'text-green-600',
    'Medical Awareness': 'text-indigo-600',
    'Stress & Mental Health': 'text-rose-600',
    'General CKD Facts': 'text-sky-600',
    'Physical Fitness': 'text-orange-600',
};

const ReelContent: React.FC<{ reel: EducationReel; textColor: string }> = ({ reel, textColor }) => {
    const typeColors: Record<string, string> = {
        'Fact': 'bg-blue-100 text-blue-800',
        'Fun Fact': 'bg-purple-100 text-purple-800',
        'Myth-Busting': 'bg-yellow-100 text-yellow-800',
        'Motivation': 'bg-green-100 text-green-800'
    }
    return (
      <motion.div 
        {...{
            className: "absolute inset-0 flex flex-col justify-center items-center p-8 text-center",
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.2 }
        } as any}
      >
        <div className="flex flex-wrap justify-center items-center gap-2 mb-6">
            <div className={`text-xs font-bold px-3 py-1 rounded-full ${typeColors[reel.type] || 'bg-gray-100 text-gray-800'}`}>{reel.type}</div>
            <div className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-800">{reel.category}</div>
        </div>
        <h2 className={`text-3xl lg:text-4xl font-bold leading-tight ${textColor}`}>
          {reel.content}
        </h2>
      </motion.div>
    );
};

const ReelsViewer: React.FC<ReelsViewerProps> = ({ reels, onClose, onReelComplete, currentCount }) => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [localCount, setLocalCount] = useState(currentCount);
  const [limitReached, setLimitReached] = useState(false);

  const paginate = (newDirection: number) => {
    if (limitReached) return;

    // Going to next reel? Count the current one as watched.
    if (newDirection > 0) {
        if (localCount < 3) {
            const nextCount = localCount + 1;
            setLocalCount(nextCount);
            if (onReelComplete) onReelComplete();
            
            if (nextCount >= 3) {
                setLimitReached(true);
                return;
            }
        }
    }

    if (index + newDirection < 0 || index + newDirection >= reels.length) return;
    setDirection(newDirection);
    setIndex(index + newDirection);
  };
  
  const handleLike = (id: string) => {
    setLiked(prev => {
        const newSet = new Set(prev);
        if(newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        return newSet;
    });
  };

  const handleBookmark = (id: string) => {
      setBookmarked(prev => {
          const newSet = new Set(prev);
          if(newSet.has(id)) newSet.delete(id);
          else newSet.add(id);
          return newSet;
      });
  };

  const currentReel = reels[index];
  // If somehow empty
  if (!currentReel && !limitReached) return null;

  const isLastReel = index === reels.length - 1;

  return (
    <motion.div
        {...{
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            className: "fixed inset-0 bg-white z-[100] flex flex-col"
        } as any}
    >
        <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-white border-b">
            <h2 className="text-text-primary font-bold text-lg">CKD Learning Reels</h2>
            <motion.button 
              {...{
                  whileTap: { scale: 0.9 },
                  onClick: onClose,
                  className: "p-2 bg-gray-100 rounded-full"
              } as any}
            >
                <XIcon className="w-6 h-6 text-text-secondary"/>
            </motion.button>
        </header>

        <div className="relative flex-1 overflow-hidden pt-16">
            {limitReached ? (
                <motion.div
                    {...{
                        initial: { opacity: 0, scale: 0.9 },
                        animate: { opacity: 1, scale: 1 },
                        className: "absolute inset-0 flex flex-col justify-center items-center p-8 text-center bg-green-50"
                    } as any}
                >
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                        <CheckCircleIcon className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-text-primary mb-2">Daily Goal Met!</h2>
                    <p className="text-text-secondary mb-8">
                        You’ve completed today’s 3 lessons. Great job staying consistent. Come back tomorrow for more!
                    </p>
                    <button
                        onClick={onClose}
                        className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-md hover:bg-primary-dark transition-colors"
                    >
                        Finish
                    </button>
                </motion.div>
            ) : (
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                        key={index}
                        custom={direction}
                        {...{
                            variants: reelVariants,
                            initial: "enter",
                            animate: "center",
                            exit: "exit",
                            transition: { y: { type: 'spring', stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } },
                            drag: "y",
                            dragConstraints: { top: 0, bottom: 0 },
                            dragElastic: 1,
                            onDragEnd: (e: any, { offset, velocity }: any) => {
                                const swipe = Math.abs(offset.y) * velocity.y;
                                if (swipe < -10000) {
                                    paginate(1);
                                } else if (swipe > 10000) {
                                    paginate(-1);
                                }
                            },
                            className: "absolute inset-0 h-full w-full bg-white"
                        } as any}
                    >
                        <ReelContent reel={currentReel} textColor={categoryTextColors[currentReel.category] || 'text-text-primary'} />
                    </motion.div>
                </AnimatePresence>
            )}

            {!limitReached && (
                <>
                    <div className="absolute bottom-24 right-4 flex flex-col space-y-6 z-10">
                        <motion.button 
                            {...{
                                whileTap: { scale: 1.2 },
                                transition: { type: 'spring', stiffness: 400, damping: 10 },
                                onClick: () => handleLike(currentReel.id),
                                className: `flex flex-col items-center transition-colors ${liked.has(currentReel.id) ? 'text-accent' : 'text-text-secondary'}`
                            } as any}
                        >
                            <HeartIcon className="w-8 h-8" isFilled={liked.has(currentReel.id)}/>
                            <span className="text-xs mt-1 font-semibold">Like</span>
                        </motion.button>
                        <motion.button 
                            {...{
                                whileTap: { scale: 1.2 },
                                transition: { type: 'spring', stiffness: 400, damping: 10 },
                                onClick: () => handleBookmark(currentReel.id),
                                className: "flex flex-col items-center text-text-secondary"
                            } as any}
                        >
                            <BookmarkIcon className="w-8 h-8" isFilled={bookmarked.has(currentReel.id)} />
                            <span className="text-xs mt-1 font-semibold">Save</span>
                        </motion.button>
                        <motion.button
                            {...{
                                whileTap: { scale: 1.2 },
                                transition: { type: 'spring', stiffness: 400, damping: 10 },
                                onClick: () => alert("Share feature coming soon!"),
                                className: "flex flex-col items-center text-text-secondary"
                            } as any}
                        >
                            <ShareIcon className="w-8 h-8"/>
                            <span className="text-xs mt-1 font-semibold">Share</span>
                        </motion.button>
                    </div>
                    
                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-2 z-20">
                        {/* Up Arrow */}
                        <AnimatePresence>
                            {index > 0 && (
                                <motion.button
                                    {...{
                                        initial: { opacity: 0, y: 10 },
                                        animate: { opacity: 1, y: 0 },
                                        exit: { opacity: 0, y: 10 },
                                        whileTap: { scale: 0.95 },
                                        onClick: () => paginate(-1),
                                        className: "p-2 bg-gray-100 hover:bg-gray-200 rounded-full",
                                        "aria-label": "Previous reel"
                                    } as any}
                                >
                                    <ChevronUpIcon className="w-5 h-5 text-text-secondary"/>
                                </motion.button>
                            )}
                        </AnimatePresence>

                        {/* Down Arrow or Finish Button */}
                        <motion.button
                            {...{
                                whileTap: { scale: 0.95 },
                                onClick: () => paginate(1),
                                className: "p-2 bg-gray-100 hover:bg-gray-200 rounded-full",
                                "aria-label": "Next reel"
                            } as any}
                        >
                            <ChevronDownIcon className="w-5 h-5 text-text-secondary"/>
                        </motion.button>
                    </div>

                    {/* Progress Bar inside Viewer */}
                    <div className="absolute bottom-5 left-4 right-4">
                        <div className="flex justify-between text-xs font-bold text-text-secondary mb-1 px-1">
                            <span>Today's Progress</span>
                            <span>{localCount}/3</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
                            <div 
                                className="h-full bg-primary transition-all duration-300" 
                                style={{ width: `${(localCount / 3) * 100}%` }} 
                            />
                        </div>
                    </div>
                </>
            )}
        </div>
    </motion.div>
  );
};

export default ReelsViewer;
