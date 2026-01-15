
import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Page, CommunityPost, PostCategory, Comment, CommunityUser } from '../types';
import * as db from '../services/dbService';
import { 
    ChevronLeftIcon, SearchIcon, HeartIcon, ChatBubbleIcon, ShareIcon, StarIcon, PinIcon, BellIcon,
    XIcon, ImageIcon, VideoIcon, LinkIcon, PaperclipIcon, EllipsisVerticalIcon, SparklesIcon, PaperAirplaneIcon
} from '../components/icons';
import { supabase } from '../lib/supabaseClient';

interface CommunityScreenProps {
  setActivePage: (page: Page) => void;
  userId: string;
}

const PostEditorModal: React.FC<{
    onClose: () => void;
    onSavePost: (postData: { content: string, category: PostCategory, file?: { data: string, type: 'image' | 'video' } }) => void;
    isSaving: boolean;
}> = ({ onClose, onSavePost, isSaving }) => {
    const [content, setContent] = useState('');
    const [category, setCategory] = useState<PostCategory>('Support');
    const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
    const [attachmentType, setAttachmentType] = useState<'image' | 'video' | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSave = () => {
        if (content.trim()) {
            onSavePost({ 
                content, 
                category, 
                file: attachmentPreview && attachmentType ? { data: attachmentPreview, type: attachmentType } : undefined 
            });
        }
    };
    
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const isVideo = file.type.startsWith('video/');
            const isImage = file.type.startsWith('image/');
            
            if (!isVideo && !isImage) {
                alert("Please upload an image or a video.");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setAttachmentPreview(result);
                setAttachmentType(isVideo ? 'video' : 'image');
            };
            reader.readAsDataURL(file);
        }
    };

    const categories: PostCategory[] = ["Support", "Tips", "Milestones", "Questions", "Motivation"];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-text-primary">Create Post</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200">
                        <XIcon className="w-6 h-6 text-text-secondary" />
                    </button>
                </div>
                <div className="p-4">
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Share your story, tip, or question with the community..."
                        className="w-full h-32 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary resize-none text-gray-900"
                        disabled={isSaving}
                    />
                    {attachmentPreview && (
                        <div className="mt-2 relative rounded-md overflow-hidden border">
                            {attachmentType === 'video' ? (
                                <video src={attachmentPreview} className="max-h-48 w-full object-cover" controls />
                            ) : (
                                <img src={attachmentPreview} alt="Attachment preview" className="max-h-48 w-full object-cover" />
                            )}
                             <button onClick={() => {setAttachmentPreview(null); setAttachmentType(null);}} className="absolute top-2 right-2 bg-black bg-opacity-60 text-white rounded-full p-1 hover:bg-opacity-80 transition-colors">
                                <XIcon className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                    <div className="mt-3">
                        <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Category</label>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategory(cat)}
                                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${category === cat ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex justify-between items-center p-4 border-t bg-gray-50 rounded-b-lg">
                    <div className="flex space-x-4 text-text-secondary">
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*,video/*" />
                        <button onClick={() => fileInputRef.current?.click()} className="hover:text-primary transition-colors flex items-center space-x-1" disabled={isSaving}>
                            <ImageIcon className="w-6 h-6"/>
                        </button>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={!content.trim() || isSaving}
                        className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-primary-dark transition-colors disabled:bg-primary-light disabled:cursor-wait flex items-center"
                    >
                        {isSaving && <SparklesIcon className="w-4 h-4 mr-2 animate-spin"/>}
                        {isSaving ? 'Posting...' : 'Post'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const PostOptions: React.FC<{onDelete: () => void}> = ({ onDelete }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="p-1 rounded-full hover:bg-gray-100"><EllipsisVerticalIcon className="w-5 h-5 text-text-secondary" /></button>
            {isOpen && (
                <div className="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg z-10 border">
                    <button onClick={() => { onDelete(); setIsOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-accent hover:bg-red-50 transition-colors font-medium">Delete Post</button>
                </div>
            )}
        </div>
    );
};

const CommentSection: React.FC<{ post: CommunityPost, onCommentAdded: () => void }> = ({ post, onCommentAdded }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const fetchComments = useCallback(async () => {
        const data = await db.getPostComments(post.id);
        setComments(data);
        setLoading(false);
    }, [post.id]);

    useEffect(() => {
        fetchComments();
    }, [fetchComments]);

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            setSubmitting(true);
            try {
                await db.addComment(post.id, newComment);
                setNewComment("");
                // Reload comments to show the new one
                await fetchComments();
                onCommentAdded(); // Notify parent to update count
            } catch (e) {
                console.error(e);
                alert("Failed to add comment.");
            } finally {
                setSubmitting(false);
            }
        }
    };

    return (
        <div className="pt-3 mt-3 border-t bg-gray-50 -mx-4 px-4 pb-3 rounded-b-lg">
            {loading ? <p className="text-xs text-gray-500 py-2">Loading comments...</p> : (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2 my-3 custom-scrollbar">
                    {comments.length === 0 && <p className="text-xs text-gray-400 italic">No comments yet. Be the first!</p>}
                    {comments.map(comment => (
                        <div key={comment.id} className="flex items-start space-x-2">
                            <img src={comment.author.avatarUrl || 'https://via.placeholder.com/150'} alt={comment.author.name} className="w-7 h-7 rounded-full border border-white shadow-sm"/>
                            <div className="bg-white rounded-lg rounded-tl-none px-3 py-2 flex-1 shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <p className="font-bold text-xs text-text-primary flex items-center">
                                        {comment.author.name}
                                        {comment.author.isVerified && <StarIcon className="w-3 h-3 text-primary ml-1" isFilled/>}
                                    </p>
                                    <span className="text-[10px] text-gray-400">{comment.timestamp}</span>
                                </div>
                                <p className="text-sm text-text-secondary mt-0.5 leading-snug">{comment.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <form onSubmit={handleCommentSubmit} className="flex items-center space-x-2 mt-2">
                <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-gray-900"
                    disabled={submitting}
                />
                <button type="submit" className="text-primary hover:bg-primary-lighter p-2 rounded-full transition-colors disabled:opacity-50" disabled={!newComment.trim() || submitting}>
                    <PaperAirplaneIcon className="w-5 h-5 transform rotate-0" />
                </button>
            </form>
        </div>
    );
};

const CommunityScreen: React.FC<CommunityScreenProps> = ({ setActivePage, userId }) => {
    // Init from cache
    const [posts, setPosts] = useState<CommunityPost[]>(() => db.getCachedCommunityPosts() || []);
    const [activeFilter, setActiveFilter] = useState<PostCategory | 'All'>('All');
    const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
    const [expandedCommentsPostId, setExpandedCommentsPostId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(!db.getCachedCommunityPosts());
    const [isSavingPost, setIsSavingPost] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(userId);
    const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

    const fetchPostsAndLikes = useCallback(async () => {
        try {
            // Parallelize fetch
            const [fetchedPosts, likedSet] = await Promise.all([
                db.getCommunityPosts(),
                db.getUserLikes()
            ]);
            setPosts(fetchedPosts);
            setLikedPosts(likedSet);
        } catch (error) {
            console.error("Failed to load posts/likes:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPostsAndLikes();
        setCurrentUserId(userId);
    }, [fetchPostsAndLikes, userId]);

    const handleLike = async (postId: string) => {
        // Optimistic update
        const isCurrentlyLiked = likedPosts.has(postId);
        
        setLikedPosts(prev => {
            const newSet = new Set(prev);
            if (isCurrentlyLiked) newSet.delete(postId);
            else newSet.add(postId);
            return newSet;
        });

        setPosts(prev => prev.map(p => {
            if (p.id === postId) {
                return { ...p, likes: p.likes + (isCurrentlyLiked ? -1 : 1) };
            }
            return p;
        }));
        
        await db.toggleLike(postId);
    };
    
    const handleToggleComments = (postId: string) => {
        setExpandedCommentsPostId(prevId => prevId === postId ? null : postId);
    };

    const handleCommentAdded = (postId: string) => {
        // Optimistically increment comment count in UI
        setPosts(prev => prev.map(p => 
            p.id === postId ? { ...p, commentsCount: (p.commentsCount || 0) + 1 } : p
        ));
    };

    const handleSavePost = async (postData: { content: string, category: PostCategory, file?: { data: string, type: 'image' | 'video' } }) => {
        setIsSavingPost(true);
        try {
            await db.createPost(postData.content, postData.category, postData.file);
            await fetchPostsAndLikes(); // Refresh feed
            setIsCreatePostOpen(false);
        } catch (e) {
            console.error(e);
            alert("Failed to post. Please try again.");
        } finally {
            setIsSavingPost(false);
        }
    };

    const handleDeletePost = async (postId: string) => {
        if (window.confirm("Are you sure you want to delete this post?")) {
            try {
                await db.deletePost(postId);
                setPosts(prev => prev.filter(p => p.id !== postId));
            } catch (error) {
                alert("Failed to delete post.");
            }
        }
    };

    const handleShare = async (post: CommunityPost) => {
        const shareText = `Check out this post from ${post.author.name} on Kidney+:\n\n"${post.content}"`;
        
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Kidney+ Community Post',
                    text: shareText,
                });
            } catch (err) {
                // User cancelled or error, silently ignore
            }
        } else {
            try {
                await navigator.clipboard.writeText(shareText);
                alert("Post copied to clipboard!");
            } catch (err) {
                alert("Unable to copy to clipboard.");
            }
        }
    };

    const filteredPosts = useMemo(() => {
        if (activeFilter === 'All') return posts;
        return posts.filter(p => p.category === activeFilter);
    }, [posts, activeFilter]);

    const categoryColors: Record<PostCategory, string> = {
        'Tips': 'bg-green-100 text-green-800',
        'Questions': 'bg-blue-100 text-blue-800',
        'Milestones': 'bg-yellow-100 text-yellow-800',
        'Support': 'bg-purple-100 text-purple-800',
        'Motivation': 'bg-pink-100 text-pink-800',
    };

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <button onClick={() => setActivePage(Page.Home)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                            <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                        </button>
                        <h1 className="text-2xl font-bold text-text-primary">Community</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <SearchIcon className="w-6 h-6 text-text-secondary" />
                        <BellIcon className="w-6 h-6 text-text-secondary" />
                    </div>
                </div>
            </header>
            
            <main className="flex-1 overflow-y-auto p-4 space-y-4">
                <section className="bg-white p-3 rounded-lg shadow-sm flex items-center space-x-3 cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setIsCreatePostOpen(true)}>
                    <div className="w-10 h-10 rounded-full bg-primary-lighter flex items-center justify-center text-primary">
                        <ImageIcon className="w-5 h-5"/>
                    </div>
                    <div className="flex-1 text-left text-text-secondary bg-gray-100 h-10 px-4 rounded-full flex items-center">
                        <span className="text-sm">Share your journey or ask a question...</span>
                    </div>
                </section>

                <div className="py-1">
                    <div className="flex space-x-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                        {(['All', 'Support', 'Tips', 'Milestones', 'Questions', 'Motivation'] as const).map(cat => (
                           <button 
                                key={cat}
                                onClick={() => setActiveFilter(cat)}
                                className={`px-4 py-1.5 text-sm font-semibold rounded-full whitespace-nowrap transition-all shadow-sm ${activeFilter === cat ? 'bg-primary text-white ring-2 ring-primary ring-offset-1' : 'bg-white text-text-secondary border border-gray-200 hover:bg-gray-50'}`}
                            >
                               {cat}
                           </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4 pb-20">
                   {isLoading && posts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <SparklesIcon className="w-8 h-8 text-primary animate-spin" />
                            <p className="text-text-secondary text-sm">Loading community posts...</p>
                        </div>
                   ) : filteredPosts.length === 0 ? (
                       <div className="text-center py-12 px-6 bg-white rounded-lg border border-dashed border-gray-300">
                           <p className="text-text-primary font-semibold">No posts found.</p>
                           <p className="text-text-secondary text-sm mt-1">Be the first to share something in this category!</p>
                       </div>
                   ) : (
                       filteredPosts.map(post => (
                            <div key={post.id} className="bg-white rounded-lg shadow-sm p-4 border border-gray-100 transition-shadow hover:shadow-md">
                                <div className="flex items-start space-x-3">
                                    <img src={post.author.avatarUrl || 'https://via.placeholder.com/150'} alt={post.author.name} className="w-10 h-10 rounded-full border border-gray-200"/>
                                    <div className="flex-1">
                                        <div className="flex items-center flex-wrap gap-x-2">
                                            <p className="font-bold text-text-primary text-sm">{post.author.name}</p>
                                            {post.author.isVerified && <StarIcon className="w-3.5 h-3.5 text-primary" isFilled />}
                                            {post.author.badges.map(b => (
                                                <span key={b} className="text-[10px] font-bold px-1.5 py-0.5 bg-primary-lighter text-primary rounded-md uppercase tracking-wide">{b}</span>
                                            ))}
                                        </div>
                                        <p className="text-xs text-text-secondary mt-0.5">{post.timestamp}</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {post.isPinned && <PinIcon className="w-4 h-4 text-text-secondary" />}
                                        {post.author.id === currentUserId && (
                                            <PostOptions onDelete={() => handleDeletePost(post.id)} />
                                        )}
                                    </div>
                                </div>

                                <p className="text-text-primary my-3 text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>
                                
                                {post.attachment && (
                                    <div className="my-3 rounded-lg overflow-hidden border bg-black flex items-center justify-center max-h-96">
                                        {post.attachment.type === 'video' ? (
                                            <video src={post.attachment.url} controls className="w-full max-h-96" />
                                        ) : (
                                            <img src={post.attachment.url} alt="Post content" className="w-full h-auto object-contain" />
                                        )}
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-xs text-text-secondary mb-3 mt-2">
                                    <span className={`px-2.5 py-0.5 rounded-full font-semibold ${categoryColors[post.category] || 'bg-gray-100 text-gray-700'}`}>{post.category}</span>
                                    <span className="text-gray-400">{post.commentsCount} Comments</span>
                                </div>

                                <div className="border-t pt-2 flex justify-around">
                                   <button onClick={() => handleLike(post.id)} className={`flex items-center space-x-1.5 text-sm font-medium transition-colors py-2 px-4 rounded-lg hover:bg-red-50 ${likedPosts.has(post.id) ? 'text-accent' : 'text-text-secondary'}`}>
                                       <HeartIcon isFilled={likedPosts.has(post.id)} className="w-5 h-5"/> 
                                       <span>{post.likes}</span>
                                   </button>
                                   <button onClick={() => handleToggleComments(post.id)} className={`flex items-center space-x-1.5 text-sm font-medium transition-colors py-2 px-4 rounded-lg hover:bg-gray-50 ${expandedCommentsPostId === post.id ? 'text-primary' : 'text-text-secondary hover:text-primary'}`}>
                                       <ChatBubbleIcon className="w-5 h-5"/>
                                       <span>Comment</span>
                                   </button>
                                   <button onClick={() => handleShare(post)} className="flex items-center space-x-1.5 text-sm font-medium text-text-secondary hover:text-primary transition-colors py-2 px-4 rounded-lg hover:bg-blue-50">
                                       <ShareIcon className="w-5 h-5"/>
                                       <span>Share</span>
                                   </button>
                                </div>

                                {expandedCommentsPostId === post.id && (
                                    <CommentSection post={post} onCommentAdded={() => handleCommentAdded(post.id)} />
                                )}
                            </div>
                       ))
                   )}
                </div>
            </main>
            {isCreatePostOpen && (
                <PostEditorModal
                    onClose={() => setIsCreatePostOpen(false)}
                    onSavePost={handleSavePost}
                    isSaving={isSavingPost}
                />
            )}
        </div>
    );
};

export default CommunityScreen;
