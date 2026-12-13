import React from 'react';
import { motion } from 'framer-motion';
import { PLANES } from '../engine/storage.js';

/** High-definition customizable SVG Airplane Mascot for Leo — renders all Hangar upgrades live! */
export default function AirplaneMascot({
  planeId = 'red_biplane',
  equipped = {},
  mood = 'idle', // 'idle' | 'happy' | 'celebrate' | 'thinking'
  size = 110,
}) {
  const plane = PLANES.find((p) => p.id === planeId) || PLANES[0];
  const { copilot, trail, gear } = equipped || {};

  const anim =
    mood === 'celebrate'
      ? { y: [0, -14, 0], rotate: [0, -8, 6, 0], scale: [1, 1.08, 1] }
      : mood === 'happy'
        ? { y: [0, -7, 0], rotate: [-1.5, 2, -1.5] }
        : mood === 'thinking'
          ? { rotate: [-4, 4, -4] }
          : { y: [0, -4, 0], rotate: [-1, 1, -1] };

  const copilotEmoji =
    copilot === 'co_bear'
      ? '🧸'
      : copilot === 'co_penguin'
        ? '🐧'
        : copilot === 'co_pup'
          ? '🐶'
          : copilot === 'co_robo'
            ? '🤖'
            : copilot === 'co_fox'
              ? '🦊'
              : null;

  return (
    <motion.div
      animate={anim}
      transition={{ duration: mood === 'celebrate' ? 0.85 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ width: size, height: Math.round(size * 0.72) }}
      className="inline-flex items-center justify-center select-none shrink-0"
    >
      <svg viewBox="0 0 180 128" className="w-full h-full drop-shadow-md overflow-visible" dir="ltr">
        {/* Equipped Sky Trails behind tail (left side!) */}
        {trail === 'trail_rainbow' && (
          <g opacity="0.9">
            <path d="M -18 54 Q 2 48 22 54" stroke="#ef4444" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M -20 60 Q 2 54 22 60" stroke="#fbbf24" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M -18 66 Q 2 60 22 66" stroke="#34d399" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M -14 72 Q 4 66 22 72" stroke="#38bdf8" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </g>
        )}
        {trail === 'trail_snow' && (
          <g fill="#ffffff" stroke="#38bdf8" strokeWidth="1.2">
            <circle cx="8" cy="56" r="5" />
            <circle cx="-6" cy="64" r="4" />
            <circle cx="14" cy="70" r="3.5" />
            <circle cx="-14" cy="54" r="3" />
          </g>
        )}
        {trail === 'trail_stars' && (
          <g fill="#fbbf24" stroke="#d97706" strokeWidth="1">
            <text x="-8" y="60" fontSize="14">✦</text>
            <text x="6" y="74" fontSize="12">★</text>
            <text x="-16" y="75" fontSize="10">✦</text>
          </g>
        )}
        {trail === 'trail_lightning' && (
          <g fill="#fde047" stroke="#f59e0b" strokeWidth="1.2">
            <polygon points="-14,62 6,54 2,63 18,60 -2,74 3,65" />
          </g>
        )}

        {/* Turbo Exhaust Flame (if equipped) */}
        {gear === 'gear_turbo' && (
          <g>
            <path d="M 24 66 Q 4 62 12 72 Q 0 76 24 76 Z" fill="#f97316" />
            <path d="M 26 68 Q 13 66 17 72 Q 11 74 26 74 Z" fill="#fde047" />
          </g>
        )}

        {/* Landing Gear or Equipped Snow Skis! */}
        {gear === 'gear_skis' ? (
          <g>
            <line x1="88" y1="84" x2="84" y2="104" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <line x1="116" y1="84" x2="118" y2="104" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M 62 104 L 132 104 Q 144 104 148 94"
              fill="none"
              stroke="#0284c7"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path d="M 65 104 L 132 104" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <line x1="92" y1="82" x2="88" y2="100" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <line x1="116" y1="82" x2="118" y2="100" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <circle cx="88" cy="102" r="8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="118" cy="102" r="8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2.5" />
          </g>
        )}

        {/* Tail Fin */}
        <path
          d="M 28 60 L 20 34 Q 20 26 32 28 L 54 54 Z"
          fill={plane.primary}
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Upper Wing (Biplane) or Helicopter Rotor! */}
        {plane.kind === 'biplane' && (
          <g>
            <line x1="86" y1="32" x2="86" y2="56" stroke="#94a3b8" strokeWidth="3.5" />
            <line x1="114" y1="32" x2="114" y2="56" stroke="#94a3b8" strokeWidth="3.5" />
            <rect x="64" y="24" width="70" height="12" rx="6" fill={plane.primary} stroke="#ffffff" strokeWidth="2.5" />
          </g>
        )}
        {plane.kind === 'heli' && (
          <g>
            <line x1="99" y1="22" x2="99" y2="42" stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="38" y="18" width="122" height="7" rx="3.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
            <circle cx="99" cy="21.5" r="4.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
          </g>
        )}
        {gear === 'gear_crown' && (
          <text x="99" y="20" textAnchor="middle" fontSize="18">
            👑
          </text>
        )}

        {/* Cockpit Canopy + Co-Pilot! */}
        <path
          d="M 76 54 Q 98 28 124 54 Z"
          fill="#e0f2fe"
          stroke="#0284c7"
          strokeWidth="3"
        />
        {copilotEmoji ? (
          <text x="99" y="51" textAnchor="middle" fontSize="22">
            {copilotEmoji}
          </text>
        ) : (
          /* Default cheerful Leo pilot helmet & goggles */
          <g>
            <circle cx="99" cy="45" r="9" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
            <path d="M 90 44 Q 99 33 108 44 Z" fill="#0284c7" />
            <rect x="92" y="42" width="14" height="5" rx="2.5" fill="#ffffff" stroke="#0369a1" strokeWidth="1.2" />
          </g>
        )}

        {/* Main Airplane Fuselage */}
        <path
          d={
            plane.kind === 'jet' || plane.kind === 'rocket' || plane.kind === 'eagle'
              ? 'M 26 60 Q 74 44 134 52 Q 158 56 164 66 Q 158 80 128 84 L 34 80 Q 22 76 26 60 Z'
              : 'M 28 58 L 128 50 Q 150 52 154 66 Q 150 82 128 84 L 32 78 Q 22 72 28 58 Z'
          }
          fill={plane.primary}
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Crisp racing stripe along fuselage */}
        <path d="M 32 68 L 148 67" stroke={plane.secondary} strokeWidth="6" strokeLinecap="round" opacity="0.92" />

        {/* Front Wing */}
        <path
          d="M 78 72 L 124 72 L 116 90 Q 98 94 74 88 Z"
          fill={plane.accent}
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Equipped Star Wing Decal */}
        {gear === 'gear_starwing' && (
          <text x="98" y="85" textAnchor="middle" fontSize="15" fill="#ffffff">
            ★
          </text>
        )}

        {/* Friendly smiling nose & eyes on plane! */}
        <circle cx="137" cy="60" r="3" fill="#0f172a" />
        <circle cx="138" cy="59" r="1" fill="#ffffff" />
        <path d="M 134 73 Q 141 78 147 73" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />

        {/* Nose Spinner + Animated Propeller Blur! */}
        <ellipse cx="157" cy="66" rx="6" ry="9" fill={plane.accent} stroke="#ffffff" strokeWidth="2" />
        {plane.kind !== 'jet' && plane.kind !== 'heli' && plane.kind !== 'eagle' && (
          <g>
            <ellipse cx="164" cy="66" rx="3.5" ry="26" fill="rgba(255,255,255,0.78)" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="164" cy="66" r="3.5" fill="#fbbf24" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
