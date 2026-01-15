
import React, { useState, useEffect } from 'react';
import { Page, EducationContent } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon, FileIcon, VideoIcon, SparklesIcon, ChevronDownIcon, CheckCircleIcon } from '../components/icons';

interface CKDLearningsScreenProps {
    setActivePage: (page: Page) => void;
}

const CKDLearningsScreen: React.FC<CKDLearningsScreenProps> = ({ setActivePage }) => {
    const [content, setContent] = useState<EducationContent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedHeading, setExpandedHeading] = useState<string | null>(null);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const data = await db.getEducationContent('ckd');
                // Sort by heading then by serial number to ensure correct order
                const sortedData = data.sort((a, b) => {
                    if (a.heading === b.heading) {
                        return (a.serial_number || 0) - (b.serial_number || 0);
                    }
                    return (a.heading || '').localeCompare(b.heading || '');
                });
                setContent(sortedData);
                
                // Auto-expand first module if available
                if (sortedData.length > 0) {
                    const firstHeading = sortedData[0].heading || "General Resources";
                    setExpandedHeading(firstHeading);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchContent();
    }, []);

    // Group content by heading
    const groupedContent = content.reduce((acc, item) => {
        const heading = item.heading || "General Resources";
        if (!acc[heading]) {
            acc[heading] = [];
        }
        acc[heading].push(item);
        return acc;
    }, {} as Record<string, EducationContent[]>);

    const headings = Object.keys(groupedContent).sort((a, b) => {
        // Extract module number for sorting if present (e.g., "Module 1...")
        const numA = parseInt(a.match(/Module (\d+)/)?.[1] || '999');
        const numB = parseInt(b.match(/Module (\d+)/)?.[1] || '999');
        return numA - numB;
    });

    const handleOpenContent = (url: string) => {
        window.open(url, '_blank');
    };

    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                <button onClick={() => setActivePage(Page.Education)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-2xl font-bold text-text-primary">CKD Learnings</h1>
            </header>
            <main className="p-4 space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100 shadow-sm">
                    <h2 className="font-bold text-primary mb-1 flex items-center text-lg">
                        <SparklesIcon className="w-5 h-5 mr-2 text-accent" />
                        Knowledge Bank
                    </h2>
                    <p className="text-sm text-text-secondary leading-relaxed">
                        Master your kidney health with these structured modules. Start from Module 1 and work your way up.
                    </p>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-10">
                        <SparklesIcon className="w-8 h-8 text-primary animate-spin mb-2" />
                        <p className="text-text-secondary">Loading content...</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {headings.length > 0 ? (
                            headings.map((heading, moduleIndex) => {
                                const moduleNumber = moduleIndex + 1;
                                const isExpanded = expandedHeading === heading;
                                
                                return (
                                    <div key={heading} className={`rounded-xl shadow-sm border overflow-hidden transition-all duration-300 ${isExpanded ? 'bg-white border-primary-light ring-1 ring-primary-lighter' : 'bg-white border-gray-100'}`}>
                                        <button
                                            onClick={() => setExpandedHeading(isExpanded ? null : heading)}
                                            className={`w-full p-5 flex justify-between items-center transition-colors ${isExpanded ? 'bg-gradient-to-r from-primary-lighter/50 to-white' : 'hover:bg-gray-50'}`}
                                        >
                                            <div className="flex items-center text-left">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 shadow-sm font-bold text-lg ${isExpanded ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}>
                                                    {moduleNumber}
                                                </div>
                                                <div>
                                                    <h3 className={`font-bold text-lg ${isExpanded ? 'text-primary-dark' : 'text-text-primary'}`}>{heading}</h3>
                                                    {!isExpanded && <p className="text-xs text-text-secondary mt-0.5">{groupedContent[heading].length} topics</p>}
                                                </div>
                                            </div>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isExpanded ? 'bg-white text-primary rotate-180 shadow-sm' : 'text-gray-400'}`}>
                                                <ChevronDownIcon className="w-5 h-5" />
                                            </div>
                                        </button>
                                        
                                        {isExpanded && (
                                            <div className="p-5 pt-2 bg-white animate-in fade-in slide-in-from-top-2 duration-300">
                                                <div className="relative pl-4 ml-4 space-y-6 border-l-2 border-dashed border-gray-200">
                                                    {groupedContent[heading].map((module, itemIndex) => (
                                                        <div key={module.id} className="relative pl-6">
                                                            {/* Connector Line & Dot */}
                                                            <div className="absolute -left-[25px] top-4 w-4 h-4 rounded-full bg-white border-2 border-primary flex items-center justify-center z-10">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                            </div>
                                                            <div className="absolute -left-[21px] top-6 w-6 h-0.5 bg-gray-200" /> {/* Horizontal connector */}

                                                            {/* Card */}
                                                            <div 
                                                                onClick={() => handleOpenContent(module.url)} 
                                                                className="group bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-primary-light transition-all cursor-pointer relative"
                                                            >
                                                                <div className="flex justify-between items-start">
                                                                    <div className="flex-1">
                                                                        <div className="flex items-center space-x-2 mb-1">
                                                                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary-lighter px-2 py-0.5 rounded-md">
                                                                                {module.format === 'video' ? 'Video' : 'Reading'}
                                                                            </span>
                                                                            <span className="text-[10px] font-medium text-gray-400">
                                                                                Part {module.serial_number || itemIndex + 1}
                                                                            </span>
                                                                        </div>
                                                                        <h4 className="font-bold text-text-primary text-base group-hover:text-primary transition-colors">
                                                                            {module.title}
                                                                        </h4>
                                                                        {module.description && (
                                                                            <p className="text-sm text-text-secondary mt-1 leading-snug">{module.description}</p>
                                                                        )}
                                                                    </div>
                                                                    <div className="ml-3 mt-1 text-gray-300 group-hover:text-primary transition-colors">
                                                                        {module.format === 'video' ? (
                                                                            <VideoIcon className="w-6 h-6" />
                                                                        ) : (
                                                                            <FileIcon className="w-6 h-6" />
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-dashed">
                                <p className="text-text-secondary">No learning modules found.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default CKDLearningsScreen;
