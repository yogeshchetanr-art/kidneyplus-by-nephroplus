
import React, { useMemo, useState, useEffect } from "react";
import { WeeklyPlan, DayPlan, MealItem, Nutrients, Caps, Targets } from '../types';
import { Badge, Cap } from './AdjusterBadges';
import { clamp } from '../utils/mathUtils';
import { TrashIcon } from './icons';

type Props = {
  plan: WeeklyPlan;   // from CP-SAT, unchanged schema
  caps: Caps;
  targets: Targets;
  step?: number;    // default 0.5
  maxMultiplier?: number; // default 3.0
  onExport?: (adjusted: WeeklyPlan) => void;
  readOnly?: boolean;
};

const DAY_STYLES = [
  'bg-blue-50 border-blue-200',       // Monday
  'bg-emerald-50 border-emerald-200', // Tuesday
  'bg-amber-50 border-amber-200',     // Wednesday
  'bg-violet-50 border-violet-200',   // Thursday
  'bg-rose-50 border-rose-200',       // Friday
  'bg-cyan-50 border-cyan-200',       // Saturday
  'bg-fuchsia-50 border-fuchsia-200', // Sunday
];

function sumNutrients(meals: MealItem[]): Nutrients {
  return meals.reduce(
    (acc, m) => {
      const q = m.quantity_multiplier ?? 1;
      acc.kcal += (m.kcal || 0) * q;
      acc.protein += (m.protein || 0) * q;
      acc.potassium += (m.potassium || 0) * q;
      acc.sodium += (m.sodium || 0) * q;
      if (typeof m.phosphorus === "number") acc.phosphorus = (acc.phosphorus ?? 0) + (m.phosphorus! * q);
      return acc;
    },
    { kcal: 0, protein: 0, potassium: 0, sodium: 0, phosphorus: 0 } as Nutrients
  );
}

function wouldExceedHardCaps(
  dayMeals: MealItem[],
  idx: number,
  delta: number,
  caps: Caps
): { exceeds: boolean; reason?: string; overBy?: number } {
  const m = dayMeals[idx];
  const currentQ = m.quantity_multiplier ?? 1;
  const newQ = currentQ + delta;
  if (newQ < 0) return { exceeds: true, reason: "Quantity cannot be negative" };

  // Predict totals with proposed change
  const baseTotals = sumNutrients(dayMeals);
  const dKcal = (m.kcal || 0) * delta;
  const dProt = (m.protein || 0) * delta;
  const dK = (m.potassium || 0) * delta;
  const dNa = (m.sodium || 0) * delta;
  const dPh = (m.phosphorus ?? 0) * delta;

  const newK = baseTotals.potassium + dK;
  const newNa = baseTotals.sodium + dNa;
  const newProt = baseTotals.protein + dProt;
  const newPh = (baseTotals.phosphorus ?? 0) + dPh;

  if (newK > caps.potassium_max) return { exceeds: true, reason: "Potassium cap", overBy: Math.ceil(newK - caps.potassium_max) };
  if (newNa > caps.sodium_max) return { exceeds: true, reason: "Sodium cap", overBy: Math.ceil(newNa - caps.sodium_max) };
  if (typeof caps.phosphorus_max === "number" && newPh > caps.phosphorus_max)
    return { exceeds: true, reason: "Phosphorus cap", overBy: Math.ceil(newPh - caps.phosphorus_max!) };
  if (typeof caps.protein_max === "number" && newProt > caps.protein_max)
    return { exceeds: true, reason: "Protein cap", overBy: Math.ceil(newProt - caps.protein_max!) };

  return { exceeds: false };
}

