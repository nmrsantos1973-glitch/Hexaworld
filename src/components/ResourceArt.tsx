import React, { useId } from 'react';
import { FAIRY_PORTRAIT_SRC } from '../game/story';
import { RESOURCE_META, ResourceType, Tile } from '../game/types';

/**
 * Hand-crafted cartoon vector illustrations for fairy potion ingredients, specials, and UI icons.
 * Each of the 5 resources has a maximally separated color family AND unmistakable silhouette:
 *  - wood    -> Folha Mágica (Emerald Green · Organic Fairy Leaf + Golden Dewdrop)
 *  - stone   -> Cogumelo Encantado (Ruby Red & Cream · Spotted Fairy Toadstool)
 *  - crystal -> Cristal de Ametista (Magenta-Violet · Tall Faceted Gem Spire)
 *  - energy  -> Orvalho Mágico (Electric Sky-Cyan · Luminous Mana Teardrop + Swirl)
 *  - gold    -> Flor de Pólen (Bright Sun-Gold · 5-Petal Star Blossom)
 */
export function WoodGlyph() {
  return (
    <g>
      {/* Ground shadow */}
      <ellipse cx="0" cy="19" rx="16" ry="5" fill="#062211" opacity="0.48" />
      {/* Curled magic vine stem */}
      <path
        d="M -14 14 Q -17 7 -10 4"
        fill="none"
        stroke="#064E3B"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M -14 14 Q -17 7 -10 4"
        fill="none"
        stroke="#86EFAC"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Main plump enchanted fairy leaf silhouette */}
      <path
        d="M -13 10 C -22 -4 -8 -22 17 -20 C 21 3 8 19 -13 10 Z"
        fill="#22C55E"
        stroke="#052E16"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Sunlit upper half of leaf */}
      <path
        d="M -12 8 C -19 -4 -7 -20 15 -18 C 5 -6 -3 1 -12 8 Z"
        fill="#86EFAC"
        opacity="0.72"
      />
      {/* Deep emerald lower half */}
      <path
        d="M -11 9 C -2 1 6 -6 16 -18 C 18 2 6 16 -11 9 Z"
        fill="#15803D"
        opacity="0.52"
      />
      {/* Glowing bright central midrib & side veins */}
      <path
        d="M -11 8 Q 2 -4 14 -16"
        fill="none"
        stroke="#FEF9C3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M -3 1 L -6 -8" fill="none" stroke="#DCFCE7" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 4 -6 L 1 -13" fill="none" stroke="#DCFCE7" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 0 -1 L 8 1" fill="none" stroke="#BBF7D0" strokeWidth="1.6" strokeLinecap="round" />
      {/* Sparkling golden nectar dewdrop resting on the leaf */}
      <circle cx="-4" cy="-9" r="4.2" fill="#FEF08A" stroke="#14532D" strokeWidth="1.4" />
      <circle cx="-5.3" cy="-10.3" r="1.4" fill="#FFFFFF" />
      {/* Tiny fairy star glint */}
      <path d="M 14 7 L 15.3 10 L 18.2 11.2 L 15.3 12.4 L 14 15.2 L 12.7 12.4 L 9.8 11.2 L 12.7 10 Z" fill="#FEF9C3" />
    </g>
  );
}

export function StoneGlyph() {
  return (
    <g>
      {/* Ground shadow */}
      <ellipse cx="0" cy="19.5" rx="17" ry="5" fill="#2A0710" opacity="0.5" />
      {/* Chubby cream fairy mushroom stalk */}
      <path
        d="M -8 1 C -9 9 -11 16 -7 18 C -3 20 3 20 7 18 C 11 16 9 9 8 1 Z"
        fill="#FEF3C7"
        stroke="#450A0A"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Stalk warm shading & gill rim */}
      <path d="M 2 2 C 3 9 4 15 2 18 C 5 18 8 16 8 12 L 7 2 Z" fill="#FDE68A" opacity="0.85" />
      <ellipse cx="0" cy="2.5" rx="15" ry="5.5" fill="#FDE68A" stroke="#450A0A" strokeWidth="1.8" />
      {/* Bold ruby-red fairy toadstool dome cap */}
      <path
        d="M -21 2 C -21 -14 -11 -22 0 -22 C 11 -22 21 -14 21 2 C 14 6 -14 6 -21 2 Z"
        fill="#EF4444"
        stroke="#450A0A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Bright coral-red top highlight crescent */}
      <path
        d="M -16 -3 C -15 -14 -7 -19 1 -19 C 7 -19 12 -16 14 -12 C 4 -15 -7 -11 -16 -3 Z"
        fill="#FCA5A5"
        opacity="0.48"
      />
      {/* Iconic snowy-white cartoon spots for instant silhouette recognition */}
      <circle cx="-9" cy="-8" r="4.4" fill="#FFFBEB" stroke="#991B1B" strokeWidth="1.1" />
      <circle cx="8" cy="-10" r="5" fill="#FFFBEB" stroke="#991B1B" strokeWidth="1.1" />
      <circle cx="0" cy="-16" r="2.8" fill="#FFFBEB" />
      <circle cx="13" cy="-1" r="3" fill="#FFFBEB" stroke="#991B1B" strokeWidth="1" />
      <circle cx="-13" cy="-1" r="2.6" fill="#FFFBEB" />
      {/* Little cute sparkle */}
      <circle cx="-10" cy="-9.2" r="1.2" fill="#FFFFFF" />
      <circle cx="6.8" cy="-11.4" r="1.4" fill="#FFFFFF" />
    </g>
  );
}

