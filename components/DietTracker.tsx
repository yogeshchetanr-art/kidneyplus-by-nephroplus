
import React, { useState, useEffect, useMemo } from 'react';
import { generateDietPlan, analyzeFoodWithAI, getDietaryInsights } from '../services/geminiService';
import { FoodDataItem, OldMealItem, MealPlan, DietChartMeta, DayOfWeek, WeeklyPlan, Caps, Targets } from '../types';
import * as db from '../services/dbService';
import { FOOD_DATASET } from '../data/foodDataset';
import { XIcon, SearchIcon, HeartPulseIcon, LeafIcon, SaltIcon, DropletIcon, DietChartIcon, LocationIcon, SparklesIcon, TrashIcon, CalendarIcon, ChevronLeftIcon, DownloadIcon, CheckCircleIcon } from './icons';
import WeeklyAdjuster from './WeeklyAdjuster'; 
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

type DietTab = 'Nutrient Calculator' | 'AI Diet Planner';

interface DietTrackerProps {
    userId: string;
}

const DietTracker: React.FC<DietTrackerProps> = ({ userId }) => {
  const [activeTab, setActiveTab] = useState<DietTab>('Nutrient Calculator');

  return (
    <div className="space-y-6">
       <div className="mb-4 border-b border-gray-200">
        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('Nutrient Calculator')}
            className={`${
              activeTab === 'Nutrient Calculator'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-primary hover:border-primary-light'
            } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            Nutrient Calculator
          </button>
          <button
            onClick={() => setActiveTab('AI Diet Planner')}
            className={`${
              activeTab === 'AI Diet Planner'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-primary hover:border-primary-light'
            } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            AI Diet Planner
          </button>
        </nav>
      </div>
      
      {/* Render content based on active tab - No global loading state blocking this switch */}
      <div className={activeTab === 'Nutrient Calculator' ? 'block' : 'hidden'}>
          <NutrientCalculator userId={userId} />
      </div>
      <div className={activeTab === 'AI Diet Planner' ? 'block' : 'hidden'}>
          <AIDietPlanner />
      </div>
    </div>
  );
};

