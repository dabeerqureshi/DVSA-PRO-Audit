'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { AuditedRecord } from '../lib/types';
import { Filter, Calendar, Gauge, X } from 'lucide-react';

type YearFilter = 'all' | number;
type MileageFilter = 'all' | string;

const YEAR_MIN = 2020;
const YEAR_MAX = 2026;

const MILEAGE_RANGES: { value: MileageFilter; label: string; min: number; max: number }[] = [
  { value: 'all', label: 'All Mileage', min: -Infinity, max: Infinity },
  { value: '0_10k', label: '0–10K', min: 0, max: 10000 },
  { value: '10_20k', label: '10K–20K', min: 10000, max: 20000 },
  { value: '20_30k', label: '20K–30K', min: 20000, max: 30000 },
  { value: '30_40k', label: '30K–40K', min: 30000, max: 40000 },
  { value: '40_50k', label: '40K–50K', min: 40000, max: 50000 },
  { value: '50_60k', label: '50K–60K', min: 50000, max: 60000 },
  { value: '60_70k', label: '60K–70K', min: 60000, max: 70000 },
  { value: '70_80k', label: '70K–80K', min: 70000, max: 80000 },
  { value: '80_90k', label: '80K–90K', min: 80000, max: 90000 },
  { value: '90_100k', label: '90K–100K', min: 90000, max: 100000 },
  { value: 'over100k', label: 'Over 100K', min: 100000, max: Infinity },
];

interface FilterBarProps {
  records: AuditedRecord[];
  onFilter: (filteredRecords: AuditedRecord[]) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  records,
  onFilter,
}) => {
  const [selectedYear, setSelectedYear] = useState<YearFilter>('all');
  const [selectedMileage, setSelectedMileage] = useState<MileageFilter>('all');

  const availableYears = useMemo(() => {
    const dataYears: number[] = [];
    for (const r of records) {
      if (r._dvsaYear !== null && !dataYears.includes(r._dvsaYear)) {
        dataYears.push(r._dvsaYear);
      }
    }
    const years: number[] = [];
    for (let y = YEAR_MIN; y <= YEAR_MAX; y++) years.push(y);
    for (const y of dataYears) if (!years.includes(y)) years.push(y);
    return years.sort((a, b) => b - a);
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (selectedYear !== 'all') {
        if (r._dvsaYear === null || r._dvsaYear !== selectedYear) return false;
      }
      if (selectedMileage !== 'all') {
        const mil = r._parsedMileage;
        if (mil === null) return false;
        const range = MILEAGE_RANGES.find((rng) => rng.value === selectedMileage);
        if (!range) return false;
        if (!(mil >= range.min && mil <= range.max)) return false;
      }
      return true;
    });
  }, [records, selectedYear, selectedMileage]);

  const activeCount =
    (selectedYear !== 'all' ? 1 : 0) +
    (selectedMileage !== 'all' ? 1 : 0);

  const clearFilters = useCallback(() => {
    setSelectedYear('all');
    setSelectedMileage('all');
  }, []);

  useEffect(() => {
    onFilter(filteredRecords);
  }, [filteredRecords, onFilter]);

  const chip = (active: boolean) =>
    active
      ? 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white shadow-sm'
      : 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="p-3 sm:p-3.5 border-b border-slate-100">
        <div className="flex items-center space-x-2 mb-3">
          <Filter className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Filters
          </h3>
          {activeCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-indigo-100 text-indigo-700">
              {activeCount} active
            </span>
          )}
          {activeCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto text-xs font-semibold text-slate-500 hover:text-indigo-600 underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Clear all
            </button>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-700 shrink-0">Year</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              role="checkbox"
              aria-checked={selectedYear === 'all'}
              onClick={() => setSelectedYear('all')}
              className={chip(selectedYear === 'all')}
            >
              All
            </button>
            {availableYears.map((y) => (
              <button
                key={y}
                type="button"
                role="checkbox"
                aria-checked={selectedYear === y}
                onClick={() => setSelectedYear(y)}
                className={chip(selectedYear === y)}
              >
                {y}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-700 shrink-0">Mileage</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {MILEAGE_RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                role="checkbox"
                aria-checked={selectedMileage === r.value}
                onClick={() => setSelectedMileage(r.value)}
                className={chip(selectedMileage === r.value)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="text-[11px] text-slate-400">
            {filteredRecords.length} of {records.length} records
          </div>
        </div>
      </div>
    </div>
  );
};
