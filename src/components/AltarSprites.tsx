import React from "react";

interface SpriteProps {
  optionId: string;
  className?: string;
  sticker?: boolean;
}

export const OfferingSprite: React.FC<SpriteProps> = ({
  optionId,
  className = "w-24 h-20",
  sticker = true,
}) => {
  const stickerStyle = sticker
    ? {
        filter:
          "drop-shadow(0 0 1.5px #FFFFFF) drop-shadow(0 0 1.5px #FFFFFF) drop-shadow(0 4px 5px rgba(0,0,0,0.28))",
      }
    : undefined;

  const renderArtwork = () => {
    switch (optionId) {
      case "chicken-traditional":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <ellipse cx="60" cy="74" rx="50" ry="13" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
            <ellipse cx="60" cy="72" rx="40" ry="8" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="1.2" strokeDasharray="4 3" />
            <path d="M36 60 C34 38, 56 30, 74 38 C86 44, 90 58, 82 66 C68 70, 46 70, 36 60 Z" fill="#E07A16" stroke="#78350F" strokeWidth="2.2" />
            <ellipse cx="53" cy="52" rx="14" ry="8" fill="#F59E0B" opacity="0.75" />
            <circle cx="80" cy="37" r="7" fill="#E07A16" stroke="#78350F" strokeWidth="2" />
            <path d="M86 36 L93 34 L88 40 Z" fill="#FBBF24" />
            <rect x="26" y="54" width="22" height="14" rx="3" fill="#C2410C" stroke="#78350F" strokeWidth="1.8" />
            <rect x="27" y="58" width="20" height="4" fill="#FDE68A" />
          </svg>
        );

      case "chicken-plant":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <ellipse cx="60" cy="74" rx="50" ry="13" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
            <ellipse cx="60" cy="72" rx="40" ry="8" fill="#ECFDF5" stroke="#34D399" strokeWidth="1.2" strokeDasharray="4 3" />
            <path d="M38 60 C38 40, 58 32, 76 40 C86 46, 86 60, 76 66 C62 70, 46 68, 38 60 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.2" />
            <path d="M25 64 Q32 52 42 60 Q34 68 25 64 Z" fill="#10B981" stroke="#065F46" strokeWidth="1.4" />
            <path d="M78 64 Q88 52 97 62 Q86 68 78 64 Z" fill="#10B981" stroke="#065F46" strokeWidth="1.4" />
            <path d="M60 26 C67 16, 79 18, 76 28 C73 35, 62 33, 60 26 Z" fill="#10B981" stroke="#065F46" strokeWidth="1.8" />
            <path d="M58 33 L69 23" stroke="#ECFDF5" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );

      case "fish-local":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <ellipse cx="60" cy="72" rx="52" ry="13" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
            <path d="M24 56 Q56 34 88 54 Q56 70 24 56 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="2.2" />
            <path d="M86 54 L100 44 L96 56 L100 66 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1.8" />
            <circle cx="38" cy="52" r="2.6" fill="#0F172A" />
            <path d="M46 48 L68 48 M50 53 L74 51" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="48" y="62" width="12" height="8" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
            <rect x="63" y="62" width="12" height="8" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
          </svg>
        );

      case "fruit-imported":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <ellipse cx="60" cy="74" rx="48" ry="12" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
            <circle cx="44" cy="54" r="14" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
            <circle cx="76" cy="54" r="14" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
            <circle cx="60" cy="39" r="13" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
            <path d="M60 26 L62 19" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M32 54 L56 54 M44 42 L44 66" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="3 2" opacity="0.85" />
            <path d="M64 54 L88 54 M76 42 L76 66" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="3 2" opacity="0.85" />
          </svg>
        );

      case "fruit-local-orange":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <ellipse cx="60" cy="74" rx="48" ry="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
            <circle cx="43" cy="54" r="14" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
            <circle cx="75" cy="54" r="14" fill="#FB923C" stroke="#B45309" strokeWidth="2" />
            <circle cx="59" cy="37" r="13" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
            <path d="M59 24 L61 17" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M60 20 C67 14, 74 17, 71 23 C68 27, 62 24, 60 20 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
            <circle cx="54" cy="33" r="3" fill="#FEF3C7" opacity="0.65" />
          </svg>
        );

      case "fruit-ugly-produce":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <ellipse cx="60" cy="74" rx="46" ry="12" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
            <circle cx="44" cy="54" r="13" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
            <circle cx="76" cy="54" r="13" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <circle cx="60" cy="39" r="12" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
            <path d="M60 27 C64 19, 74 20, 72 27 C69 32, 62 30, 60 27 Z" fill="#10B981" stroke="#065F46" strokeWidth="1.4" />
            <path d="M56 26 C51 19, 44 21, 47 27 C49 31, 55 29, 56 26 Z" fill="#34D399" stroke="#065F46" strokeWidth="1.4" />
          </svg>
        );

      case "sweets-excess":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <ellipse cx="60" cy="74" rx="48" ry="12" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
            <rect x="26" y="46" width="28" height="22" rx="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
            <rect x="23" y="43" width="34" height="28" rx="6" fill="#FFFFFF" fillOpacity="0.35" stroke="#64748B" strokeWidth="1.6" strokeDasharray="3 2" />
            <rect x="70" y="31" width="18" height="39" rx="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
            <rect x="74" y="25" width="10" height="6" rx="1" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
            <rect x="70" y="45" width="18" height="10" fill="#FFFFFF" opacity="0.9" />
          </svg>
        );

      case "sweets-banana-leaf":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <path d="M16 69 Q60 54 104 69 Q60 85 16 69 Z" fill="#16A34A" stroke="#064E3B" strokeWidth="2.2" />
            <path d="M30 63 L43 39 L56 63 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
            <path d="M47 67 L60 41 L73 67 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
            <ellipse cx="86" cy="59" rx="14" ry="12" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            <path d="M99 55 Q108 53 105 62 Q101 65 98 63" fill="none" stroke="#B45309" strokeWidth="2.2" />
            <path d="M73 57 L66 51" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="86" cy="47" rx="7" ry="3" fill="#F59E0B" />
          </svg>
        );

      case "sweets-oat-dumpling":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <path d="M24 53 L76 53 C74 74, 64 78, 50 78 C36 78, 26 74, 24 53 Z" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
            <circle cx="40" cy="51" r="7.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
            <circle cx="53" cy="48" r="7.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1.8" />
            <circle cx="63" cy="53" r="7" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="1.8" />
            <path d="M82 57 L104 57 L100 75 L86 75 Z" fill="#FEF9C3" stroke="#B45309" strokeWidth="2" />
            <circle cx="93" cy="57" r="3.5" fill="#FACC15" />
          </svg>
        );

      case "incense-traditional":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <path d="M52 24 Q46 14 54 6 M60 22 Q68 12 60 4 M68 24 Q74 14 66 6" fill="none" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
            <path d="M50 56 L44 26 M55 56 L52 24 M60 56 L60 22 M65 56 L68 24 M70 56 L76 26" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="44" cy="26" r="2.2" fill="#F97316" />
            <circle cx="60" cy="22" r="2.2" fill="#F97316" />
            <circle cx="76" cy="26" r="2.2" fill="#F97316" />
            <path d="M38 56 L82 56 L76 78 L44 78 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
            <rect x="19" y="40" width="11" height="36" rx="2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
            <path d="M24.5 29 Q29 36 24.5 40 Q20 36 24.5 29 Z" fill="#FACC15" />
            <rect x="90" y="40" width="11" height="36" rx="2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
            <path d="M95.5 29 Q100 36 95.5 40 Q91 36 95.5 29 Z" fill="#FACC15" />
          </svg>
        );

      case "incense-short":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <path d="M60 31 Q64 21 58 13" fill="none" stroke="#6EE7B7" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M52 56 L49 35 M60 56 L60 33 M68 56 L71 35" stroke="#15803D" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="49" cy="35" r="2" fill="#FBBF24" />
            <circle cx="60" cy="33" r="2" fill="#FBBF24" />
            <circle cx="71" cy="35" r="2" fill="#FBBF24" />
            <path d="M40 56 L80 56 L74 78 L46 78 Z" fill="#10B981" stroke="#065F46" strokeWidth="2.2" />
            <rect x="18" y="54" width="14" height="23" rx="3" fill="#FEF3C7" stroke="#059669" strokeWidth="2" />
            <path d="M25 44 Q28.5 50 25 53 Q21.5 50 25 44 Z" fill="#F59E0B" />
            <rect x="88" y="54" width="14" height="23" rx="3" fill="#FEF3C7" stroke="#059669" strokeWidth="2" />
            <path d="M95 44 Q98.5 50 95 53 Q91.5 50 95 44 Z" fill="#F59E0B" />
          </svg>
        );

      case "incense-led":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <circle cx="60" cy="35" r="20" fill="#FDE68A" opacity="0.35" />
            <path d="M52 56 L50 33 M60 56 L60 31 M68 56 L70 33" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="50" cy="32" r="3.2" fill="#FEF08A" stroke="#D97706" strokeWidth="1" />
            <circle cx="60" cy="30" r="3.6" fill="#FEF08A" stroke="#D97706" strokeWidth="1" />
            <circle cx="70" cy="32" r="3.2" fill="#FEF08A" stroke="#D97706" strokeWidth="1" />
            <path d="M40 56 L80 56 L75 78 L45 78 Z" fill="#DC2626" stroke="#F59E0B" strokeWidth="2.4" />
            <rect x="18" y="45" width="13" height="31" rx="3" fill="#DC2626" stroke="#F59E0B" strokeWidth="2" />
            <ellipse cx="24.5" cy="39" rx="4.2" ry="6.2" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.2" />
            <rect x="89" y="45" width="13" height="31" rx="3" fill="#DC2626" stroke="#F59E0B" strokeWidth="2" />
            <ellipse cx="95.5" cy="39" rx="4.2" ry="6.2" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.2" />
          </svg>
        );

      case "paper-burn":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <path d="M45 24 Q35 12 48 4 M65 20 Q78 10 64 2" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
            <path d="M42 46 Q50 26 60 38 Q70 24 78 46 Z" fill="#F97316" />
            <path d="M48 46 Q56 32 62 42 Q68 32 72 46 Z" fill="#FACC15" />
            <path d="M36 46 L84 46 L78 78 L42 78 Z" fill="#475569" stroke="#1E293B" strokeWidth="2.4" />
            <rect x="82" y="58" width="19" height="19" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="1.8" />
            <rect x="86" y="62" width="11" height="11" fill="#F59E0B" />
          </svg>
        );

      case "paper-seed":
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <path d="M42 54 L78 54 L72 78 L48 78 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="2.2" />
            <rect x="38" y="47" width="44" height="8" rx="2" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
            <path d="M60 47 L60 27" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M60 34 C46 23, 38 33, 48 41 C53 44, 58 39, 60 34 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.8" />
            <path d="M60 29 C74 18, 82 28, 72 36 C67 39, 62 34, 60 29 Z" fill="#10B981" stroke="#14532D" strokeWidth="1.8" />
            <rect x="17" y="59" width="19" height="17" rx="2" fill="#FEF3C7" stroke="#059669" strokeWidth="1.8" />
            <circle cx="26.5" cy="67.5" r="3.8" fill="#10B981" />
          </svg>
        );

      case "paper-digital":
      default:
        return (
          <svg viewBox="0 0 120 96" className={className} style={stickerStyle} aria-hidden="true">
            <rect x="30" y="26" width="48" height="50" rx="7" fill="#DC2626" stroke="#FBBF24" strokeWidth="2.8" />
            <path d="M30 41 L54 56 L78 41" fill="none" stroke="#FBBF24" strokeWidth="2.2" />
            <circle cx="54" cy="54" r="7.5" fill="#FBBF24" />
            <path d="M89 75 L89 52" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="89" cy="45" r="11.5" fill="#10B981" stroke="#065F46" strokeWidth="2" />
            <circle cx="96" cy="52" r="7" fill="#34D399" />
          </svg>
        );
    }
  };

  return renderArtwork();
};
