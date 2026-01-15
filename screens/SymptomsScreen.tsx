
import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Page, HealthTab, SymptomLog, Severity, EGFRLog, UACRLog, UrineProteinLog, UrineProteinValue, LabReportEncounter, LabTests, SymptomInfo, LabTestType, LabTestRow } from '../types';
import * as db from '../services/dbService';
import { extractLabReportDetails } from '../services/geminiService';
import { findSymptomInfo } from '../data/mockData';
import { ChevronLeftIcon, UploadIcon, CameraIcon, SparklesIcon, TrashIcon, FileIcon, DownloadIcon, EyeIcon } from '../components/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import LogLabTestModal from '../components/LogLabTestModal';
import { toLocalISOString } from '../utils/dateUtils';

const SEVERITY_MAP: Record<Severity, { label: string, color: string }> = {
    [Severity.None]: { label: 'None', color: 'bg-green-100 text-green-800' },
    [Severity.Mild]: { label: 'Mild', color: 'bg-yellow-100 text-yellow-800' },
    [Severity.Moderate]: { label: 'Mod', color: 'bg-orange-100 text-orange-800' },
    [Severity.Severe]: { label: 'Sev', color: 'bg-red-100 text-red-800' },
};

const SYMPTOM_KEYS: (keyof Omit<SymptomLog, 'id' | 'date' | 'user_id' | 'created_at'>)[] = ['swelling', 'fatigue', 'shortnessOfBreath', 'nausea', 'lossOfAppetite'];

const ChartContainer: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-bold text-text-primary mb-4 text-sm">{title}</h3>
        <div style={{ width: '100%', height: 200 }}>
            {children}
        </div>
    </div>
);

const SymptomInsightCard: React.FC<{ info: SymptomInfo }> = ({ info }) => {
    const nextSteps = info.next_steps_numbered.split('\n').map(step => step.replace(/Step \d+\. /, ''));

    const renderSection = (title: string, content: string | string[]) => {
        if (!content || (Array.isArray(content) && content.length === 0) || content === 'N/A') return null;
        
        return (
            <div>
                <h4 className="font-bold text-primary-dark mb-1">{title}</h4>
                {Array.isArray(content) ? (
                    <ol className="list-decimal list-inside space-y-1 text-sm text-text-primary">
                        {content.map((item, index) => <li key={index}>{item}</li>)}
                    </ol>
                ) : (
                    <p className="text-sm text-text-primary whitespace-pre-wrap">{content}</p>
                )}
            </div>
        );
    };

    return (
        <div className="bg-primary-lighter p-4 rounded-lg shadow-sm space-y-4">
             <h3 className="font-bold text-lg text-primary-dark mb-2 flex items-center space-x-2">
                <SparklesIcon className="w-5 h-5" />
                <span>Symptom Guide: {info.symptom_display_name} ({info.severity})</span>
            </h3>
            
            {renderSection("What This Means", info.what_this_means)}
            {renderSection("Next Steps", nextSteps)}
            {renderSection("When to Seek Help", info.when_to_seek_help)}
            {renderSection("Self-Care Basics", info.self_care_basics)}
            {renderSection("Medication Cautions", info.medication_cautions)}
            
            <p className="text-xs text-gray-500 mt-3 italic">
                Last updated: {info.last_updated}. This information is for guidance and not a substitute for medical consultation.
            </p>
        </div>
    );
};

const insightCardVariants = {
    initial: { opacity: 0, height: 0 },
    animate: { opacity: 1, height: 'auto' },
    exit: { opacity: 0, height: 0 },
};

