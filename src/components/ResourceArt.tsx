import React, { useId } from 'react';
import { FAIRY_PORTRAIT_SRC } from '../game/story';
import { PieceStyle, RESOURCE_META, ResourceType, Tile } from '../game/types';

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
      {/* Solid fortress stone hexagon block (flat-top) */}
      <polygon
        points="24,0 12,22 -12,22 -24,0 -12,-22 12,-22"
        fill="#475569"
        stroke="#0F172A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Top sunlit stone bevel */}
      <polygon points="-12,-22 12,-22 22,-4 -22,-4" fill="#94A3B8" opacity="0.75" />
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
      {/* Semi-transparent crystalline ice casing around the resource (flat-top) */}
      <polygon
        points="29,0 14.5,25 -14.5,25 -29,0 -14.5,-25 14.5,-25"
        fill="rgba(125, 211, 252, 0.34)"
        stroke="#E0F2FE"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Bright inner frost rim */}
      <polygon
        points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8"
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
        {/* Outer rainbow hex glow (flat-top) */}
        <polygon
          points="24,0 12,21 -12,21 -24,0 -12,-21 12,-21"
          fill="#FFFFFF"
          opacity="0.24"
        />
        {/* 6 colored crystal facets */}
        <polygon points="0,0 21,0 10.5,18" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 10.5,18 -10.5,18" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 -10.5,18 -21,0" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 -21,0 -10.5,-18" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 -10.5,-18 10.5,-18" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="0,0 10.5,-18 21,0" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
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
      {/* Warm twilight violet backdrop behind transparent Lumina cutout */}
      <circle cx="0" cy="-1" r="18.2" fill="#321A4C" />
      {/* Framed close-up of Fada Lumina's smiling face */}
      <g clipPath={`url(#${clipId})`}>
        <image
          href={FAIRY_PORTRAIT_SRC}
          x="-135.2"
          y="-38.3"
          width="260"
          height="146.25"
          preserveAspectRatio="none"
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
  // Flat-top hex puck vertices (radius ~33) with chunky 2.5D bottom skirt (+6px)
  const hexFace = '33,0 16.5,28.5 -16.5,28.5 -33,0 -16.5,-28.5 16.5,-28.5';
  const hexSkirt = '33,6 16.5,34.5 -16.5,34.5 -33,6 -16.5,-22.5 16.5,-22.5';
  const hexInner = '28.5,0 14.25,24.7 -14.25,24.7 -28.5,0 -14.25,-24.7 14.25,-24.7';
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
        {/* Cartoon curved top specular highlight (flat-top) */}
        <path
          d="M -15 -26 L 15 -26 L 23 -12 L 15 -14 Q 0 -18 -15 -14 L -23 -12 Z"
          fill="#FFFFFF"
          opacity="0.28"
        />
        {/* Raised emblem artwork */}
        <g transform="scale(0.84)">{children}</g>
      </g>
    </g>
  );
}