export function CrystalGlyph() {
  return (
    <g>
      <ellipse cx="0" cy="19.5" rx="16" ry="5" fill="#042F2E" opacity="0.5" />
      {/* Back left turquoise crystal shard */}
      <polygon
        points="-14,13 -20,-4 -10,-13 -4,11"
        fill="#0D9488"
        stroke="#042F2E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Back right turquoise crystal shard */}
      <polygon
        points="14,13 20,-3 11,-12 4,11"
        fill="#14B8A6"
        stroke="#042F2E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Main tall faceted turquoise crystal spire */}
      <polygon
        points="0,-23 12.5,-5 8.5,17 -8.5,17 -12.5,-5"
        fill="#2DD4BF"
        stroke="#042F2E"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Left sunlit ice-turquoise facet */}
      <polygon points="0,-23 -12.5,-5 -4,2 0,-6" fill="#CCFBF1" opacity="0.96" />
      {/* Center bright turquoise facet */}
      <polygon points="0,-23 0,-6 12.5,-5" fill="#5EEAD4" opacity="0.92" />
      {/* Bottom deep teal facet */}
      <polygon points="-4,2 12.5,-5 8.5,17 -8.5,17 -12.5,-5" fill="#0F766E" opacity="0.52" />
      {/* Inner core gleam */}
      <path d="M -2 -15 L -6.5 -5 L -2 -3" fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" opacity="0.95" />
      {/* Crisp 4-point turquoise sparkle */}
      <path d="M 12 -16 L 13.6 -12.2 L 17.4 -10.6 L 13.6 -9 L 12 -5.2 L 10.4 -9 L 6.6 -10.6 L 10.4 -12.2 Z" fill="#FFFFFF" />
    </g>
  );
}

export function EnergyGlyph() {
  return (
    <g>
      <ellipse cx="0" cy="20" rx="15" ry="5" fill="#0A193B" opacity="0.52" />
      {/* Soft luminous royal-blue dewdrop aura */}
      <circle cx="0" cy="3" r="20" fill="#3B82F6" opacity="0.24" />
      {/* Plump Royal-Blue Fairy Dewdrop silhouette */}
      <path
        d="M 0 -22 C 6 -11 18 -1 18 7 C 18 16.5 10 21 0 21 C -10 21 -18 16.5 -18 7 C -18 -1 -6 -11 0 -22 Z"
        fill="#2563EB"
        stroke="#172554"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Vibrant sapphire inner liquid */}
      <path
        d="M -14 7 C -14 14 -8 18 0 18 C 8 18 14 14 14 7 C 14 2 8 -5 0 -14 C -8 -5 -14 2 -14 7 Z"
        fill="#3B82F6"
      />
      {/* Swirling sky-blue reflection & crescent highlight inside droplet */}
      <path
        d="M -8 9 C -7 14 2 16 8 12 C 12 9 11 2 6 0 C 9 4 7 9 2 10 C -3 11 -6 8 -8 9 Z"
        fill="#BFDBFE"
        opacity="0.92"
      />
      {/* Glossy water specular arc */}
      <path
        d="M -9 6 C -10 0 -5 -7 -1 -13"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.94"
      />
      {/* Tiny water bubbles */}
      <circle cx="6" cy="3" r="2.6" fill="#FFFFFF" opacity="0.86" />
      <circle cx="-3" cy="1" r="1.8" fill="#DBEAFE" opacity="0.9" />
      {/* Crisp star glint */}
      <path d="M 11 -14 L 12.2 -11.4 L 14.8 -10.2 L 12.2 -9 L 11 -6.4 L 9.8 -9 L 7.2 -10.2 L 9.8 -11.4 Z" fill="#DBEAFE" />
    </g>
  );
}

