
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Page, Vitals, SymptomLog, PatientProfile, JourneyEvent, Severity, JourneyEventStatus, LabTestRow, EGFRLog, UACRLog, UrineProteinLog, UrineProteinValue, DailyMetric, OcrResult } from '../types';
import { ChevronLeftIcon, BellIcon, UserIcon, CalendarIcon, TrackVitalsIcon, CheckCircleIcon, ClockIcon, XCircleIcon, UsersIcon, XIcon, SearchIcon, ReportsIcon, FileIcon, EyeIcon, DownloadIcon, PrescriptionIcon, DietChartIcon } from '../components/icons';
import * as db from '../services/dbService';
import { generateJourneyPlan } from '../services/journeyService';
import SendReminderModal from '../components/SendReminderModal';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import WeeklyAdjuster from '../components/WeeklyAdjuster';

interface PatientDetailScreenProps {
  patientId: string;
  setNursePage: (page: Page) => void;
}

type PatientDetailTab = 'Profile' | 'Journey' | 'Logs' | 'Reports' | 'Prescriptions' | 'Care Team' | 'Diet Plan';

const PatientDetailScreen: React.FC<PatientDetailScreenProps> = ({ patientId, setNursePage }) => {
    const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
    const [patientVitals, setPatientVitals] = useState<Vitals>({ bp: [], weight: [], glucose: [] });
    const [patientSymptoms, setPatientSymptoms] = useState<SymptomLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<PatientDetailTab>('Profile');
    const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
    const [currentUserRole, setCurrentUserRole] = useState<string>('nurse');
    
    const [isNurseOrAdmin, setIsNurseOrAdmin] = useState(false);

    useEffect(() => {
        supabase.auth.getUser().then(async ({ data: { user } }) => {
            if(user) {
                const { data } = await supabase.from('profiles').select('role').eq('user_id', user.id).single();
                const role = data?.role || 'nurse';
                setCurrentUserRole(role);
                setIsNurseOrAdmin(role === 'nurse' || role === 'admin');
            }
        });
    }, []);

    const fetchAllPatientData = useCallback(async () => {
        if (!patientId) return;
        setIsLoading(true);
        setError(null);
        try {
            const [profile, vitals, symptoms] = await Promise.all([
                db.getPatientProfile(patientId),
                db.getPatientVitals(patientId),
                db.getPatientSymptoms(patientId)
            ]);
            
            setPatientProfile(profile);
            setPatientVitals(vitals);
            setPatientSymptoms(symptoms);
        } catch (err: any) {
            console.error("Error fetching patient data:", err);
            setError("Could not load patient data. Please check permissions.");
        } finally {
            setIsLoading(false);
        }
    }, [patientId]);

    useEffect(() => {
        fetchAllPatientData();
    }, [fetchAllPatientData]);

    const renderTabContent = () => {
        if (isLoading) return <p className="p-4 text-center text-text-secondary">Loading patient data...</p>;
        if (error) return <p className="p-4 text-center text-accent bg-red-50">{error}</p>;
        if (!patientProfile) return <p className="p-4 text-center text-text-secondary">No patient data found.</p>;

        switch(activeTab) {
            case 'Profile':
                return <PatientProfileTab profile={patientProfile} />;
            case 'Journey':
                return <PatientJourneyTab profile={patientProfile} />;
            case 'Logs':
                return <PatientLogsTab 
                            patientId={patientId} 
                            vitals={patientVitals} 
                            symptoms={patientSymptoms} 
                            viewerRole={currentUserRole} 
                       />;
            case 'Reports':
                return <PatientReportsTab patientId={patientId} />;
            case 'Prescriptions':
                return <PatientPrescriptionsTab patientId={patientId} />;
            case 'Care Team':
                return <PatientCareTeamTab profile={patientProfile} onUpdate={fetchAllPatientData} />;
            case 'Diet Plan':
                return <PatientDietPlanTab patientId={patientId} />;
            default:
                return null;
        }
    };

    return (
        <>
            <div className="bg-background min-h-screen">
                <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex justify-between items-center">
                    <div className="flex items-center">
                        <button onClick={() => setNursePage(Page.NurseDashboard)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                            <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-text-primary">{patientProfile?.full_name || 'Loading...'}</h1>
                            <p className="text-sm text-text-secondary">Patient Details</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsReminderModalOpen(true)}
                        className="flex items-center space-x-2 bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors"
                    >
                        <BellIcon className="w-4 h-4" />
                        <span>Send Reminder</span>
                    </button>
                </header>

                <main className="p-4">
                    <div className="mb-4 border-b border-gray-200 overflow-x-auto">
                        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                            {(['Profile', 'Journey', 'Logs', 'Reports', 'Prescriptions', 'Diet Plan', ...(isNurseOrAdmin ? ['Care Team'] : [])] as PatientDetailTab[]).map((tab) => (
                                <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`${ activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-primary' } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                                >
                                {tab === 'Profile' && <UserIcon className="w-5 h-5"/>}
                                {tab === 'Journey' && <CalendarIcon className="w-5 h-5"/>}
                                {tab === 'Logs' && <TrackVitalsIcon className="w-5 h-5"/>}
                                {tab === 'Reports' && <ReportsIcon className="w-5 h-5"/>}
                                {tab === 'Prescriptions' && <PrescriptionIcon className="w-5 h-5"/>}
                                {tab === 'Care Team' && <UsersIcon className="w-5 h-5"/>}
                                {tab === 'Diet Plan' && <DietChartIcon className="w-5 h-5"/>}
                                <span>{tab}</span>
                                </button>
                            ))}
                        </nav>
                    </div>

                    {renderTabContent()}
                </main>
            </div>
            {isReminderModalOpen && patientProfile && (
                <SendReminderModal
                    patient={patientProfile}
                    onClose={() => setIsReminderModalOpen(false)}
                />
            )}
        </>
    );
};

// --- Tab Components ---

const PatientProfileTab: React.FC<{ profile: PatientProfile }> = ({ profile }) => {
    const calculateAge = (dob: string) => {
      if (!dob) return 'N/A';
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
      }
      return age;
  };
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-bold text-text-primary mb-4">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
                <InfoItem label="Full Name" value={profile.full_name} />
                <InfoItem label="Age" value={calculateAge(profile.dob).toString()} />
                <InfoItem label="Date of Birth" value={profile.dob ? new Date(profile.dob).toLocaleDateString('en-GB') : 'N/A'} />
                <InfoItem label="Location" value={profile.location || 'N/A'} />
                <InfoItem label="CKD Stage" value={profile.ckd_stage ? `Stage ${profile.ckd_stage}` : 'N/A'} />
            </div>
        </div>
    );
};

const PatientDietPlanTab: React.FC<{ patientId: string }> = ({ patientId }) => {
    const [dietPlanData, setDietPlanData] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await db.getLatestDietPlan(patientId);
                if (data && data.plan_data) {
                    setDietPlanData(data.plan_data);
                }
            } catch (e) {
                console.error("Failed to load diet plan", e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [patientId]);

    if (loading) return <p className="text-center p-4">Loading diet plan...</p>;
    
    if (!dietPlanData) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                <DietChartIcon className="w-12 h-12 text-gray-300 mx-auto mb-3"/>
                <p className="text-gray-500">No diet plan generated yet.</p>
                <p className="text-xs text-text-secondary mt-1">The patient needs to generate and save a plan from their app.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-text-primary">Current Weekly Diet Plan</h3>
                </div>
                <WeeklyAdjuster 
                    plan={dietPlanData.plan}
                    caps={dietPlanData.caps}
                    targets={dietPlanData.targets}
                    readOnly={true}
                />
            </div>
        </div>
    );
};

const PatientReportsTab: React.FC<{ patientId: string }> = ({ patientId }) => {
    const [reports, setReports] = useState<LabTestRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewingFileId, setViewingFileId] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            const data = await db.getLabHistory(patientId);
            setReports(data);
            setLoading(false);
        };
        load();
    }, [patientId]);

    const handleView = async (row: LabTestRow) => {
        if (row.fileUrl) {
            const win = window.open();
            if (win) {
                win.document.write(`<iframe src="${row.fileUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
            }
        } else if (row.reportId) {
            // Lazy load
            setViewingFileId(row.id || row.reportId);
            try {
                const url = await db.getLabReportFile(row.reportId);
                if (url) {
                    const win = window.open();
                    if (win) {
                        win.document.write(`<iframe src="${url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                    }
                } else {
                    alert("File not found.");
                }
            } catch(e) {
                alert("Error opening file.");
            } finally {
                setViewingFileId(null);
            }
        }
    };

    if (loading) return <p>Loading reports...</p>;

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-bold text-text-primary mb-4">Uploaded Reports History</h3>
            <div className="overflow-x-auto w-full rounded-lg border border-gray-200">
                <table className="min-w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 whitespace-nowrap">
                        <tr>
                            <th className="px-4 py-3 min-w-[100px]">Date</th>
                            <th className="px-4 py-3 min-w-[150px]">File Name</th>
                            <th className="px-4 py-3 min-w-[150px]">Test Name</th>
                            <th className="px-4 py-3 min-w-[80px]">Value</th>
                            <th className="px-4 py-3 min-w-[80px]">Flag</th>
                            <th className="px-4 py-3 min-w-[100px] text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {reports.length === 0 ? (
                            <tr className="bg-white">
                                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                                    No reports uploaded by this patient.
                                </td>
                            </tr>
                        ) : (
                            reports.map((row, index) => (
                                <tr key={index} className="bg-white hover:bg-gray-50">
                                    <td className="px-4 py-3 whitespace-nowrap">{row.date ? new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }) : '-'}</td>
                                    <td className="px-4 py-3 truncate max-w-[150px]" title={row.fileName}>{row.fileName || (row.source === 'Manual' ? 'Manual Entry' : '-')}</td>
                                    <td className="px-4 py-3 truncate max-w-[150px]" title={row.testName}>{row.testName || '-'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{row.value || '-'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {row.flag === 'H' && <span className="text-[10px] font-bold text-red-600 bg-red-100 px-1.5 py-0.5 rounded">High</span>}
                                        {row.flag === 'L' && <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">Low</span>}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        {row.source === 'Upload' && (
                                            <div className="flex justify-end space-x-2">
                                                <button onClick={() => handleView(row)} className="text-primary hover:text-primary-dark" title="View">
                                                    {viewingFileId === (row.id || row.reportId) ? <span className="animate-spin">⌛</span> : <EyeIcon className="w-4 h-4" />}
                                                </button>
                                                <a 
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
                                                    className="text-primary hover:text-primary-dark cursor-pointer" 
                                                    title="Download"
                                                >
                                                    <DownloadIcon className="w-4 h-4" />
                                                </a>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const PatientPrescriptionsTab: React.FC<{ patientId: string }> = ({ patientId }) => {
    const [prescriptions, setPrescriptions] = useState<OcrResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewingFileId, setViewingFileId] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            const data = await db.getPrescriptionHistory(patientId);
            setPrescriptions(data);
            setLoading(false);
        };
        load();
    }, [patientId]);

    const handleView = async (pres: OcrResult) => {
        if (pres.fileUrl) {
            const win = window.open();
            win?.document.write(`<iframe src="${pres.fileUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
            return;
        }
        
        // Lazy load
        setViewingFileId(pres.id);
        try {
            const url = await db.getPrescriptionFile(pres.id);
            if (url) {
                const win = window.open();
                win?.document.write(`<iframe src="${url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
            } else {
                alert("File not available.");
            }
        } catch(e) {
            alert("Error opening file.");
        } finally {
            setViewingFileId(null);
        }
    };

    if (loading) return <p>Loading prescriptions...</p>;

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-bold text-text-primary mb-4">Uploaded Prescriptions</h3>
            <div className="space-y-4">
                {prescriptions.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">No prescriptions uploaded.</p>
                ) : (
                    prescriptions.map(pres => (
                        <div key={pres.id} className="border rounded-lg p-3 bg-gray-50">
                            <div className="flex justify-between items-center mb-3">
                                <div>
                                    <p className="text-sm font-bold text-text-primary flex items-center">
                                        <FileIcon className="w-4 h-4 mr-2"/>
                                        {pres.fileName}
                                    </p>
                                    {pres.json?.encounters?.[0] && (
                                        <p className="text-xs text-text-secondary ml-6">
                                            {pres.json.encounters[0].encounter_date ? new Date(pres.json.encounters[0].encounter_date).toLocaleDateString() : 'No date'} • {pres.json.encounters[0].doctor_name || 'Unknown Doctor'}
                                        </p>
                                    )}
                                </div>
                                <div className="flex space-x-2">
                                    <button onClick={() => handleView(pres)} className="text-primary hover:text-primary-dark" title="View">
                                        {viewingFileId === pres.id ? <span className="animate-spin">⌛</span> : <EyeIcon className="w-5 h-5"/>}
                                    </button>
                                    <a 
                                        onClick={async () => {
                                            if (pres.fileUrl) {
                                                const link = document.createElement('a');
                                                link.href = pres.fileUrl;
                                                link.download = pres.fileName;
                                                link.click();
                                            } else {
                                                const url = await db.getPrescriptionFile(pres.id);
                                                if (url) {
                                                    const link = document.createElement('a');
                                                    link.href = url;
                                                    link.download = pres.fileName;
                                                    link.click();
                                                }
                                            }
                                        }}
                                        className="text-primary hover:text-primary-dark cursor-pointer" 
                                        title="Download"
                                    >
                                        <DownloadIcon className="w-5 h-5"/>
                                    </a>
                                </div>
                            </div>
                            {/* Medicines Table */}
                            {pres.json?.encounters?.[0]?.medications && (
                                <div className="overflow-x-auto w-full bg-white rounded border">
                                    <table className="min-w-full text-xs text-left">
                                        <thead className="bg-gray-100 uppercase text-gray-600 whitespace-nowrap">
                                            <tr>
                                                <th className="px-3 py-2 min-w-[120px]">Drug</th>
                                                <th className="px-3 py-2 min-w-[80px]">Dosage</th>
                                                <th className="px-3 py-2 min-w-[80px]">Freq</th>
                                                <th className="px-3 py-2 min-w-[150px]">Instructions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {pres.json.encounters[0].medications.map((med, i) => (
                                                <tr key={i}>
                                                    <td className="px-3 py-2 font-medium break-words">{med.drug_name}</td>
                                                    <td className="px-3 py-2 whitespace-nowrap">{med.strength_value ? `${med.strength_value} ${med.strength_unit}` : '-'}</td>
                                                    <td className="px-3 py-2 whitespace-nowrap">{med.frequency_raw || '-'}</td>
                                                    <td className="px-3 py-2 text-gray-500 break-words">{med.instructions || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const PatientCareTeamTab: React.FC<{ profile: PatientProfile, onUpdate: () => void }> = ({ profile, onUpdate }) => {
    const [team, setTeam] = useState<any[]>([]);
    const [isAssigning, setIsAssigning] = useState<string | null>(null); // 'doctor' | 'physiotherapist' | 'psychologist' | 'dietitian' | null
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const loadTeam = async () => {
            const details = await db.getCareTeamDetails(profile);
            setTeam(details);
        };
        loadTeam();
    }, [profile]);

    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.length > 2 && isAssigning) {
            const results = await db.searchProfessionals(isAssigning as any, query);
            setSearchResults(results || []);
        } else {
            setSearchResults([]);
        }
    };

    const handleAssign = async (professionalId: string) => {
        if (!isAssigning) return;
        try {
            await db.updateCareTeamMember(profile.user_id, professionalId, isAssigning as any);
            setIsAssigning(null);
            setSearchQuery('');
            setSearchResults([]);
            onUpdate(); // Refresh parent data
        } catch (e) {
            alert("Failed to assign professional.");
        }
    };

    const handleRemove = async (type: 'doctor' | 'physiotherapist' | 'psychologist' | 'dietitian') => {
        if (window.confirm(`Remove assigned ${type}?`)) {
            try {
                await db.updateCareTeamMember(profile.user_id, null, type);
                onUpdate();
            } catch (e) {
                alert("Failed to remove.");
            }
        }
    };

    const getAssignedMember = (role: string) => team.find(m => m.role === role);

    const CareTeamCard = ({ role, label }: { role: 'doctor' | 'physiotherapist' | 'psychologist' | 'dietitian', label: string }) => {
        const member = getAssignedMember(role);
        return (
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border">
                <div>
                    <p className="text-xs text-text-secondary font-semibold uppercase">{label}</p>
                    {member ? (
                        <p className="font-bold text-text-primary">{member.full_name}</p>
                    ) : (
                        <p className="text-sm text-gray-400 italic">Not assigned</p>
                    )}
                </div>
                <div>
                    {member ? (
                        <button onClick={() => handleRemove(role)} className="text-xs text-red-600 hover:underline">Remove</button>
                    ) : (
                        <button onClick={() => { setIsAssigning(role); setSearchQuery(''); setSearchResults([]); }} className="text-xs bg-primary text-white px-3 py-1 rounded hover:bg-primary-dark">Assign</button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-text-primary">Assigned Care Team</h3>
                <CareTeamCard role="doctor" label="Primary Doctor" />
                <CareTeamCard role="dietitian" label="Dietitian" />
                <CareTeamCard role="physiotherapist" label="Physiotherapist" />
                <CareTeamCard role="psychologist" label="Psychologist" />
            </div>

            {isAssigning && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg">Assign {isAssigning.charAt(0).toUpperCase() + isAssigning.slice(1)}</h3>
                            <button onClick={() => setIsAssigning(null)}><XIcon className="w-6 h-6 text-gray-400"/></button>
                        </div>
                        <div className="relative mb-4">
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Search by name..." 
                                value={searchQuery}
                                onChange={e => handleSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border rounded-full"
                                autoFocus
                            />
                        </div>
                        <div className="max-h-60 overflow-y-auto space-y-2">
                            {searchResults.map(res => (
                                <div key={res.user_id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded cursor-pointer border-b">
                                    <p className="font-medium">{res.full_name} <span className="text-xs text-gray-500">({res.code})</span></p>
                                    <button onClick={() => handleAssign(res.user_id)} className="text-xs bg-primary text-white px-2 py-1 rounded">Select</button>
                                </div>
                            ))}
                            {searchQuery.length > 2 && searchResults.length === 0 && (
                                <p className="text-center text-sm text-gray-500">No professionals found.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const InfoItem: React.FC<{label: string, value: string}> = ({label, value}) => (
    <div>
        <p className="text-xs text-text-secondary">{label}</p>
        <p className="font-semibold text-text-primary">{value}</p>
    </div>
);

const statusInfo: Record<JourneyEventStatus, { icon: React.ReactElement; textClass: string; }> = {
    'Pending': { icon: <ClockIcon className="w-4 h-4 text-yellow-500" />, textClass: 'text-yellow-600' },
    'Completed': { icon: <CheckCircleIcon className="w-4 h-4 text-green-500" />, textClass: 'text-green-600' },
    'Missed': { icon: <XCircleIcon className="w-4 h-4 text-red-500" />, textClass: 'text-red-600' },
};

interface JourneyEventWithData extends JourneyEvent {
    loggedValue?: string;
}

const PatientJourneyTab: React.FC<{ profile: PatientProfile }> = ({ profile }) => {
    const [journey, setJourney] = useState<JourneyEventWithData[] | null>(null);

    useEffect(() => {
        const fetchJourneyData = async () => {
             // This is a simplified fetch; a real app would get program duration from DB
            const programDuration = 12; // Assume 12 months for now
            if (profile.ckd_stage) {
                const events = generateJourneyPlan(profile.ckd_stage as '1'|'2'|'3'|'4', programDuration as 12);
                
                // Fetch progress from DB for this patient (manual overrides like Nurse Check-ins)
                const progress = await db.getPatientJourneyProgress(profile.user_id);
                
                // Fetch actual logs to verify data-driven completion
                const onboardingDateStr = (profile as any).onboarding_date || new Date().toISOString(); 
                const onboardingDate = new Date(onboardingDateStr);
                const programEndDate = new Date(onboardingDate);
                programEndDate.setDate(onboardingDate.getDate() + (12 * 30));
                
                const allLogs = await db.getLogsForDateRange(profile.user_id, onboardingDateStr, programEndDate.toISOString());

                const mergedEvents = events.map(event => {
                     const eventDate = new Date(onboardingDate);
                     eventDate.setDate(onboardingDate.getDate() + event.day);
                     const eventDateStr = eventDate.toISOString().split('T')[0];
                     
                     let status: JourneyEventStatus = 'Pending';
                     let loggedValue: string | undefined = undefined;

                     // 1. Data-driven checks (Strict)
                     if (event.title.toLowerCase().includes('blood pressure')) {
                         const bpLog = allLogs.bp.find(l => l.timestamp.startsWith(eventDateStr));
                         if (bpLog && bpLog.systolic > 0 && bpLog.diastolic > 0) {
                             status = 'Completed';
                             loggedValue = `${bpLog.systolic}/${bpLog.diastolic} mmHg`;
                         }
                    } else if (event.title.toLowerCase().includes('glucose')) {
                        const glucLog = allLogs.glucose.find(l => l.timestamp.startsWith(eventDateStr));
                        if (glucLog && glucLog.level > 0) {
                             status = 'Completed';
                             loggedValue = `${glucLog.level} mg/dL`;
                        }
                    } else if (event.type === 'Doctor') {
                        const appt = allLogs.appointments.find(a => a.startTime.startsWith(eventDateStr));
                        if (appt) {
                            status = 'Completed';
                            loggedValue = 'Booked';
                        }
                    } 

                    // 2. Check explicit DB status (e.g. for manual nurse overrides or Nurse Check-ins)
                     if (progress[event.id]) {
                         status = progress[event.id];
                    }
                    
                    return { ...event, status, loggedValue };
                });

                setJourney(mergedEvents);
            }
        };
        fetchJourneyData();
    }, [profile]);
    
    const handleMarkCheckInComplete = async (event: JourneyEvent) => {
        if (window.confirm(`Mark "${event.title}" as completed for this patient?`)) {
            await db.updatePatientJourneyStatus(profile.user_id, event.id, 'Completed');
            // Optimistic update
            setJourney(prev => prev ? prev.map(e => e.id === event.id ? { ...e, status: 'Completed' } : e) : null);
        }
    };

    if (!journey) {
        return <p>Could not generate a journey plan for this patient.</p>;
    }

    return (
        <div className="space-y-3">
            {journey.map(event => (
                 <div key={event.id} className="bg-white p-3 rounded-lg shadow-sm flex flex-col space-y-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-bold text-sm">Day {event.day}: {event.title}</p>
                            <p className="text-xs text-text-secondary">{event.description}</p>
                        </div>
                        <div className="flex flex-col items-end">
                            <div className={`flex items-center space-x-1 text-xs font-semibold ${statusInfo[event.status].textClass}`}>
                                {statusInfo[event.status].icon}
                                <span>{event.status}</span>
                            </div>
                             {event.status === 'Completed' && event.loggedValue && (
                                <span className="text-xs font-bold text-text-primary mt-1 bg-gray-100 px-2 py-0.5 rounded">
                                    {event.loggedValue}
                                </span>
                            )}
                        </div>
                    </div>
                    
                    {/* Nurse Action Button for Check-ins */}
                    {event.title.includes('Nurse Check-in') && event.status !== 'Completed' && (
                        <div className="flex justify-end pt-2 border-t">
                            <button 
                                onClick={() => handleMarkCheckInComplete(event)}
                                className="text-xs bg-green-600 text-white font-bold py-1 px-3 rounded hover:bg-green-700 transition-colors"
                            >
                                Mark Check-In Completed
                            </button>
                        </div>
                    )}
                 </div>
            ))}
        </div>
    );
}

const ChartContainer: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm">
        <h3 className="font-bold text-text-primary mb-4">{title}</h3>
        <div style={{ width: '100%', height: 200 }}>
            {children}
        </div>
    </div>
);

const SEVERITY_MAP: Record<Severity, { label: string, color: string }> = {
    [Severity.None]: { label: 'None', color: 'bg-green-100 text-green-800' },
    [Severity.Mild]: { label: 'Mild', color: 'bg-yellow-100 text-yellow-800' },
    [Severity.Moderate]: { label: 'Mod', color: 'bg-orange-100 text-orange-800' },
    [Severity.Severe]: { label: 'Sev', color: 'bg-red-100 text-red-800' },
};

const SYMPTOM_KEYS: (keyof Omit<SymptomLog, 'id' | 'date' | 'user_id'|'created_at'>)[] = ['swelling', 'fatigue', 'shortnessOfBreath', 'nausea', 'lossOfAppetite'];

const PatientLogsTab: React.FC<{ patientId: string, vitals: Vitals, symptoms: SymptomLog[], viewerRole: string }> = ({ patientId, vitals, symptoms, viewerRole }) => {
    const [labTrends, setLabTrends] = useState({ egfr: [] as EGFRLog[], uacr: [] as UACRLog[], urineProtein: [] as UrineProteinLog[] });
    const [fitnessMetrics, setFitnessMetrics] = useState<DailyMetric[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExtraData = async () => {
            const today = new Date();
            const pastDate = new Date();
            pastDate.setDate(today.getDate() - 90);
            
            const [labs, metrics] = await Promise.all([
                db.getLabTrends(patientId),
                db.getDailyMetrics(pastDate.toISOString(), today.toISOString(), patientId)
            ]);
            setLabTrends(labs);
            setFitnessMetrics(metrics);
            setLoading(false);
        };
        fetchExtraData();
    }, [patientId]);

    const formatChartDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    // Data Prep
    const bpData = vitals.bp.map(log => ({ name: formatChartDate(log.timestamp), Systolic: log.systolic, Diastolic: log.diastolic })).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    const weightData = vitals.weight.map(log => ({ name: formatChartDate(log.timestamp), Weight: log.weight })).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    const glucoseData = vitals.glucose.map(log => ({ name: formatChartDate(log.timestamp), Glucose: log.level })).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    
    const egfrData = labTrends.egfr.map(d => ({ name: formatChartDate(d.timestamp), value: d.value })).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    const uacrData = labTrends.uacr.map(d => ({ name: formatChartDate(d.timestamp), value: d.value })).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    
    const moveData = fitnessMetrics.map(m => ({ name: formatChartDate(m.date), value: m.active_minutes || 0 })).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    
    const relaxData = fitnessMetrics.map(m => {
        // Prioritize exact seconds converted to float minutes for better granularity, fallback to minutes
        let val = 0;
        if (m.relax_seconds) val = Number((m.relax_seconds / 60).toFixed(2));
        else if (m.relax_minutes) val = m.relax_minutes;
        
        return { name: formatChartDate(m.date), value: val };
    }).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());

    // --- Chart Components ---
    const BpChart = () => (
        <ChartContainer title="Blood Pressure (mmHg)">
            <ResponsiveContainer>
                <LineChart data={bpData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="Systolic" stroke="#00C49F" dot={false} />
                    <Line type="monotone" dataKey="Diastolic" stroke="#8884d8" dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );

    const GlucoseChart = () => (
        <ChartContainer title="Glucose (mg/dL)">
            <ResponsiveContainer>
                <LineChart data={glucoseData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="Glucose" stroke="#FF8042" dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );

    const WeightChart = () => (
        <ChartContainer title="Weight (kg)">
            <ResponsiveContainer>
                <LineChart data={weightData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="Weight" stroke="#0088FE" dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );

    const EgfrChart = () => (
        <ChartContainer title="eGFR (mL/min)">
            <ResponsiveContainer>
                <LineChart data={egfrData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 120]} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#8884d8" dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );

    const UacrChart = () => (
        <ChartContainer title="uACR (mg/g)">
            <ResponsiveContainer>
                <LineChart data={uacrData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 'dataMax + 20']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#ffc658" dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );

    const FitnessChart = () => (
        <ChartContainer title="Activity (min)">
            <ResponsiveContainer>
                <LineChart data={moveData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 'dataMax + 10']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#0B6792" dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );

    const MeditationChart = () => (
        <ChartContainer title="Meditation (min)">
            <ResponsiveContainer>
                <LineChart data={relaxData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 'dataMax + 2']} tick={{ fontSize: 10 }} allowDecimals={true} />
                    <Tooltip formatter={(val: number) => [val.toFixed(1) + ' min', 'Meditation']} />
                    <Line type="monotone" dataKey="value" stroke="#D36B5F" dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );

    // Logic to determine chart order based on role
    const getOrderedCharts = () => {
        const charts = [];
        switch (viewerRole) {
            case 'psychologist':
                charts.push(<MeditationChart key="med" />);
                charts.push(<BpChart key="bp" />); // Stress affects BP
                charts.push(<FitnessChart key="fit" />);
                charts.push(<WeightChart key="wt" />);
                break;
            case 'physiotherapist':
                charts.push(<FitnessChart key="fit" />);
                charts.push(<WeightChart key="wt" />);
                charts.push(<BpChart key="bp" />);
                break;
            case 'dietitian':
                charts.push(<GlucoseChart key="gl" />);
                charts.push(<WeightChart key="wt" />);
                charts.push(<BpChart key="bp" />); // Salt intake
                charts.push(<EgfrChart key="egfr" />);
                charts.push(<UacrChart key="uacr" />);
                break;
            case 'doctor':
            case 'nurse':
            case 'admin':
            default:
                // Medical priority
                charts.push(<BpChart key="bp" />);
                charts.push(<GlucoseChart key="gl" />);
                charts.push(<EgfrChart key="egfr" />);
                charts.push(<UacrChart key="uacr" />);
                charts.push(<WeightChart key="wt" />);
                charts.push(<FitnessChart key="fit" />);
                charts.push(<MeditationChart key="med" />); // Added here so doctors/nurses see it
                break;
        }
        return charts;
    };

    if (loading) return <p>Loading trends...</p>;

    return (
        <div className="space-y-4">
            {getOrderedCharts()}
            
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-bold text-text-primary mb-2">Symptom History</h3>
                 <div className="overflow-x-auto w-full">
                    <table className="min-w-full text-sm text-left">
                        <thead className="text-xs text-text-secondary uppercase whitespace-nowrap bg-gray-50">
                            <tr>
                                <th className="py-3 px-3">Date</th>
                                {SYMPTOM_KEYS.map(key => <th key={key} className="py-3 px-2 text-center text-xs">{key.replace(/([A-Z])/g, ' $1').split(' ')[0]}</th>)}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {symptoms.slice(0, 14).map(log => (
                                <tr key={log.id}>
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
            </div>
        </div>
    );
}

export default PatientDetailScreen;
