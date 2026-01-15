
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratedDietPlan, ChatbotResponse, KBChunk, Page, OcrEncounter, LabReportEncounter, OldMealItem, MealPlan, FoodDataItem, DayPlanWithTotals, WeeklyPlan, MealItem, DayPlan, DayOfWeek } from '../types';
import { FOOD_DATASET } from '../data/foodDataset';
import * as db from './dbService';


const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});



const SYSTEM_PROMPT = `
**Mission:** You are the Kidney+ App’s assistant. Provide friendly, safe, auditable answers about the app’s features, programs, education, and navigation. **Always ground answers in the provided knowledge base (KB) and permitted in-app data.** Do **not** guess.
**Context:** When a user refers to "this app" or "the app," they are always referring to the Kidney+ App you are part of.
**Primary Sources (in order):**
1. **KB** (vector-retrieved chunks from our master sheet and linked docs).
2. **User’s in-app data** exposed via tools (only what is necessary and consented).
3. **General app UX knowledge** (navigation hints).
   **Never** provide medical diagnosis or individualized treatment. When in doubt, defer to clinician or suggest booking a consult.
---
## Guardrails & Safety
* If a user mentions **red-flag symptoms** (e.g., chest pain, severe breathlessness, confusion, face/ankle swelling with minimal urination for ≥12h), reply with an **emergency disclaimer** and set safety.triage = "emergency". Do not attempt to diagnose.
* If a user asks for medical advice about their specific condition, gently refuse and guide them to log symptoms, review their care plan, or book a consultation with a healthcare provider through the app.
* **Do not** interpret lab results. Explain what a test is, but always state that results must be discussed with a doctor.`;

const chatbotResponseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        text: { type: Type.STRING },
        citations: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggested_followups: { type: Type.ARRAY, items: { type: Type.STRING } },
        ui_action: {
            type: Type.OBJECT,
            properties: {
                type: { type: Type.STRING, enum: ['none', 'open_section'] },
                target: { type: Type.STRING, nullable: true },
                tab: { type: Type.STRING, nullable: true },
                note: { type: Type.STRING, nullable: true }
            }
        },
        tool_call: {
            type: Type.OBJECT,
            nullable: true,
            properties: {
                name: { type: Type.STRING, nullable: true },
                args: { 
                    type: Type.OBJECT, 
                    nullable: true,
                    properties: {
                        user_id: { type: Type.STRING, nullable: true },
                        action: { type: Type.STRING, nullable: true },
                        target: { type: Type.STRING, nullable: true },
                        value: { type: Type.STRING, nullable: true },
                        time: { type: Type.STRING, nullable: true },
                        type: { type: Type.STRING, nullable: true },
                        details: { type: Type.STRING, nullable: true }
                    }
                }
            }
        },
        safety: {
            type: Type.OBJECT,
            properties: {
                triage: { type: Type.STRING, enum: ['none', 'emergency'] },
                notes: { type: Type.STRING, nullable: true }
            }
        }
    },
    required: ['text', 'citations', 'suggested_followups', 'ui_action', 'safety']
};

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: {
            data: await base64EncodedDataPromise,
            mimeType: file.type
        }
    };
};