export function GoldGlyph() {
  return (
    <g>
      <ellipse cx="0" cy="19.5" rx="17" ry="5" fill="#3B1D04" opacity="0.48" />
      {/* Warm radiant sun-pollen halo */}
      <circle cx="0" cy="0" r="21" fill="#FDE047" opacity="0.24" />
      {/* 5 plump golden fairy flower petals (unmistakable star-blossom silhouette!) */}
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M 0 -4 C -7 -8 -8 -21 0 -22 C 8 -21 7 -8 0 -4 Z"
            fill="#FACC15"
            stroke="#713F12"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M 0 -7 C -3.4 -10 -3.8 -17 0 -18.5 C 3.8 -17 3.4 -10 0 -7 Z"
            fill="#FEF9C3"
            opacity="0.88"
          />
        </g>
      ))}
      {/* Glowing amber-honey pollen core */}
      <circle cx="0" cy="0" r="8.2" fill="#F59E0B" stroke="#713F12" strokeWidth="2.1" />
      <circle cx="0" cy="0" r="4.8" fill="#FEF08A" />
      {/* Bright inner pollen dots */}
      <circle cx="-1.8" cy="-1.6" r="1.5" fill="#FFFFFF" />
      <circle cx="2.3" cy="1.8" r="1.1" fill="#FFFFFF" opacity="0.85" />
    </g>
  );
}

export function BerryGlyph() {
  return (
    <g>
      <ellipse cx="0" cy="20" rx="17" ry="5" fill="#23073B" opacity="0.52" />
      {/* Soft violet enchantment halo */}
      <circle cx="0" cy="2" r="20.5" fill="#A855F7" opacity="0.22" />
      {/* Small curved top stem & dual mint-lime berry crown leaves */}
      <path
        d="M 0 -13 Q 2 -21 7 -22"
        fill="none"
        stroke="#3B0764"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M 0 -13 Q 2 -21 7 -22"
        fill="none"
        stroke="#C4B5FD"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M -1 -12 C -9 -19 -15 -14 -10 -7 C -6 -6 -2 -9 -1 -12 Z"
        fill="#A3E635"
        stroke="#1E1B4B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M 1 -12 C 9 -19 15 -14 10 -7 C 6 -6 2 -9 1 -12 Z"
        fill="#BEF264"
        stroke="#1E1B4B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Plump 3-berry royal-purple cluster silhouette (unmistakable grape/blackberry trio!) */}
      {/* Bottom berry */}
      <circle cx="0" cy="10" r="10.5" fill="#7E22CE" stroke="#2E1065" strokeWidth="2.3" />
      {/* Left berry */}
      <circle cx="-9.5" cy="-1" r="10.2" fill="#9333EA" stroke="#2E1065" strokeWidth="2.3" />
      {/* Right berry */}
      <circle cx="9.5" cy="-1" r="10.2" fill="#A855F7" stroke="#2E1065" strokeWidth="2.3" />
      {/* Inner plump center berry highlight */}
      <circle cx="0" cy="1.5" r="7.5" fill="#C084FC" stroke="#3B0764" strokeWidth="1.6" />
      {/* Glossy cartoon specular dots on each berry */}
      <ellipse cx="-12.5" cy="-4.5" rx="3" ry="1.8" transform="rotate(-30 -12.5 -4.5)" fill="#F5D0FE" opacity="0.92" />
      <ellipse cx="6.5" cy="-4.5" rx="3" ry="1.8" transform="rotate(-30 6.5 -4.5)" fill="#FFFFFF" opacity="0.9" />
      <ellipse cx="-2.5" cy="9.5" rx="2.8" ry="1.7" transform="rotate(-25 -2.5 9.5)" fill="#E9D5FF" opacity="0.88" />
      <circle cx="-2" cy="-0.5" r="2" fill="#FFFFFF" opacity="0.92" />
      {/* Crisp lilac star sparkle */}
      <path d="M 15 11 L 16.2 13.6 L 18.8 14.8 L 16.2 16 L 15 18.6 L 13.8 16 L 11.2 14.8 L 13.8 13.6 Z" fill="#F5D0FE" />
    </g>
  );
}

