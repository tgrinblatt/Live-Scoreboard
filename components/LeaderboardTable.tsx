
import React from 'react';
import { PlayerData, AppSettings, RowShape } from '../types';

interface Props {
  data: PlayerData[];
  numRounds: number;
  settings: AppSettings;
}

const LeaderboardTable: React.FC<Props> = ({ data, numRounds, settings }) => {
  const roundHeaders = Array.from({ length: numRounds }, (_, i) => `R${i + 1}`);
  
  const safePad = (val: string) => {
    const num = parseFloat(val) || 0;
    return num < 10 && num >= 0 ? `0${num}` : num.toString();
  };

  const getShapeClasses = (shape: RowShape) => {
    switch (shape) {
      case 'rounded': return 'rounded-xl';
      case 'pill': return 'rounded-full';
      case 'angled': return 'skew-x-[-15deg]';
      case 'notched': return ''; 
      case 'rectangle':
      default: return 'rounded-none';
    }
  };

  const getRowBackground = () => {
    const opacity = settings.rowOpacity;
    if (settings.rowMode === 'gradient') {
      return { background: `linear-gradient(90deg, ${settings.rowGradientStart}, ${settings.rowGradientEnd})`, opacity };
    }
    return { backgroundColor: settings.rowColor, opacity };
  };

  const notchedClip = "polygon(0% 0%, 95% 0%, 100% 25%, 100% 100%, 5% 100%, 0% 75%)";

  const textStyle = {
    fontWeight: settings.fontBold ? '900' : '400',
    fontStyle: settings.fontItalic ? 'italic' : 'normal'
  };

  // Base font sizes to apply percentages to
  const baseHeaderSize = 0.65; // rem
  const baseRowSize = 1.25; // rem

  return (
    <div className="w-full h-full flex flex-col" style={textStyle}>
      {/* Header Row (Magenta Annotation Area) */}
      <div 
        className="flex items-center px-10 pb-4 tracking-widest uppercase"
        style={{ fontSize: `${(baseHeaderSize * settings.headerFontSize) / 100}rem` }}
      >
        <div className="w-[8%] text-center" style={{ color: settings.headerRankColor }}>RK</div>
        <div className="w-[35%]" style={{ color: settings.headerNameColor }}>TEAM / PLAYER / COMPETITOR</div>
        <div className="flex-1 flex justify-around">
          {roundHeaders.map((h, i) => (
            <div key={i} className="w-12 text-center" style={{ color: settings.headerRoundColor }}>{h}</div>
          ))}
        </div>
        <div className="w-[12%] text-center" style={{ color: settings.headerTotalColor }}>TOTAL</div>
      </div>

      {/* Data Rows Area */}
      <div 
        className="flex-1 flex flex-col overflow-hidden"
        style={{ gap: `${settings.rowGap}px` }}
      >
        {data.map((player, idx) => (
          <div 
            key={`${player.name}-${idx}`} 
            className="group relative flex items-center flex-1 transition-all hover:translate-x-2"
          >
            <div 
              className={`absolute inset-0 transition-all ${getShapeClasses(settings.rowShape)}`}
              style={{
                ...getRowBackground(),
                clipPath: settings.rowShape === 'notched' ? notchedClip : undefined
              }}
            />
            
            <div className="relative w-full h-full flex items-center px-12 leading-none">
              {/* Rank (Green Annotation Area) */}
              <div 
                className="w-[8%] text-center opacity-80" 
                style={{ 
                  color: settings.rowRankColor, 
                  fontSize: `${(baseRowSize * settings.rowRankFontSize) / 100}rem` 
                }}
              >
                {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
              </div>

              {/* Team Name (Cyan Annotation Area) */}
              <div 
                className="w-[35%] uppercase truncate tracking-tighter" 
                style={{ 
                  color: settings.rowNameColor,
                  fontSize: `${(baseRowSize * settings.rowNameFontSize) / 100}rem` 
                }}
              >
                {player.name}
              </div>

              {/* Rounds (Yellow Annotation Area) */}
              <div 
                className="flex-1 flex justify-around" 
                style={{ 
                  color: settings.rowRoundColor,
                  fontSize: `${(baseRowSize * settings.rowRoundFontSize) / 100}rem`
                }}
              >
                {player.rounds.map((r, i) => (
                  <div key={i} className="w-12 text-center">
                    {safePad(r)}
                  </div>
                ))}
              </div>

              {/* Total (Red Annotation Area) */}
              <div 
                className="w-[12%] text-center" 
                style={{ 
                  color: settings.rowTotalColor,
                  fontSize: `${(baseRowSize * settings.rowTotalFontSize) / 100}rem` 
                }}
              >
                {safePad(player.total)}
              </div>
            </div>
          </div>
        ))}

        {data.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center gap-3 opacity-10">
            <div className="text-4xl uppercase tracking-widest">Awaiting Live Feed</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardTable;