function MirrorGlyph() {
  const hexFace = '33,0 16.5,28.5 -16.5,28.5 -33,0 -16.5,-28.5 16.5,-28.5';
  const hexSkirt = '33,6 16.5,34.5 -16.5,34.5 -33,6 -16.5,-22.5 16.5,-22.5';
  return (
    <g>
      <defs>
        <linearGradient id="mirror-face-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5D0FE" />
          <stop offset="45%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>
      <polygon transform="translate(0, 7)" points={hexFace} fill="#050A0E" opacity="0.5" />
      <polygon transform="translate(0, -1)" points={hexSkirt} fill="#2E1065" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
      <g transform="translate(0, -3.5)">
        <polygon points={hexFace} fill="url(#mirror-face-grad)" stroke="#E9D5FF" strokeWidth="2.8" strokeLinejoin="round" />
        {/* Faceted mirror reflection slashes */}
        <polygon points="-24,-6 -7,-25 4,-25 -22,3" fill="#FFFFFF" opacity="0.34" />
        <polygon points="-14,19 20,-15 24,-7 -6,23" fill="#FFFFFF" opacity="0.22" />
        <polygon points="24,0 12,21 -12,21 -24,0 -12,-21 12,-21" fill="none" stroke="#F5D0FE" strokeWidth="1.6" opacity="0.72" />
        {/* Bold reverse-spin emblem */}
        <circle cx="0" cy="0" r="13.5" fill="#1E1038" stroke="#F0ABFC" strokeWidth="2.2" />
        <path d="M -6.5 -3.5 L 5.5 -3.5 M 2.5 -7 L 6.5 -3.5 L 2.5 0" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 6.5 3.5 L -5.5 3.5 M -2.5 0 L -6.5 3.5 L -2.5 7" fill="none" stroke="#67E8F9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function MagmaGlyph({ hp = 2 }: { hp?: number }) {
  const cracked = hp <= 1;
  const hexFace = '33,0 16.5,28.5 -16.5,28.5 -33,0 -16.5,-28.5 16.5,-28.5';
  const hexSkirt = '33,6 16.5,34.5 -16.5,34.5 -33,6 -16.5,-22.5 16.5,-22.5';
  return (
    <g>
      <defs>
        <radialGradient id={cracked ? 'magma-cracked-grad' : 'magma-solid-grad'} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor={cracked ? '#FEF08A' : '#7C2D12'} />
          <stop offset="55%" stopColor={cracked ? '#F97316' : '#3B1810'} />
          <stop offset="100%" stopColor={cracked ? '#7C2D12' : '#1C0D0A'} />
        </radialGradient>
      </defs>
      <polygon transform="translate(0, 7)" points={hexFace} fill="#050A0E" opacity="0.54" />
      <polygon transform="translate(0, -1)" points={hexSkirt} fill="#1C0D0A" stroke="#090403" strokeWidth="3" strokeLinejoin="round" />
      <g transform="translate(0, -3.5)">
        <polygon
          points={hexFace}
          fill={`url(#${cracked ? 'magma-cracked-grad' : 'magma-solid-grad'})`}
          stroke={cracked ? '#FDBA74' : '#7C2D12'}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Volcanic obsidian plates */}
        <polygon points="-21,-10 -4,-24 4,-6 -16,4" fill="#291512" stroke="#140907" strokeWidth="1.6" opacity={cracked ? 0.72 : 0.92} />
        <polygon points="5,-23 22,-10 18,9 3,-2" fill="#291512" stroke="#140907" strokeWidth="1.6" opacity={cracked ? 0.72 : 0.92} />
        <polygon points="-18,8 2,3 17,14 0,25" fill="#291512" stroke="#140907" strokeWidth="1.6" opacity={cracked ? 0.72 : 0.92} />
        {/* Glowing lava fissures */}
        <path
          d="M -2 -25 L 3 -5 L 20 -9 M 3 -5 L -17 6 M 3 -5 L 12 16"
          fill="none"
          stroke={cracked ? '#FEF08A' : '#F97316'}
          strokeWidth={cracked ? '4.2' : '2.6'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -2 -25 L 3 -5 L 20 -9 M 3 -5 L -17 6 M 3 -5 L 12 16"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={cracked ? '1.6' : '0.8'}
          strokeLinecap="round"
          opacity={cracked ? 0.9 : 0.45}
        />
        {/* HP indicator badge */}
        <g transform="translate(16, -18)">
          <circle cx="0" cy="0" r="9" fill={cracked ? '#EA580C' : '#291512'} stroke="#FDE047" strokeWidth="1.8" />
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FEF08A"
            fontSize="11"
            fontWeight="900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {cracked ? '1' : '2'}
          </text>
        </g>
      </g>
    </g>
  );
}

function VineOverlayGlyph() {
  return (
    <g pointerEvents="none">
      {/* Braided thorny vines locking the hex edges */}
      <path
        d="M -26 -14 Q -8 -2 26 -12 M -26 12 Q 2 -2 26 14 M -14 -26 Q 4 0 -10 28 M 12 -26 Q -4 2 14 26"
        fill="none"
        stroke="#052E16"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M -26 -14 Q -8 -2 26 -12 M -26 12 Q 2 -2 26 14 M -14 -26 Q 4 0 -10 28 M 12 -26 Q -4 2 14 26"
        fill="none"
        stroke="#22C55E"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Crimson thorns & leaves */}
      <polygon points="-14,-11 -8,-18 -6,-9" fill="#F43F5E" stroke="#4C0519" strokeWidth="1.2" />
      <polygon points="15,-10 22,-15 17,-4" fill="#F43F5E" stroke="#4C0519" strokeWidth="1.2" />
      <polygon points="-12,13 -19,17 -10,20" fill="#F43F5E" stroke="#4C0519" strokeWidth="1.2" />
      <polygon points="11,14 19,19 8,21" fill="#F43F5E" stroke="#4C0519" strokeWidth="1.2" />
      {/* Center vine-lock knot */}
      <circle cx="0" cy="0" r="8.5" fill="#14532D" stroke="#86EFAC" strokeWidth="2" />
      <path d="M -3.5 0 L -3.5 -3 A 3.5 3.5 0 0 1 3.5 -3 L 3.5 0" fill="none" stroke="#FEF08A" strokeWidth="1.8" />
      <rect x="-4.5" y="0" width="9" height="6" rx="1.5" fill="#FEF08A" />
    </g>
  );
}