export function EmberGlyph() {
  return (
    <g>
      <ellipse cx="0" cy="20" rx="16" ry="5" fill="#3B1004" opacity="0.52" />
      {/* Warm tangerine fire aura */}
      <circle cx="0" cy="2" r="21" fill="#F97316" opacity="0.25" />
      {/* Bold sculpted orange fairy flame silhouette */}
      <path
        d="M 1 -23 C 8 -13 18 -6 18 5 C 18 15 10.5 20.5 0 20.5 C -10.5 20.5 -18 14.5 -18 5 C -18 -2 -13 -9 -9 -14 C -8 -7 -4 -5 -4 -10 C -4 -16 -2 -20 1 -23 Z"
        fill="#F97316"
        stroke="#431407"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Bright tangerine mid-flame tongue */}
      <path
        d="M 1 -15 C 6 -7 12.5 -1 12.5 6.5 C 12.5 13 7 17 0 17 C -7 17 -12.5 12.5 -12.5 6.5 C -12.5 1.5 -8.5 -3 -5.5 -7 C -5 -2 -2 -1 -1 -5 C -1 -9 0 -12 1 -15 Z"
        fill="#FB923C"
      />
      {/* Glowing peach-cream hot core */}
      <path
        d="M 0 -3 C 4 2 7 6 7 10.5 C 7 14.2 3.8 16.5 0 16.5 C -3.8 16.5 -7 14.2 -7 10.5 C -7 6 -3.5 1.5 0 -3 Z"
        fill="#FFEDD5"
        opacity="0.95"
      />
      <ellipse cx="0" cy="11.5" rx="3.4" ry="3.8" fill="#FFFFFF" opacity="0.92" />
      {/* Floating fairy fire sparks */}
      <circle cx="-13" cy="-14" r="2.6" fill="#FDBA74" stroke="#7C2D12" strokeWidth="1" />
      <circle cx="13" cy="-12" r="2.2" fill="#FED7AA" stroke="#7C2D12" strokeWidth="1" />
      <circle cx="15" cy="-4" r="1.5" fill="#FFFFFF" opacity="0.9" />
    </g>
  );
}

export function BombGlyph({ targetResource }: { targetResource?: ResourceType }) {
  void targetResource;
  return (
    <g>
      <ellipse cx="0" cy="20" rx="17" ry="5.5" fill="#0B1318" opacity="0.55" />
      {/* Warm radial 6-way blast halo */}
      <circle cx="0" cy="4" r="22" fill="rgba(251, 113, 133, 0.22)" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = Math.cos(rad) * 16;
        const y1 = 4 + Math.sin(rad) * 16;
        const x2 = Math.cos(rad) * 23;
        const y2 = 4 + Math.sin(rad) * 23;
        return (
          <line
            key={deg}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke="#FDBA74"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.85"
          />
        );
      })}
      {/* Curved fuse cord */}
      <path
        d="M 3 -14 Q 8 -23 16 -20"
        fill="none"
        stroke="#D6B278"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Animated burning spark */}
      <g className="animate-fuse-flicker">
        <path
          d="M 16 -26 L 18 -21 L 23 -20 L 18 -17 L 19 -12 L 15 -16 L 10 -15 L 13 -19 L 11 -24 L 15 -21 Z"
          fill="#FDE047"
          stroke="#EA580C"
          strokeWidth="1"
        />
        <circle cx="16" cy="-19" r="3" fill="#FFFFFF" />
      </g>
      {/* Brass collar */}
      <rect x="-7" y="-15" width="14" height="7" rx="2.5" fill="#D97706" stroke="#451A03" strokeWidth="1.8" />
      {/* Round iron bomb body */}
      <circle cx="0" cy="4" r="16.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.4" />
      {/* Fiery blast rim */}
      <circle cx="0" cy="4" r="14.5" fill="none" stroke="#FB7185" strokeWidth="2.1" opacity="0.92" />
      {/* Glossy highlight */}
      <ellipse cx="-6.5" cy="-3" rx="5.2" ry="3" transform="rotate(-32 -6.5 -3)" fill="#94A3B8" opacity="0.65" />
      {/* Bold "6" blast emblem showing this bomb blasts all 6 surrounding cells */}
      <text
        x="0"
        y="4.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FEF08A"
        stroke="#0F172A"
        strokeWidth="2.6"
        paintOrder="stroke"
        fontSize="16"
        fontWeight="800"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        6
      </text>
    </g>
  );
}

