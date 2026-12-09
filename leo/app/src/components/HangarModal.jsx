import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Check } from 'lucide-react';
import AirplaneMascot from './AirplaneMascot.jsx';
import { PLANES, HANGAR_ITEMS } from '../engine/storage.js';
import { sound } from '../engine/sound.js';

export default function HangarModal({
  open,
  onClose,
  progress,
  onSelectOrBuyPlane,
  onBuyItem,
  onToggleEquip,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 border-4 border-sky-300 shadow-2xl space-y-6"
            dir="rtl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b-2 border-slate-100 pb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  ✈️ האנגר המטוסים של {progress.playerName}
                </h2>
                <p className="text-sm font-bold text-slate-500">
                  בחר מטוס, טייס משנה ושובל בשמיים לטיסה מעל פסגות השלג!
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="bg-yellow-50 border-2 border-yellow-300 text-yellow-900 px-3.5 py-1.5 rounded-2xl font-black text-base flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-amber-500 fill-amber-300" />
                  <span dir="ltr">{progress.starCoins}</span>
                </div>
                <button
                  onClick={() => {
                    sound.playClick();
                    onClose();
                  }}
                  aria-label="סגור האנגר"
                  className="btn-3d bg-slate-100 hover:bg-slate-200 p-2.5 rounded-2xl cursor-pointer"
                >
                  <X className="w-5 h-5 text-slate-700" />
                </button>
              </div>
            </div>

            {/* Live Airplane Preview + Plane Picker */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 bg-gradient-to-b from-sky-200 via-sky-100 to-white rounded-3xl p-6 border-2 border-sky-200 text-center flex flex-col items-center justify-center">
                <AirplaneMascot
                  planeId={progress.plane}
                  equipped={progress.equipped}
                  mood="happy"
                  size={175}
                />
                <div className="font-black text-xl text-slate-900 mt-3">
                  {(PLANES.find((p) => p.id === progress.plane) || PLANES[0]).name}
                </div>
                <div className="text-xs font-bold text-sky-700 mt-0.5">
                  {(PLANES.find((p) => p.id === progress.plane) || PLANES[0]).desc}
                </div>
              </div>

              <div className="md:col-span-7 space-y-2.5">
                <div className="font-black text-slate-800 text-base">בחר מטוס להמראה:</div>
                <div className="grid grid-cols-2 gap-3">
                  {PLANES.map((p) => {
                    const owned = progress.ownedPlanes.includes(p.id);
                    const active = progress.plane === p.id;
                    const canAfford = progress.starCoins >= p.price;
                    return (
                      <button
                        key={p.id}
                        disabled={!owned && !canAfford}
                        onClick={() => {
                          sound.playEquip();
                          onSelectOrBuyPlane(p);
                        }}
                        className={`btn-3d rounded-2xl p-3 border-2 border-b-4 text-center flex flex-col items-center gap-1.5 ${
                          active
                            ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-200 cursor-pointer'
                            : owned
                              ? 'bg-white border-slate-200 hover:border-sky-300 cursor-pointer'
                              : canAfford
                                ? 'bg-amber-50/70 border-amber-300 hover:border-amber-500 cursor-pointer'
                                : 'bg-slate-50 border-slate-200 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <AirplaneMascot planeId={p.id} size={82} mood="idle" />
                        <div className="font-black text-slate-900 text-sm">{p.name}</div>
                        {active ? (
                          <span className="text-xs font-black bg-sky-600 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> נבחר!
                          </span>
                        ) : owned ? (
                          <span className="text-xs font-extrabold text-sky-700 bg-sky-100 px-2.5 py-0.5 rounded-full">
                            טוס בו!
                          </span>
                        ) : (
                          <span className="text-xs font-black bg-amber-400 text-amber-950 px-2.5 py-0.5 rounded-full">
                            ✨ קנה ב-{p.price}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Upgrades Grid */}
            <div className="space-y-3">
              <div className="font-black text-slate-900 text-lg">שדרוגים למטוס (טייס משנה, שובל בשמיים וציוד שלג):</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {HANGAR_ITEMS.map((item) => {
                  const owned = progress.ownedItems.includes(item.id);
                  const equipped = progress.equipped?.[item.slot] === item.id;
                  const canAfford = progress.starCoins >= item.price;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between gap-2.5 ${
                        equipped
                          ? 'bg-emerald-50 border-emerald-400'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="text-3xl bg-sky-50 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border border-sky-100">
                          {item.icon}
                        </div>
                        <div>
                          <div className="font-black text-slate-900 text-sm">{item.name}</div>
                          <div className="text-xs font-semibold text-slate-500 mt-0.5">{item.desc}</div>
                        </div>
                      </div>

                      {owned ? (
                        <button
                          onClick={() => {
                            sound.playEquip();
                            onToggleEquip(item);
                          }}
                          className={`btn-3d w-full py-2 rounded-xl font-black text-xs border-b-4 cursor-pointer ${
                            equipped
                              ? 'bg-emerald-500 text-white border-emerald-700'
                              : 'bg-sky-100 text-sky-900 border-sky-300'
                          }`}
                        >
                          {equipped ? 'מותקן עכשיו ✓ (לחץ להסרה)' : 'התקן על המטוס!'}
                        </button>
                      ) : (
                        <button
                          disabled={!canAfford}
                          onClick={() => {
                            sound.playEquip();
                            onBuyItem(item);
                          }}
                          className={`btn-3d w-full py-2 rounded-xl font-black text-xs border-b-4 ${
                            canAfford
                              ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-amber-600 cursor-pointer'
                              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          }`}
                        >
                          ✨ קנה ב-{item.price} כוכבים
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