function WebOverlayGlyph() {
  return (
    <g pointerEvents="none">
      {/* Radial silk threads (flat-top) */}
      <g stroke="#E2E8F0" strokeWidth="1.7" opacity="0.88" strokeLinecap="round">
        <line x1="-29" y1="0" x2="29" y2="0" />
        <line x1="-14.5" y1="-25" x2="14.5" y2="25" />
        <line x1="-14.5" y1="25" x2="14.5" y2="-25" />
      </g>
      {/* Concentric scalloped spiderweb rings (flat-top) */}
      <polygon
        points="24,0 12,21 -12,21 -24,0 -12,-21 12,-21"
        fill="rgba(226, 232, 240, 0.22)"
        stroke="#F8FAFC"
        strokeWidth="1.6"
        opacity="0.9"
      />
      <polygon
        points="13,0 6.5,11.5 -6.5,11.5 -13,0 -6.5,-11.5 6.5,-11.5"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth="1.5"
        opacity="0.88"
      />
      {/* +1 move cost badge */}
      <g transform="translate(16, -18)">
        <rect x="-12" y="-8.5" width="24" height="17" rx="8.5" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.8" />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FEF08A"
          fontSize="10"
          fontWeight="900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          +1
        </text>
      </g>
    </g>
  );
}

function SmokeOverlayGlyph() {
  return (
    <g pointerEvents="none">
      {/* Swirling alchemical smoke cloud puffs */}
      <circle cx="-11" cy="-6" r="13" fill="#581C87" opacity="0.72" />
      <circle cx="11" cy="-5" r="12" fill="#6B21A8" opacity="0.74" />
      <circle cx="0" cy="8" r="14" fill="#4C1D95" opacity="0.78" />
      <circle cx="-10" cy="-8" r="9.5" fill="#A855F7" opacity="0.58" />
      <circle cx="9" cy="-7" r="8.5" fill="#C084FC" opacity="0.52" />
      <circle cx="1" cy="5" r="10" fill="#9333EA" opacity="0.58" />
      {/* Glowing unstable potion bubbles */}
      <circle cx="-9" cy="-9" r="3.4" fill="#D8B4FE" stroke="#3B0764" strokeWidth="1.2" />
      <circle cx="10" cy="-3" r="4.2" fill="#4ADE80" stroke="#14532D" strokeWidth="1.4" />
      <circle cx="-2" cy="11" r="2.8" fill="#A3E635" stroke="#1A2E05" strokeWidth="1.2" />
      <circle cx="9" cy="-4.5" r="1.2" fill="#FFFFFF" opacity="0.85" />
    </g>
  );
}