const SymptomTracker: React.FC = () => {
    // Initialize from cache
    const [logs, setLogs] = useState<SymptomLog[]>(() => db.getCachedSymptomLogs() || []);
    
    // Only show loading if we don't have logs
    const [isLoading, setIsLoading] = useState(!db.getCachedSymptomLogs());
    
    const [selectedSymptomKey, setSelectedSymptomKey] = useState<(keyof Omit<SymptomLog, 'id' | 'date' | 'user_id' | 'created_at'>) | ''>('');
    const [selectedSeverity, setSelectedSeverity] = useState<Severity | ''>('');
    const [selectedSymptomInfo, setSelectedSymptomInfo] = useState<SymptomInfo | null>(null);
    const [logDate, setLogDate] = useState(toLocalISOString());

    const SYMPTOM_KEY_MAP: Record<keyof Omit<SymptomLog, 'id' | 'date' | 'user_id' | 'created_at'>, string> = {
        swelling: 'swelling', fatigue: 'fatigue', shortnessOfBreath: 'sob', nausea: 'nausea', lossOfAppetite: 'loss_appetite',
    };
    const SEVERITY_LABEL_MAP: Record<Severity, 'None' | 'Mild' | 'Moderate' | 'Severe'> = {
        [Severity.None]: 'None', [Severity.Mild]: 'Mild', [Severity.Moderate]: 'Moderate', [Severity.Severe]: 'Severe',
    };
    
    const fetchLogs = useCallback(async () => {
        try {
            const fetchedLogs = await db.getSymptomLogs();
            setLogs(fetchedLogs);
        } catch (error) {
            console.error("Error fetching symptom logs:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    useEffect(() => {
        if (selectedSymptomKey && selectedSeverity !== '') {
            const symptomKey = SYMPTOM_KEY_MAP[selectedSymptomKey];
            const severityLabel = SEVERITY_LABEL_MAP[selectedSeverity as Severity];
            const info = findSymptomInfo(symptomKey, severityLabel);
            setSelectedSymptomInfo(info || null);
        } else {
            setSelectedSymptomInfo(null);
        }
    }, [selectedSymptomKey, selectedSeverity]);

    const handleLogSymptom = async () => {
        if (!selectedSymptomKey || selectedSeverity === '') return;

        const targetDate = logDate;
        const existingLog = logs.find(log => log.date === targetDate);
        const logToSave = {
            date: targetDate,
            swelling: existingLog?.swelling ?? Severity.None,
            fatigue: existingLog?.fatigue ?? Severity.None,
            shortnessOfBreath: existingLog?.shortnessOfBreath ?? Severity.None,
            nausea: existingLog?.nausea ?? Severity.None,
            lossOfAppetite: existingLog?.lossOfAppetite ?? Severity.None,
            [selectedSymptomKey]: selectedSeverity as Severity,
        };
        
        try {
            await db.saveSymptomLog(logToSave);
            await fetchLogs();
            alert(`${selectedSymptomKey.replace(/([A-Z])/g, ' $1')} has been logged as ${SEVERITY_MAP[selectedSeverity as Severity].label} for ${targetDate}.`);
            setSelectedSymptomKey('');
            setSelectedSeverity('');
        } catch (error) {
            alert("Failed to save symptom. Please try again.");
        }
    };
    
    return (
        <div className="space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-bold text-text-primary mb-4">Log Symptoms</h3>
                <div className="space-y-4">
                     <div>
                        <label htmlFor="log-date" className="block text-sm font-medium text-text-secondary">Date</label>
                        <input 
                            type="date" 
                            id="log-date"
                            value={logDate} 
                            onChange={(e) => setLogDate(e.target.value)}
                            max={toLocalISOString()}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-white border"
                        />
                    </div>
                     <div>
                        <label htmlFor="symptom-select" className="block text-sm font-medium text-text-secondary">Select a symptom</label>
                        <select
                            id="symptom-select"
                            value={selectedSymptomKey}
                            onChange={(e) => { setSelectedSymptomKey(e.target.value as any); setSelectedSeverity(''); }}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-white border"
                        >
                            <option value="">-- Please choose a symptom --</option>
                            {SYMPTOM_KEYS.map(key => (
                                <option key={key} value={key} className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</option>
                            ))}
                        </select>
                    </div>
                    
                    {selectedSymptomKey && (
                        <div>
                            <label htmlFor="severity-select" className="block text-sm font-medium text-text-secondary">What type of symptom?</label>
                            <select
                                id="severity-select"
                                value={selectedSeverity}
                                onChange={(e) => setSelectedSeverity(e.target.value === '' ? '' : parseInt(e.target.value) as Severity)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-white border"
                            >
                                <option value="">-- Please choose a severity --</option>
                                <option value={Severity.Mild}>Mild</option>
                                <option value={Severity.Moderate}>Moderate</option>
                                <option value={Severity.Severe}>Severe</option>
                            </select>
                        </div>
                    )}
                </div>
                <button 
                    onClick={handleLogSymptom} 
                    disabled={!selectedSymptomKey || selectedSeverity === ''}
                    className="w-full mt-6 bg-primary text-white font-bold py-2.5 rounded-lg disabled:bg-primary-light disabled:cursor-not-allowed"
                >
                    Log Symptom
                </button>
            </div>

            <AnimatePresence>
                {selectedSymptomInfo && (
                    <motion.div {...{
                        variants: insightCardVariants,
                        initial: "initial",
                        animate: "animate",
                        exit: "exit",
                        transition: { duration: 0.3 }
                    } as any}>
                        <SymptomInsightCard info={selectedSymptomInfo} />
                    </motion.div>
                )}
            </AnimatePresence>

             <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-bold text-text-primary mb-2">Symptom History (Last 14 Days)</h3>
                 {isLoading && logs.length === 0 ? <p>Loading history...</p> : (
                    <div className="overflow-x-auto w-full">
                        <table className="min-w-full text-sm text-left">
                            <thead className="text-xs text-text-secondary uppercase whitespace-nowrap bg-gray-50">
                                <tr>
                                    <th className="py-3 px-3">Date</th>
                                    {SYMPTOM_KEYS.map(key => <th key={key} className="py-3 px-2 text-center text-xs">{key.replace(/([A-Z])/g, ' $1').split(' ')[0]}</th>)}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {logs.slice(0, 14).map(log => (
                                    <tr key={log.id} className="bg-white hover:bg-gray-50">
                                        <td className="py-3 px-3 font-medium whitespace-nowrap">{new Date(log.date).toLocaleDateString('en-US', { month:'short', day:'numeric'})}</td>
                                        {SYMPTOM_KEYS.map(key => (
                                            <td key={key} className="py-3 px-2 text-center whitespace-nowrap">
                                                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${SEVERITY_MAP[log[key]].color}`}>{SEVERITY_MAP[log[key]].label}</span>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                 )}
            </div>
        </div>
    );
};

const LabReportTable: React.FC<{ rows: LabTestRow[]; onDeleteReport: (id: string) => void }> = ({ rows, onDeleteReport }) => {
    const [viewingFileId, setViewingFileId] = useState<string | null>(null);

    const handleView = async (row: LabTestRow) => {
        if (row.fileUrl) {
            const win = window.open();
            if (win) {
                win.document.write(`<iframe src="${row.fileUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
            }
        } else if (row.reportId) {
            // Lazy load the file
            setViewingFileId(row.id || row.reportId);
            try {
                const url = await db.getLabReportFile(row.reportId);
                if (url) {
                    // Update local state if we had a way to mutate rows easily, but for now just open it
                    const win = window.open();
                    if (win) {
                        win.document.write(`<iframe src="${url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                    }
                } else {
                    alert("File not found.");
                }
            } catch (e) {
                alert("Error fetching file.");
            } finally {
                setViewingFileId(null);
            }
        }
    };

    return (
        <div className="overflow-x-auto w-full rounded-lg border border-gray-200">
            <table className="min-w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 whitespace-nowrap">
                    <tr>
                        <th className="px-4 py-3 min-w-[100px]">Date</th>
                        <th className="px-4 py-3 min-w-[150px]">Test Name</th>
                        <th className="px-4 py-3 min-w-[80px]">Value</th>
                        <th className="px-4 py-3 min-w-[80px]">Unit</th>
                        <th className="px-4 py-3 min-w-[100px]">Ref. Range</th>
                        <th className="px-4 py-3 min-w-[120px]">Report File</th>
                        <th className="px-4 py-3 min-w-[150px]">Remarks</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {rows.length === 0 ? (
                        <tr className="bg-white">
                            <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                                No lab history found. Upload a report or log manually to see data here.
                            </td>
                        </tr>
                    ) : (
                        rows.map((row, index) => (
                            <tr key={index} className="bg-white hover:bg-gray-50">
                                <td className="px-4 py-3 whitespace-nowrap">{row.date ? new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }) : '-'}</td>
                                <td className="px-4 py-3 font-medium text-text-primary whitespace-nowrap">{row.testName || '-'}</td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    {row.value || '-'}
                                    {row.flag === 'H' && <span className="ml-2 text-[10px] font-bold text-red-600 bg-red-100 px-1.5 py-0.5 rounded">High</span>}
                                    {row.flag === 'L' && <span className="ml-2 text-[10px] font-bold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">Low</span>}
                                </td>
                                <td className="px-4 py-3 text-xs whitespace-nowrap">{row.unit || ''}</td>
                                <td className="px-4 py-3 text-xs whitespace-nowrap">{row.range || '-'}</td>
                                <td className="px-4 py-3 text-xs whitespace-nowrap">
                                    {row.source === 'Upload' && row.fileName ? (
                                        <div className="flex items-center space-x-2">
                                            <div className="flex items-center max-w-[100px]">
                                                <FileIcon className="w-3 h-3 mr-1 text-gray-400 flex-shrink-0" />
                                                <span className="truncate" title={row.fileName}>{row.fileName}</span>
                                            </div>
                                            <div className="flex space-x-1 ml-1 flex-shrink-0">
                                                <button onClick={() => handleView(row)} className="text-primary hover:text-primary-dark" title="View">
                                                    {viewingFileId === (row.id || row.reportId) ? <span className="animate-spin">⌛</span> : <EyeIcon className="w-4 h-4" />}
                                                </button>
                                                {/* Download Link - Fetch on click due to lazy load */}
                                                <button 
                                                    onClick={async () => {
                                                        if (row.fileUrl) {
                                                            const link = document.createElement('a');
                                                            link.href = row.fileUrl;
                                                            link.download = row.fileName || 'report';
                                                            link.click();
                                                        } else if (row.reportId) {
                                                            const url = await db.getLabReportFile(row.reportId);
                                                            if (url) {
                                                                const link = document.createElement('a');
                                                                link.href = url;
                                                                link.download = row.fileName || 'report';
                                                                link.click();
                                                            }
                                                        }
                                                    }}
                                                    className="text-primary hover:text-primary-dark" 
                                                    title="Download"
                                                >
                                                    <DownloadIcon className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => row.reportId && onDeleteReport(row.reportId)} className="text-accent hover:text-red-700" title="Delete">
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-gray-400 italic">Manual</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-xs min-w-[150px]">{row.remarks || ''}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

interface ReportsManagerProps {
    refreshLabs: () => void;
}

const calculateEGFR = (creatinine: number, age: number, gender: 'Male' | 'Female'): number => {
    // CKD-EPI 2021 Formula
    const kappa = gender === 'Female' ? 0.7 : 0.9;
    const alpha = gender === 'Female' ? -0.241 : -0.302;
    
    const scr = creatinine;
    const minPart = Math.min(scr / kappa, 1);
    const maxPart = Math.max(scr / kappa, 1);
    
    const factor = gender === 'Female' ? 1.012 : 1;
    
    const eGFR = 142 * Math.pow(minPart, alpha) * Math.pow(maxPart, -1.200) * Math.pow(0.9938, age) * factor;
    
    return Math.round(eGFR * 10) / 10; // Round to 1 decimal
};

const ReportsManager: React.FC<ReportsManagerProps> = ({ refreshLabs }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [ocrError, setOcrError] = useState<string | null>(null);
    const [activeModal, setActiveModal] = useState<LabTestType | null>(null);
    
    // Init from cache
    const [labHistory, setLabHistory] = useState<LabTestRow[]>(() => db.getCachedLabHistory() || []);
    const [labsForCharts, setLabsForCharts] = useState<LabTests>(() => db.getCachedLabTrends() || { egfr: [], uacr: [], urineProtein: [] });
    
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    const fetchHistory = useCallback(async () => {
        setErrorMessage(null);
        try {
            const history = await db.getLabHistory();
            setLabHistory(history);
            // Also fetch aggregated data for charts
            const chartData = await db.getLabTrends();
            setLabsForCharts(chartData);
        } catch (e: any) {
            console.error("Failed to load lab history", e);
            setErrorMessage(e.message || "Failed to load lab history.");
        }
    }, []);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const formatChartDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const sortedLogs = <T extends { timestamp: string }>(logs: T[]): T[] =>
        [...logs].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const egfrData = sortedLogs(labsForCharts.egfr).map((d: EGFRLog) => ({ name: formatChartDate(d.timestamp), value: d.value }));
    const uacrData = sortedLogs(labsForCharts.uacr).map((d: UACRLog) => ({ name: formatChartDate(d.timestamp), value: d.value }));
    
    const URINE_PROTEIN_MAP: Record<UrineProteinValue, number> = { 'Negative': 0, 'Trace': 1, '+': 2, '++': 3, '+++': 4, '++++': 5 };
    const URINE_PROTEIN_LABELS = Object.keys(URINE_PROTEIN_MAP);
    const urineProteinData = sortedLogs(labsForCharts.urineProtein).map((d: UrineProteinLog) => ({ name: formatChartDate(d.timestamp), value: URINE_PROTEIN_MAP[d.value] }));


    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsProcessing(true);
        setOcrError(null);

        try {
            // 1. Fetch user profile to get Age and Gender
            const profile = await db.getPersonalInfo();
            let age = 0;
            let gender: 'Male' | 'Female' | null = null;

            if (profile && profile.dob && profile.gender) {
                const dob = new Date(profile.dob);
                const today = new Date();
                age = today.getFullYear() - dob.getFullYear();
                const m = today.getMonth() - dob.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
                    age--;
                }
                gender = profile.gender === 'Male' ? 'Male' : profile.gender === 'Female' ? 'Female' : null;
            } else {
                // Warn the user but proceed (eGFR will be skipped)
                console.warn("Profile missing gender/DOB. eGFR auto-calc will be skipped.");
                alert("To calculate eGFR automatically, please update your Date of Birth and Gender in your Profile.");
            }

            // 2. Convert file to base64 for saving to DB
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = reader.result as string;
                
                // 3. Extract Lab Report Details via Gemini
                const result = await extractLabReportDetails(file);
                if (result.jsonResult && result.jsonResult.encounters && result.jsonResult.encounters.length > 0) {
                        
                        let egfrCalculated = false;
                        let calcValue = 0;

                        // 4. Iterate through tests to find Creatinine and Calculate eGFR
                        for (const encounter of result.jsonResult.encounters) {
                            for (const panel of encounter.panels) {
                                // Look for creatinine in extracted tests
                                const creatTest = panel.tests.find(t => 
                                    t.test_name.toLowerCase().includes('creatinine') && 
                                    !t.test_name.toLowerCase().includes('urine') && 
                                    !t.test_name.toLowerCase().includes('clearance')
                                );

                                // Robust number extraction
                                let scr = 0;
                                if (creatTest && creatTest.raw_value) {
                                    // Extract the first floating point number from the string
                                    const match = creatTest.raw_value.match(/[\d.]+/);
                                    if (match) {
                                        scr = parseFloat(match[0]);
                                    }
                                }

                                if (scr > 0 && gender && age > 0) {
                                    const eGFR = calculateEGFR(scr, age, gender);
                                    
                                    // Filter out any existing eGFR/GFR from the report to avoid duplication
                                    panel.tests = panel.tests.filter(t => !t.test_name.toLowerCase().includes('egfr') && !t.test_name.toLowerCase().includes('gfr'));

                                    // Add our calculated eGFR with a standardized name
                                    panel.tests.push({
                                        test_name: 'eGFR', // Standard name for trend matching
                                        raw_value: eGFR.toString(),
                                        raw_unit: 'mL/min/1.73m²',
                                        reference_range: '>90',
                                        flag: eGFR < 60 ? 'L' : 'N'
                                    });
                                    
                                    // Update remarks
                                    if(encounter.overall_remarks) encounter.overall_remarks += ` | eGFR calculated via CKD-EPI 2021`;
                                    else encounter.overall_remarks = `eGFR calculated via CKD-EPI 2021`;
                                    
                                    egfrCalculated = true;
                                    calcValue = eGFR;
                                }
                            }

                            const encounterWithFile = {
                                ...encounter,
                                fileName: file.name,
                                fileUrl: base64String,
                                fileType: file.type
                            };
                            await db.saveLabReportData(encounterWithFile);
                        }
                        
                        // Refresh
                        await fetchHistory();
                        refreshLabs();
                        
                        if (egfrCalculated) {
                            alert(`Success! Lab report processed.\n\nAuto-calculated eGFR: ${calcValue} mL/min/1.73m²\n(Based on your profile: ${gender}, ${age} yrs)`);
                        } else {
                            alert("Lab report uploaded successfully.");
                        }

                } else {
                    throw new Error("Could not extract valid data from report.");
                }
                setIsProcessing(false);
            };
            reader.readAsDataURL(file);

        } catch (error: any) {
            setOcrError(error.message || "An unexpected error occurred during processing.");
            setIsProcessing(false);
        }
    };
    
    const handleDelete = async (reportId: string) => {
        if (window.confirm("Are you sure you want to delete this report and its associated data?")) {
            try {
                await db.deleteLabReport(reportId);
                await fetchHistory();
                refreshLabs();
            } catch (e) {
                alert("Failed to delete report.");
            }
        }
    };

    const handleSaveLog = async (log: any) => {
        if (!activeModal) return;
        try {
            const testName = activeModal === 'Urine Protein' ? 'Urine Protein' : activeModal;
            // Ensure values are saved correctly to DB
            const valueToSave = activeModal === 'Urine Protein' ? log.value : log.value; 
            await db.addManualLabLog(testName, valueToSave, log.timestamp);
            await fetchHistory();
            refreshLabs();
            setActiveModal(null);
        } catch (e) {
            alert("Failed to save log.");
        }
    };

    return (
        <div className="space-y-8 pb-20">
            {errorMessage && (
                <div className="bg-red-50 p-4 rounded-lg text-red-700 text-sm border border-red-100">
                    <p className="font-semibold">Error</p>
                    <p>{errorMessage}</p>
                </div>
            )}

            {/* Upload Section */}
            <section className="space-y-3">
                <div>
                    <h2 className="text-sm font-bold text-text-primary">Upload Reports</h2>
                    <p className="text-xs text-text-secondary">Upload a photo or PDF of your lab report. Our AI will automatically extract key values and update your trends.</p>
                </div>
                <div className="grid grid-cols-2 gap-6">
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/png, image/jpeg, application/pdf" />
                    <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center bg-white border border-dashed border-primary text-primary p-6 rounded-xl space-y-3 hover:bg-primary-lighter/30 transition-colors shadow-sm h-32">
                        <UploadIcon className="w-8 h-8"/>
                        <span className="text-sm font-semibold">Upload Report</span>
                    </button>

                    <input type="file" ref={cameraInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" capture="environment" />
                    <button onClick={() => cameraInputRef.current?.click()} className="flex flex-col items-center justify-center bg-white border border-dashed border-primary text-primary p-6 rounded-xl space-y-3 hover:bg-primary-lighter/30 transition-colors shadow-sm h-32">
                        <CameraIcon className="w-8 h-8"/>
                        <span className="text-sm font-semibold">Scan Report</span>
                    </button>
                </div>
            </section>

            {/* Processing Feedback */}
            {(isProcessing || ocrError) && (
                <section className="space-y-3">
                    {isProcessing && (
                        <div className="bg-white p-6 rounded-lg shadow-sm text-center border border-primary-lighter">
                            <SparklesIcon className="w-8 h-8 text-primary mx-auto animate-pulse mb-2" />
                            <p className="font-semibold text-sm text-text-primary">Analyzing report...</p>
                            <p className="text-xs text-text-secondary">Calculating eGFR and extracting results...</p>
                        </div>
                    )}
                    {ocrError && (
                        <div className="bg-red-50 p-4 rounded-lg text-red-700 text-xs border border-red-100">
                            <p className="font-semibold">Processing Error</p>
                            <p>{ocrError}</p>
                        </div>
                    )}
                </section>
            )}

             {/* Manual Entry Buttons */}
             <section className="space-y-3">
                <div>
                    <h2 className="text-sm font-bold text-text-primary">Manual Lab Entry</h2>
                    <p className="text-xs text-text-secondary">Don't have a report? Log your key lab values manually here to update your trends.</p>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <button onClick={() => setActiveModal('eGFR')} className="bg-primary-lighter/50 text-primary text-xs font-bold py-4 px-2 rounded-lg hover:bg-primary-lighter transition-colors border border-primary-lighter text-center shadow-sm flex flex-col items-center justify-center h-full">
                        <span>Log eGFR</span>
                    </button>
                    <button onClick={() => setActiveModal('uACR')} className="bg-primary-lighter/50 text-primary text-xs font-bold py-4 px-2 rounded-lg hover:bg-primary-lighter transition-colors border border-primary-lighter text-center shadow-sm flex flex-col items-center justify-center h-full">
                        <span>Log uACR</span>
                    </button>
                    <button onClick={() => setActiveModal('Urine Protein')} className="bg-primary-lighter/50 text-primary text-xs font-bold py-4 px-2 rounded-lg hover:bg-primary-lighter transition-colors border border-primary-lighter text-center shadow-sm flex flex-col items-center justify-center h-full">
                        <span>Log Urine Protein</span>
                    </button>
                </div>
            </section>

            {/* Trends Charts */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-sm font-bold text-text-primary">Lab Trends</h2>
                    <p className="text-xs text-text-secondary mt-1">Trends are updated from your uploaded reports and manual entries.</p>
                </div>

                <ChartContainer title="eGFR (mL/min/1.73m²)">
                    <ResponsiveContainer>
                        <LineChart data={egfrData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                            <YAxis domain={[0, 120]} tick={{ fontSize: 10 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} dot={{r:3}} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartContainer>

                <ChartContainer title="Urine Protein (CUE)">
                    <ResponsiveContainer>
                        <LineChart data={urineProteinData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                             <YAxis domain={[-0.5, 4.5]} tickFormatter={tick => URINE_PROTEIN_LABELS[tick] || ''} tickCount={5} width={60} tick={{ fontSize: 10 }} />
                            <Tooltip formatter={(value: number) => URINE_PROTEIN_LABELS[value]} />
                            <Line type="step" dataKey="value" stroke="#82ca9d" strokeWidth={2} dot={{r:3}} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartContainer>

                 <ChartContainer title="uACR (mg/g)">
                    <ResponsiveContainer>
                        <LineChart data={uacrData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                            <YAxis domain={[0, 'dataMax + 20']} tick={{ fontSize: 10 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="value" stroke="#ffc658" strokeWidth={2} dot={{r:3}} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </section>

            {/* History Table */}
             <section>
                <h3 className="text-sm font-bold text-text-primary mb-3">Extracted Lab History</h3>
                <LabReportTable rows={labHistory} onDeleteReport={handleDelete} />
            </section>

             {activeModal && (
                <LogLabTestModal 
                    labType={activeModal}
                    onClose={() => setActiveModal(null)}
                    onSave={handleSaveLog}
                />
            )}
        </div>
    );
};

interface SymptomsScreenProps {
  setActivePage: (page: Page) => void;
  initialTab?: HealthTab;
  userId: string;
}

const SymptomsScreen: React.FC<SymptomsScreenProps> = ({ setActivePage, initialTab = 'Symptoms', userId }) => {
    const [activeTab, setActiveTab] = useState<HealthTab>(initialTab);

    // Sync prop change to state
    useEffect(() => {
        if (initialTab) setActiveTab(initialTab);
    }, [initialTab]);

    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                <button onClick={() => setActivePage(Page.Home)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-2xl font-bold text-text-primary">My Health</h1>
            </header>
            <main className="p-4">
                <div className="mb-4 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-4">
                        <button 
                            onClick={() => setActiveTab('Symptoms')} 
                            className={`${activeTab === 'Symptoms' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            Symptoms
                        </button>
                        <button 
                            onClick={() => setActiveTab('Reports')} 
                            className={`${(activeTab === 'Reports' || activeTab === 'Labs') ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            Reports & Labs
                        </button>
                    </nav>
                </div>

                {activeTab === 'Symptoms' ? (
                    <SymptomTracker />
                ) : (
                    <ReportsManager refreshLabs={() => {}} />
                )}
            </main>
        </div>
    );
};

export default SymptomsScreen;