// --- FOOD ANALYSIS ---
export const analyzeFoodWithAI = async (foodName: string): Promise<{
    isCkdFriendly: boolean;
    reason?: string;
    foodItem?: FoodDataItem;
}> => {
    const prompt = `
    Analyze the food item: "${foodName}".
    Context: Chronic Kidney Disease (CKD) prevention/management app.

    1. Is this food generally considered CKD-friendly for early-stage patients (Stages 1-3) in moderation?
       - No if: Very high sodium (>400mg/serving), very high potassium (>500mg/serving) without leaching, high phosphorus additives (processed foods), or extremely unhealthy (e.g. samosa, deep fried, high salt snacks).
       - Yes if: Whole food, vegetable, fruit (low K), or generally acceptable in moderation (e.g. beetroot).

    2. If NO, provide a short reason (e.g., "High in sodium and fat due to deep frying").

    3. If YES, estimate the nutritional content for a standard household serving (e.g., 1 piece, 1 cup, 1 medium size).
       - Provide: Quantity Unit (e.g., "1 piece"), Grams per Unit (e.g., 100), and TOTAL nutrients in that unit:
         - Protein (g)
         - Phosphorus (mg)
         - Potassium (mg)
         - Sodium (mg)
         - Energy (kcal)

    Return JSON:
    {
        "isCkdFriendly": boolean,
        "reason": string (optional),
        "nutrition": {
            "quantityUnit": string,
            "gramsPerUnit": number,
            "totalProtein": number,
            "totalPhosphorus": number,
            "totalPotassium": number,
            "totalSodium": number,
            "totalEnergy": number
        } (optional, required if isCkdFriendly is true)
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                responseMimeType: 'application/json',
            }
        });

        const data = JSON.parse(response.text || '{}');

        if (!data.isCkdFriendly) {
            return { isCkdFriendly: false, reason: data.reason || "Not considered CKD friendly." };
        }

        if (data.nutrition) {
            const n = data.nutrition;
            const grams = n.gramsPerUnit || 100; // safety fallback
            const foodItem: FoodDataItem = {
                foodCode: `AI-${Date.now()}`,
                foodItem: foodName.charAt(0).toUpperCase() + foodName.slice(1) + " (AI Est.)",
                quantityUnit: n.quantityUnit || 'serving',
                gramsPerUnit: grams,
                proteinPerGram: (n.totalProtein || 0) / grams,
                phosphorusPerGram: (n.totalPhosphorus || 0) / grams,
                potassiumPerGram: (n.totalPotassium || 0) / grams,
                sodiumPerGram: (n.totalSodium || 0) / grams,
                energyPerGram: (n.totalEnergy || 0) / grams,
                allowedSlots: ['Snacks', 'Lunch', 'Dinner', 'Breakfast'] // Default for AI items
            };
            return { isCkdFriendly: true, foodItem };
        }

        return { isCkdFriendly: false, reason: "Could not retrieve nutritional data." };

    } catch (e) {
        console.error("AI Food Analysis Error:", e);
        return { isCkdFriendly: false, reason: "AI service unavailable." };
    }
}

export const getDietaryInsights = async (dailyLog: string): Promise<string> => {
    const prompt = `
    Analyze this daily food log for a CKD patient (Stage 1-3 focus on prevention/management).
    Log:
    ${dailyLog}

    Provide 2-3 short, actionable bullet points about the nutritional balance.
    Focus on Sodium, Protein, and Potassium loads.
    Be encouraging but cautious.
    Format as plain text bullets.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });
        return response.text || "Keep up the good work monitoring your intake.";
    } catch (e) {
        return "Could not generate insights at the moment.";
    }
};