function CursedOverlayGlyph({ turns }: { turns: number }) {
  const urgent = turns <= 2;
  return (
    <g pointerEvents="none">
      {/* Toxic hex ring around puck (flat-top) */}
      <polygon
        points="31,0 15.5,27 -15.5,27 -31,0 -15.5,-27 15.5,-27"
        fill={urgent ? 'rgba(220, 38, 38, 0.24)' : 'rgba(132, 204, 22, 0.18)'}
        stroke={urgent ? '#FB7185' : '#A3E635'}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Mini poison potion icon top-left */}
      <g transform="translate(-15, -16)">
        <circle cx="0" cy="2" r="7.5" fill="#1A2E05" stroke="#A3E635" strokeWidth="1.8" />
        <rect x="-2.5" y="-7.5" width="5" height="3.5" rx="1" fill="#D9F99D" />
        <circle cx="0" cy="3" r="3.2" fill="#84CC16" />
      </g>
      {/* Prominent countdown badge */}
      <g transform="translate(15, -16)">
        <circle
          cx="0"
          cy="0"
          r="11.5"
          fill={urgent ? '#991B1B' : '#1E293B'}
          stroke={urgent ? '#FEF08A' : '#A3E635'}
          strokeWidth="2.4"
        />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fill={urgent ? '#FEF08A' : '#ECFCCB'}
          fontSize="13.5"
          fontWeight="900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {turns}
        </text>
      </g>
    </g>
  );
}

/**
 * Sculpted 2.5D flat-top hex board cell with 3 directional extruded side walls,
 * sunlit top-left bevel edge, and recessed inner cradle.
 * Geometry is sized to sit cleanly inside HEX_SIZE = 43 spacing with zero neighbor overlap.
 */
