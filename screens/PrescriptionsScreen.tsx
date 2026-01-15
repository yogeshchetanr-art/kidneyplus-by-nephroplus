
import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Page, OcrEncounter, OcrMedication, OcrResult } from '../types';
// FIX: Import missing function from geminiService
import { extractPrescriptionDetails } from '../services/geminiService';
import * as db from '../services/dbService';
import { 
    ChevronLeftIcon, UploadIcon, CameraIcon,
    SparklesIcon, DownloadIcon, EyeIcon, TrashIcon, FileIcon
} from '../components/icons';

interface PrescriptionsScreenProps {
  setActivePage: (page: Page) => void;
  userId: string;
}

// Helper to determine the status of a single medication
const getStatus = (encounterDate: string | null, medication: OcrMedication, uploadDate?: string): 'Active' | 'Pending' | 'Expired' => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Use encounter date, fallback to upload date, fallback to today
    const dateStr = encounterDate || uploadDate || new Date().toISOString();
    const sdate = new Date(dateStr);
    sdate.setHours(0, 0, 0, 0);

    if (sdate > today) {
        return 'Pending';
    }

    let edate: Date | null = null;
    if (medication.duration_value && medication.duration_unit) {
        edate = new Date(sdate);
        const unit = medication.duration_unit.toLowerCase();
        const value = medication.duration_value;

        if (unit.includes('day')) {
            edate.setDate(edate.getDate() + value);
        } else if (unit.includes('week')) {
            edate.setDate(edate.getDate() + value * 7);
        } else if (unit.includes('month')) {
            edate.setMonth(edate.getMonth() + value);
        } else {
            edate = null;
        }
    }

    if (edate === null) {
        return 'Active'; // No duration means active
    }

    edate.setHours(23, 59, 59, 999); // End of the day to make it inclusive

    if (edate < today) {
        return 'Expired';
    }
    
    return 'Active';
};


