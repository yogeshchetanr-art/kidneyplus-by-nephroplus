
import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as db from '../services/dbService';
import { HeartIcon, ScaleIcon, BloodDropIcon, SyncDeviceIcon } from './icons';
import { BloodPressureLog, GlucoseLog, WeightLog, Vitals } from '../types';
import LogVitalModal from './LogVitalModal';

type VitalType = 'BP' | 'Glucose' | 'Weight';
type TimePeriod = 'This Month' | 'Custom Range';

interface VitalsTrackerProps {
    vitals: Vitals;
    onRefresh: () => Promise<void>;
}

// Type for the recharts onClick payload to improve type safety
interface ChartClickPayload {
    activePayload?: {
        payload: {
            timestamp: string;
            [key: string]: any;
        }
    }[];
}


// --- Helper Functions ---
const formatTimestamp = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const formatChartDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

// --- Status Logic ---
const getBpStatus = (bp: BloodPressureLog | null) => {
    if (!bp) return { status: 'No Data', color: 'text-gray-500' };
    const { systolic, diastolic } = bp;
    if (systolic < 120 && diastolic < 80) return { status: 'Normal', color: 'text-green-500' };
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) return { status: 'Elevated', color: 'text-yellow-500' };
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) return { status: 'High (S1)', color: 'text-orange-500' };
    if (systolic >= 140 || diastolic >= 90) return { status: 'High (S2)', color: 'text-red-500' };
    if (systolic > 180 || diastolic > 120) return { status: 'Crisis', color: 'text-red-700' };
    return { status: 'Normal', color: 'text-green-500' };
};

const getGlucoseStatus = (glucose: GlucoseLog | null) => {
    if (!glucose) return { status: 'No Data', color: 'text-gray-500' };
    const { level, type } = glucose;
    if (type === 'Fasting') {
        if (level < 70) return { status: 'Low', color: 'text-blue-500' };
        if (level >= 70 && level <= 100) return { status: 'Normal', color: 'text-green-500' };
        if (level > 100 && level <= 125) return { status: 'Prediabetes', color: 'text-yellow-500' };
        return { status: 'High', color: 'text-red-500' };
    }
    if (type === 'Post-Meal') {
        if (level < 140) return { status: 'Normal', color: 'text-green-500' };
        return { status: 'High', color: 'text-red-500' };
    }
    if (level < 70) return { status: 'Low', color: 'text-blue-500' };
    if (level >= 70 && level <= 180) return { status: 'Target Range', color: 'text-green-500' };
    return { status: 'High', color: 'text-red-500' };
};

const getWeightStatus = (weight: WeightLog | null) => {
    if (!weight) return { status: undefined, color: 'text-gray-500' };
    const w = weight.weight;
    // Hardcoded target 65-70 for display consistency with UI string "Target: 65-70"
    if (w >= 65 && w <= 70) return { status: 'Target Range', color: 'text-blue-500' };
    if (w > 70) return { status: 'Over Target', color: 'text-blue-500' };
    return { status: 'Under Target', color: 'text-blue-500' };
};

// --- Components ---
const VitalSignCard: React.FC<{
    icon: React.ReactElement<{ className?: string }>;
    title: string;
    target: string;
    value: string;
    unit: string;
    status?: string;
    statusColor?: string;
    timestamp: string;
    onLogClick: () => void;
}> = ({ icon, title, target, value, unit, status, statusColor = 'text-gray-500', timestamp, onLogClick }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
        <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-gray-100`}>
                {React.cloneElement(icon, { className: `w-6 h-6 ${statusColor}` })}
            </div>
            <div>
                <h3 className="font-bold text-text-primary">{title}</h3>
                <p className="text-xs text-text-secondary">Target: {target}</p>
                {status && <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor.replace('text-', 'bg-').replace('500', '100').replace('700','100')} ${statusColor}`}>{status}</span>}
            </div>
        </div>
        <div className="text-right">
            <div className="flex items-baseline justify-end">
                <span className="text-2xl font-bold text-text-primary">{value}</span>
                {value !== '--' && <span className="text-sm font-medium text-text-secondary ml-1">{unit}</span>}
            </div>
            <p className="text-xs text-text-secondary mb-2">{timestamp}</p>
            <button onClick={onLogClick} className="text-sm font-bold text-primary border border-primary rounded-full px-3 py-1 hover:bg-primary-lighter">+ Log</button>
        </div>
    </div>
);