export function Hex25DSocket({
  radius = 39.2,
  depth = 5.8,
  lift = -3.0,
  topFill,
  leftWallFill = '#2D556D',
  frontWallFill = '#163142',
  rightWallFill = '#0B1C27',
  stroke = '#5FA7C2',
  strokeWidth = 1.6,
  strokeDasharray,
  sunlitRim = 'rgba(224, 242, 254, 0.58)',
  showCradle = true,
  cradleStroke = 'rgba(186, 230, 253, 0.24)',
}: {
  radius?: number;
  depth?: number;
  lift?: number;
  topFill: string;
  leftWallFill?: string;
  frontWallFill?: string;
  rightWallFill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  sunlitRim?: string;
  showCradle?: boolean;
  cradleStroke?: string;
}) {
  const r = radius;
  const hr = r * 0.5;
  const h = r * 0.8660254;
  const y0 = lift;
  const yb = lift + depth;

  // Flat-top vertices: 0=R, 1=BR, 2=BL, 3=L, 4=TL, 5=TR
  const topPts = `${r.toFixed(1)},${y0.toFixed(1)} ${hr.toFixed(1)},${(y0 + h).toFixed(1)} ${(-hr).toFixed(1)},${(y0 + h).toFixed(1)} ${(-r).toFixed(1)},${y0.toFixed(1)} ${(-hr).toFixed(1)},${(y0 - h).toFixed(1)} ${hr.toFixed(1)},${(y0 - h).toFixed(1)}`;
  const shadowPts = `${r.toFixed(1)},${(yb + 1.8).toFixed(1)} ${hr.toFixed(1)},${(yb + h + 1.8).toFixed(1)} ${(-hr).toFixed(1)},${(yb + h + 1.8).toFixed(1)} ${(-r).toFixed(1)},${(yb + 1.8).toFixed(1)} ${(-hr).toFixed(1)},${(yb - h + 1.8).toFixed(1)} ${hr.toFixed(1)},${(yb - h + 1.8).toFixed(1)}`;

  // 3 visible extruded front-lower faces
  const leftWallPts = `${(-r).toFixed(1)},${y0.toFixed(1)} ${(-hr).toFixed(1)},${(y0 + h).toFixed(1)} ${(-hr).toFixed(1)},${(yb + h).toFixed(1)} ${(-r).toFixed(1)},${yb.toFixed(1)}`;
  const frontWallPts = `${(-hr).toFixed(1)},${(y0 + h).toFixed(1)} ${hr.toFixed(1)},${(y0 + h).toFixed(1)} ${hr.toFixed(1)},${(yb + h).toFixed(1)} ${(-hr).toFixed(1)},${(yb + h).toFixed(1)}`;
  const rightWallPts = `${hr.toFixed(1)},${(y0 + h).toFixed(1)} ${r.toFixed(1)},${y0.toFixed(1)} ${r.toFixed(1)},${yb.toFixed(1)} ${hr.toFixed(1)},${(yb + h).toFixed(1)}`;

  // Sunlit top-left edge polyline (L -> TL -> TR -> R) and shaded lower rim (R -> BR -> BL -> L)
  const sunlitEdge = `${(-r).toFixed(1)},${y0.toFixed(1)} ${(-hr).toFixed(1)},${(y0 - h).toFixed(1)} ${hr.toFixed(1)},${(y0 - h).toFixed(1)} ${r.toFixed(1)},${y0.toFixed(1)}`;
  const innerR = r - 4.8;
  const ihr = innerR * 0.5;
  const ih = innerR * 0.8660254;
  const cradlePts = `${innerR.toFixed(1)},${y0.toFixed(1)} ${ihr.toFixed(1)},${(y0 + ih).toFixed(1)} ${(-ihr).toFixed(1)},${(y0 + ih).toFixed(1)} ${(-innerR).toFixed(1)},${y0.toFixed(1)} ${(-ihr).toFixed(1)},${(y0 - ih).toFixed(1)} ${ihr.toFixed(1)},${(y0 - ih).toFixed(1)}`;
  const cradleTopShadow = `${(-innerR).toFixed(1)},${y0.toFixed(1)} ${(-ihr).toFixed(1)},${(y0 - ih).toFixed(1)} ${ihr.toFixed(1)},${(y0 - ih).toFixed(1)} ${innerR.toFixed(1)},${y0.toFixed(1)}`;
  const cradleBottomRim = `${(-innerR).toFixed(1)},${y0.toFixed(1)} ${(-ihr).toFixed(1)},${(y0 + ih).toFixed(1)} ${ihr.toFixed(1)},${(y0 + ih).toFixed(1)} ${innerR.toFixed(1)},${y0.toFixed(1)}`;

  return (
    <g>
      {/* Ambient occlusion drop shadow underneath the 2.5D cell plinth */}
      <polygon points={shadowPts} fill="#040A0E" opacity="0.62" />
      {/* 3 directional extruded side facets */}
      <polygon points={leftWallPts} fill={leftWallFill} stroke="#071118" strokeWidth="1" strokeLinejoin="round" />
      <polygon points={frontWallPts} fill={frontWallFill} stroke="#071118" strokeWidth="1" strokeLinejoin="round" />
      <polygon points={rightWallPts} fill={rightWallFill} stroke="#071118" strokeWidth="1" strokeLinejoin="round" />
      {/* Subtle vertical light-catching bevel at bottom-left corner */}
      <line
        x1={(-hr).toFixed(1)}
        y1={(y0 + h).toFixed(1)}
        x2={(-hr).toFixed(1)}
        y2={(yb + h).toFixed(1)}
        stroke="rgba(224, 242, 254, 0.34)"
        strokeWidth="1.1"
      />
      {/* Raised top stone face */}
      <polygon
        points={topPts}
        fill={topFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
        strokeLinejoin="round"
      />
      {/* Crisp top-left sunlit rim */}
      <polyline
        points={sunlitEdge}
        fill="none"
        stroke={sunlitRim}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Recessed inner carved socket cradle */}
      {showCradle && (
        <g pointerEvents="none">
          <polygon points={cradlePts} fill="rgba(5, 13, 20, 0.24)" stroke="none" />
          <polyline
            points={cradleTopShadow}
            fill="none"
            stroke="rgba(4, 10, 16, 0.56)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <polyline
            points={cradleBottomRim}
            fill="none"
            stroke={cradleStroke}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  );
}

/**
 * Option 3 ('relief25d'): Tactile 2.5D faceted gemstone / carved medallion piece.
 * Combines an offset contact shadow, 3 directional extruded side walls,
 * 6 angled upper chamfer facets, a directional top plateau, and floating embossed artwork.
 */
function Relief25DPiece({
  palette,
  children,
}: {
  palette: PuckPalette;
  children: React.ReactNode;
}) {
  const gradId = `relief25d-${palette.mid.replace('#', '')}`;
  const shadowGradId = `relief25d-sh-${palette.ink.replace('#', '')}`;

  // Outer flat-top rim (R = 30.2) at topY = -5.2, extruded down D = 9.2 to baseY = +4.0
  // Inner elevated plateau (r = 23.6) at platY = -7.0 so upper chamfers visibly slope upward!
  const R = 30.2;
  const hR = R * 0.5; // 15.1
  const vR = R * 0.8660254; // 26.15
  const topY = -5.2;
  const baseY = 4.0;

  const r = 23.6;
  const hr = r * 0.5; // 11.8
  const vr = r * 0.8660254; // 20.44
  const platY = -7.0;

  // Outer rim points
  const o0 = `${R},${topY}`;
  const o1 = `${hR},${(topY + vR).toFixed(1)}`;
  const o2 = `${-hR},${(topY + vR).toFixed(1)}`;
  const o3 = `${-R},${topY}`;
  const o4 = `${-hR},${(topY - vR).toFixed(1)}`;
  const o5 = `${hR},${(topY - vR).toFixed(1)}`;

  // Extruded bottom points
  const b0 = `${R},${baseY}`;
  const b1 = `${hR},${(baseY + vR).toFixed(1)}`;
  const b2 = `${-hR},${(baseY + vR).toFixed(1)}`;
  const b3 = `${-R},${baseY}`;

  // Inner plateau points
  const i0 = `${r},${platY}`;
  const i1 = `${hr},${(platY + vr).toFixed(1)}`;
  const i2 = `${-hr},${(platY + vr).toFixed(1)}`;
  const i3 = `${-r},${platY}`;
  const i4 = `${-hr},${(platY - vr).toFixed(1)}`;
  const i5 = `${hr},${(platY - vr).toFixed(1)}`;

  const outerHex = `${o0} ${o1} ${o2} ${o3} ${o4} ${o5}`;
  const plateauHex = `${i0} ${i1} ${i2} ${i3} ${i4} ${i5}`;

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0.12" y1="0" x2="0.88" y2="1">
          <stop offset="0%" stopColor={palette.rim} stopOpacity="0.95" />
          <stop offset="22%" stopColor={palette.top} />
          <stop offset="76%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.side} />
        </linearGradient>
        <linearGradient id={shadowGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.side} />
          <stop offset="100%" stopColor={palette.ink} />
        </linearGradient>
      </defs>

      {/* Directional cast shadow grounded on the 2.5D carved socket */}
      <polygon
        transform="translate(2.4, 10.6)"
        points={outerHex}
        fill="#03070B"
        opacity="0.54"
      />

      {/* 3 directional extruded 2.5D side walls */}
      {/* Bottom-left wall: catches grazing key light */}
      <polygon
        points={`${o3} ${o2} ${b2} ${b3}`}
        fill={palette.mid}
        stroke={palette.ink}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Front-bottom wall: core body thickness */}
      <polygon
        points={`${o2} ${o1} ${b1} ${b2}`}
        fill={`url(#${shadowGradId})`}
        stroke={palette.ink}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Bottom-right wall: deep shadow flank */}
      <polygon
        points={`${o1} ${o0} ${b0} ${b1}`}
        fill={palette.ink}
        stroke={palette.ink}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Specular vertical bevel highlight on the bottom-left 3D edge */}
      <line
        x1={-hR}
        y1={(topY + vR).toFixed(1)}
        x2={-hR}
        y2={(baseY + vR).toFixed(1)}
        stroke={palette.rim}
        strokeWidth="1.4"
        opacity="0.62"
      />

      {/* 6 angled chamfered bevels climbing from outer rim to raised inner plateau */}
      {/* Top chamfer (brightest sunlit facet) */}
      <polygon points={`${o4} ${o5} ${i5} ${i4}`} fill={palette.rim} opacity="0.92" />
      {/* Top-left chamfer (sunlit) */}
      <polygon points={`${o3} ${o4} ${i4} ${i3}`} fill={palette.top} />
      <polygon points={`${o3} ${o4} ${i4} ${i3}`} fill="#FFFFFF" opacity="0.28" />
      {/* Top-right chamfer (mid-lit) */}
      <polygon points={`${o5} ${o0} ${i0} ${i5}`} fill={palette.top} opacity="0.92" />
      {/* Bottom-left chamfer (grazing mid) */}
      <polygon points={`${o2} ${o3} ${i3} ${i2}`} fill={palette.mid} />
      {/* Bottom chamfer (front shaded slope) */}
      <polygon points={`${o1} ${o2} ${i2} ${i1}`} fill={palette.side} opacity="0.88" />
      {/* Bottom-right chamfer (deepest slope) */}
      <polygon points={`${o0} ${o1} ${i1} ${i0}`} fill={palette.ink} opacity="0.82" />

      {/* Outer crisp rim stroke unifying the 6 chamfers */}
      <polygon
        points={outerHex}
        fill="none"
        stroke={palette.ink}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />

      {/* Raised inner top plateau with diagonal 3D directional lighting */}
      <polygon
        points={plateauHex}
        fill={`url(#${gradId})`}
        stroke={palette.ink}
        strokeWidth="1.1"
        strokeOpacity="0.35"
        strokeLinejoin="round"
      />
      {/* Crisp sunlit specular edge on top-left of plateau */}
      <polyline
        points={`${i3} ${i4} ${i5} ${i0}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
      {/* Subtle sculpted glossy reflection crescent */}
      <path
        d={`M ${-hr} ${(platY - vr + 1).toFixed(1)} L ${hr} ${(platY - vr + 1).toFixed(1)} L ${(r - 5).toFixed(1)} ${(platY - 9).toFixed(1)} Q 0 ${(platY - 14).toFixed(1)} ${(-r + 5).toFixed(1)} ${(platY - 9).toFixed(1)} Z`}
        fill="#FFFFFF"
        opacity="0.22"
      />

      {/* Floating 2.5D Embossed Artwork: directional cast shadow + raised illuminated glyph */}
      <g
        transform={`translate(1.8, ${(platY + 3.4).toFixed(1)}) scale(0.84)`}
        opacity="0.34"
        style={{ filter: 'brightness(0)' }}
      >
        {children}
      </g>
      <g transform={`translate(0, ${(platY - 0.6).toFixed(1)}) scale(0.86)`}>
        {children}
      </g>
    </g>
  );
}

function EmblemOnlyPiece({
  children,
  scale = 1.18,
}: {
  children: React.ReactNode;
  scale?: number;
}) {
  return (
    <g>
      {/* Soft contact shadow grounding the illustrated emblem inside its delineated hex cell */}
      <ellipse cx="0" cy="23" rx="18" ry="5" fill="#040A0E" opacity="0.46" />
      <g transform={`translate(0, -1) scale(${scale})`}>{children}</g>
    </g>
  );
}

function renderStyledPiece(
  pieceStyle: PieceStyle,
  palette: PuckPalette,
  children: React.ReactNode,
  emblemScale = 1.18
) {
  if (pieceStyle === 'emblem') {
    return <EmblemOnlyPiece scale={emblemScale}>{children}</EmblemOnlyPiece>;
  }
  if (pieceStyle === 'relief25d') {
    return <Relief25DPiece palette={palette}>{children}</Relief25DPiece>;
  }
  return <CartoonTilePuck palette={palette}>{children}</CartoonTilePuck>;
}

export function TileArt({
  tile,
  pieceStyle = 'relief25d',
}: {
  tile: Tile;
  pieceStyle?: PieceStyle;
}) {
  if (tile.kind === 'relic') {
    return renderStyledPiece(pieceStyle, SPECIAL_PUCK.relic, <RelicGlyph />, 1.16);
  }

  if (tile.kind === 'obstacle') {
    if (tile.obstacle === 'wall') {
      return pieceStyle === 'relief25d' ? (
        <g transform="translate(0, -2.5)">
          <WallGlyph />
        </g>
      ) : (
        <WallGlyph />
      );
    }
    if (tile.obstacle === 'mirror') {
      return pieceStyle === 'relief25d' ? (
        <g transform="translate(0, -2)">
          <MirrorGlyph />
        </g>
      ) : (
        <MirrorGlyph />
      );
    }
    if (tile.obstacle === 'magma') {
      return pieceStyle === 'relief25d' ? (
        <g transform="translate(0, -2)">
          <MagmaGlyph hp={tile.magmaHp ?? 2} />
        </g>
      ) : (
        <MagmaGlyph hp={tile.magmaHp ?? 2} />
      );
    }
  }

  if (tile.kind === 'special') {
    if (tile.special === 'bomb') {
      return renderStyledPiece(
        pieceStyle,
        SPECIAL_PUCK.bomb,
        <BombGlyph targetResource={tile.targetResource} />,
        1.18
      );
    }
    if (tile.special === 'rainbow') {
      return renderStyledPiece(pieceStyle, SPECIAL_PUCK.rainbow, <RainbowGemGlyph />, 1.16);
    }
    if (tile.special === 'magnet') {
      return renderStyledPiece(
        pieceStyle,
        SPECIAL_PUCK.magnet,
        <MagnetGlyph targetResource={tile.targetResource} />,
        1.16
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

  const hasAnyOverlay = Boolean(
    tile.frozen ||
      tile.vined ||
      tile.webbed ||
      tile.smoked ||
      (tile.cursedTurns ?? 0) > 0
  );

  const corePiece = renderStyledPiece(
    pieceStyle,
    PUCK_PALETTES[res],
    <>
      {baseGlyph}
      {tile.reinforced && <ReinforcedStoneOverlay />}
    </>,
    1.18
  );

  if (hasAnyOverlay) {
    const oy = pieceStyle === 'emblem' ? 0 : pieceStyle === 'relief25d' ? -5.5 : -3;
    return (
      <g>
        {corePiece}
        {tile.frozen && (
          <g transform={`translate(0, ${oy}) scale(0.95)`}>
            <IceOverlayGlyph />
          </g>
        )}
        {tile.vined && (
          <g transform={`translate(0, ${oy})`}>
            <VineOverlayGlyph />
          </g>
        )}
        {tile.webbed && (
          <g transform={`translate(0, ${oy})`}>
            <WebOverlayGlyph />
          </g>
        )}
        {tile.smoked && (
          <g transform={`translate(0, ${oy})`}>
            <SmokeOverlayGlyph />
          </g>
        )}
        {(tile.cursedTurns ?? 0) > 0 && (
          <g transform={`translate(0, ${oy})`}>
            <CursedOverlayGlyph turns={tile.cursedTurns!} />
          </g>
        )}
      </g>
    );
  }

  return corePiece;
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
        points="22,15.5 19,20.5 13,20.5 10,15.5 13,10.5 19,10.5"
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

export function VineIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" aria-hidden="true">
      <VineOverlayGlyph />
    </svg>
  );
}

export function WebIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" aria-hidden="true">
      <WebOverlayGlyph />
    </svg>
  );
}

export function SmokeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-28 -28 56 56" aria-hidden="true">
      <SmokeOverlayGlyph />
    </svg>
  );
}

export function CursedIcon({ size = 22, turns = 6 }: { size?: number; turns?: number }) {
  return (
    <svg width={size} height={size} viewBox="-32 -34 64 68" aria-hidden="true">
      <CursedOverlayGlyph turns={turns} />
    </svg>
  );
}

export function MirrorIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-34 -38 68 78" aria-hidden="true">
      <MirrorGlyph />
    </svg>
  );
}

export function MagmaIcon({ size = 22, hp = 2 }: { size?: number; hp?: number }) {
  return (
    <svg width={size} height={size} viewBox="-34 -38 68 78" aria-hidden="true">
      <MagmaGlyph hp={hp} />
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
        points="24,0 12,21 -12,21 -24,0 -12,-21 12,-21"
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
        points="24,0 12,21 -12,21 -24,0 -12,-21 12,-21"
        fill="#064E3B"
        stroke="#34D399"
        strokeWidth="2.8"
      />
      <polygon points="0,-13 11,0 0,13 -11,0" fill="none" stroke="#FEF08A" strokeWidth="2.2" />
      <circle cx="0" cy="0" r="4" fill="#6EE7B7" />
    </svg>
  );
}
