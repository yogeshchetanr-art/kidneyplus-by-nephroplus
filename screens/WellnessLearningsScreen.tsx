
import React, { useState, useEffect } from 'react';
import { Page, EducationContent } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon, FileIcon, EyeIcon, VideoIcon, SparklesIcon, RelaxIcon } from '../components/icons';

interface WellnessLearningsScreenProps {
    setActivePage: (page: Page) => void;
}

const WellnessLearningsScreen: React.FC<WellnessLearningsScreenProps> = ({ setActivePage }) => {
    const [content, setContent] = useState<EducationContent[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const data = await db.getEducationContent('wellness');
                setContent(data);
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchContent();
    }, []);

    const videos = content.filter(item => item.format === 'video');
    const pdfs = content.filter(item => item.format === 'pdf');

    const handleOpenPdf = (url: string) => window.open(url, '_blank');
    const handlePlayVideo = (url: string) => window.open(url, '_blank');

    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                <button onClick={() => setActivePage(Page.Education)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-2xl font-bold text-text-primary">Wellness Learnings</h1>
            </header>
            <main className="p-4 space-y-6">
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 flex items-center space-x-3">
                    <RelaxIcon className="w-8 h-8 text-purple-600" />
                    <div>
                        <h2 className="font-bold text-purple-800 mb-1">Mental Health & Wellness</h2>
                        <p className="text-sm text-purple-700">Resources to help you manage stress and stay positive.</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-10">
                        <SparklesIcon className="w-8 h-8 text-primary animate-spin mb-2" />
                        <p className="text-text-secondary">Loading content...</p>
                    </div>
                ) : (
                    <>
                        {videos.length > 0 && (
                            <section>
                                <h3 className="font-bold text-lg text-text-primary mb-3 flex items-center">
                                    <VideoIcon className="w-5 h-5 mr-2 text-primary" />
                                    Guided Sessions
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {videos.map(video => (
                                        <div key={video.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => handlePlayVideo(video.url)}>
                                            <div className="relative h-40 bg-gray-200">
                                                {video.thumbnail_url ? (
                                                    <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                                        <RelaxIcon className="w-12 h-12 text-white opacity-50" />
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 hover:bg-opacity-10 transition-colors">
                                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg">
                                                        <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-primary border-b-[6px] border-b-transparent ml-1"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-3">
                                                <h4 className="font-semibold text-text-primary text-sm line-clamp-2">{video.title}</h4>
                                                <p className="text-xs text-text-secondary mt-1">Session #{video.serial_number}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {pdfs.length > 0 && (
                            <section>
                                <h3 className="font-bold text-lg text-text-primary mb-3 flex items-center">
                                    <FileIcon className="w-5 h-5 mr-2 text-primary" />
                                    Wellness Guides
                                </h3>
                                <div className="space-y-3">
                                    {pdfs.map(pdf => (
                                        <div key={pdf.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleOpenPdf(pdf.url)}>
                                            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0 text-purple-500">
                                                <FileIcon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-text-primary text-sm">{pdf.title}</h4>
                                                {pdf.description && <p className="text-xs text-text-secondary mt-0.5">{pdf.description}</p>}
                                            </div>
                                            <div className="flex items-center text-xs font-bold text-primary">
                                                <EyeIcon className="w-4 h-4 mr-1" />
                                                View
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {videos.length === 0 && pdfs.length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-text-secondary">No wellness content found.</p>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default WellnessLearningsScreen;
