'use client';

import { useState } from 'react';

// ---------------------------------------------------------------------------
// AgentCard
//
// Horizontal selectable card for agent assignment flows.
// Shares the same visual token set as SelectableCard (same border treatment,
// colors, interaction patterns) but uses a horizontal layout suited to list/
// modal contexts where the primary identifier is a person, not a type.
//
// All critical visual properties use inline styles to avoid Tailwind JIT
// purging of dynamic class names.
// ---------------------------------------------------------------------------

export interface AgentCardProps {
  name: string;
  initials: string;
  avatarColor: string;
  /** Contacts currently assigned to this agent */
  assignedCount: number;
  /** If provided, renders a workload progress bar */
  totalCapacity?: number;
  /** If provided, renders an "X after" preview pill */
  afterCount?: number;
  isSelected: boolean;
  onClick: () => void;
  /** Default: 'radio'. Pass 'checkbox' for future multi-select flows. */
  selectionMode?: 'radio' | 'checkbox';
}

export function AgentCard({
  name,
  initials,
  avatarColor,
  assignedCount,
  totalCapacity,
  afterCount,
  isSelected,
  onClick,
  selectionMode = 'radio',
}: AgentCardProps) {
  const [hovered, setHovered] = useState(false);

  // ── Shared tokens (mirror SelectableCard) ───────────────────────────────
  const BLUE        = '#2563EB';
  const BLUE_LIGHT  = '#EFF6FF';
  const BLUE_HOVER  = '#F5F8FF';
  const BLUE_RING   = '#93C5FD';
  const GRAY_BORDER = '#D1D5DB';
  const GRAY_ICON   = '#9CA3AF';

  const borderColor = isSelected ? BLUE       : hovered ? BLUE_RING   : GRAY_BORDER;
  const borderWidth = isSelected ? 2          : 1;
  const bgColor     = isSelected ? BLUE_LIGHT : hovered ? BLUE_HOVER  : '#FFFFFF';
  const nameColor   = isSelected ? '#1E40AF'  : '#111827';

  // Workload bar fill color
  const barPct  = totalCapacity ? Math.min(100, (assignedCount / totalCapacity) * 100) : 0;
  const barFill = isSelected ? BLUE : '#D1D5DB';

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        width: '100%',
        textAlign: 'left',
        cursor: 'pointer',
        padding: '12px 14px',
        borderRadius: 12,
        border: `${borderWidth}px solid ${borderColor}`,
        backgroundColor: bgColor,
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
        outline: 'none',
      }}
    >
      {/* ── Avatar ─────────────────────────────────────────────────────── */}
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: '50%',
          backgroundColor: avatarColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: 13,
          color: '#FFFFFF',
          flexShrink: 0,
          letterSpacing: '0.02em',
        }}
      >
        {initials}
      </div>

      {/* ── Info ───────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: nameColor,
            marginBottom: 2,
            lineHeight: 1.3,
            transition: 'color 0.15s ease',
          }}
        >
          {name}
        </p>
        <p style={{ fontSize: 12, color: GRAY_ICON, margin: 0 }}>
          {assignedCount} currently assigned
        </p>

        {/* Workload progress bar (optional) */}
        {totalCapacity !== undefined && totalCapacity > 0 && (
          <div style={{ marginTop: 6 }}>
            <div
              style={{
                height: 4,
                backgroundColor: '#F3F4F6',
                borderRadius: 4,
                overflow: 'hidden',
                width: '100%',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${barPct}%`,
                  backgroundColor: barFill,
                  borderRadius: 4,
                  transition: 'background-color 0.15s ease',
                }}
              />
            </div>
            <p style={{ fontSize: 11, color: GRAY_ICON, marginTop: 3 }}>
              {assignedCount} / {totalCapacity} capacity
            </p>
          </div>
        )}
      </div>

      {/* ── After-assignment preview pill (optional) ────────────────────── */}
      {afterCount !== undefined && (
        <div
          style={{
            flexShrink: 0,
            padding: '3px 10px',
            borderRadius: 6,
            backgroundColor: isSelected ? '#DBEAFE' : '#F3F4F6',
            color: isSelected ? '#1D4ED8' : '#6B7280',
            fontSize: 12,
            fontWeight: 500,
            whiteSpace: 'nowrap',
            transition: 'background-color 0.15s ease, color 0.15s ease',
          }}
        >
          {afterCount} after
        </div>
      )}

      {/* ── Selection indicator (radio / checkbox) ──────────────────────── */}
      {selectionMode === 'radio' ? (
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            border: `2px solid ${isSelected ? BLUE : GRAY_ICON}`,
            backgroundColor: isSelected ? BLUE : '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'border-color 0.15s ease, background-color 0.15s ease',
          }}
        >
          {isSelected && (
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
              }}
            />
          )}
        </div>
      ) : (
        // Checkbox indicator (multi-select — future use)
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 4,
            border: `2px solid ${isSelected ? BLUE : GRAY_ICON}`,
            backgroundColor: isSelected ? BLUE : '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'border-color 0.15s ease, background-color 0.15s ease',
          }}
        >
          {isSelected && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M1.5 5l2.5 2.5 4.5-4" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      )}
    </button>
  );
}
