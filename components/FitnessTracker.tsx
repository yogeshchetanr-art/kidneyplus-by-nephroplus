
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as db from '../services/dbService';
import * as healthKitService from '../services/healthKitService';
import * as googleFitService from '../services/googleFitService';
import { connectAndBackfill, upsertDays } from '../services/health-sync';
import { getPlatform } from '../utils/platform';
import { toLocalISOString } from '../utils/dateUtils';
import { ExerciseIcon, RelaxIcon, AppleIcon, GoogleFitIcon, SyncDeviceIcon, InfoIcon } from './icons';
import { DailyMetric, Page } from '../types';
import LogFitnessModal from './LogFitnessModal';
import { MeditationCard } from './MeditationTimer';

type FitnessType = 'Move Time' | 'Meditation';
type TimePeriod = 'This Month' | 'Custom Range';
type Platform = 'ios' | 'android' | 'web';

interface FitnessTrackerProps {
  setActivePage: (page: Page) => void;
  userId: string;
}

const formatChartDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() + userTimezoneOffset).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Helper to format seconds into X min Y sec
const formatDurationDisplay = (seconds: number) => {
    if (!seconds) return '--';
    if (seconds < 60) return `${seconds} sec`;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    if (s === 0) return `${m} min`;
    return `${m} min ${s} sec`;
};

