import React from 'react';
import { LogisticsCorridor } from '../types';

interface CorridorMapProps {
  activeCorridor: LogisticsCorridor;
  onSelectCorridor?: (c: LogisticsCorridor) => void;
}

const HUBS = [
  { name: 'Lagos', x: 145, y: 245, region: 'NG', sub: 'Apapa / MMIA' },
  { name: 'Ilorin', x: 170, y: 214, region: 'NG', sub: 'Kwara Hub' },
  { name: 'Abuja', x: 205, y: 206, region: 'NG', sub: 'FCT Cargo' },
  { name: 'Port Harcourt', x: 196, y: 266, region: 'NG', sub: 'Onne Port' },
  { name: 'Jeddah', x: 545, y: 145, region: 'SA', sub: 'Islamic Port / KAIA' },
  { name: 'Riyadh', x: 618, y: 118, region: 'SA', sub: 'KKIA Dry Port' },
  { name: 'Dammam', x: 672, y: 108, region: 'SA', sub: 'King Abdulaziz Port' },
];

export const CorridorMap: React.FC<CorridorMapProps> = ({ activeCorridor }) => {
  const showExport = activeCorridor === 'NG_TO_SA';
  const showImport = activeCorridor === 'SA_TO_NG';
  const showDomestic = activeCorridor === 'DOMESTIC_NG';

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/[0.14] bg-gradient-to-br from-[#16130F] via-[#10141A] to-[#0C0B0A] p-4 sm:p-6 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="text-xs text-[#D4AF37] font-medium tracking-wide">
          {showExport
            ? 'Export Route · Nigeria → Saudi Arabia'
            : showImport
            ? 'Import Route · Saudi Arabia → Nigeria'
            : 'Domestic Network · Nationwide Nigeria'}
        </div>
        <div className="text-xs text-[#9C978B] font-mono tabular-nums">
          {showDomestic ? '36 States + FCT' : 'Air 4–7 Days · Sea 28–40 Days'}
        </div>
      </div>

      <svg
        viewBox="0 0 800 330"
        className="w-full h-auto"
        role="img"
        aria-label="R.KENNY AUTOS Logistics Corridor Map connecting Nigeria and Saudi Arabia"
      >
        <defs>
          <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="goldArc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={showImport ? '#6EE7B7' : '#D4AF37'} />
            <stop offset="50%" stopColor="#F5E1A4" />
            <stop offset="100%" stopColor={showExport ? '#6EE7B7' : '#D4AF37'} />
          </linearGradient>
        </defs>

        {/* Subtle longitude/latitude grid */}
        {[60, 120, 180, 240, 300].map((y) => (
          <line
            key={`h-${y}`}
            x1="0"
            y1={y}
            x2="800"
            y2={y}
            stroke="rgba(212,175,55,0.06)"
            strokeWidth="1"
          />
        ))}
        {[100, 200, 300, 400, 500, 600, 700].map((x) => (
          <line
            key={`v-${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="330"
            stroke="rgba(212,175,55,0.06)"
            strokeWidth="1"
          />
        ))}

        {/* Stylized continent silhouettes: Africa & Arabian Peninsula */}
        <path
          d="M95,120 L235,112 L345,140 L430,175 L465,245 L410,315 L250,312 L145,275 L82,225 Z"
          fill="#141822"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.2"
        />
        <path
          d="M490,72 L670,58 L728,118 L680,185 L560,182 L505,130 Z"
          fill="#141822"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.2"
        />

        {/* Region labels */}
        <text x="115" y="152" fill="rgba(244,241,234,0.35)" fontSize="11" letterSpacing="2">
          NIGERIA
        </text>
        <text x="530" y="84" fill="rgba(244,241,234,0.35)" fontSize="11" letterSpacing="2">
          SAUDI ARABIA
        </text>

        {/* International Freight Arcs */}
        {!showDomestic && (
          <>
            <path
              d="M 145 245 Q 370 55 618 118"
              fill="none"
              stroke="url(#goldArc)"
              strokeWidth={showExport || showImport ? '2.5' : '1.4'}
              strokeDasharray="6 5"
              opacity={showExport || showImport ? 0.95 : 0.45}
            />
            <path
              d="M 205 206 Q 395 100 545 145"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="1.6"
              opacity="0.7"
            />
            <path
              d="M 196 266 Q 430 220 672 108"
              fill="none"
              stroke="rgba(212,175,55,0.35)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          </>
        )}

        {/* Domestic Nigeria Hub Links */}
        <g stroke={showDomestic ? '#D4AF37' : 'rgba(212,175,55,0.35)'} strokeWidth={showDomestic ? '2.4' : '1.2'}>
          <line x1="145" y1="245" x2="170" y2="214" />
          <line x1="170" y1="214" x2="205" y2="206" />
          <line x1="145" y1="245" x2="196" y2="266" />
          <line x1="205" y1="206" x2="196" y2="266" />
        </g>

        {/* Saudi Arabia Hub Links */}
        <g stroke={showDomestic ? 'rgba(212,175,55,0.2)' : 'rgba(212,175,55,0.5)'} strokeWidth="1.2">
          <line x1="545" y1="145" x2="618" y2="118" />
          <line x1="618" y1="118" x2="672" y2="108" />
        </g>

        {/* Hub Nodes */}
        {HUBS.map((hub) => {
          const dim = showDomestic && hub.region === 'SA';
          return (
            <g key={hub.name} opacity={dim ? 0.35 : 1}>
              <circle cx={hub.x} cy={hub.y} r="14" fill="url(#hubGlow)" />
              <circle
                cx={hub.x}
                cy={hub.y}
                r="4"
                fill="#D4AF37"
                stroke="#0D0F15"
                strokeWidth="1.5"
              />
              <text
                x={hub.x}
                y={hub.y + (hub.name === 'Ilorin' || hub.name === 'Abuja' ? -10 : 16)}
                textAnchor="middle"
                fill="#F4F1EA"
                fontSize="11"
                fontWeight="600"
              >
                {hub.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