export function WallGlyph() {
  return (
    <g>
      <ellipse cx="0" cy="20" rx="21" ry="5.5" fill="#060B0F" opacity="0.6" />
      {/* Solid fortress stone hexagon block */}
      <polygon
        points="0,-24 22,-11 22,13 0,24 -22,13 -22,-11"
        fill="#475569"
        stroke="#0F172A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Top sunlit stone bevel */}
      <polygon points="0,-24 22,-11 14,-4 -14,-4 -22,-11" fill="#94A3B8" opacity="0.75" />
      {/* Battlement notches across top */}
      <path
        d="M -14 -13 L -14 -7 L -6 -7 L -6 -13 L -2 -13 L -2 -7 L 6 -7 L 6 -13 L 14 -13 L 14 -5 L -14 -5 Z"
        fill="#CBD5E1"
        stroke="#334155"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Masonry brick mortar lines */}
      <line x1="-21" y1="3" x2="21" y2="3" stroke="#1E293B" strokeWidth="2.2" />
      <line x1="-18" y1="12" x2="18" y2="12" stroke="#1E293B" strokeWidth="2.2" />
      <line x1="-7" y1="-5" x2="-7" y2="3" stroke="#1E293B" strokeWidth="2" />
      <line x1="8" y1="-5" x2="8" y2="3" stroke="#1E293B" strokeWidth="2" />
      <line x1="0" y1="3" x2="0" y2="12" stroke="#1E293B" strokeWidth="2" />
      <line x1="-9" y1="12" x2="-9" y2="20" stroke="#1E293B" strokeWidth="2" />
      <line x1="10" y1="12" x2="10" y2="20" stroke="#1E293B" strokeWidth="2" />
      {/* Iron corner rivets signifying immovable barrier */}
      <circle cx="-15" cy="-1" r="2.2" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1" />
      <circle cx="15" cy="-1" r="2.2" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1" />
      <circle cx="-13" cy="15" r="2.2" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1" />
      <circle cx="13" cy="15" r="2.2" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1" />
      {/* Small crack detail */}
      <path d="M 3 5 L 6 8 L 4 11" fill="none" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

export function IceOverlayGlyph() {
  return (
    <g pointerEvents="none">
      {/* Semi-transparent crystalline ice casing around the resource */}
      <polygon
        points="0,-29 25,-14.5 25,14.5 0,29 -25,14.5 -25,-14.5"
        fill="rgba(125, 211, 252, 0.34)"
        stroke="#E0F2FE"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Bright inner frost rim */}
      <polygon
        points="0,-24 20.8,-12 20.8,12 0,24 -20.8,12 -20.8,-12"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="1.8"
        opacity="0.85"
      />
      {/* Diagonal ice reflection gleams */}
      <path d="M -16 -10 L -4 -22 L 4 -22 L -16 -2 Z" fill="#FFFFFF" opacity="0.48" />
      <path d="M -8 18 L 16 -6 L 19 -3 L -5 21 Z" fill="#FFFFFF" opacity="0.34" />
      {/* Subtle frost crack lines */}
      <path d="M 10 -15 L 4 -8 L 9 -3" fill="none" stroke="#E0F2FE" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
      <path d="M -12 8 L -7 12 L -11 16" fill="none" stroke="#E0F2FE" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
    </g>
  );
}

export function ReinforcedStoneOverlay() {
  return (
    <g pointerEvents="none">
      {/* Bold iron collar frame around reinforced stone */}
      <polygon
        points="-19,14 -24,0 -13,-18 10,-21 24,-6 19,14 1,20"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="3.2"
        strokeLinejoin="round"
        opacity="0.9"
      />
      {/* Diagonal riveted steel strap */}
      <line x1="-15" y1="-11" x2="15" y2="11" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      <line x1="-15" y1="-11" x2="15" y2="11" stroke="#CBD5E1" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="-13" y1="11" x2="13" y2="-11" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      <line x1="-13" y1="11" x2="13" y2="-11" stroke="#CBD5E1" strokeWidth="2.8" strokeLinecap="round" />
      {/* Center brass shield boss */}
      <circle cx="0" cy="0" r="6" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
      <circle cx="0" cy="0" r="2.2" fill="#FEF08A" />
      {/* Corner rivets */}
      <circle cx="-13" cy="-10" r="2.4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1" />
      <circle cx="13" cy="10" r="2.4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1" />
      <circle cx="-12" cy="10" r="2.4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1" />
      <circle cx="12" cy="-10" r="2.4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1" />
    </g>
  );
}

export function RainbowGemGlyph() {
  return (
    <g>
      <ellipse cx="0" cy="20" rx="18" ry="5.5" fill="#0B1318" opacity="0.5" />
      <g className="animate-rainbow-spin">
        {/* Outer rainbow hex glow */}
        <polygon
          points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12"
          fill="#FFFFFF"
          opacity="0.24"
        />
        {/* 6 colored crystal facets */}
        <polygon points="0,0 0,-21 18,-10.5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 18,-10.5 18,10.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 18,10.5 0,21" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 0,21 -18,10.5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 -18,10.5 -18,-10.5" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 -18,-10.5 0,-21" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
      {/* Inner luminous white star core */}
      <polygon
        points="0,-10 3.2,-3.2 10,0 3.2,3.2 0,10 -3.2,3.2 -10,0 -3.2,-3.2"
        fill="#FFFFFF"
        opacity="0.96"
      />
      <circle cx="0" cy="0" r="3" fill="#FEF08A" />
    </g>
  );
}

