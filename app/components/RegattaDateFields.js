"use client";
import { useState } from "react";
import { buildDateString, isValidDateParts, parseRegattaDate } from "@/lib/regatta-dates";

const EMPTY = { sm: "", sd: "", sy: "", em: "", ed: "", ey: "", multi: false };

function fromRegatta(regatta) {
  const [sm = "", sd = "", sy = ""] = (regatta?.date || "").split("/");
  const [em = "", ed = "", ey = ""] = (regatta?.end_date || "").split("/");
  return { sm, sd, sy, em, ed, ey, multi: !!regatta?.end_date };
}

// State + validation for a regatta's start date and optional end date.
export function useRegattaDates(regatta) {
  const [f, setF] = useState(() => (regatta ? fromRegatta(regatta) : EMPTY));

  const startOk = isValidDateParts(f.sm, f.sd, f.sy);
  const endFilled = !!(f.em && f.ed && f.ey.length === 4);
  const endOk = isValidDateParts(f.em, f.ed, f.ey);
  const start = startOk ? parseRegattaDate(buildDateString(f.sm, f.sd, f.sy)) : null;
  const end = endOk ? parseRegattaDate(buildDateString(f.em, f.ed, f.ey)) : null;

  let error = "";
  if (f.multi) {
    if (endFilled && !endOk) error = "Enter a valid end date.";
    else if (endOk && start && end < start) error = "The end date can't be before the start date.";
  }
  const valid = startOk && (!f.multi || (endOk && !error));

  return {
    f,
    set: (key, value) => setF((prev) => ({ ...prev, [key]: value.replace(/\D/g, "") })),
    setMulti: (multi) => setF((prev) => ({ ...prev, multi, ...(multi ? {} : { em: "", ed: "", ey: "" }) })),
    reset: (r) => setF(r ? fromRegatta(r) : EMPTY),
    startOk,
    valid,
    error,
    date: startOk ? buildDateString(f.sm, f.sd, f.sy) : null,
    // A "range" that ends on the first day is just a one-day regatta
    endDate: f.multi && endOk && end > start ? buildDateString(f.em, f.ed, f.ey) : null,
  };
}

function Row({ prefix, f, set, compact }) {
  const box = compact ? "px-2 py-2.5" : "px-3 py-3.5";
  const fields = [
    { k: `${prefix}m`, ph: compact ? "MM" : "05", label: "Month", max: 2, w: compact ? "w-14" : "w-16" },
    { k: `${prefix}d`, ph: compact ? "DD" : "12", label: "Day", max: 2, w: compact ? "w-14" : "w-16" },
    { k: `${prefix}y`, ph: compact ? "YYYY" : "2026", label: "Year", max: 4, w: compact ? "w-20" : "w-24" },
  ];
  return (
    <div className="flex gap-2">
      {fields.map(({ k, ph, label, max, w }) => (
        <div key={k} className="flex flex-col items-center gap-1">
          <input
            value={f[k]}
            onChange={(e) => set(k, e.target.value)}
            placeholder={ph}
            maxLength={max}
            inputMode="numeric"
            className={`${w} ${box} rounded-2xl text-sm text-center text-gray-900 border outline-none placeholder-gray-400`}
            style={{ borderColor: "#e0e0e0" }}
          />
          {!compact && <p className="text-xs text-gray-400">{label}</p>}
        </div>
      ))}
    </div>
  );
}

export default function RegattaDateFields({ dates, compact = false, required = true }) {
  const { f, set, setMulti, error } = dates;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-gray-700 font-medium">{f.multi ? "Start date" : "Date"}{required ? " *" : ""}</p>
      <Row prefix="s" f={f} set={set} compact={compact} />

      {f.multi ? (
        <>
          <div className="flex items-center justify-between mt-1">
            <p className="text-sm text-gray-700 font-medium">End date *</p>
            <button type="button" onClick={() => setMulti(false)} className="text-xs font-semibold" style={{ color: "#0161F0" }}>
              Remove end date
            </button>
          </div>
          <Row prefix="e" f={f} set={set} compact={compact} />
          {error && <p className="text-xs" style={{ color: "#d32f2f" }}>{error}</p>}
        </>
      ) : (
        <button type="button" onClick={() => setMulti(true)} className="self-start text-sm font-semibold" style={{ color: "#0161F0" }}>
          + Add end date (multi-day regatta)
        </button>
      )}
    </div>
  );
}
