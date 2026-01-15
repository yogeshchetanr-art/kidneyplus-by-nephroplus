import React from 'react';

export function Badge({
  label, value, band, unit = ""
}: { label: string; value: number; band: [number, number]; unit?: string }) {
  const [lo, hi] = band;
  const inBand = value >= lo && value <= hi;
  const color = inBand ? "#0a7c2f" : value < lo ? "#b58100" : "#b58100";
  const text = inBand ? "OK" : value < lo ? `+${lo - value}` : `−${value - hi}`;
  return (
    <span style={{ borderColor: color, color }} className="px-2 py-1 border rounded-full font-semibold">
      {label}: {value}{unit} <span className="opacity-70 font-normal">({text})</span>
    </span>
  );
}
export function Cap({
  label, value, cap, unit = ""
}: { label: string; value: number; cap: number; unit?: string }) {
  const ok = value <= cap;
  const color = ok ? "#0a7c2f" : "#b00020";
  return (
    <span style={{ borderColor: color, color }} className="px-2 py-1 border rounded-full font-semibold">
      {label}: {value}{unit} <span className="opacity-70 font-normal">/ {cap}</span>
    </span>
  );
}
