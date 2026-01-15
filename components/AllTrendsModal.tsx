
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as db from '../services/dbService';
import { toLocalISOString } from '../utils/dateUtils';
import { XIcon } from './icons';
import { Vitals, BloodPressureLog, GlucoseLog, WeightLog, EGFRLog, UACRLog, UrineProteinLog, UrineProteinValue, DailyMetric } from '../types';

const formatChartDate = (dateString: string) => {
  const date = new Date(dateString);
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() + userTimezoneOffset).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const ChartContainer: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm">
        <h3 className="font-bold text-text-primary mb-4">{title}</h3>
        <div style={{ width: '100%', height: 200 }}>
            {children}
        </div>
    </div>
);

// FIX: Added variants to resolve framer-motion prop type errors
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: { scale: 0.9, y: 20 },
  visible: { scale: 1, y: 0 },
};

const AllTrendsModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const [vitals, setVitals] = useState<Vitals>({ bp: [], weight: [], glucose: [] });
    const [fitnessMetrics, setFitnessMetrics] = useState<DailyMetric[]>([]);
    const [labs, setLabs] = useState({ egfr: [] as EGFRLog[], uacr: [] as UACRLog[], urineProtein: [] as UrineProteinLog[] });

    useEffect(() => {
        const fetchData = async () => {
            if (isOpen) {
                const fetchedVitals = await db.getVitals();
                setVitals(fetchedVitals);
                const fetchedLabs = await db.getLabTrends();
                setLabs(fetchedLabs);
                
                const today = new Date();
                const pastDate = new Date();
                pastDate.setDate(today.getDate() - 90); // Fetch last 90 days for trends
                const metrics = await db.getDailyMetrics(toLocalISOString(pastDate), toLocalISOString(today));
                setFitnessMetrics(metrics);
            }
        };
        fetchData();
    }, [isOpen]);

    const sortedLogs = <T extends { timestamp: string }>(logs: T[] | null | undefined): T[] =>
        [...(logs || [])].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    const sortedMetrics = (metrics: DailyMetric[]): DailyMetric[] =>
        [...metrics].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const bpData = sortedLogs(vitals.bp).map((log: BloodPressureLog) => ({ name: formatChartDate(log.timestamp), Systolic: log.systolic, Diastolic: log.diastolic }));
    const weightData = sortedLogs(vitals.weight).map((log: WeightLog) => ({ name: formatChartDate(log.timestamp), Weight: log.weight }));
    const glucoseData = sortedLogs(vitals.glucose).map((log: GlucoseLog) => ({ name: formatChartDate(log.timestamp), Glucose: log.level, type: log.type }));

    const moveData = sortedMetrics(fitnessMetrics).map((m: DailyMetric) => ({ name: formatChartDate(m.date), value: m.active_minutes }));
    
    // Updated logic to match FitnessTracker: Prefer relax_seconds for precision
    const relaxData = sortedMetrics(fitnessMetrics).map((m: DailyMetric) => {
        let val = 0;
        if (m.relax_seconds) {
            val = Number((m.relax_seconds / 60).toFixed(2));
        } else if (m.relax_minutes) {
            val = m.relax_minutes;
        }
        return { name: formatChartDate(m.date), value: val };
    });

    const egfrData = sortedLogs(labs.egfr).map((d: EGFRLog) => ({ ...d, name: formatChartDate(d.timestamp) }));
    const uacrData = sortedLogs(labs.uacr).map((d: UACRLog) => ({ ...d, name: formatChartDate(d.timestamp) }));
    
    const URINE_PROTEIN_MAP: Record<UrineProteinValue, number> = { 'Negative': 0, 'Trace': 1, '+': 2, '++': 3, '+++': 4, '++++': 5 };
    const URINE_PROTEIN_LABELS = Object.keys(URINE_PROTEIN_MAP);
    const urineProteinData = sortedLogs(labs.urineProtein).map((d: UrineProteinLog) => ({ ...d, name: formatChartDate(d.timestamp), value: URINE_PROTEIN_MAP[d.value] }));
    
    const GLUCOSE_TYPE_COLORS = { 'Fasting': '#0088FE', 'Pre-meal': '#FFBB28', 'Post-Meal': '#FF8042', 'Random': '#00C49F' };
    const CustomizedGlucoseDot: React.FC<any> = ({ cx, cy, payload }) => {
        const color = GLUCOSE_TYPE_COLORS[payload.type as keyof typeof GLUCOSE_TYPE_COLORS] || '#ccc';
        return <circle cx={cx} cy={cy} r={4} stroke={color} strokeWidth={2} fill="#fff" />;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    // FIX: Replaced direct props with variants
                    {...{
                        variants: backdropVariants,
                        initial: "hidden",
                        animate: "visible",
                        exit: "hidden",
                        className: "fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4",
                        onClick: onClose
                    } as any}
                >
                    <motion.div
                        // FIX: Replaced direct props with variants
                        {...{
                            variants: modalVariants,
                            initial: "hidden",
                            animate: "visible",
                            exit: "hidden",
                            className: "bg-background rounded-lg shadow-xl w-full max-w-2xl h-[90vh] grid grid-rows-[auto,1fr,auto]",
                            onClick: (e: React.MouseEvent) => e.stopPropagation()
                        } as any}
                    >
                        <header className="flex justify-between items-center p-4 border-b bg-white rounded-t-lg">
                            <h2 className="text-xl font-bold text-text-primary">All Health Trends</h2>
                            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
                                <XIcon className="w-6 h-6 text-text-secondary" />
                            </button>
                        </header>
                        
                        <main className="p-4 overflow-y-auto space-y-4">
                            <h3 className="text-lg font-bold text-text-primary">Vitals</h3>
                            <ChartContainer title="Blood Pressure (mmHg)">
                                <ResponsiveContainer>
                                    <LineChart data={bpData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fontSize: 10 }} />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="Systolic" stroke="#00C49F" strokeWidth={2} dot={false} />
                                        <Line type="monotone" dataKey="Diastolic" stroke="#8884d8" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                             <ChartContainer title="Weight (kg)">
                                <ResponsiveContainer>
                                    <LineChart data={weightData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 10 }}/>
                                        <Tooltip />
                                        <Line type="monotone" dataKey="Weight" name="Weight (kg)" stroke="#0088FE" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                            <ChartContainer title="Blood Glucose (mg/dL)">
                                <ResponsiveContainer>
                                    <LineChart data={glucoseData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fontSize: 10 }}/>
                                        <Tooltip />
                                        <Line type="monotone" dataKey="Glucose" name="Glucose (mg/dL)" stroke="#d1d5db" strokeWidth={2} dot={<CustomizedGlucoseDot />} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>

                            <h3 className="text-lg font-bold text-text-primary mt-6">Fitness</h3>
                             <ChartContainer title="Move Time (minutes)">
                                <ResponsiveContainer>
                                    <LineChart data={moveData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis domain={[0, 'dataMax + 10']} tick={{ fontSize: 10 }} />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="value" name="Minutes" stroke="#0B6792" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                             <ChartContainer title="Meditation (minutes)">
                                <ResponsiveContainer>
                                    <LineChart data={relaxData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis domain={[0, 'dataMax + 2']} tick={{ fontSize: 10 }} allowDecimals={true} />
                                        <Tooltip formatter={(val: number) => [val.toFixed(1) + ' min', 'Meditation']} />
                                        <Line type="monotone" dataKey="value" name="Minutes" stroke="#D36B5F" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>

                             <h3 className="text-lg font-bold text-text-primary mt-6">Lab Results</h3>
                            <ChartContainer title="eGFR (mL/min/1.73m²)">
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
                            <ChartContainer title="Urine Protein (CUE)">
                                <ResponsiveContainer>
                                    <LineChart data={urineProteinData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis domain={[-0.5, 4.5]} tickFormatter={tick => URINE_PROTEIN_LABELS[tick] || ''} tickCount={5} width={60} tick={{ fontSize: 10 }} />
                                        <Tooltip formatter={(value: number) => URINE_PROTEIN_LABELS[value]} />
                                        <Line type="step" dataKey="value" stroke="#82ca9d" dot={false} />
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
                                        <Line type="monotone" dataKey="value" stroke="#ffc658" dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </main>
                        
                        <footer className="p-4 bg-gray-50 border-t text-right rounded-b-lg">
                             <button
                                onClick={onClose}
                                className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-primary-dark transition-colors"
                            >
                                Close
                            </button>
                        </footer>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AllTrendsModal;