export default function WeeklyAdjuster({
  plan,
  caps,
  targets,
  step = 0.5,
  maxMultiplier = 3.0,
  onExport,
  readOnly = false,
}: Props) {
  // local copy with client-side quantity_multiplier defaults
  const [week, setWeek] = useState<WeeklyPlan>(() => ({
    ...plan,
    week: plan.week.map(d => ({
      ...d,
      meals: d.meals.map(m => ({ ...m, quantity_multiplier: m.quantity_multiplier ?? 1 }))
    })),
  }));

  // Sync if plan prop changes (e.g. loaded from DB)
  useEffect(() => {
      setWeek({
        ...plan,
        week: plan.week.map(d => ({
          ...d,
          meals: d.meals.map(m => ({ ...m, quantity_multiplier: m.quantity_multiplier ?? 1 }))
        })),
      });
  }, [plan]);

  const { kcal_target, kcal_tol, protein_target, protein_tol } = targets;
  const kcalMin = Math.floor((1 - kcal_tol) * kcal_target);
  const kcalMax = Math.ceil((1 + kcal_tol) * kcal_target);
  const protMin = Math.floor((1 - protein_tol) * protein_target);
  const protMaxBand = Math.ceil((1 + protein_tol) * protein_target);
  const hardProtMax = typeof caps.protein_max === "number" ? Math.min(caps.protein_max, protMaxBand) : protMaxBand;

  const setQuantity = (dayIdx: number, mealIdx: number, newQ: number) => {
    setWeek(w => {
      const W = structuredClone(w);
      W.week[dayIdx].meals[mealIdx].quantity_multiplier = newQ;
      return W;
    });
  };

  const handleBump = (dayIdx: number, mealIdx: number, dir: 1 | -1) => {
    if (readOnly) return;
    const meals = week.week[dayIdx].meals;
    const m = meals[mealIdx];
    const cur = m.quantity_multiplier ?? 1;
    const delta = dir * step;
    const next = clamp(cur + delta, 0, maxMultiplier);

    // Check caps
    const { exceeds, reason, overBy } = wouldExceedHardCaps(meals, mealIdx, next - cur, caps);
    if (exceeds) {
      alert(`Blocked: ${reason}${overBy ? ` (by ${overBy})` : ""}`);
      return;
    }
    setQuantity(dayIdx, mealIdx, next);
  };
  
  const handleRemove = (dayIdx: number, mealIdx: number) => {
      if (readOnly) return;
      if (window.confirm("Remove this item from the plan?")) {
          setQuantity(dayIdx, mealIdx, 0);
      }
  };

  const dayTotals = useMemo(() => week.week.map(d => sumNutrients(d.meals)), [week]);

  return (
    <div className="w-full flex flex-col gap-6">
      {week.week.map((day, dIdx) => {
        const styleClass = DAY_STYLES[dIdx % DAY_STYLES.length];
        return (
        <section key={day.day} className={`rounded-2xl border p-4 shadow-sm ${styleClass}`}>
          <header className="flex flex-col md:flex-row items-start md:items-center justify-between mb-3 gap-2">
            <h3 className="text-lg font-bold text-gray-800">{day.day}</h3>
            <div className="flex flex-wrap gap-2 text-xs bg-white/60 p-2 rounded-lg">
              <Badge label="Kcal" value={Math.round(dayTotals[dIdx].kcal)} band={[kcalMin, kcalMax]} />
              <Badge label="Protein" value={Math.round(dayTotals[dIdx].protein)} band={[protMin, hardProtMax]} unit="g" />
              <Cap label="K" value={Math.round(dayTotals[dIdx].potassium)} cap={caps.potassium_max} unit="mg" />
              <Cap label="Na" value={Math.round(dayTotals[dIdx].sodium)} cap={caps.sodium_max} unit="mg" />
              {"phosphorus_max" in caps && typeof caps.phosphorus_max === "number" ? (
                <Cap label="Phos" value={Math.round(dayTotals[dIdx].phosphorus ?? 0)} cap={caps.phosphorus_max!} unit="mg" />
              ) : null}
            </div>
          </header>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {day.meals
                .map((m, originalIdx) => ({ m, originalIdx }))
                .filter(({ m }) => (m.quantity_multiplier ?? 1) > 0)
                .map(({ m, originalIdx }) => (
                  <article key={`${day.day}-${m.slot}-${m.food_item}`} className="border rounded-xl p-3 bg-white shadow-sm hover:shadow-md transition-shadow relative group">
                    {!readOnly && (
                        <button 
                            onClick={() => handleRemove(dIdx, originalIdx)}
                            className="absolute top-2 right-2 text-gray-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove item"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    )}
                    <div className="text-xs font-bold uppercase tracking-wide text-primary-dark mb-1">{m.slot}</div>
                    <div className="font-medium text-text-primary pr-6 leading-tight mb-1">{m.food_item}</div>
                    <div className="text-xs text-text-secondary mb-2">Base Serving: {m.portion_size_g} g</div>

                    <div className="bg-gray-50 rounded-lg p-2 mb-2">
                      <p className="text-[10px] font-bold text-text-primary uppercase mb-1">Key Nutrients</p>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                        <span className="font-semibold text-text-primary">Calories: {Math.round(m.kcal)}</span>
                        <span className="font-semibold text-text-primary">Protein: {m.protein.toFixed(1)}g</span>
                        <span className="text-text-secondary">K: {m.potassium.toFixed(0)}mg</span>
                        <span className="text-text-secondary">Na: {m.sodium.toFixed(0)}mg</span>
                        {"phosphorus" in m && typeof m.phosphorus === "number" && (
                          <span className="text-text-secondary col-span-2">Phos: {m.phosphorus!.toFixed(0)}mg</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                      <div className="text-sm font-medium text-text-secondary">
                        Qty: <span className="text-text-primary font-bold">{(m.quantity_multiplier ?? 1).toFixed(1)}</span>
                      </div>
                      {!readOnly && (
                        <div className="flex gap-1">
                            <button
                                aria-label="decrease portion"
                                className="w-6 h-6 flex items-center justify-center border rounded bg-white shadow-sm hover:bg-gray-50 disabled:opacity-50 text-primary font-bold"
                                onClick={() => handleBump(dIdx, originalIdx, -1)}
                                disabled={(m.quantity_multiplier ?? 1) <= 0}
                            >−</button>
                            <button
                                aria-label="increase portion"
                                className="w-6 h-6 flex items-center justify-center border rounded bg-white shadow-sm hover:bg-gray-50 disabled:opacity-50 text-primary font-bold"
                                onClick={() => handleBump(dIdx, originalIdx, +1)}
                                disabled={(m.quantity_multiplier ?? 1) >= maxMultiplier}
                            >+</button>
                        </div>
                      )}
                    </div>
                  </article>
            ))}
            {day.meals.filter(m => (m.quantity_multiplier ?? 1) > 0).length === 0 && (
                <div className="col-span-full text-center text-gray-500 text-sm py-6 italic bg-white/50 rounded-lg border border-dashed border-gray-300">No meals planned for this day.</div>
            )}
          </div>
        </section>
      )})}

      {!readOnly && onExport && (
        <div className="flex justify-end mt-4 pb-10">
            <button
            className="px-6 py-3 rounded-xl bg-primary text-white font-bold shadow-lg hover:bg-primary-dark hover:shadow-xl transition-all"
            onClick={() => onExport(week)}
            >
            Save Diet Plan
            </button>
        </div>
      )}
    </div>
  );
}
