import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gem, Check, Sparkles } from 'lucide-react';
import Mascot from './Mascot.jsx';
import { BUDDIES, SHOP_ITEMS } from '../engine/storage.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from './ParticleCanvas.jsx';

export default function ShopModal({ open, onClose, progress, onSelectBuddy, onBuyItem, onToggleEquip }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-indigo-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border-4 border-pink-200 p-5 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-pink-100 pb-4 mb-5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-indigo-950 flex items-center gap-2">
                  <Sparkles className="w-7 h-7 text-pink-500" />
                  חנות האוצרות של רומי
                </h2>
                <p className="text-sm text-slate-600 font-medium mt-0.5">
                  בחרי את המלווה שלך והלבישי אותה באביזרים שזכית בהם!
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-sky-100 text-sky-900 px-4 py-2 rounded-2xl font-black text-lg border-2 border-sky-200">
                  <Gem className="w-5 h-5 text-sky-500 fill-sky-300" />
                  <span dir="ltr">{progress.gems}</span>
                </div>
                <button
                  onClick={onClose}
                  className="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-2xl border-b-4 border-slate-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Live Buddy Preview + Buddy Switcher */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-6">
              <div className="md:col-span-4 bg-gradient-to-b from-purple-50 to-pink-50 rounded-3xl p-5 border-2 border-purple-200 flex flex-col items-center justify-center text-center">
                <Mascot buddy={progress.buddy} equipped={progress.equipped} mood="celebrate" size={146} />
                <div className="mt-2 font-black text-indigo-950 text-lg">
                  {BUDDIES.find((b) => b.id === progress.buddy)?.name}
                </div>
                <div className="text-xs text-indigo-600 font-medium">
                  {BUDDIES.find((b) => b.id === progress.buddy)?.desc}
                </div>
              </div>

              <div className="md:col-span-8 flex flex-col justify-center">
                <h3 className="font-extrabold text-indigo-900 mb-3 text-base">בחרי מלווה להרפתקה (חינם בכל רגע!):</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {BUDDIES.map((b) => {
                    const active = progress.buddy === b.id;
                    return (
                      <button
                        key={b.id}
                        onClick={() => {
                          sound.playPop();
                          onSelectBuddy(b.id);
                        }}
                        className={`btn-3d rounded-2xl p-3 border-2 border-b-4 flex flex-col items-center cursor-pointer ${
                          active
                            ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-300'
                            : 'bg-white border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <Mascot buddy={b.id} equipped={active ? progress.equipped : {}} size={66} />
                        <span className="font-extrabold text-sm text-indigo-950 mt-1">{b.name}</span>
                        {active && (
                          <span className="text-[11px] font-bold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full mt-1">
                            נבחרה ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Accessories Grid */}
            <h3 className="font-extrabold text-indigo-900 mb-3 text-base">אביזרים מיוחדים:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {SHOP_ITEMS.map((item) => {
                const owned = progress.ownedItems.includes(item.id);
                const equipped = progress.equipped[item.slot] === item.id;
                const canAfford = progress.gems >= item.price;

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-4 border-2 flex flex-col justify-between transition ${
                      equipped
                        ? 'bg-emerald-50 border-emerald-400'
                        : owned
                          ? 'bg-indigo-50/50 border-indigo-200'
                          : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="text-3xl bg-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0">
                        {item.emoji}
                      </div>
                      <div>
                        <div className="font-extrabold text-indigo-950 text-sm">{item.name}</div>
                        <div className="text-xs text-slate-600 mt-0.5">{item.desc}</div>
                      </div>
                    </div>

                    {owned ? (
                      <button
                        onClick={() => {
                          sound.playPop();
                          onToggleEquip(item);
                        }}
                        className={`btn-3d w-full py-2 rounded-xl font-extrabold text-sm border-b-4 cursor-pointer flex items-center justify-center gap-1.5 ${
                          equipped
                            ? 'bg-emerald-500 text-white border-emerald-700'
                            : 'bg-indigo-600 text-white border-indigo-800'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        {equipped ? 'לבוש עכשיו (לחצי להסרה)' : 'הלבישי על המלווה'}
                      </button>
                    ) : (
                      <button
                        disabled={!canAfford}
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          sound.playPurchase();
                          triggerBurst('purchase', { x: rect.left + rect.width / 2, y: rect.top });
                          onBuyItem(item);
                        }}
                        className={`btn-3d w-full py-2 rounded-xl font-extrabold text-sm border-b-4 flex items-center justify-center gap-1.5 ${
                          canAfford
                            ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 border-amber-700 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        }`}
                      >
                        <Gem className="w-4 h-4" />
                        <span>קני ב-{item.price} אבני חן</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
