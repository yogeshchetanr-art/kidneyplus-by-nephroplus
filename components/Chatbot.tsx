
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Page, HealthTab, TrackerTab, ChatMessage, ChatbotResponse } from '../types';
// FIX: Import missing functions from geminiService
import { getChatbotResponse, getGeneralChatResponse } from '../services/geminiService';
import { searchKB } from '../data/kbService';
import { XIcon, ChatBubbleOvalLeftIcon, SparklesIcon, PaperAirplaneIcon, CitationIcon } from './icons';

interface ChatbotProps {
  onNavigate: (page: Page, tab?: HealthTab | TrackerTab) => void;
}

// Sub-components for messages
const UserMessage: React.FC<{ text: string }> = ({ text }) => (
    <div className="flex justify-end">
        <div className="bg-primary text-white rounded-lg rounded-br-none px-4 py-2 max-w-xs break-words">
            {text}
        </div>
    </div>
);

const BotMessage: React.FC<{ response: ChatbotResponse; onFollowupClick: (text: string) => void; }> = ({ response, onFollowupClick }) => (
     <div className="flex justify-start">
        <div className="bg-white rounded-lg rounded-bl-none px-4 py-2 max-w-xs break-words shadow-sm">
            <div className="flex items-center space-x-2 mb-2 text-primary-dark">
                <SparklesIcon className="w-5 h-5" />
                <span className="font-bold text-sm">Your Kidney+ Assistant</span>
            </div>

            <p className="text-text-primary text-sm whitespace-pre-wrap">{response.text}</p>
            
            {response.citations && response.citations.length > 0 && (
                <div className="mt-3 pt-2 border-t border-gray-200">
                    <h4 className="text-xs font-semibold text-text-secondary flex items-center space-x-1"><CitationIcon/><span>Sources:</span></h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                        {response.citations.map(cite => (
                            <span key={cite} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{cite}</span>
                        ))}
                    </div>
                </div>
            )}
            
             {response.suggested_followups && response.suggested_followups.length > 0 && (
                <div className="mt-3 pt-2 border-t border-gray-200">
                    <div className="flex flex-wrap gap-2">
                        {response.suggested_followups.map((followup, i) => (
                            <button 
                                key={i}
                                onClick={() => onFollowupClick(followup)}
                                className="text-xs font-semibold text-primary bg-primary-lighter px-3 py-1.5 rounded-full hover:bg-primary-light"
                            >
                                {followup}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    </div>
);

// FIX: Added variants to resolve framer-motion prop type errors
const fabVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 },
};

const modalVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: { opacity: 1, y: 0, scale: 1 },
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
};

const Chatbot: React.FC<ChatbotProps> = ({ onNavigate }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            // Add initial greeting message
            const initialMessage: ChatMessage = {
                id: `bot-init-${Date.now()}`,
                type: 'bot',
                response: {
                    text: "Hello! I'm the Kidney+ App's assistant. How can I help you today?",
                    citations: [],
                    suggested_followups: ["What can you do?", "Tell me about the programs"],
                    ui_action: { type: 'none', target: null, note: null },
                    tool_call: null,
                    safety: { triage: 'none', notes: null }
                }
            };
            setMessages([initialMessage]);
        }
    }, [isOpen]);
    
    const handleAction = (response: ChatbotResponse) => {
        if (response.ui_action && response.ui_action.type === 'open_section' && response.ui_action.target) {
            onNavigate(response.ui_action.target as Page, response.ui_action.tab);
        }
        if (response.safety?.triage === 'emergency') {
            // In a real app, this might trigger a more prominent, modal-style alert.
            // For now, the emergency text is contained in the message.
            console.warn("Emergency triage detected by chatbot.");
        }
    };

    const processMessage = async (text: string) => {
        if (!text.trim()) return;

        const newUserMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            type: 'user',
            text: text
        };

        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            // RAG step: search KB to determine if it's an app-specific question
            const chunks = searchKB(text);
            let botResponse: ChatbotResponse;

            if (chunks.length > 0) {
                // App-specific question, use RAG flow
                botResponse = await getChatbotResponse(text, chunks);
            } else {
                // General knowledge question, use general flow
                botResponse = await getGeneralChatResponse(text);
            }
            
            const newBotMessage: ChatMessage = {
                id: `bot-${Date.now()}`,
                type: 'bot',
                response: botResponse,
            };

            setMessages(prev => [...prev, newBotMessage]);
            handleAction(botResponse);
        } catch (error) {
            console.error("Error processing message:", error);
            const errorResponse: ChatbotResponse = {
                text: "I'm having some trouble right now. Please try again later.",
                citations: [],
                suggested_followups: [],
                ui_action: { type: 'none', target: null, note: null },
                tool_call: null,
                safety: { triage: 'none', notes: null }
            };
            const errorMessage: ChatMessage = { id: `bot-error-${Date.now()}`, type: 'bot', response: errorResponse };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSend = () => {
        if (isLoading) return;
        processMessage(userInput);
    };
    
    const handleFollowupClick = (text: string) => {
        if (isLoading) return;
        processMessage(text);
    };

    return (
        <>
            <motion.button
                {...{
                    variants: fabVariants,
                    whileHover: "hover",
                    whileTap: "tap",
                    onClick: () => setIsOpen(true),
                    className: "fixed bottom-24 right-4 md:bottom-6 md:right-6 bg-white rounded-full shadow-lg flex items-center justify-center text-primary z-50 border border-gray-200 py-2 pl-2 pr-4 space-x-2",
                    "aria-label": "Open Chat"
                } as any}
            >
                <div className="w-10 h-10">
                    <img 
                        src="https://raw.githubusercontent.com/yogeshchetanr-art/Kidneyplus_branding/965a9035236ba5c5d42c27ea14e0410dbca5c7f8/nephroplus_logo-removebg-preview.png" 
                        alt="Chat" 
                        className="w-full h-full object-contain"
                    />
                </div>
                <span className="font-bold text-sm">Ask Me</span>
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        {...{
                            variants: modalVariants,
                            initial: "hidden",
                            animate: "visible",
                            exit: "hidden",
                            className: "fixed inset-0 md:inset-auto md:bottom-24 md:right-6 w-full h-full md:w-[380px] md:h-[70vh] md:max-h-[600px] bg-background shadow-2xl rounded-none md:rounded-2xl flex flex-col z-[100]"
                        } as any}
                    >
                        <header className="flex justify-between items-center p-4 bg-white border-b border-gray-200">
                            <div className="flex items-center space-x-2">
                                <img 
                                    src="https://raw.githubusercontent.com/yogeshchetanr-art/Kidneyplus_branding/965a9035236ba5c5d42c27ea14e0410dbca5c7f8/nephroplus_logo-removebg-preview.png" 
                                    alt="Bot Logo" 
                                    className="w-8 h-8 object-contain"
                                />
                                <h2 className="font-bold text-text-primary">Kidney+ Assistant</h2>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                                <XIcon className="w-6 h-6 text-text-secondary" />
                            </button>
                        </header>
                        <main className="flex-1 p-4 overflow-y-auto space-y-4">
                            {messages.map((msg) => 
                                msg.type === 'user' 
                                ? msg.text && <UserMessage key={msg.id} text={msg.text} /> 
                                : msg.response && <BotMessage key={msg.id} response={msg.response} onFollowupClick={handleFollowupClick} />
                            )}
                             {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white rounded-lg rounded-bl-none px-4 py-2 max-w-xs break-words shadow-sm">
                                        <div className="flex items-center space-x-2">
                                            <SparklesIcon className="w-5 h-5 text-primary-dark animate-pulse" />
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </main>
                        <footer className="p-3 bg-white border-t border-gray-200">
                             <div className="flex items-center space-x-2">
                                <input 
                                    type="text"
                                    value={userInput}
                                    onChange={(e) => setUserInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Ask me anything..."
                                    className="flex-1 w-full bg-gray-100 rounded-full px-4 py-2 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-gray-900"
                                />
                                <button onClick={handleSend} disabled={isLoading || !userInput.trim()} className="w-10 h-10 flex items-center justify-center bg-primary text-white rounded-full disabled:bg-primary-light">
                                    <PaperAirplaneIcon className="w-5 h-5"/>
                                </button>
                            </div>
                        </footer>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Chatbot;
