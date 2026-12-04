import React from "react";
import { OFFERING_CATEGORIES } from "../data/offerings";
import { Language, UI_TEXT, getLocalizedCategory } from "../i18n/translations";
import { X, Leaf, Sparkles } from "lucide-react";

interface CulturalGuideModalProps {
  language: Language;
  open: boolean;
  onClose: () => void;
}

export const CulturalGuideModal: React.FC<CulturalGuideModalProps> = ({
  language,
  open,
  onClose,
}) => {
  if (!open) return null;
  const t = UI_TEXT[language];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="relative w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-[#2F0808] border border-amber-500/40 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-amber-500/20">
          <div>
            <h2 id="guide-modal-title" className="font-display text-xl font-bold text-amber-100">
              {t.guideTitle}
            </h2>
            <p className="text-sm text-amber-200/80 mt-1">{t.guideSub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-amber-200 hover:bg-red-900/60 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {OFFERING_CATEGORIES.map((rawCategory) => {
            const category = getLocalizedCategory(rawCategory, language);
            return (
              <div
                key={category.id}
                className="pb-4 border-b border-amber-500/15 last:border-b-0 last:pb-0"
              >
                <h3 className="font-display text-base font-semibold text-amber-200">
                  {category.title} — {category.subtitle}
                </h3>

                <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {category.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`rounded-xl p-3.5 border ${
                        opt.isEcoChoice
                          ? "bg-emerald-950/35 border-emerald-500/30"
                          : "bg-[#230606]/70 border-amber-500/20"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        {opt.isEcoChoice ? (
                          <>
                            <Leaf className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span className="text-emerald-300">
                              {t.guideEcoPrefix} · {opt.chineseTerm}
                            </span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span className="text-amber-300">
                              {t.guideTradPrefix} · {opt.chineseTerm}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-semibold text-amber-50">{opt.name}</p>
                      <p className="mt-1.5 text-xs text-amber-100/80 leading-relaxed">
                        <span className="font-semibold text-amber-200">{t.guideMeaning}</span>{" "}
                        {opt.traditionalMeaning}
                      </p>
                      <p className="mt-1 text-xs text-emerald-200/85 leading-relaxed">
                        <span className="font-semibold text-emerald-300">{t.guideEcoNote}</span>{" "}
                        {opt.ecoNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-amber-500/20 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            {t.guideCloseBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