const NutrientCalculator: React.FC<{ userId: string }> = ({ userId }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFood, setSelectedFood] = useState<FoodDataItem | null>(null);
    const [quantity, setQuantity] = useState<number>(100); // grams
    const [consumedItems, setConsumedItems] = useState<{ id: string, food: FoodDataItem, qty: number }[]>([]);
    
    // AI Analysis States
    const [aiAnalysisResult, setAiAnalysisResult] = useState<{ isFriendly: boolean, reason?: string } | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [dailyInsight, setDailyInsight] = useState<string | null>(null);
    const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);

    const filteredFoods = useMemo(() => {
        if (!searchQuery) return [];
        return FOOD_DATASET.filter(f => f.foodItem.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 10);
    }, [searchQuery]);

    const handleSelectFood = (food: FoodDataItem) => {
        setSelectedFood(food);
        setSearchQuery(food.foodItem);
        // Default to 1 household unit (e.g. 150g for katori, 40g for chapati)
        setQuantity(food.gramsPerUnit > 0 ? food.gramsPerUnit : 100); 
        setAiAnalysisResult(null);
    };

    const handleAddItem = () => {
        if (selectedFood) {
            setConsumedItems([...consumedItems, { id: Date.now().toString(), food: selectedFood, qty: quantity }]);
            setSelectedFood(null);
            setSearchQuery('');
            setQuantity(100);
            setAiAnalysisResult(null);
        }
    };

    const handleRemoveItem = (id: string) => {
        setConsumedItems(consumedItems.filter(item => item.id !== id));
    };
    
    // Adjust quantity in list by 0.5 units of that specific food
    const handleListQuantityAdjust = (id: string, multiplier: number) => {
        setConsumedItems(prev => prev.map(item => {
            if (item.id === id) {
                const step = item.food.gramsPerUnit > 0 ? item.food.gramsPerUnit : 50;
                const newQty = Math.max(0, item.qty + (step * multiplier));
                return { ...item, qty: newQty };
            }
            return item;
        }));
    };

    const handleAiAnalyzeFood = async () => {
        if (!searchQuery) return;
        setIsAnalyzing(true);
        try {
            const result = await analyzeFoodWithAI(searchQuery);
            if (result.isCkdFriendly && result.foodItem) {
                setSelectedFood(result.foodItem);
                setQuantity(result.foodItem.gramsPerUnit || 100);
                setAiAnalysisResult({ isFriendly: true });
            } else {
                setAiAnalysisResult({ isFriendly: false, reason: result.reason });
            }
        } catch (e) {
            console.error("AI analysis failed", e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleGetDailyInsight = async () => {
        if (consumedItems.length === 0) return;
        setIsGeneratingInsight(true);
        const logString = consumedItems.map(i => `${i.food.foodItem}: ${i.qty}g`).join(', ');
        const insight = await getDietaryInsights(logString);
        setDailyInsight(insight);
        setIsGeneratingInsight(false);
    };

    const totals = useMemo(() => {
        return consumedItems.reduce((acc, item) => {
            acc.kcal += item.food.energyPerGram * item.qty;
            acc.protein += item.food.proteinPerGram * item.qty;
            acc.sodium += item.food.sodiumPerGram * item.qty;
            acc.potassium += item.food.potassiumPerGram * item.qty;
            acc.phosphorus += item.food.phosphorusPerGram * item.qty;
            return acc;
        }, { kcal: 0, protein: 0, sodium: 0, potassium: 0, phosphorus: 0 });
    }, [consumedItems]);

    // Helper for display
    const getServingText = (grams: number, food: FoodDataItem) => {
        if (food.gramsPerUnit <= 0) return `${grams} g`;
        const servings = grams / food.gramsPerUnit;
        // Show decimal if not whole number
        const formattedServings = Number.isInteger(servings) ? servings.toString() : servings.toFixed(1);
        return `${formattedServings} ${food.quantityUnit}`;
    };

    return (
        <div className="space-y-6">
            {/* Add Food Section */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="text-lg font-bold text-text-primary mb-4">Add Food Item</h3>
                <div className="flex flex-col space-y-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search food (e.g. Rice, Dal, Apple)..."
                            className="w-full p-2 pl-10 border rounded-md"
                            value={searchQuery}
                            onChange={e => { setSearchQuery(e.target.value); if(!e.target.value) setSelectedFood(null); }}
                        />
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        
                        {filteredFoods.length > 0 && !selectedFood && (
                            <ul className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
                                {filteredFoods.map(food => (
                                    <li 
                                        key={food.foodCode} 
                                        className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                        onClick={() => handleSelectFood(food)}
                                    >
                                        <span className="font-medium">{food.foodItem}</span>
                                        <span className="text-xs text-gray-500 ml-2">({food.quantityUnit})</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        
                        {searchQuery && filteredFoods.length === 0 && !selectedFood && (
                             <div className="mt-2 p-3 bg-blue-50 rounded-md border border-blue-100 text-center">
                                <p className="text-sm text-blue-800 mb-2">Not found in database?</p>
                                <button 
                                    onClick={handleAiAnalyzeFood} 
                                    disabled={isAnalyzing}
                                    className="bg-white text-blue-600 border border-blue-200 text-xs font-bold py-1.5 px-3 rounded hover:bg-blue-100 flex items-center justify-center mx-auto"
                                >
                                    {isAnalyzing ? <SparklesIcon className="w-3 h-3 animate-spin mr-1"/> : <SparklesIcon className="w-3 h-3 mr-1"/>}
                                    Analyze "{searchQuery}" with AI
                                </button>
                             </div>
                        )}
                    </div>

                    {selectedFood && (
                        <div className="p-3 bg-gray-50 rounded-md border border-gray-200">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h4 className="font-bold text-text-primary">{selectedFood.foodItem}</h4>
                                    <p className="text-xs text-gray-500">
                                        Standard Serving: 1 {selectedFood.quantityUnit} = {selectedFood.gramsPerUnit}g
                                    </p>
                                    {aiAnalysisResult && (
                                        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full flex items-center w-fit mt-1">
                                            <SparklesIcon className="w-3 h-3 mr-1"/> AI Estimated
                                        </span>
                                    )}
                                </div>
                                <button onClick={() => { setSelectedFood(null); setAiAnalysisResult(null); }} className="text-gray-400 hover:text-gray-600"><XIcon className="w-5 h-5"/></button>
                            </div>
                            
                            <div className="flex items-end space-x-2">
                                <div className="flex-1">
                                    <label className="text-xs text-gray-500 block mb-1">Quantity</label>
                                    <div className="flex items-center space-x-2">
                                        {/* Decrease by half unit */}
                                        <button 
                                            onClick={() => setQuantity(Math.max(0, quantity - (selectedFood.gramsPerUnit * 0.5)))} 
                                            className="w-10 h-10 flex items-center justify-center bg-white border rounded hover:bg-gray-100 text-lg font-bold text-gray-600"
                                        >
                                            -
                                        </button>
                                        
                                        <div className="flex-1 text-center bg-white border rounded-md h-10 flex flex-col justify-center px-1">
                                            <div className="font-bold text-sm text-gray-900">
                                                {getServingText(quantity, selectedFood)}
                                            </div>
                                            <div className="text-[10px] text-gray-500 leading-none pb-0.5">
                                                {quantity.toFixed(0)} g
                                            </div>
                                        </div>

                                        {/* Increase by half unit */}
                                        <button 
                                            onClick={() => setQuantity(quantity + (selectedFood.gramsPerUnit * 0.5))} 
                                            className="w-10 h-10 flex items-center justify-center bg-white border rounded hover:bg-gray-100 text-lg font-bold text-gray-600"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                                <button onClick={handleAddItem} className="bg-primary text-white font-bold py-2 px-6 rounded-md hover:bg-primary-dark h-10">
                                    Add
                                </button>
                            </div>
                            
                            {/* Live Preview of Nutrients */}
                            <div className="grid grid-cols-4 gap-2 mt-3 text-center text-xs text-gray-600 bg-white p-2 rounded border">
                                <div><span className="block font-bold text-gray-800">{(selectedFood.energyPerGram * quantity).toFixed(0)}</span> Kcal</div>
                                <div><span className="block font-bold text-green-700">{(selectedFood.proteinPerGram * quantity).toFixed(1)}g</span> Prot</div>
                                <div><span className="block font-bold text-yellow-700">{(selectedFood.sodiumPerGram * quantity).toFixed(0)}mg</span> Na</div>
                                <div><span className="block font-bold text-purple-700">{(selectedFood.potassiumPerGram * quantity).toFixed(0)}mg</span> K</div>
                            </div>
                        </div>
                    )}
                    
                    {aiAnalysisResult && !aiAnalysisResult.isFriendly && (
                        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
                            <strong>Caution:</strong> {aiAnalysisResult.reason}
                        </div>
                    )}
                </div>
            </div>

            {/* List & Totals */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-3">
                    <h4 className="font-bold text-text-primary">Today's Log</h4>
                    {consumedItems.length > 0 && !dailyInsight && (
                        <button 
                            onClick={handleGetDailyInsight} 
                            disabled={isGeneratingInsight}
                            className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1 rounded-full flex items-center hover:bg-purple-100 transition-colors"
                        >
                            {isGeneratingInsight ? <SparklesIcon className="w-3 h-3 animate-spin mr-1"/> : <SparklesIcon className="w-3 h-3 mr-1"/>}
                            Get AI Insights
                        </button>
                    )}
                </div>

                {consumedItems.length === 0 ? (
                    <p className="text-gray-500 text-sm py-4 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300">No items added yet.</p>
                ) : (
                    <ul className="space-y-3 mb-4">
                        {consumedItems.map(item => (
                            <li key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between text-sm bg-gray-50 p-3 rounded-lg border border-gray-100 gap-3">
                                <div className="flex-1">
                                    <span className="font-medium text-text-primary block">{item.food.foodItem}</span>
                                    <div className="text-xs text-gray-500 mt-1 flex space-x-3">
                                         <span>{(item.food.energyPerGram * item.qty).toFixed(0)} kcal</span>
                                         <span>P: {(item.food.proteinPerGram * item.qty).toFixed(1)}g</span>
                                         <span>K: {(item.food.potassiumPerGram * item.qty).toFixed(0)}mg</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                                    <div className="flex items-center space-x-1 bg-white border rounded">
                                        <button 
                                            onClick={() => handleListQuantityAdjust(item.id, -0.5)} 
                                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold border-r"
                                        >
                                            -
                                        </button>
                                        <div className="px-2 text-center min-w-[70px]">
                                            <div className="text-xs font-bold text-gray-900">{getServingText(item.qty, item.food)}</div>
                                            <div className="text-[9px] text-gray-500 leading-none">{item.qty.toFixed(0)} g</div>
                                        </div>
                                        <button 
                                            onClick={() => handleListQuantityAdjust(item.id, 0.5)} 
                                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold border-l"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <button onClick={() => handleRemoveItem(item.id)} className="text-red-400 hover:text-red-600 p-1">
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                
                {dailyInsight && (
                    <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-3 rounded-lg border border-purple-100 mb-4 animate-in fade-in">
                        <h5 className="font-bold text-purple-800 text-xs flex items-center mb-1"><SparklesIcon className="w-3 h-3 mr-1"/> AI Daily Insight</h5>
                        <p className="text-sm text-purple-900 leading-snug whitespace-pre-line">{dailyInsight}</p>
                    </div>
                )}
                
                {/* Totals Section */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-4 border-t mt-2">
                    <div className="p-2 bg-blue-50 rounded text-center">
                        <p className="text-[10px] font-bold uppercase text-gray-500">Calories</p>
                        <p className="font-bold text-blue-700">{totals.kcal.toFixed(0)}</p>
                    </div>
                    <div className="p-2 bg-green-50 rounded text-center">
                        <p className="text-[10px] font-bold uppercase text-gray-500">Protein</p>
                        <p className="font-bold text-green-700">{totals.protein.toFixed(1)}g</p>
                    </div>
                    <div className="p-2 bg-yellow-50 rounded text-center">
                        <p className="text-[10px] font-bold uppercase text-gray-500">Sodium</p>
                        <p className="font-bold text-yellow-700">{totals.sodium.toFixed(0)}mg</p>
                    </div>
                    <div className="p-2 bg-purple-50 rounded text-center">
                        <p className="text-[10px] font-bold uppercase text-gray-500">Potassium</p>
                        <p className="font-bold text-purple-700">{totals.potassium.toFixed(0)}mg</p>
                    </div>
                    <div className="p-2 bg-orange-50 rounded text-center">
                        <p className="text-[10px] font-bold uppercase text-gray-500">Phosphorus</p>
                        <p className="font-bold text-orange-700">{totals.phosphorus.toFixed(0)}mg</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AIDietPlanner: React.FC = () => {
    const [targets, setTargets] = useState({ calories: 2000, protein: 60, sodium: 1500, potassium: 2000, phosphorus: 800 });
    const [dietType, setDietType] = useState<'Vegetarian' | 'Ovo-Vegetarian' | 'Non-Vegetarian' | 'Mixed Diet'>('Vegetarian');
    const [culturalPreference, setCulturalPreference] = useState<'North Indian' | 'South Indian' | 'Western' | 'Continental' | 'Asian' | 'Other'>('North Indian');
    
    const [generatedPlan, setGeneratedPlan] = useState<WeeklyPlan | null>(null);
    const [savedPlanRecord, setSavedPlanRecord] = useState<{ plan: WeeklyPlan, caps: Caps, targets: Targets, created_at: string } | null>(null);
    
    const [viewMode, setViewMode] = useState<'create' | 'view_saved'>('create');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(!db.getCachedDietPlan());
    const [error, setError] = useState('');
    const [excludeItems, setExcludeItems] = useState<string[]>([]);

    const loadPlan = async () => {
        try {
            const result = await db.getLatestDietPlan();
            if (result && result.plan_data) {
                const data = result.plan_data as any;
                const plan: WeeklyPlan | null = data.plan || (data.week ? data : null);
                const savedTargets = data.targets || { kcal_target: 2000, kcal_tol: 0.1, protein_target: 60, protein_tol: 0.1 };
                const caps = data.caps || { potassium_max: 2000, sodium_max: 1500, phosphorus_max: 800, protein_max: 100 };

                if (plan && plan.week && Array.isArray(plan.week) && plan.week.length > 0) {
                    setSavedPlanRecord({
                        plan,
                        caps,
                        targets: savedTargets,
                        created_at: result.created_at
                    });
                    setViewMode('view_saved');
                }
            } else {
                setSavedPlanRecord(null);
                setViewMode('create');
            }
        } catch (e) {
            console.error("Failed to load existing plan", e);
        } finally {
            setInitialLoading(false);
        }
    };

    useEffect(() => {
        loadPlan();
    }, []);
    
    const handleGeneratePlan = async () => {
        setLoading(true);
        setError('');
        setGeneratedPlan(null);

        const result = await generateDietPlan(targets, dietType, culturalPreference, excludeItems);
        
        if (result.status === 'success') {
            setGeneratedPlan(result);
        } else {
            setError(result.reason || 'Failed to generate a diet plan. Please try again.');
        }
        setLoading(false);
    };

    const handleTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTargets({ ...targets, [e.target.name]: parseInt(e.target.value) || 0 });
    };

    const currentCaps: Caps = {
        potassium_max: targets.potassium,
        sodium_max: targets.sodium,
        phosphorus_max: targets.phosphorus,
        protein_max: targets.protein * 1.5, 
    };

    const currentTargetSettings: Targets = {
        kcal_target: targets.calories,
        kcal_tol: 0.10,
        protein_target: targets.protein,
        protein_tol: 0.05,
    };

    const handleExportPlan = async (adjustedPlan: WeeklyPlan) => {
        if (!adjustedPlan || !adjustedPlan.week || adjustedPlan.week.length === 0) {
            alert("Cannot save an empty plan. Please generate a valid plan first.");
            return;
        }

        try {
            const capsToSave = viewMode === 'view_saved' && savedPlanRecord ? savedPlanRecord.caps : currentCaps;
            const targetsToSave = viewMode === 'view_saved' && savedPlanRecord ? savedPlanRecord.targets : currentTargetSettings;

            const planPayload = {
                plan: adjustedPlan,
                caps: capsToSave,
                targets: targetsToSave
            };
            
            await db.saveDietPlan(planPayload);
            
            const now = new Date().toISOString();
            setSavedPlanRecord({
                plan: adjustedPlan,
                caps: capsToSave,
                targets: targetsToSave,
                created_at: now
            });
            setViewMode('view_saved');
            setGeneratedPlan(null);
            alert("Diet plan saved successfully!");
        } catch (e) {
            console.error(e);
            alert("Failed to save plan: " + (e as Error).message);
        }
    };

    const handleDeletePlan = async () => {
        if (window.confirm("Are you sure you want to delete your entire diet plan? This action cannot be undone.")) {
            try {
                setLoading(true);
                await db.deleteDietPlan();
                setSavedPlanRecord(null);
                setGeneratedPlan(null);
                setViewMode('create');
                alert("Diet plan deleted.");
            } catch (e) {
                console.error(e);
                alert("Failed to delete plan.");
            } finally {
                setLoading(false);
            }
        }
    };

    const generateDietPDF = (plan: WeeklyPlan, activeTargets: Targets) => {
        const doc = new jsPDF();
        
        doc.setFontSize(20);
        doc.setTextColor(11, 103, 146);
        doc.text("Kidney+ Weekly Diet Plan", 14, 20);
        
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);
        doc.text(`Daily Targets: ${activeTargets.kcal_target} kcal, ${activeTargets.protein_target}g Protein`, 14, 33);
        
        const tableRows: any[] = [];
        
        plan.week.forEach((day) => {
            tableRows.push([{ content: day.day.toUpperCase(), colSpan: 5, styles: { fillColor: [240, 249, 255], fontStyle: 'bold', textColor: [11, 103, 146] } }]);
            
            const activeMeals = day.meals.filter(m => (m.quantity_multiplier ?? 1) > 0);
            
            if (activeMeals.length === 0) {
                tableRows.push([{ content: "No meals planned", colSpan: 5, styles: { fontStyle: 'italic', halign: 'center' } }]);
            } else {
                activeMeals.forEach(meal => {
                    const qty = meal.quantity_multiplier ?? 1;
                    const totalGrams = meal.portion_size_g * qty;
                    
                    const foodItemData = FOOD_DATASET.find(f => f.foodItem === meal.food_item);
                    let amountStr = `${totalGrams.toFixed(0)} g`;
                    
                    if (foodItemData && foodItemData.gramsPerUnit > 0) {
                        const units = totalGrams / foodItemData.gramsPerUnit;
                        const unitStr = Number.isInteger(units) ? units.toString() : units.toFixed(1);
                        amountStr += ` (${unitStr} ${foodItemData.quantityUnit})`; 
                    }

                    tableRows.push([
                        meal.slot.charAt(0).toUpperCase() + meal.slot.slice(1),
                        meal.food_item,
                        amountStr,
                        `${(meal.kcal * qty).toFixed(0)}`,
                        `Protein: ${(meal.protein * qty).toFixed(1)}g\nK: ${(meal.potassium * qty).toFixed(0)}mg\nNa: ${(meal.sodium * qty).toFixed(0)}mg\nPhos: ${(meal.phosphorus ? (meal.phosphorus * qty).toFixed(0) : '0')}mg`
                    ]);
                });
                
                tableRows.push([{ 
                    content: `Totals: ${day.totals.kcal.toFixed(0)} kcal, ${day.totals.protein.toFixed(1)}g Protein`, 
                    colSpan: 5, 
                    styles: { fillColor: [250, 250, 250], fontStyle: 'bold', halign: 'right' } 
                }]);
            }
        });

        autoTable(doc, {
            startY: 40,
            head: [['Meal', 'Food Item', 'Quantity', 'Kcal', 'Nutrients']],
            body: tableRows,
            theme: 'grid',
            headStyles: { fillColor: [11, 103, 146], textColor: 255 },
            styles: { fontSize: 9, cellPadding: 3, valign: 'middle' },
            columnStyles: {
                0: { cellWidth: 25 },
                1: { cellWidth: 50 },
                2: { cellWidth: 35 },
                3: { cellWidth: 20 },
                4: { cellWidth: 50 }
            }
        });

        doc.save("kidney_plus_diet_plan.pdf");
    };

    if (initialLoading) {
        return <div className="p-8 text-center text-gray-500">Loading diet planner...</div>;
    }

    return (
        <div>
            {viewMode === 'view_saved' && savedPlanRecord ? (
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-green-50 p-4 rounded-lg border border-green-200">
                        <div>
                            <h2 className="text-lg font-bold text-green-800">Your Active Diet Plan</h2>
                            <p className="text-sm text-green-700">Created on {new Date(savedPlanRecord.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex space-x-2">
                            <button 
                                onClick={() => generateDietPDF(savedPlanRecord.plan, savedPlanRecord.targets)}
                                className="flex items-center space-x-1 bg-white text-green-700 border border-green-300 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-green-100"
                            >
                                <DownloadIcon className="w-4 h-4"/> <span>PDF</span>
                            </button>
                            <button 
                                onClick={handleDeletePlan}
                                className="flex items-center space-x-1 bg-white text-red-600 border border-red-300 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-red-50"
                            >
                                <TrashIcon className="w-4 h-4"/> <span>Delete</span>
                            </button>
                        </div>
                    </div>
                    
                    <WeeklyAdjuster 
                        plan={savedPlanRecord.plan}
                        caps={savedPlanRecord.caps}
                        targets={savedPlanRecord.targets}
                        onExport={handleExportPlan}
                    />
                </div>
            ) : (
                <div className="space-y-6">
                    {!generatedPlan && (
                        <div className="bg-white p-6 rounded-lg shadow-sm space-y-6">
                            <h2 className="text-xl font-bold text-text-primary">Create Your Diet Plan</h2>
                            
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-text-secondary uppercase">Calories</label>
                                    <input type="number" name="calories" value={targets.calories} onChange={handleTargetChange} className="w-full p-2 border rounded-md" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-text-secondary uppercase">Protein (g)</label>
                                    <input type="number" name="protein" value={targets.protein} onChange={handleTargetChange} className="w-full p-2 border rounded-md" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-text-secondary uppercase">Sodium (mg)</label>
                                    <input type="number" name="sodium" value={targets.sodium} onChange={handleTargetChange} className="w-full p-2 border rounded-md" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-text-secondary uppercase">Potassium (mg)</label>
                                    <input type="number" name="potassium" value={targets.potassium} onChange={handleTargetChange} className="w-full p-2 border rounded-md" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-text-secondary uppercase">Phosphorus (mg)</label>
                                    <input type="number" name="phosphorus" value={targets.phosphorus} onChange={handleTargetChange} className="w-full p-2 border rounded-md" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-text-secondary">Diet Preference</label>
                                    <select value={dietType} onChange={(e) => setDietType(e.target.value as any)} className="w-full p-2 border rounded-md mt-1">
                                        <option value="Vegetarian">Vegetarian</option>
                                        <option value="Ovo-Vegetarian">Ovo-Vegetarian (Eggs)</option>
                                        <option value="Non-Vegetarian">Non-Vegetarian</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-text-secondary">Cuisine Style</label>
                                    <select value={culturalPreference} onChange={(e) => setCulturalPreference(e.target.value as any)} className="w-full p-2 border rounded-md mt-1">
                                        <option value="North Indian">North Indian</option>
                                        <option value="South Indian">South Indian</option>
                                        <option value="Western">Western</option>
                                        <option value="Asian">Asian</option>
                                    </select>
                                </div>
                            </div>

                            {error && <p className="text-red-500 text-sm">{error}</p>}

                            <button 
                                onClick={handleGeneratePlan} 
                                disabled={loading}
                                className="w-full bg-primary text-white font-bold py-3 rounded-lg hover:bg-primary-dark transition-colors flex items-center justify-center disabled:opacity-50"
                            >
                                {loading ? (
                                    <>
                                        <SparklesIcon className="w-5 h-5 animate-spin mr-2"/>
                                        Generating Plan...
                                    </>
                                ) : (
                                    'Generate Weekly Plan'
                                )}
                            </button>
                        </div>
                    )}

                    {generatedPlan && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-blue-50 p-4 rounded-lg border border-blue-200">
                                <h2 className="font-bold text-blue-800">Review Generated Plan</h2>
                                <button 
                                    onClick={() => setGeneratedPlan(null)}
                                    className="text-sm text-blue-600 hover:underline"
                                >
                                    Discard & Edit
                                </button>
                            </div>
                            
                            <WeeklyAdjuster 
                                plan={generatedPlan}
                                caps={currentCaps}
                                targets={currentTargetSettings}
                                onExport={handleExportPlan}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DietTracker;