export function MagnetGlyph({ targetResource }: { targetResource?: ResourceType }) {
  const accentColor = targetResource ? RESOURCE_META[targetResource].color : '#22D3EE';
  return (
    <g>
      <ellipse cx="0" cy="20" rx="18" ry="5" fill="#0B1318" opacity="0.5" />
      {/* Pulsing magnetic field rings */}
      <g className="animate-magnet-pulse">
        <circle cx="0" cy="0" r="22" fill="none" stroke={accentColor} strokeWidth="1.8" strokeDasharray="5 4" />
      </g>
      {/* Horseshoe U-body */}
      <path
        d="M -13 -12 L -13 4 A 13 13 0 0 0 13 4 L 13 -12"
        fill="none"
        stroke="#7F1D1D"
        strokeWidth="12.5"
        strokeLinecap="butt"
      />
      <path
        d="M -13 -12 L -13 4 A 13 13 0 0 0 13 4 L 13 -12"
        fill="none"
        stroke="#EF4444"
        strokeWidth="9"
        strokeLinecap="butt"
      />
      {/* Highlight strip */}
      <path
        d="M -15 -10 L -15 3 A 15 15 0 0 0 -2 17"
        fill="none"
        stroke="#FCA5A5"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Metallic silver pole tips */}
      <rect x="-18.5" y="-17.5" width="11" height="8" rx="1.5" fill="#E2E8F0" stroke="#334155" strokeWidth="1.8" />
      <rect x="7.5" y="-17.5" width="11" height="8" rx="1.5" fill="#E2E8F0" stroke="#334155" strokeWidth="1.8" />
      {/* Electric attraction arcs between poles */}
      <path d="M -5 -16 Q 0 -22 5 -16" fill="none" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M -4 -11 Q 0 -15 4 -11" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
      {/* Large clear gem crest on bottom curve showing which resource the magnet pulls */}
      <circle cx="0" cy="14" r="8.2" fill="#0D1921" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="0" cy="14" r="6" fill={accentColor} />
      <circle cx="-1.8" cy="12.2" r="1.8" fill="#FFFFFF" opacity="0.85" />
    </g>
  );
}

export function RelicGlyph() {
  const uid = useId().replace(/:/g, '');
  const clipId = `fairy-relic-clip-${uid}`;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <circle cx="0" cy="-1" r="18.2" />
        </clipPath>
      </defs>
      <ellipse cx="0" cy="21" rx="18" ry="5" fill="#061210" opacity="0.52" />
      {/* Soft radiant emerald-gold sanctuary aura */}
      <circle cx="0" cy="-1" r="24.5" fill="rgba(52, 211, 153, 0.26)" />
      <circle
        cx="0"
        cy="-1"
        r="22.8"
        fill="none"
        stroke="#6EE7B7"
        strokeWidth="1.6"
        strokeDasharray="5 4"
        className="animate-magnet-pulse"
      />
      {/* Ornate golden fairy portrait medallion rim */}
      <circle cx="0" cy="-1" r="21.5" fill="#78350F" stroke="#451A03" strokeWidth="2.2" />
      <circle cx="0" cy="-1" r="19.8" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.5" />
      {/* Dark backdrop inside portrait circle */}
      <circle cx="0" cy="-1" r="18.2" fill="#172436" />
      {/* Framed close-up of Fada Pipoca's smiling face */}
      <g clipPath={`url(#${clipId})`}>
        <image
          href={FAIRY_PORTRAIT_SRC}
          x="-48"
          y="-39.5"
          width="98"
          height="98"
          preserveAspectRatio="xMidYMid slice"
        />
        {/* Subtle glossy cartoon glass highlight */}
        <path
          d="M -14 -12 A 16 16 0 0 1 8 -16 A 19 19 0 0 0 -11 -7 Z"
          fill="#FFFFFF"
          opacity="0.34"
        />
      </g>
      {/* Inner crisp gold portrait bezel */}
      <circle cx="0" cy="-1" r="18.2" fill="none" stroke="#FEF08A" strokeWidth="1.4" opacity="0.9" />
      {/* Tiny sparkling fairy crown star at top */}
      <path
        d="M 0 -24.5 L 1.7 -21.2 L 5 -19.8 L 1.7 -18.4 L 0 -15.1 L -1.7 -18.4 L -5 -19.8 L -1.7 -21.2 Z"
        fill="#FEF08A"
        stroke="#78350F"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Downward emerald sanctuary arrow hint */}
      <path
        d="M -5.5 19.5 L 0 24.5 L 5.5 19.5"
        fill="none"
        stroke="#6EE7B7"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

interface PuckPalette {
  top: string;
  mid: string;
  side: string;
  rim: string;
  ink: string;
}

