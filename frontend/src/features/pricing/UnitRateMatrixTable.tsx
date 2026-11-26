/**
 * UnitRateMatrixTable — Phase 3.10 Pricing & Promotion.
 *
 * Matrix table comparing base rates, weekend surge (+15%), and peak season rates (+25%),
 * with inline base rate quick-editing.
 */

import { useState } from 'react';
import { formatIDR } from '@/utils/currency';
import type { UnitPricingRow } from '@/types/admin';
import type { AccommodationType } from '@/types/accommodation';

interface UnitRateMatrixTableProps {
  rows: UnitPricingRow[];
  onRateChange: (unitId: string, newRate: number) => void;
}

function UnitTypeBadge({ type }: { type: AccommodationType }) {
  const map: Record<AccommodationType, { label: string; className: string }> = {
    private_room: {
      label: 'Studio',
      className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    villa: {
      label: 'Villa',
      className: 'bg-purple-50 text-purple-700 border border-purple-200',
    },
    dormitory: {
      label: 'Dormitory',
      className: 'bg-amber-50 text-amber-700 border border-amber-200',
    },
  };

  const info = map[type] ?? { label: type, className: 'bg-warm-100 text-warm-700' };

  return (
    <span
      className={[
        'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold',
        info.className,
      ].join(' ')}
    >
      {info.label}
    </span>
  );
}

export function UnitRateMatrixTable({ rows, onRateChange }: UnitRateMatrixTableProps) {
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [rateInput, setRateInput] = useState('');

  function startEdit(row: UnitPricingRow) {
    setEditingUnitId(row.unitId);
    setRateInput(String(row.baseRate));
  }

  function handleSave(unitId: string) {
    const parsed = parseInt(rateInput, 10);
    if (!isNaN(parsed) && parsed > 0) {
      onRateChange(unitId, parsed);
    }
    setEditingUnitId(null);
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      <div className="px-6 py-4.5 border-b divide-warm-200 bg-warm-50/50 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-brand-950 text-base">
            Unit Rate Matrix & Multipliers
          </h2>
          <p className="text-xs text-warm-500 mt-0.5">
            Compare base pricing against dynamic surge and seasonal multipliers.
          </p>
        </div>
        <span className="text-xs text-warm-400 font-mono">
          {rows.length} Units Active
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-warm-700">
          <thead className="bg-warm-50 text-warm-600 text-xs font-medium uppercase tracking-wider border-b divide-warm-200 select-none">
            <tr>
              <th scope="col" className="px-6 py-3.5">
                Unit / Property
              </th>
              <th scope="col" className="px-6 py-3.5">
                Category
              </th>
              <th scope="col" className="px-6 py-3.5">
                Standard Base Rate
              </th>
              <th scope="col" className="px-6 py-3.5">
                Weekend (+15%)
              </th>
              <th scope="col" className="px-6 py-3.5">
                Peak Season (+25%)
              </th>
              <th scope="col" className="px-6 py-3.5 text-right">
                Quick Adjust
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-100">
            {rows.map((row) => {
              const isEditing = editingUnitId === row.unitId;

              return (
                <tr
                  key={row.unitId}
                  className="hover:bg-warm-50/60 transition-colors"
                >
                  {/* Unit & Property */}
                  <td className="px-6 py-4">
                    <div className="font-semibold text-brand-950 text-sm">
                      {row.unitName}
                    </div>
                    <div className="text-xs text-warm-500 mt-0.5">
                      {row.accommodationName}
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <UnitTypeBadge type={row.type} />
                  </td>

                  {/* Standard Base Rate */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="1000"
                          min="10000"
                          value={rateInput}
                          onChange={(e) => setRateInput(e.target.value)}
                          className="w-32 px-2.5 py-1 text-xs bg-white border border-brand-500 rounded-lg focus:outline-none font-mono font-bold text-brand-950"
                        />
                        <button
                          type="button"
                          onClick={() => handleSave(row.unitId)}
                          className="px-2.5 py-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingUnitId(null)}
                          className="px-2 py-1 text-xs text-warm-500 hover:bg-warm-100 rounded-lg cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div className="font-mono text-sm font-bold text-brand-950">
                          {formatIDR(row.baseRate)}
                        </div>
                        <div className="text-[11px] text-warm-400">per night</div>
                      </div>
                    )}
                  </td>

                  {/* Weekend Rate (+15%) */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-mono text-sm font-semibold text-amber-700">
                      {formatIDR(row.weekendRate)}
                    </div>
                    <div className="text-[11px] text-warm-400">Fri & Sat</div>
                  </td>

                  {/* Peak Season (+25%) */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-mono text-sm font-semibold text-purple-700">
                      {formatIDR(row.peakRate)}
                    </div>
                    <div className="text-[11px] text-warm-400">Jul–Aug, Holidays</div>
                  </td>

                  {/* Quick Adjust */}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => startEdit(row)}
                        className="px-3 py-1 text-xs font-semibold text-brand-700 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors cursor-pointer"
                      >
                        Edit Rate
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