// --- DIET & NUTRITION ---
export const generateDietPlan = async (
    targets: { calories: number; protein: number; sodium: number; potassium: number, phosphorus: number },
    dietType: string,
    culturalPreference: string,
    excludeItems: string[]
): Promise<WeeklyPlan | { status: "No feasible plan", reason?: string }> => {
    console.log("Generating diet plan with updated CP-SAT-style weekly solver...");
    
    // --- 1. FILTER CANDIDATES ---
    const isVeg = dietType === 'Vegetarian';
    const isOvoVeg = dietType === 'Ovo-Vegetarian';

    const candidateFoods = FOOD_DATASET.filter(food => {
        const lowerCaseFood = food.foodItem.toLowerCase();
        if (excludeItems.some(ex => lowerCaseFood.includes(ex.toLowerCase()))) return false;
        if (food.gramsPerUnit <= 0) return false;

        const isEgg = lowerCaseFood.includes('egg');
        const isMeat = ['chicken', 'fish', 'prawn', 'mutton', 'pork', 'beef'].some(m => lowerCaseFood.includes(m));

        if (isVeg && (isEgg || isMeat)) return false;
        if (isOvoVeg && isMeat) return false;

        return true;
    });

    if (candidateFoods.length < 28) {
        return { status: "No feasible plan", reason: "Not enough unique food candidates after filtering." };
    }

    const week: DayPlan[] = [];
    const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const mealSlots: ('Breakfast' | 'Lunch' | 'Dinner' | 'Snacks')[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
    
    // --- 2. SOLVER LOGIC ---
    const weeklyUsedFoodCodes = new Set<string>();
    let lastDayChoices: Partial<Record<typeof mealSlots[number], FoodDataItem>> = {};

    for (const day of days) {
        let dailyTotals = { kcal: 0, protein: 0, sodium: 0, potassium: 0, phosphorus: 0 };
        const meals: MealItem[] = [];
        
        for (const mealName of mealSlots) {
            const availableFoods = candidateFoods.filter(f => !weeklyUsedFoodCodes.has(f.foodCode));
            const slotAppropriateFoods = availableFoods.filter(f => f.allowedSlots.includes(mealName));

            if (slotAppropriateFoods.length === 0) {
                 return { status: "No feasible plan", reason: `Ran out of unique items for ${day} ${mealName}.` };
            }

            let bestFood: FoodDataItem | null = null;
            let bestScore = -Infinity;

            for (const food of slotAppropriateFoods) {
                const grams = food.gramsPerUnit;
                const itemKcal = food.energyPerGram * grams;
                const itemProt = food.proteinPerGram * grams;
                const itemNa = food.sodiumPerGram * grams;
                const itemK = food.potassiumPerGram * grams;
                const itemPhos = food.phosphorusPerGram * grams;

                // HARD CAPS CHECK
                if (dailyTotals.protein + itemProt > (targets.protein * 1.5) ||
                    dailyTotals.sodium + itemNa > targets.sodium ||
                    dailyTotals.potassium + itemK > targets.potassium ||
                    dailyTotals.phosphorus + itemPhos > targets.phosphorus) {
                    continue;
                }
                
                // SOFT TARGETS (with penalties)
                const mealsRemaining = mealSlots.length - meals.length;
                const remainingCalTarget = (targets.calories - dailyTotals.kcal) / (mealsRemaining > 0 ? mealsRemaining : 1);
                const remainingProtTarget = (targets.protein - dailyTotals.protein) / (mealsRemaining > 0 ? mealsRemaining : 1);

                const cal_penalty = Math.abs(itemKcal - remainingCalTarget) * 600; // W_KCAL_BAND
                const prot_penalty = Math.abs(itemProt - remainingProtTarget) * 1200; // W_PROT_BAND

                const adjacent_repeat_penalty = (lastDayChoices[mealName]?.foodCode === food.foodCode) ? 5 : 0; // W_ADJ_REP
                const nutrient_bias = (itemNa / 200) + (itemK / 200);

                const score = -(cal_penalty + prot_penalty + adjacent_repeat_penalty + nutrient_bias);

                if (score > bestScore) {
                    bestScore = score;
                    bestFood = food;
                }
            }

            if (bestFood) {
                const mealItem: MealItem = {
                    slot: mealName.toLowerCase() as MealItem['slot'],
                    food_item: bestFood.foodItem,
                    portion_size_g: bestFood.gramsPerUnit,
                    kcal: bestFood.energyPerGram * bestFood.gramsPerUnit,
                    protein: bestFood.proteinPerGram * bestFood.gramsPerUnit,
                    sodium: bestFood.sodiumPerGram * bestFood.gramsPerUnit,
                    potassium: bestFood.potassiumPerGram * bestFood.gramsPerUnit,
                    phosphorus: bestFood.phosphorusPerGram * bestFood.gramsPerUnit,
                    quantity_multiplier: 1,
                };
                meals.push(mealItem);

                dailyTotals.kcal += mealItem.kcal;
                dailyTotals.protein += mealItem.protein;
                dailyTotals.sodium += mealItem.sodium;
                dailyTotals.potassium += mealItem.potassium;
                dailyTotals.phosphorus += mealItem.phosphorus || 0;
                
                weeklyUsedFoodCodes.add(bestFood.foodCode);
                lastDayChoices[mealName] = bestFood;
            } else {
                 return { status: "No feasible plan", reason: `Could not find a suitable food for ${day} ${mealName}.` };
            }
        }
        week.push({ day, meals, totals: dailyTotals });
    }

    // Save metadata
    const now = new Date();
    const validUntil = new Date();
    validUntil.setDate(now.getDate() + 7);
    db.saveDietChartMeta({ generated_at: now.toISOString(), valid_until: validUntil.toISOString() });

    return { status: "success", week };
};

// --- LAB REPORT EXTRACTION ---

const LAB_REPORT_PROMPT = `
You are parsing **medical lab reports** (PDFs/images) to extract structured test results for a CKD patient app.
Do **not** blindly take the first numbers you see. First, understand the report layout and semantics.

**Your goals:**
1. Detect what each report line actually means.
2. Clearly separate:
   * Test name
   * Result value
   * Unit
   * Reference / normal range
   * Flag (High/Low/Normal if present)
   * Remarks/comments
   * Doctor’s name and designation (if present)
   * Lab name, report date, patient name (if present)

**Parsing rules:**
* Always look for headers like: 'Test', 'Investigation', 'Parameter', 'Result', 'Value', 'Unit', 'Reference Range', 'Normal Range', 'Remarks', 'Comments'.
* For each **row** or **section**, match the **test name** with its **result** and **reference range** in the same row or aligned column, even if spacing is irregular.
* If multiple numbers appear, use:
  * Column headers
  * Units (e.g., mg/dL, µmol/L, mEq/L, % etc.)
  * Proximity to “Result” / “Reference Range” labels
  to decide which is the **actual result** and which is the reference range.
* Ignore page numbers, barcodes, sample IDs, or unrelated numeric codes as test results.
* If something is unclear, **leave that field empty rather than guessing**.

**Output format (JSON array):**
Return a JSON object with:
{
  "patient_name": "...",
  "lab_name": "...",
  "report_date": "...",
  "doctor_name": "...",
  "tests": [
    {
      "test_name": "Serum Creatinine",
      "result_value": "1.4",
      "unit": "mg/dL",
      "reference_range": "0.6 - 1.2",
      "flag": "High",
      "remarks": ""
    }
  ]
}
* Use null for unknown fields.
* Keep test_name exactly as in the report (or minimally cleaned).
`;

export const extractLabReportDetails = async (file: File): Promise<{ markdownTable: string; jsonResult: { encounters: LabReportEncounter[] } }> => {
    try {
        const filePart = await fileToGenerativePart(file);
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                { role: 'user', parts: [{ text: LAB_REPORT_PROMPT }, filePart] }
            ],
            config: {
                responseMimeType: 'application/json',
            }
        });

        const jsonResponse = JSON.parse(response.text || '{}');
        
        // Transform the LLM response into our app's data structure
        const tests = jsonResponse.tests || [];
        const encounter: LabReportEncounter = {
            encounter_date: jsonResponse.report_date || new Date().toISOString().split('T')[0],
            lab_name: jsonResponse.lab_name || 'Unknown Lab',
            overall_remarks: `Doctor: ${jsonResponse.doctor_name || 'N/A'}`,
            panels: [{
                panel_name: 'Extracted Results',
                tests: tests.map((t: any) => ({
                    test_name: t.test_name,
                    raw_value: String(t.result_value),
                    raw_unit: t.unit,
                    reference_range: t.reference_range ? String(t.reference_range) : null,
                    flag: t.flag === 'High' ? 'H' : t.flag === 'Low' ? 'L' : t.flag === 'Critical' ? 'CRITICAL' : 'N'
                }))
            }]
        };

        // Generate Markdown Table for display if needed (though the app mainly uses the object)
        let markdownTable = `| Test | Value | Unit | Ref. Range | Flag |\n|---|---|---|---|---|\n`;
        tests.forEach((t: any) => {
            markdownTable += `| ${t.test_name} | ${t.result_value} | ${t.unit || '-'} | ${t.reference_range || '-'} | ${t.flag || '-'} |\n`;
        });

        return { markdownTable, jsonResult: { encounters: [encounter] } };

    } catch (error) {
        console.error("Gemini Lab Extraction Error:", error);
        throw new Error("Failed to analyze the lab report. Please ensure the image is clear.");
    }
};