const PUCK_PALETTES: Record<ResourceType, PuckPalette> = {
  wood: {
    top: '#4ADE80',
    mid: '#16A34A',
    side: '#14532D',
    rim: '#DCFCE7',
    ink: '#052E16',
  },
  stone: {
    top: '#F87171',
    mid: '#DC2626',
    side: '#7F1D1D',
    rim: '#FEE2E2',
    ink: '#450A0A',
  },
  crystal: {
    top: '#2DD4BF',
    mid: '#0D9488',
    side: '#115E59',
    rim: '#CCFBF1',
    ink: '#042F2E',
  },
  energy: {
    top: '#60A5FA',
    mid: '#2563EB',
    side: '#1E3A8A',
    rim: '#DBEAFE',
    ink: '#172554',
  },
  gold: {
    top: '#FEF08A',
    mid: '#EAB308',
    side: '#854D0E',
    rim: '#FEF9C3',
    ink: '#422006',
  },
  berry: {
    top: '#C084FC',
    mid: '#9333EA',
    side: '#581C87',
    rim: '#F3E8FF',
    ink: '#2E1065',
  },
  ember: {
    top: '#FB923C',
    mid: '#EA580C',
    side: '#7C2D12',
    rim: '#FFEDD5',
    ink: '#431407',
  },
};

const SPECIAL_PUCK: Record<'bomb' | 'rainbow' | 'magnet' | 'relic', PuckPalette> = {
  bomb: {
    top: '#52495E',
    mid: '#2A2333',
    side: '#14101B',
    rim: '#FCA5A5',
    ink: '#0D0912',
  },
  rainbow: {
    top: '#FEF08A',
    mid: '#9333EA',
    side: '#3B0764',
    rim: '#FFFFFF',
    ink: '#1A0B2E',
  },
  magnet: {
    top: '#FF6B72',
    mid: '#B91C2B',
    side: '#5E0B14',
    rim: '#FEE2E2',
    ink: '#2B0509',
  },
  relic: {
    top: '#4EE2A9',
    mid: '#0F8A61',
    side: '#064531',
    rim: '#FEF08A',
    ink: '#04261B',
  },
};

function CartoonTilePuck({
  palette,
  children,
}: {
  palette: PuckPalette;
  children: React.ReactNode;
}) {
  // Rounded-corner hex puck vertices (radius ~33) with chunky 2.5D bottom skirt (+6px)
  const hexFace = '0,-33 28.5,-16.5 28.5,16.5 0,33 -28.5,16.5 -28.5,-16.5';
  const hexSkirt = '0,-27 28.5,-10.5 28.5,22.5 0,39 -28.5,22.5 -28.5,-10.5';
  const hexInner = '0,-28.5 24.7,-14.2 24.7,14.2 0,28.5 -24.7,14.2 -24.7,-14.2';
  const gradId = `puck-${palette.mid.replace('#', '')}`;

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.top} />
          <stop offset="100%" stopColor={palette.mid} />
        </linearGradient>
      </defs>
      {/* Ground contact shadow on the socket floor */}
      <polygon
        transform="translate(0, 7)"
        points={hexFace}
        fill="#050A0E"
        opacity="0.48"
        stroke="none"
      />
      {/* Chunky 2.5D extruded side wall / skirt */}
      <polygon
        transform="translate(0, -1)"
        points={hexSkirt}
        fill={palette.side}
        stroke={palette.ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Upper cartoon cap face */}
      <g transform="translate(0, -3.5)">
        <polygon
          points={hexFace}
          fill={`url(#${gradId})`}
          stroke={palette.ink}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Crisp top glossy inner bevel */}
        <polygon
          points={hexInner}
          fill="none"
          stroke={palette.rim}
          strokeWidth="1.6"
          strokeLinejoin="round"
          opacity="0.58"
        />
        {/* Cartoon curved top specular highlight */}
        <path
          d="M -22 -14 L 0 -27 L 22 -14 L 15 -9 Q 0 -17 -15 -9 Z"
          fill="#FFFFFF"
          opacity="0.28"
        />
        {/* Raised emblem artwork */}
        <g transform="scale(0.84)">{children}</g>
      </g>
    </g>
  );
}

