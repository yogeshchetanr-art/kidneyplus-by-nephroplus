
import React, { useState, useEffect } from 'react';
import { Page, EducationContent } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon, SearchIcon, VideoIcon, FileIcon, EyeIcon, SparklesIcon } from '../components/icons';

interface ExerciseVideosScreenProps {
    setActivePage: (page: Page) => void;
}

const ExerciseVideosScreen: React.FC<ExerciseVideosScreenProps> = ({ setActivePage }) => {
    const [content, setContent] = useState<EducationContent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const data = await db.getEducationContent('exercise');
                setContent(data);
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchContent();
    }, []);

    const filteredContent = content.filter(item => item.title.toLowerCase().includes(searchTerm.toLowerCase()));
    const videos = filteredContent.filter(item => item.format === 'video');
    const pdfs = filteredContent.filter(item => item.format === 'pdf');

    const handleOpenLink = (url: string) => window.open(url, '_blank');

    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                <button onClick={() => setActivePage(Page.Education)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-2xl font-bold text-text-primary">Exercise Learnings</h1>
            </header>

            <main className="p-4 space-y-4">
                {/* Search Bar */}
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                    <input
                        type="text"
                        placeholder="Search exercises..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-full text-gray-900 focus:outline-none focus:border-primary"
                    />
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-10">
                        <SparklesIcon className="w-8 h-8 text-primary animate-spin mb-2" />
                        <p className="text-text-secondary">Loading exercises...</p>
                    </div>
                ) : (
                    <>
                        {/* Videos Grid */}
                        {videos.length > 0 && (
                            <section>
                                <h3 className="font-bold text-lg text-text-primary mb-3 flex items-center">
                                    <VideoIcon className="w-5 h-5 mr-2 text-primary" />
                                    Exercise Videos
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {videos.map(video => (
                                        <div key={video.id} className="bg-white rounded-2xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow" onClick={() => handleOpenLink(video.url)}>
                                            <div className="relative h-44 bg-black">
                                                {video.thumbnail_url ? (
                                                    <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <VideoIcon className="w-12 h-12 text-white opacity-50" />
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 hover:bg-opacity-20 transition-colors">
                                                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                                                        <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-primary border-b-[8px] border-b-transparent ml-1"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-3">
                                                <h3 className="font-bold text-sm text-text-primary truncate">{video.title}</h3>
                                                <div className="flex items-center space-x-2 mt-1">
                                                    <span className="text-xs font-semibold bg-primary-lighter text-primary px-2 py-0.5 rounded-full">Part #{video.serial_number}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* PDFs List */}
                        {pdfs.length > 0 && (
                            <section className="mt-6">
                                <h3 className="font-bold text-lg text-text-primary mb-3 flex items-center">
                                    <FileIcon className="w-5 h-5 mr-2 text-primary" />
                                    Workout Charts & Guides
                                </h3>
                                <div className="space-y-3">
                                    {pdfs.map(pdf => (
                                        <div key={pdf.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleOpenLink(pdf.url)}>
                                            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-500">
                                                <FileIcon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-text-primary text-sm">{pdf.title}</h4>
                                                {pdf.description && <p className="text-xs text-text-secondary mt-0.5">{pdf.description}</p>}
                                            </div>
                                            <div className="flex items-center text-xs font-bold text-primary">
                                                <EyeIcon className="w-4 h-4 mr-1" />
                                                Open
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {videos.length === 0 && pdfs.length === 0 && (
                            <p className="text-center text-text-secondary py-10">No exercise content found.</p>
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default ExerciseVideosScreen;
