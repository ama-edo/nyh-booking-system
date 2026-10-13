/**
 * StaffTable — Phase 3.12.
 *
 * Sortable staff management table with:
 * - Avatar initials, name, email
 * - Role badge (Admin / Staff)
 * - Active status toggle
 * - Last login timestamp
 * - Inline role change dropdown
 */

import { useState } from 'react';
import type { AdminStaffRow } from '@/types/admin';
import { ADMIN_ROLE_LABELS } from '@/types/admin';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

interface StaffTableProps {
  staff: AdminStaffRow[];
  currentAdminId: string;
  onToggleActive: (staffId: string, isActive: boolean) => void;
  onChangeRole: (staffId: string, role: AdminStaffRow['role']) => void;
  isLoading: boolean;
}

// ---- Helpers ----

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

const AVATAR_COLORS = [
  'bg-brand-200 text-brand-800',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
];

function avatarColor(id: string): string {
  const sum = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function formatLastLogin(lastLoginAt: string | null): string {
  if (!lastLoginAt) return 'Belum pernah';
  try {
    return formatDistanceToNow(parseISO(lastLoginAt), { addSuffix: true, locale: id });
  } catch {
    return '—';
  }
}

// ---- Component ----

export function StaffTable({
  staff,
  currentAdminId,
  onToggleActive,
  onChangeRole,
  isLoading,
}: StaffTableProps) {
  const [openRoleMenu, setOpenRoleMenu] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
        <div className="p-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-xl bg-warm-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className="border-b divide-warm-200 bg-warm-50">
              <th className="px-5 py-3 text-left text-xs font-semibold text-warm-600 uppercase tracking-wide">
                Staf
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-warm-600 uppercase tracking-wide">
                Peran
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-warm-600 uppercase tracking-wide">
                Login Terakhir
              </th>
              <th className="px-5 py-3 text-center text-xs font-semibold text-warm-600 uppercase tracking-wide">
                Status
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-warm-600 uppercase tracking-wide">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-100">
            {staff.map((member) => {
              const isSelf = member.id === currentAdminId;
              return (
                <tr
                  key={member.id}
                  className="hover:bg-warm-50 transition-colors"
                >
                  {/* Avatar + Name + Email */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={[
                          'w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-xs font-bold',
                          avatarColor(member.id),
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        {getInitials(member.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-950 truncate">
                          {member.name}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] font-medium text-warm-400 normal-case">
                              (Anda)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-warm-500 truncate">{member.email}</p>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="px-5 py-3.5">
                    <div className="relative inline-block">
                      <button
                        type="button"
                        id={`role-btn-${member.id}`}
                        disabled={isSelf}
                        onClick={() =>
                          setOpenRoleMenu(openRoleMenu === member.id ? null : member.id)
                        }
                        className={[
                          'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors',
                          member.role === 'admin'
                            ? 'bg-brand-100 text-brand-800 hover:bg-brand-200'
                            : 'bg-warm-100 text-warm-700 hover:bg-warm-200',
                          isSelf ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
                        ].join(' ')}
                        title={isSelf ? 'Tidak dapat mengubah peran sendiri' : 'Ubah peran'}
                      >
                        {ADMIN_ROLE_LABELS[member.role]}
                        {!isSelf && (
                          <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                          </svg>
                        )}
                      </button>

                      {/* Dropdown */}
                      {openRoleMenu === member.id && (
                        <div className="absolute left-0 top-full mt-1 z-20 w-36 bg-white rounded-xl border divide-warm-200 shadow-lg py-1">
                          {(['admin', 'staff'] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => {
                                onChangeRole(member.id, r);
                                setOpenRoleMenu(null);
                              }}
                              className={[
                                'w-full text-left px-3 py-2 text-xs font-medium hover:bg-warm-50 transition-colors',
                                member.role === r ? 'text-brand-800 font-semibold' : 'text-warm-700',
                              ].join(' ')}
                            >
                              {ADMIN_ROLE_LABELS[r]}
                              {member.role === r && ' ✓'}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Last Login */}
                  <td className="px-5 py-3.5 text-xs text-warm-500 whitespace-nowrap">
                    {formatLastLogin(member.lastLoginAt)}
                  </td>

                  {/* Active Status Toggle */}
                  <td className="px-5 py-3.5 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={member.isActive}
                      disabled={isSelf}
                      onClick={() => onToggleActive(member.id, !member.isActive)}
                      title={
                        isSelf
                          ? 'Tidak dapat menonaktifkan akun sendiri'
                          : member.isActive
                            ? 'Nonaktifkan akun'
                            : 'Aktifkan akun'
                      }
                      className={[
                        'relative inline-flex w-10 h-5 rounded-full transition-colors duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-1',
                        isSelf ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                        member.isActive ? 'bg-emerald-500' : 'bg-warm-300',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'inline-block w-4 h-4 mt-0.5 rounded-full bg-white shadow-sm transform transition-transform duration-200',
                          member.isActive ? 'translate-x-5' : 'translate-x-0.5',
                        ].join(' ')}
                      />
                    </button>
                  </td>

                  {/* Created At */}
                  <td className="px-5 py-3.5 text-right">
                    <span className="text-xs text-warm-400">
                      Dibuat {member.createdAt}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {staff.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-sm text-warm-500">Belum ada data staf.</p>
        </div>
      )}
    </div>
  );
}