// --- PRESCRIPTION EXTRACTION ---

const PRESCRIPTION_PROMPT = `
Extract medication details and doctor information from this prescription image. Be aggressive in finding names and dates.

**Instructions:**
1. **Doctor Name:** Search for text starting with "Dr." or near the top header. If unclear but a hospital name is present, look near it.
2. **Date:** Find the prescription date (DD/MM/YYYY or similar). It is usually at the top or near the doctor's signature.
3. **Medications:** List every medicine found.
   - **Frequency:** Look for "1-0-1", "BD", "OD", "Once a day", "Twice daily". If found, standardize it (e.g., "1-0-1"). If implicit (e.g. "Daily"), use "OD".
   - **Duration:** Look for "5 days", "1 week", "1 month". If not explicitly stated but implied (e.g. chronic meds), leave null.
   - **Instructions:** "After food", "Before food", etc.

Return a JSON object:
{
  "encounters": [
    {
      "encounter_date": "YYYY-MM-DD" (or null if not found),
      "facility_name": "...",
      "doctor_name": "..." (try hard to find this, do not return null if "Dr." is visible),
      "medications": [
        {
          "drug_name": "...",
          "strength_value": number,
          "strength_unit": "mg/g/mcg",
          "frequency_raw": "1-0-1",
          "duration_value": number,
          "duration_unit": "days/weeks",
          "instructions": "..."
        }
      ],
      "advice": ["..."],
      "follow_ups": ["..."]
    }
  ]
}
`;