export function TileArt({ tile }: { tile: Tile }) {
  if (tile.kind === 'relic') {
    return (
      <CartoonTilePuck palette={SPECIAL_PUCK.relic}>
        <RelicGlyph />
      </CartoonTilePuck>
    );
  }

  if (tile.kind === 'obstacle') {
    if (tile.obstacle === 'wall') return <WallGlyph />;
  }

  if (tile.kind === 'special') {
    if (tile.special === 'bomb') {
      return (
        <CartoonTilePuck palette={SPECIAL_PUCK.bomb}>
          <BombGlyph targetResource={tile.targetResource} />
        </CartoonTilePuck>
      );
    }
    if (tile.special === 'rainbow') {
      return (
        <CartoonTilePuck palette={SPECIAL_PUCK.rainbow}>
          <RainbowGemGlyph />
        </CartoonTilePuck>
      );
    }
    if (tile.special === 'magnet') {
      return (
        <CartoonTilePuck palette={SPECIAL_PUCK.magnet}>
          <MagnetGlyph targetResource={tile.targetResource} />
        </CartoonTilePuck>
      );
    }
  }

  const res = tile.resource ?? 'wood';
  const baseGlyph = (() => {
    switch (res) {
      case 'wood':
        return <WoodGlyph />;
      case 'stone':
        return <StoneGlyph />;
      case 'crystal':
        return <CrystalGlyph />;
      case 'energy':
        return <EnergyGlyph />;
      case 'gold':
        return <GoldGlyph />;
      case 'berry':
        return <BerryGlyph />;
      case 'ember':
        return <EmberGlyph />;
      default:
        return null;
    }
  })();

  if (tile.frozen) {
    return (
      <g>
        <CartoonTilePuck palette={PUCK_PALETTES[res]}>
          {baseGlyph}
          {tile.reinforced && <ReinforcedStoneOverlay />}
        </CartoonTilePuck>
        <g transform="translate(0, -3) scale(0.92)">
          <IceOverlayGlyph />
        </g>
      </g>
    );
  }

  if (tile.reinforced) {
    return (
      <CartoonTilePuck palette={PUCK_PALETTES[res]}>
        {baseGlyph}
        <ReinforcedStoneOverlay />
      </CartoonTilePuck>
    );
  }

  return <CartoonTilePuck palette={PUCK_PALETTES[res]}>{baseGlyph}</CartoonTilePuck>;
}

export function ResourceIcon({ resource, size = 26 }: { resource: ResourceType; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-26 -26 52 52" aria-hidden="true">
      {resource === 'wood' && <WoodGlyph />}
      {resource === 'stone' && <StoneGlyph />}
      {resource === 'crystal' && <CrystalGlyph />}
      {resource === 'energy' && <EnergyGlyph />}
      {resource === 'gold' && <GoldGlyph />}
      {resource === 'berry' && <BerryGlyph />}
      {resource === 'ember' && <EmberGlyph />}
    </svg>
  );
}

export function CoinIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="17" r="13" fill="#B45309" />
      <circle cx="16" cy="15.5" r="13" fill="#F59E0B" stroke="#FDE68A" strokeWidth="2" />
      <circle cx="16" cy="15.5" r="9.2" fill="#D97706" />
      <polygon
        points="16,9.5 21,12.5 21,18.5 16,21.5 11,18.5 11,12.5"
        fill="#FDE68A"
        stroke="#B45309"
        strokeWidth="1"
      />
      <ellipse cx="12" cy="10.5" rx="3.2" ry="1.6" transform="rotate(-30 12 10.5)" fill="#FFFFFF" opacity="0.65" />
    </svg>
  );
}

export function MiniSpecialIcon({ special, size = 18 }: { special: 'bomb' | 'rainbow' | 'magnet'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-26 -28 52 54" aria-hidden="true">
      {special === 'bomb' && <BombGlyph />}
      {special === 'rainbow' && <RainbowGemGlyph />}
      {special === 'magnet' && <MagnetGlyph />}
    </svg>
  );
}

export function WallIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-26 -28 52 56" aria-hidden="true">
      <WallGlyph />
    </svg>
  );
}

export function IceIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-28 -30 56 60" aria-hidden="true">
      <IceOverlayGlyph />
    </svg>
  );
}

export function ReinforcedStoneIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-28 -26 56 52" aria-hidden="true">
      <StoneGlyph />
      <ReinforcedStoneOverlay />
    </svg>
  );
}

export function RelicIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-28 -28 56 56" aria-hidden="true">
      <RelicGlyph />
    </svg>
  );
}

export function InactiveCellIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-28 -28 56 56" aria-hidden="true">
      <polygon
        points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12"
        fill="#1E1B2E"
        stroke="#A78BFA"
        strokeWidth="2.8"
        strokeDasharray="6 4"
      />
      <circle cx="0" cy="0" r="10" fill="none" stroke="#C4B5FD" strokeWidth="2.8" />
      <line x1="-7" y1="-7" x2="7" y2="7" stroke="#C4B5FD" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function SanctuaryIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-28 -28 56 56" aria-hidden="true">
      <polygon
        points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12"
        fill="#064E3B"
        stroke="#34D399"
        strokeWidth="2.8"
      />
      <polygon points="0,-13 11,0 0,13 -11,0" fill="none" stroke="#FEF08A" strokeWidth="2.2" />
      <circle cx="0" cy="0" r="4" fill="#6EE7B7" />
    </svg>
  );
}