const VitalsTracker: React.FC<VitalsTrackerProps> = ({ vitals, onRefresh }) => {
    const [activeVital, setActiveVital] = useState<VitalType>('BP');
    const [activePeriod, setActivePeriod] = useState<TimePeriod>('This Month');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    
    const bpLogs = vitals.bp;
    const weightLogs = vitals.weight;
    const glucoseLogs = vitals.glucose;

    const [isLoggingModalOpen, setIsLoggingModalOpen] = useState(false);
    const [vitalToLog, setVitalToLog] = useState<VitalType>('BP');
    const [isSyncing, setIsSyncing] = useState(false);

    // No useEffect here - data comes from props
    
    const handleOpenLogModal = (vital: VitalType) => {
        setVitalToLog(vital);
        setIsLoggingModalOpen(true);
    };

    const handleSaveVitalLog = async (log: any) => {
        const typeMap = { 'BP': 'bp', 'Weight': 'weight', 'Glucose': 'glucose' } as const;
        await db.addVitalLog(typeMap[vitalToLog], log);
        await onRefresh(); // Refresh parent state
        setIsLoggingModalOpen(false);
    };

    const handleDeleteLog = async (data: any) => {
        if (!data || !data.activePayload || data.activePayload.length === 0) return;

        const payload = data.activePayload[0].payload;
        const { timestamp } = payload;
        
        if (window.confirm(`Are you sure you want to delete this log from ${formatTimestamp(timestamp)}? This action cannot be undone.`)) {
            const typeMap = { 'BP': 'bp', 'Weight': 'weight', 'Glucose': 'glucose' } as const;
            await db.deleteVitalLog(typeMap[activeVital], timestamp);
            await onRefresh(); // Refresh parent state
        }
    };

    const handleSyncDevice = async () => {
        // Mock data generation disabled
        alert("Device sync is currently disabled.");
    };

    const getLatestLog = <T extends { timestamp: string }>(logs: T[]): T | null => {
        if (!logs || logs.length === 0) return null;
        // Sort by date descending to get the most recent log first
        return [...logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    };

    const latestBp = useMemo(() => getLatestLog(bpLogs), [bpLogs]);
    const latestWeight = useMemo(() => getLatestLog(weightLogs), [weightLogs]);
    const latestGlucose = useMemo(() => getLatestLog(glucoseLogs), [glucoseLogs]);
    
    const bpStatus = getBpStatus(latestBp);
    const glucoseStatus = getGlucoseStatus(latestGlucose);
    const weightStatus = getWeightStatus(latestWeight);
    
    const chartData = useMemo(() => {
        const filterLogsByPeriod = <T extends { timestamp: string }>(logs: T[]): T[] => {
            const now = new Date();
            return logs.filter(log => {
                const logDate = new Date(log.timestamp);
                
                if (activePeriod === 'This Month') {
                    const oneMonthAgo = new Date(now);
                    oneMonthAgo.setMonth(now.getMonth() - 1);
                    return logDate >= oneMonthAgo && logDate <= now;
                }
                if (activePeriod === 'Custom Range') {
                    if (!startDate || !endDate) return false; // Don't show data until range is selected
                    const start = new Date(startDate);
                    const end = new Date(endDate);
                    return logDate >= start && logDate <= end;
                }
                return true;
            });
        };

        const sortedLogs = <T extends { timestamp: string }>(logs: T[]): T[] => 
            [...logs].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        
        switch (activeVital) {
            case 'BP':
                return sortedLogs(filterLogsByPeriod(bpLogs)).map((log: BloodPressureLog) => ({ name: formatChartDate(log.timestamp), Systolic: log.systolic, Diastolic: log.diastolic, timestamp: log.timestamp }));
            case 'Weight':
                return sortedLogs(filterLogsByPeriod(weightLogs)).map((log: WeightLog) => ({ name: formatChartDate(log.timestamp), Weight: log.weight, timestamp: log.timestamp }));
            case 'Glucose':
                return sortedLogs(filterLogsByPeriod(glucoseLogs)).map((log: GlucoseLog) => ({ name: formatChartDate(log.timestamp), Glucose: log.level, timestamp: log.timestamp, type: log.type }));
            default:
                return [];
        }
    }, [activeVital, bpLogs, weightLogs, glucoseLogs, activePeriod, startDate, endDate]);

    const GLUCOSE_TYPE_COLORS = {
        'Fasting': '#0088FE',   // Blue
        'Pre-meal': '#FFBB28',  // Yellow
        'Post-Meal': '#FF8042', // Orange
        'Random': '#00C49F',    // Green
    };

    const CustomizedGlucoseDot: React.FC<any> = ({ cx, cy, payload }) => {
        const color = GLUCOSE_TYPE_COLORS[payload.type as keyof typeof GLUCOSE_TYPE_COLORS] || '#ccc';
        return <circle cx={cx} cy={cy} r={4} stroke={color} strokeWidth={2} fill="#fff" />;
    };

    const GlucoseLegend = () => (
        <div className="flex justify-center flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-text-secondary">
            {Object.entries(GLUCOSE_TYPE_COLORS).map(([type, color]) => (
                <div key={type} className="flex items-center space-x-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }}></div>
                    <span>{type}</span>
                </div>
            ))}
        </div>
    );

    const renderChart = () => {
        if (chartData.length === 0) {
            return <div className="flex items-center justify-center h-full text-text-secondary">No data to display.</div>;
        }
        switch (activeVital) {
            case 'BP':
                return (
                    <LineChart data={chartData} onClick={handleDeleteLog}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="Systolic" stroke="#00C49F" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6, cursor: 'pointer' }} />
                        <Line type="monotone" dataKey="Diastolic" stroke="#8884d8" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6, cursor: 'pointer' }} />
                    </LineChart>
                );
            case 'Weight':
                return (
                    <LineChart data={chartData} onClick={handleDeleteLog}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                        <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 12 }}/>
                        <Tooltip />
                        <Line type="monotone" dataKey="Weight" name="Weight (kg)" stroke="#0088FE" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6, cursor: 'pointer' }} />
                    </LineChart>
                );
            case 'Glucose':
                 return (
                    <LineChart data={chartData} onClick={handleDeleteLog}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fontSize: 12 }}/>
                        <Tooltip />
                        <Line 
                            type="monotone" 
                            dataKey="Glucose" 
                            name="Glucose (mg/dL)" 
                            stroke="#d1d5db" 
                            strokeWidth={2} 
                            dot={<CustomizedGlucoseDot />} 
                            activeDot={{ r: 6, cursor: 'pointer' }} 
                        />
                    </LineChart>
                );
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-text-primary">Vital Signs</h2>
                <button className="p-2 rounded-full hover:bg-gray-100">
                    <HeartIcon className="w-6 h-6 text-text-secondary" />
                </button>
            </div>
            <div className="space-y-4">
                <VitalSignCard 
                    icon={<HeartIcon />}
                    title="Blood Pressure"
                    target="< 130/85"
                    value={latestBp ? `${latestBp.systolic}/${latestBp.diastolic}` : '--'}
                    unit="mmHg"
                    status={bpStatus.status === 'Normal' ? undefined : bpStatus.status}
                    statusColor={bpStatus.color}
                    timestamp={latestBp ? formatTimestamp(latestBp.timestamp) : 'No logs yet'}
                    onLogClick={() => handleOpenLogModal('BP')}
                />
                 <VitalSignCard 
                    icon={<BloodDropIcon />}
                    title="Blood Glucose"
                    target="70-100"
                    value={latestGlucose ? String(latestGlucose.level) : '--'}
                    unit="mg/dL"
                    status={glucoseStatus.status === 'Normal' ? undefined : glucoseStatus.status}
                    statusColor={glucoseStatus.color}
                    timestamp={latestGlucose ? formatTimestamp(latestGlucose.timestamp) : 'No logs yet'}
                    onLogClick={() => handleOpenLogModal('Glucose')}
                />
                 <VitalSignCard 
                    icon={<ScaleIcon />}
                    title="Weight"
                    target="65-70"
                    value={latestWeight ? latestWeight.weight.toFixed(1) : '--'}
                    unit="kg"
                    status={weightStatus.status}
                    statusColor={weightStatus.color}
                    timestamp={latestWeight ? formatTimestamp(latestWeight.timestamp) : 'No logs yet'}
                    onLogClick={() => handleOpenLogModal('Weight')}
                />
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-text-primary">Vitals Progress & Trends</h3>
                    <button onClick={handleSyncDevice} disabled={true} className="flex items-center space-x-1 text-sm font-medium text-text-secondary bg-gray-100 p-2 rounded-md cursor-not-allowed opacity-60">
                        <SyncDeviceIcon className="w-4 h-4" />
                        <span>Sync Disabled</span>
                    </button>
                </div>

                {/* Updated to ensure horizontal equalization with flex-1 */}
                <div className="flex border-b w-full">
                    {(['BP', 'Glucose', 'Weight'] as VitalType[]).map(vital => (
                        <button 
                            key={vital} 
                            onClick={() => setActiveVital(vital)} 
                            className={`flex-1 px-3 py-2 text-sm font-semibold border-b-2 text-center transition-colors ${
                                activeVital === vital 
                                    ? 'border-primary text-primary' 
                                    : 'border-transparent text-text-secondary hover:text-primary hover:bg-gray-50'
                            }`}
                        >
                            {vital}
                        </button>
                    ))}
                </div>
                 <div className="flex space-x-2 my-4">
                    {(['This Month', 'Custom Range'] as TimePeriod[]).map(period => (
                        <button key={period} onClick={() => setActivePeriod(period)} className={`px-3 py-1.5 text-xs font-semibold rounded-full ${activePeriod === period ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary'}`}>
                            {period}
                        </button>
                    ))}
                </div>
                
                {activePeriod === 'Custom Range' && (
                    <div className="grid grid-cols-2 gap-2 my-4">
                        <div>
                            <label className="text-xs font-medium text-text-secondary">Start Date</label>
                            <input type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-sm text-gray-900" />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-text-secondary">End Date</label>
                            <input type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-sm text-gray-900" />
                        </div>
                    </div>
                )}


                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold text-text-primary">{activeVital} Trend</h4>
                    <button onClick={() => handleOpenLogModal(activeVital)} className="text-sm font-bold text-primary border border-primary rounded-full px-3 py-1 hover:bg-primary-lighter">+ Log {activeVital}</button>
                </div>
                
                <div style={{ width: '100%', height: 250 }}>
                    <ResponsiveContainer>
                        {renderChart()}
                    </ResponsiveContainer>
                </div>
                
                {activeVital === 'Glucose' && <GlucoseLegend />}

                <div className="mt-4 pt-4 border-t text-center">
                    <p className="text-sm text-text-secondary">Latest {activeVital}</p>
                    <p className="font-bold text-lg text-text-primary">
                        {activeVital === 'BP' ? (latestBp ? `${latestBp.systolic}/${latestBp.diastolic} mmHg` : '--') :
                         activeVital === 'Weight' ? (latestWeight ? `${latestWeight.weight.toFixed(1)} kg` : '--') :
                         (latestGlucose ? `${latestGlucose.level} mg/dL` : '--')}
                    </p>
                </div>
            </div>
            {isLoggingModalOpen && (
                <LogVitalModal 
                    vitalType={vitalToLog}
                    onClose={() => setIsLoggingModalOpen(false)}
                    onSave={handleSaveVitalLog}
                />
            )}
        </div>
    );
};

export default VitalsTracker;