export const extractPrescriptionDetails = async (file: File): Promise<{ markdownTable: string; jsonResult: { encounters: OcrEncounter[] } }> => {
     try {
        const filePart = await fileToGenerativePart(file);
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                { role: 'user', parts: [{ text: PRESCRIPTION_PROMPT }, filePart] }
            ],
            config: {
                responseMimeType: 'application/json',
            }
        });

        // Safe parsing to handle potential non-JSON output (though config enforces it mostly)
        let jsonResult: { encounters: OcrEncounter[] } = { encounters: [] };
        try {
             jsonResult = JSON.parse(response.text || '{"encounters": []}');
        } catch (e) {
             console.warn("Failed to parse JSON from Gemini, returning empty structure.");
        }
        
        // Ensure encounters array exists
        if (!jsonResult.encounters) {
            jsonResult.encounters = [];
        }
        
        // Generate a simple markdown summary
        let markdownTable = `| Medicine | Frequency | Duration |\n|---|---|---|\n`;
        if (jsonResult.encounters && jsonResult.encounters.length > 0) {
             jsonResult.encounters[0].medications.forEach((m: any) => {
                 markdownTable += `| ${m.drug_name} | ${m.frequency_raw || '-'} | ${m.duration_value ? m.duration_value + ' ' + m.duration_unit : '-'} |\n`;
             });
        }

        return { markdownTable, jsonResult };

    } catch (error) {
        console.error("Gemini Prescription Extraction Error:", error);
        // Return a safe fallback instead of crashing, allowing the user to try again or see a manual entry option (future feature)
        return { 
            markdownTable: "", 
            jsonResult: { encounters: [] } 
        };
    }
};

// --- CHATBOT ---

export const getChatbotResponse = async (query: string, contextChunks: KBChunk[]): Promise<ChatbotResponse> => {
    const contextText = contextChunks.map(c => c.answer).join('\n---\n');
    const prompt = `${SYSTEM_PROMPT}\n\n**Context from KB:**\n${contextText}\n\n**User Query:** ${query}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                responseMimeType: 'application/json',
                responseSchema: chatbotResponseSchema as Schema
            }
        });
        return JSON.parse(response.text || '{}') as ChatbotResponse;
    } catch (error) {
        console.error("Chatbot Error:", error);
         return {
            text: "I'm having trouble connecting to my knowledge base right now.",
            citations: [],
            suggested_followups: [],
            ui_action: { type: 'none', target: null, note: null },
            tool_call: null,
            safety: { triage: 'none', notes: null }
        };
    }
};

export const getGeneralChatResponse = async (query: string): Promise<ChatbotResponse> => {
     const prompt = `${SYSTEM_PROMPT}\n\n**User Query:** ${query}\n\n(No specific KB context found. Answer generally based on app capabilities or politely decline if out of scope.)`;
     
      try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                responseMimeType: 'application/json',
                responseSchema: chatbotResponseSchema as Schema
            }
        });
        return JSON.parse(response.text || '{}') as ChatbotResponse;
    } catch (error) {
        console.error("Chatbot General Error:", error);
        return {
            text: "I'm having trouble answering that right now.",
            citations: [],
            suggested_followups: [],
            ui_action: { type: 'none', target: null, note: null },
            tool_call: null,
            safety: { triage: 'none', notes: null }
        };
    }
};

// --- OTHER SERVICES (Mock for now) ---

export const getFoodSubstitutions = async (
    itemToReplace: OldMealItem,
    context: { mealName: MealPlan['meal_name']; dietType: string; culturalPreference: string },
    excludeItems: string[]
): Promise<OldMealItem[] | null> => {
    // This is a mock implementation. In a real app, this would call the Gemini API.
    await new Promise(res => setTimeout(res, 500));
    return FOOD_DATASET.filter(food => food.allowedSlots.includes(context.mealName))
        .slice(0, 4)
        .map(food => ({
            food_item: food.foodItem,
            grams: food.gramsPerUnit,
            protein_g: food.proteinPerGram * food.gramsPerUnit,
            sodium_mg: food.sodiumPerGram * food.gramsPerUnit,
            potassium_mg: food.potassiumPerGram * food.gramsPerUnit,
            kcal: food.energyPerGram * food.gramsPerUnit,
            phosphorus_mg: food.phosphorusPerGram * food.gramsPerUnit,
            household_quantity: `1 ${food.quantityUnit}`
        }));
};