const PrescriptionResultTable: React.FC<{ jsonResult: { encounters: OcrEncounter[] }, createdAt?: string }> = ({ jsonResult, createdAt }) => {
    
    const tableRows = useMemo(() => {
        // Safe check for jsonResult structure
        if (!jsonResult || !jsonResult.encounters || jsonResult.encounters.length === 0) return [];

        return jsonResult.encounters.flatMap(encounter => {
            // Fallback logic for Date and Doctor Name
            const displayDate = encounter.encounter_date 
                ? new Date(encounter.encounter_date).toLocaleDateString('en-CA')
                : (createdAt ? new Date(createdAt).toLocaleDateString('en-CA') : 'Date Not Found');

            const displayDoctor = encounter.doctor_name || encounter.facility_name || 'Unknown Doctor';

            if (!encounter.medications || encounter.medications.length === 0) {
                // Return a row even if no meds found, to show the encounter details
                return [{
                    prescriptionDate: displayDate,
                    medicineName: "No medicines detected",
                    duration: "-",
                    frequency: "-",
                    remarks: "-",
                    doctorName: displayDoctor,
                    status: "Active",
                    statusColor: 'bg-gray-100 text-gray-800'
                }];
            }

            return (encounter.medications || []).map(med => {
                const status = getStatus(encounter.encounter_date, med, createdAt);
                const colorMap = {
                    'Active': 'bg-green-100 text-green-800',
                    'Pending': 'bg-yellow-100 text-yellow-800',
                    'Expired': 'bg-red-100 text-red-800'
                };
                
                // Fallback for Duration/Frequency
                const durationText = (med.duration_value && med.duration_unit) 
                    ? `${med.duration_value} ${med.duration_unit}` 
                    : "As advised";
                
                const frequencyText = med.frequency_raw || med.frequency_canonical || "As advised";

                return {
                    prescriptionDate: displayDate,
                    medicineName: med.drug_name || "Unknown Medicine",
                    duration: durationText,
                    frequency: frequencyText,
                    remarks: med.instructions || '-',
                    doctorName: displayDoctor,
                    status,
                    statusColor: colorMap[status],
                };
            });
        });
    }, [jsonResult, createdAt]);

    if (tableRows.length === 0) {
        return (
            <div className="overflow-x-auto w-full rounded-lg border border-gray-200 mt-2">
                <table className="min-w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 whitespace-nowrap">
                        <tr>
                            <th className="px-4 py-3 min-w-[100px]">Date</th>
                            <th className="px-4 py-3 min-w-[150px]">Medicine</th>
                            <th className="px-4 py-3 min-w-[100px]">Duration</th>
                            <th className="px-4 py-3 min-w-[100px]">Freq</th>
                            <th className="px-4 py-3 min-w-[150px]">Doctor</th>
                            <th className="px-4 py-3 min-w-[100px]">Status</th>
                            <th className="px-4 py-3 min-w-[150px]">Remarks</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        <tr className="bg-white">
                            <td colSpan={7} className="px-4 py-6 text-center text-gray-400">No medication details extracted.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto w-full rounded-lg border border-gray-200 mt-2">
            <table className="min-w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 whitespace-nowrap">
                    <tr>
                        <th className="px-4 py-3 min-w-[100px]">Date</th>
                        <th className="px-4 py-3 min-w-[150px]">Medicine</th>
                        <th className="px-4 py-3 min-w-[100px]">Duration</th>
                        <th className="px-4 py-3 min-w-[100px]">Freq</th>
                        <th className="px-4 py-3 min-w-[150px]">Doctor</th>
                        <th className="px-4 py-3 min-w-[100px]">Status</th>
                        <th className="px-4 py-3 min-w-[150px]">Remarks</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {tableRows.map((row, index) => (
                        <tr key={index} className="bg-white hover:bg-gray-50">
                            <td className="px-4 py-3 whitespace-nowrap">{row.prescriptionDate}</td>
                            <td className="px-4 py-3 font-medium text-text-primary whitespace-nowrap">{row.medicineName}</td>
                            <td className="px-4 py-3 whitespace-nowrap">{row.duration}</td>
                            <td className="px-4 py-3 whitespace-nowrap">{row.frequency}</td>
                            <td className="px-4 py-3 whitespace-nowrap">{row.doctorName}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${row.statusColor}`}>
                                    {row.status}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-xs min-w-[150px]">{row.remarks}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const PrescriptionsScreen: React.FC<PrescriptionsScreenProps> = ({ setActivePage, userId }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    
    // Initialize from cache if possible
    const [isProcessingOcr, setIsProcessingOcr] = useState(false);
    const [ocrResults, setOcrResults] = useState<OcrResult[]>(() => {
        try {
            const cached = localStorage.getItem('cached_prescriptions');
            return cached ? JSON.parse(cached) : [];
        } catch { return []; }
    });
    const [ocrError, setOcrError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<'all' | 'Active' | 'Pending' | 'Expired'>('all');

    const refreshResults = useCallback(async () => {
        try {
            const results = await db.getPrescriptionHistory(userId);
            setOcrResults(results);
            // Update cache
            localStorage.setItem('cached_prescriptions', JSON.stringify(results));
        } catch (error) {
            console.error("Failed to refresh prescriptions:", error);
            // Optionally set error state or just keep showing cached data
        }
    }, [userId]);

    useEffect(() => {
        refreshResults();
    }, [refreshResults]);


    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsProcessingOcr(true);
        setOcrError(null);

        try {
            // Convert file to base64 for DB storage
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = reader.result as string;
                
                const result = await extractPrescriptionDetails(file);
                
                const newResult: OcrResult = { 
                    id: `ocr-${Date.now()}`,
                    table: result.markdownTable, 
                    json: result.jsonResult,
                    fileUrl: base64String, // Store base64 temporarily/permanently depending on DB size limits
                    fileName: file.name
                };
                
                // Save to DB
                await db.savePrescriptionData(newResult);
                await refreshResults();
                setIsProcessingOcr(false);
            };
            reader.readAsDataURL(file);

        } catch (error: any) {
            setOcrError(error.message || "An unexpected error occurred during processing.");
            setIsProcessingOcr(false);
        }
    };

    const handleDeleteResult = async (id: string) => {
        if(window.confirm("Delete this prescription and its history?")) {
            await db.deletePrescription(id);
            await refreshResults();
        }
    }

    const getSingleStatusForReport = (result: OcrResult): 'Active' | 'Pending' | 'Expired' => {
        if (!result.json || !result.json.encounters || result.json.encounters.length === 0) {
            return 'Active';
        }
    
        const allMedStatuses: ('Active' | 'Pending' | 'Expired')[] = [];
        result.json.encounters.forEach(encounter => {
            (encounter.medications || []).forEach(med => {
                allMedStatuses.push(getStatus(encounter.encounter_date, med, result.createdAt));
            });
        });
    
        if (allMedStatuses.length === 0) return 'Active';
        if (allMedStatuses.some(s => s === 'Pending')) return 'Pending';
        if (allMedStatuses.some(s => s === 'Active')) return 'Active';
        return 'Expired';
    };
    
    const { filteredResults, statusCounts } = useMemo(() => {
        const counts = { Active: 0, Pending: 0, Expired: 0 };
        
        ocrResults.forEach(result => {
            const status = getSingleStatusForReport(result);
            counts[status]++;
        });
    
        const filtered = activeFilter === 'all'
            ? ocrResults
            : ocrResults.filter(result => getSingleStatusForReport(result) === activeFilter);
        
        return { filteredResults: filtered, statusCounts: counts };
    }, [ocrResults, activeFilter]);

    // Lazy load handler for viewing file
    const [viewingFileId, setViewingFileId] = useState<string | null>(null);
    
    const handleView = async (result: OcrResult) => {
        if (result.fileUrl) {
             const win = window.open();
             win?.document.write(`<iframe src="${result.fileUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
             return;
        }
        
        // Lazy load
        setViewingFileId(result.id);
        try {
            const url = await db.getPrescriptionFile(result.id);
            if (url) {
                const win = window.open();
                win?.document.write(`<iframe src="${url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
            } else {
                alert("File preview not available.");
            }
        } catch(e) {
            alert("Error loading file.");
        } finally {
            setViewingFileId(null);
        }
    };


    return (
        <div className="bg-background min-h-screen pb-20">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                 <button onClick={() => setActivePage(Page.Home)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-2xl font-bold text-text-primary">My Prescriptions</h1>
            </header>
            
            <main className="p-4 space-y-6">
                {/* Upload Actions */}
                <section className="space-y-4">
                    <h2 className="text-xl font-bold text-text-primary">Add New Prescription</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/png, image/jpeg, application/pdf" />
                        <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center bg-primary-lighter text-primary p-4 rounded-lg space-y-2 hover:bg-primary-light transition-colors">
                            <UploadIcon className="w-8 h-8"/>
                            <span className="text-sm font-semibold">Upload File</span>
                        </button>

                        <input type="file" ref={cameraInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" capture="environment" />
                        <button onClick={() => cameraInputRef.current?.click()} className="flex flex-col items-center justify-center bg-primary-lighter text-primary p-4 rounded-lg space-y-2 hover:bg-primary-light transition-colors">
                            <CameraIcon className="w-8 h-8"/>
                            <span className="text-sm font-semibold">Take Photo</span>
                        </button>
                    </div>
                </section>

                {/* OCR Results Section */}
                <section>
                    {isProcessingOcr && (
                        <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                            <SparklesIcon className="w-10 h-10 text-primary mx-auto animate-pulse mb-3" />
                            <p className="font-semibold text-text-primary">Processing your document...</p>
                            <p className="text-sm text-text-secondary">AI is reading the details. This may take a moment.</p>
                        </div>
                    )}
                    {ocrError && (
                        <div className="bg-red-50 p-4 rounded-lg text-red-700">
                            <p className="font-semibold">Processing Error</p>
                            <p className="text-sm">{ocrError}</p>
                        </div>
                    )}
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-3 space-y-2 md:space-y-0">
                            <h3 className="text-lg font-bold text-text-primary">Extracted Medication History</h3>
                             <div className="flex items-center space-x-1 overflow-x-auto pb-1 scrollbar-hide">
                                {(['all', 'Active', 'Pending', 'Expired'] as const).map(status => {
                                    const count = status === 'all' ? ocrResults.length : statusCounts[status];
                                    const statusColors = {
                                        'Active': 'bg-green-100 text-green-800',
                                        'Pending': 'bg-yellow-100 text-yellow-800',
                                        'Expired': 'bg-red-100 text-red-800',
                                        'all': 'bg-gray-100 text-text-secondary'
                                    };
                                    return (
                                        <button
                                            key={status}
                                            onClick={() => setActiveFilter(status)}
                                            className={`capitalize px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap transition-colors ${activeFilter === status ? 'bg-primary text-white' : statusColors[status]}`}
                                        >
                                            {status} ({count})
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="space-y-4">
                            {filteredResults.length > 0 ? (
                                filteredResults.map((result, index) => (
                                    <div key={result.id} className="border-t pt-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <p className="text-sm font-semibold text-text-primary truncate" title={result.fileName}>
                                                <FileIcon className="w-4 h-4 inline-block mr-2" />
                                                {result.fileName}
                                            </p>
                                            <div className="flex items-center space-x-3 flex-shrink-0 ml-4">
                                                <a onClick={() => handleView(result)} title="View Prescription" className="text-primary hover:text-primary-dark cursor-pointer">
                                                    {viewingFileId === result.id ? <span className="animate-spin">⌛</span> : <EyeIcon className="w-5 h-5"/>}
                                                </a>
                                                <a 
                                                    onClick={async () => {
                                                        if (result.fileUrl) {
                                                            const link = document.createElement('a');
                                                            link.href = result.fileUrl;
                                                            link.download = result.fileName;
                                                            link.click();
                                                        } else {
                                                            const url = await db.getPrescriptionFile(result.id);
                                                            if (url) {
                                                                const link = document.createElement('a');
                                                                link.href = url;
                                                                link.download = result.fileName;
                                                                link.click();
                                                            } else {
                                                                alert("File not found");
                                                            }
                                                        }
                                                    }}
                                                    title="Download Prescription" 
                                                    className="text-primary hover:text-primary-dark cursor-pointer"
                                                >
                                                    <DownloadIcon className="w-5 h-5"/>
                                                </a>
                                                <button onClick={() => handleDeleteResult(result.id)} className="text-accent hover:opacity-75" title="Delete Result">
                                                    <TrashIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                        <PrescriptionResultTable jsonResult={result.json} createdAt={result.createdAt} />
                                    </div>
                                ))
                            ) : (
                                <div className="pt-2">
                                    <p className="text-center text-sm text-gray-400 py-4">No prescriptions found.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    )
}

export default PrescriptionsScreen;
