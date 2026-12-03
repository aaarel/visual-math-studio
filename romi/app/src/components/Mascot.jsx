import React from 'react';
import { motion } from 'framer-motion';

// Expressive HiDPI vector companion buddy (Owl / Fox / Unicorn) with live equipped shop accessories!

export default function Mascot({
  buddy = 'owl',
  equipped = {},
  mood = 'idle', // 'idle' | 'happy' | 'thinking' | 'celebrate'
  size = 112,
  className = '',
}) {
  const anim =
    mood === 'celebrate'
      ? { y: [0, -14, 0, -10, 0], rotate: [0, -6, 6, -4, 0], scale: [1, 1.08, 1] }
      : mood === 'happy'
        ? { y: [0, -8, 0], scale: [1, 1.05, 1] }
        : mood === 'thinking'
          ? { rotate: [0, -4, 4, 0] }
          : { y: [0, -4, 0] };

  const transition =
    mood === 'celebrate'
      ? { duration: 0.9, repeat: 1 }
      : mood === 'happy'
        ? { duration: 0.55 }
        : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' };

  const isFox = buddy === 'fox';
  const isUnicorn = buddy === 'unicorn';

  const bodyMain = isFox ? '#fb923c' : isUnicorn ? '#f472b6' : '#8b5cf6';
  const bodyLight = isFox ? '#fed7aa' : isUnicorn ? '#fce7f3' : '#ddd6fe';
  const bodyDark = isFox ? '#ea580c' : isUnicorn ? '#db2777' : '#6d28d9';

  return (
    <motion.div
      animate={anim}
      transition={transition}
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
    >
      <svg viewBox="0 0 160 160" width={size} height={size} className="drop-shadow-lg overflow-visible">
        <defs>
          <radialGradient id={`bodyGrad_${buddy}`} cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor={bodyLight} />
            <stop offset="55%" stopColor={bodyMain} />
            <stop offset="100%" stopColor={bodyDark} />
          </radialGradient>
          <linearGradient id="rainbowScarf" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="25%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="75%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>

        {/* BACK LAYER: WINGS / CAPE */}
        {equipped.wings === 'prop_wings' && (
          <g opacity="0.92">
            <ellipse cx="26" cy="92" rx="22" ry="13" transform="rotate(-24 26 92)" fill="#67e8f9" stroke="#22d3ee" strokeWidth="2.5" />
            <ellipse cx="134" cy="92" rx="22" ry="13" transform="rotate(24 134 92)" fill="#67e8f9" stroke="#22d3ee" strokeWidth="2.5" />
            <ellipse cx="32" cy="110" rx="16" ry="9" transform="rotate(14 32 110)" fill="#f9a8d4" stroke="#f472b6" strokeWidth="2" />
            <ellipse cx="128" cy="110" rx="16" ry="9" transform="rotate(-14 128 110)" fill="#f9a8d4" stroke="#f472b6" strokeWidth="2" />
          </g>
        )}
        {equipped.wings === 'prop_cape' && (
          <path d="M 42 84 Q 18 115 24 144 Q 80 156 136 144 Q 142 115 118 84 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="3" />
        )}

        {/* SHADOW */}
        <ellipse cx="80" cy="147" rx="38" ry="8" fill="rgba(30,27,75,0.14)" />

        {/* EARS / HORNS BY SPECIES */}
        {isFox && (
          <g>
            <polygon points="36,64 46,24 68,52" fill={bodyMain} stroke={bodyDark} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="44,56 49,34 61,50" fill="#fff7ed" />
            <polygon points="124,64 114,24 92,52" fill={bodyMain} stroke={bodyDark} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="116,56 111,34 99,50" fill="#fff7ed" />
          </g>
        )}
        {isUnicorn && (
          <g>
            <polygon points="44,58 50,30 66,52" fill={bodyMain} stroke={bodyDark} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="116,58 110,30 94,52" fill={bodyMain} stroke={bodyDark} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="80,10 70,46 90,46" fill="#fde047" stroke="#eab308" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="74" y1="34" x2="86" y2="30" stroke="#f59e0b" strokeWidth="2" />
            <line x1="76" y1="24" x2="84" y2="22" stroke="#f59e0b" strokeWidth="2" />
          </g>
        )}
        {!isFox && !isUnicorn && (
          <g>
            <polygon points="38,56 44,30 64,48" fill={bodyDark} stroke={bodyDark} strokeWidth="2" strokeLinejoin="round" />
            <polygon points="122,56 116,30 96,48" fill={bodyDark} stroke={bodyDark} strokeWidth="2" strokeLinejoin="round" />
          </g>
        )}

        {/* MAIN ROUND BODY */}
        <ellipse cx="80" cy="92" rx="48" ry="50" fill={`url(#bodyGrad_${buddy})`} stroke={bodyDark} strokeWidth="3" />

        {/* BELLY PATCH */}
        <ellipse cx="80" cy="112" rx="30" ry="25" fill="#ffffff" opacity="0.88" />
        {!isFox && !isUnicorn && (
          <g fill={bodyLight}>
            <path d="M 64 106 Q 68 112 72 106" stroke={bodyMain} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 76 112 Q 80 118 84 112" stroke={bodyMain} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 88 106 Q 92 112 96 106" stroke={bodyMain} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* LITTLE WINGS / ARMS */}
        <ellipse cx="34" cy="100" rx="11" ry="18" transform={mood === 'celebrate' ? 'rotate(42 34 100)' : 'rotate(16 34 100)'} fill={bodyDark} />
        <ellipse cx="126" cy="100" rx="11" ry="18" transform={mood === 'celebrate' ? 'rotate(-42 126 100)' : 'rotate(-16 126 100)'} fill={bodyDark} />

        {/* FEET */}
        <ellipse cx="64" cy="141" rx="11" ry="6" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
        <ellipse cx="96" cy="141" rx="11" ry="6" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />

        {/* EYES */}
        <circle cx="62" cy="76" r="14" fill="#ffffff" stroke={bodyDark} strokeWidth="2" />
        <circle cx="98" cy="76" r="14" fill="#ffffff" stroke={bodyDark} strokeWidth="2" />

        {mood === 'happy' || mood === 'celebrate' ? (
          <g stroke="#1e1b4b" strokeWidth="3.5" fill="none" strokeLinecap="round">
            <path d="M 55 77 Q 62 69 69 77" />
            <path d="M 91 77 Q 98 69 105 77" />
          </g>
        ) : (
          <g>
            <circle cx={mood === 'thinking' ? 65 : 62} cy={mood === 'thinking' ? 73 : 76} r="7" fill="#1e1b4b" />
            <circle cx={mood === 'thinking' ? 101 : 98} cy={mood === 'thinking' ? 73 : 76} r="7" fill="#1e1b4b" />
            <circle cx={mood === 'thinking' ? 67 : 64} cy={mood === 'thinking' ? 70 : 73} r="2.6" fill="#ffffff" />
            <circle cx={mood === 'thinking' ? 103 : 100} cy={mood === 'thinking' ? 70 : 73} r="2.6" fill="#ffffff" />
          </g>
        )}

        {/* ROSY CHEEKS */}
        <ellipse cx="46" cy="88" rx="6" ry="3.5" fill="#fda4af" opacity="0.7" />
        <ellipse cx="114" cy="88" rx="6" ry="3.5" fill="#fda4af" opacity="0.7" />

        {/* BEAK / SNOUT / SMILE */}
        {!isFox && !isUnicorn ? (
          <polygon points="80,82 73,92 87,92" fill="#f59e0b" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
        ) : (
          <g>
            <ellipse cx="80" cy="86" rx="5.5" ry="4" fill="#1e1b4b" />
            <path d="M 72 93 Q 80 100 88 93" stroke="#1e1b4b" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* NECK ACCESSORY: SCARF */}
        {equipped.neck === 'prop_scarf' && (
          <g>
            <rect x="44" y="96" width="72" height="11" rx="5.5" fill="url(#rainbowScarf)" stroke="#1e1b4b" strokeWidth="1.5" />
            <rect x="94" y="104" width="12" height="22" rx="4" fill="url(#rainbowScarf)" stroke="#1e1b4b" strokeWidth="1.5" />
          </g>
        )}

        {/* GLASSES ACCESSORIES */}
        {equipped.glasses === 'glasses_round' && (
          <g stroke="#1e293b" strokeWidth="3" fill="rgba(186,230,253,0.3)">
            <circle cx="62" cy="76" r="15" />
            <circle cx="98" cy="76" r="15" />
            <line x1="77" y1="76" x2="83" y2="76" />
          </g>
        )}
        {equipped.glasses === 'glasses_star' && (
          <g>
            <polygon points="62,60 66,70 77,70 68,77 71,88 62,81 53,88 56,77 47,70 58,70" fill="rgba(250,204,21,0.75)" stroke="#ca8a04" strokeWidth="2" />
            <polygon points="98,60 102,70 113,70 104,77 107,88 98,81 89,88 92,77 83,70 94,70" fill="rgba(250,204,21,0.75)" stroke="#ca8a04" strokeWidth="2" />
            <line x1="75" y1="74" x2="85" y2="74" stroke="#ca8a04" strokeWidth="3" />
          </g>
        )}
        {equipped.glasses === 'glasses_heart' && (
          <g fill="rgba(244,114,182,0.55)" stroke="#db2777" strokeWidth="2.5">
            <path d="M 62 88 C 46 78 46 63 56 63 C 60 63 62 67 62 67 C 62 67 64 63 68 63 C 78 63 78 78 62 88 Z" />
            <path d="M 98 88 C 82 78 82 63 92 63 C 96 63 98 67 98 67 C 98 67 100 63 104 63 C 114 63 114 78 98 88 Z" />
            <line x1="76" y1="73" x2="84" y2="73" stroke="#db2777" strokeWidth="2.5" />
          </g>
        )}

        {/* HAT ACCESSORIES */}
        {equipped.hat === 'hat_wizard' && (
          <g>
            <ellipse cx="80" cy="44" rx="40" ry="9" fill="#4c1d95" stroke="#fbbf24" strokeWidth="2" />
            <polygon points="52,44 82,2 108,44" fill="#5b21b6" stroke="#fbbf24" strokeWidth="2" />
            <text x="74" y="34" fontSize="14" fill="#fde047">★</text>
          </g>
        )}
        {equipped.hat === 'hat_crown' && (
          <g>
            <polygon points="52,46 56,18 70,32 80,14 90,32 104,18 108,46" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="80" cy="36" r="4" fill="#ec4899" />
            <circle cx="64" cy="38" r="3" fill="#38bdf8" />
            <circle cx="96" cy="38" r="3" fill="#34d399" />
          </g>
        )}
        {equipped.hat === 'hat_bow' && (
          <g transform="translate(80,40)">
            <ellipse cx="-16" cy="0" rx="15" ry="10" fill="#f472b6" stroke="#db2777" strokeWidth="2.2" />
            <ellipse cx="16" cy="0" rx="15" ry="10" fill="#f472b6" stroke="#db2777" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="6" fill="#fbcfe8" stroke="#db2777" strokeWidth="2" />
          </g>
        )}
        {equipped.hat === 'hat_astro' && (
          <circle cx="80" cy="78" r="56" fill="rgba(186,230,253,0.22)" stroke="#38bdf8" strokeWidth="4" />
        )}

        {/* HAND PROPS */}
        {equipped.prop === 'prop_wand' && (
          <g transform="translate(132,78) rotate(18)">
            <rect x="-2.5" y="6" width="5" height="44" rx="2.5" fill="#92400e" />
            <polygon points="0,-12 4,-2 14,-2 6,4 9,14 0,8 -9,14 -6,4 -14,-2 -4,-2" fill="#fde047" stroke="#eab308" strokeWidth="1.8" />
          </g>
        )}
        {equipped.prop === 'prop_protractor' && (
          <g transform="translate(126,88) rotate(-14)">
            <polygon points="0,32 0,-4 32,32" fill="rgba(56,189,248,0.65)" stroke="#0284c7" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="7,25 7,11 20,25" fill="#ffffff" opacity="0.7" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