const FitnessTracker: React.FC<FitnessTrackerProps> = ({ setActivePage, userId }) => {
    // Initialize from cache
    const [allMetrics, setAllMetrics] = useState<DailyMetric[]>(() => {
        try {
            const cached = localStorage.getItem('cached_fitness_metrics');
            return cached ? JSON.parse(cached) : [];
        } catch { return []; }
    });
    
    const [todayMetric, setTodayMetric] = useState<DailyMetric | null>(null);
    const [activeFitness, setActiveFitness] = useState<FitnessType>('Move Time');
    const [activePeriod, setActivePeriod] = useState<TimePeriod>('This Month');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isLoggingModalOpen, setIsLoggingModalOpen] = useState(false);
    const [fitnessToLog, setFitnessToLog] = useState<FitnessType>('Move Time');
    
    const [platform, setPlatform] = useState<Platform>('web');
    const [isHealthConnected, setIsHealthConnected] = useState(false);
    const [status, setStatus] = useState('Not Connected');
    const [isSyncing, setIsSyncing] = useState(false);
    const [isMeditationTooltipVisible, setIsMeditationTooltipVisible] = useState(false);

    useEffect(() => {
        const p = getPlatform();
        setPlatform(p);
        if (p === 'ios') {
            setIsHealthConnected(healthKitService.isConnected());
            setStatus(healthKitService.isConnected() ? 'Connected' : 'Not Connected');
        } else if (p === 'android') {
            setIsHealthConnected(googleFitService.isConnected());
            setStatus(googleFitService.isConnected() ? 'Connected' : 'Not Connected');
        }
        
        // Refresh from cache on mount if available to ensure latest todayMetric
        const todayStr = toLocalISOString();
        const cached = localStorage.getItem('cached_fitness_metrics');
        if (cached) {
            const parsed = JSON.parse(cached);
            setAllMetrics(parsed);
            const todayData = parsed.find((m: any) => m.date === todayStr);
            setTodayMetric(todayData || null);
        }

        fetchAllMetrics();
    }, [userId]);

    const fetchAllMetrics = useCallback(async () => {
        setIsSyncing(true);
        try {
            const today = new Date();
            const ninetyDaysAgo = new Date(today);
            ninetyDaysAgo.setDate(today.getDate() - 90);
            
            // This now fetches FRESH data thanks to dbService update
            const metrics = await db.getDailyMetrics(toLocalISOString(ninetyDaysAgo), toLocalISOString(today));
            setAllMetrics(metrics);
            
            const todayStr = toLocalISOString();
            const todayData = metrics.find(m => m.date === todayStr);
            setTodayMetric(todayData || null);
        } catch (error) {
            console.error("Failed to fetch all metrics:", error);
        } finally {
            setIsSyncing(false);
        }
    }, []);

    const syncNow = useCallback(async () => {
        // Mock sync disabled
        alert("Device sync is currently disabled.");
    }, [isHealthConnected, platform, fetchAllMetrics]);

    const handleConnect = async () => {
        setStatus('Connecting...');
        setIsSyncing(true);
        try {
            await connectAndBackfill();
            setIsHealthConnected(true);
            setStatus('Connected');
            await fetchAllMetrics();
        } catch (e: any) {
            if (e.message && (e.message.includes('permissions were denied'))) {
                setStatus('Permission Denied');
                console.warn('Health data permissions were denied by the user.');
            } else {
                setStatus('Connection Failed');
                console.error("Failed to connect/backfill health data", e);
                alert(`Could not connect to your health app: ${e.message}`);
            }
        } finally {
            setIsSyncing(false);
        }
    };

    const handleDisconnect = async () => {
        const providerName = platform === 'ios' ? 'Apple Health' : 'Google Fit';
        if (window.confirm(`Are you sure you want to disconnect from ${providerName}?`)) {
            if (platform === 'ios') await healthKitService.disconnect();
            if (platform === 'android') await googleFitService.disconnect();
            setIsHealthConnected(false);
            setStatus('Not Connected');
        }
    };
    
    const handleOpenLogModal = (fitnessType: FitnessType) => {
        if (isHealthConnected && fitnessType === 'Move Time') {
            alert("Move Time is automatically synced. Manual logging is disabled.");
            return;
        }
        setFitnessToLog(fitnessType);
        setIsLoggingModalOpen(true);
    };

    const handleSaveFitnessLog = async (log: { minutes: number; timestamp: string }) => {
        const date = toLocalISOString(new Date(log.timestamp));
        
        if (fitnessToLog === 'Move Time') {
            await db.addFitnessLog('active_minutes', log.minutes, date);
        } else {
            // Use logMeditation to accumulate seconds
            await db.logMeditation(date, log.minutes * 60);
        }
        
        await fetchAllMetrics();
        setIsLoggingModalOpen(false);
    };
    
    const handleSessionEnd = async (durationSeconds: number) => {
        if (durationSeconds > 0) {
            const today = new Date();
            const dateStr = toLocalISOString(today);
            try {
                await db.logMeditation(dateStr, durationSeconds);
                await fetchAllMetrics();
            } catch (error) {
                console.error("Failed to save meditation log:", error);
            }
        }
    };

    const chartData = useMemo(() => {
        const filterMetrics = (metrics: DailyMetric[]) => {
            const now = new Date();
            // Set now to end of day to include all of today's logs
            now.setHours(23, 59, 59, 999);
            
            return metrics.filter(m => {
                const mDate = new Date(m.date);
                // Fix timezone parsing for string comparison or ensure mDate is handled correctly
                // A safer way is string comparison if formats align, but Date comparison works if bounds are correct.
                
                if (activePeriod === 'This Month') {
                    const thirtyDaysAgo = new Date(now);
                    thirtyDaysAgo.setDate(now.getDate() - 30);
                    thirtyDaysAgo.setHours(0, 0, 0, 0); // Start of that day
                    
                    return mDate >= thirtyDaysAgo && mDate <= now;
                }
                // Custom Range logic would go here if UI supports it fully
                return true;
            });
        };

        const filtered = filterMetrics(allMetrics);
        const sorted = [...filtered].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        if (activeFitness === 'Move Time') {
            return sorted.map(m => ({
                name: formatChartDate(m.date),
                value: m.active_minutes || 0,
                fullDate: m.date
            }));
        } else {
            return sorted.map(m => {
                let val = 0;
                // Use precise seconds calculation for graph to show short sessions (e.g. 15s = 0.25 min)
                if (typeof m.relax_seconds === 'number' && m.relax_seconds > 0) {
                    val = parseFloat((m.relax_seconds / 60).toFixed(2));
                } else if (typeof m.relax_minutes === 'number' && m.relax_minutes > 0) {
                    val = m.relax_minutes;
                }
                
                return {
                    name: formatChartDate(m.date),
                    value: val,
                    fullDate: m.date
                };
            });
        }
    }, [allMetrics, activeFitness, activePeriod]);

    const renderChart = () => {
        if (chartData.length === 0) {
            return <div className="flex items-center justify-center h-40 text-text-secondary text-sm">No logs found for this period.</div>;
        }
        return (
            <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} allowDecimals={true} domain={[0, 'auto']} />
                        <Tooltip />
                        <Line 
                            type="monotone" 
                            dataKey="value" 
                            name="Minutes" 
                            stroke={activeFitness === 'Move Time' ? "#0B6792" : "#D36B5F"} 
                            strokeWidth={2} 
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Tabs */}
            <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-100 flex">
                <button
                    onClick={() => setActiveFitness('Move Time')}
                    className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all ${activeFitness === 'Move Time' ? 'bg-primary-lighter text-primary shadow-sm' : 'text-text-secondary hover:bg-gray-50'}`}
                >
                    <div className="flex items-center justify-center space-x-2">
                        <ExerciseIcon className="w-5 h-5" />
                        <span>Move Time</span>
                    </div>
                </button>
                <button
                    onClick={() => setActiveFitness('Meditation')}
                    className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all ${activeFitness === 'Meditation' ? 'bg-red-50 text-red-600 shadow-sm' : 'text-text-secondary hover:bg-gray-50'}`}
                >
                    <div className="flex items-center justify-center space-x-2">
                        <RelaxIcon className="w-5 h-5" />
                        <span>Meditation</span>
                    </div>
                </button>
            </div>

            {activeFitness === 'Move Time' && (
                <div className="space-y-6">
                    {/* Device Sync Card */}
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white shadow-md relative overflow-hidden">
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-lg flex items-center">
                                    {platform === 'ios' ? <AppleIcon className="w-5 h-5 mr-2" /> : <GoogleFitIcon className="w-5 h-5 mr-2" />}
                                    {platform === 'ios' ? 'Apple Health' : 'Google Fit'} Sync
                                </h3>
                                <p className="text-sm text-blue-100 mt-1 opacity-90">
                                    {isHealthConnected 
                                        ? `Connected. Last synced: Today` 
                                        : "Connect to auto-track steps & activity."}
                                </p>
                            </div>
                            {isHealthConnected ? (
                                <button onClick={syncNow} disabled={isSyncing} className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors">
                                    <SyncDeviceIcon className={`w-6 h-6 ${isSyncing ? 'animate-spin' : ''}`} />
                                </button>
                            ) : (
                                <button onClick={handleConnect} disabled={isSyncing} className="bg-white text-blue-600 font-bold text-xs py-2 px-4 rounded-full shadow-sm hover:bg-gray-50 transition-colors">
                                    {isSyncing ? 'Connecting...' : 'Connect'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-xs text-text-secondary uppercase font-bold tracking-wide">Active Minutes</p>
                            <p className="text-2xl font-bold text-primary mt-1">{todayMetric?.active_minutes || 0} <span className="text-sm font-normal text-gray-500">min</span></p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-xs text-text-secondary uppercase font-bold tracking-wide">Steps Today</p>
                            <p className="text-2xl font-bold text-primary mt-1">{todayMetric?.steps || 0}</p>
                        </div>
                    </div>

                    {/* Chart Section */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-text-primary">Activity Trend</h3>
                            <button onClick={() => handleOpenLogModal('Move Time')} className="text-xs font-bold text-primary border border-primary rounded-full px-3 py-1 hover:bg-primary-lighter transition-colors">
                                + Log Manually
                            </button>
                        </div>
                        {renderChart()}
                    </div>
                </div>
            )}

            {activeFitness === 'Meditation' && (
                <div className="space-y-6">
                    {/* Timer Card */}
                    <MeditationCard onSessionEnd={handleSessionEnd} />

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-xs text-text-secondary uppercase font-bold tracking-wide">Today's Focus</p>
                            <p className="text-2xl font-bold text-red-500 mt-1">{formatDurationDisplay(todayMetric?.relax_seconds || (todayMetric?.relax_minutes || 0) * 60)}</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative">
                            <button 
                                onClick={() => setIsMeditationTooltipVisible(!isMeditationTooltipVisible)} 
                                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                            >
                                <InfoIcon className="w-4 h-4"/>
                            </button>
                            {isMeditationTooltipVisible && (
                                <div className="absolute top-8 right-2 bg-gray-800 text-white text-xs p-2 rounded shadow-lg z-10 w-40">
                                    Meditation helps lower cortisol and blood pressure.
                                </div>
                            )}
                            <p className="text-xs text-text-secondary uppercase font-bold tracking-wide">Daily Target</p>
                            <p className="text-2xl font-bold text-gray-700 mt-1">10 <span className="text-sm font-normal text-gray-500">min</span></p>
                        </div>
                    </div>

                    {/* Chart Section */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-text-primary">Mindfulness Trend</h3>
                            <button onClick={() => handleOpenLogModal('Meditation')} className="text-xs font-bold text-primary border border-primary rounded-full px-3 py-1 hover:bg-primary-lighter transition-colors">
                                + Log Manually
                            </button>
                        </div>
                        {renderChart()}
                    </div>
                </div>
            )}

            {isLoggingModalOpen && (
                <LogFitnessModal
                    fitnessType={fitnessToLog}
                    onClose={() => setIsLoggingModalOpen(false)}
                    onSave={handleSaveFitnessLog}
                />
            )}
        </div>
    );
};

export default FitnessTracker;
