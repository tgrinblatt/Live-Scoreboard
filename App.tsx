
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Settings, RefreshCw, AlertCircle, Link as LinkIcon, Activity, Database } from 'lucide-react';
import LeaderboardTable from './components/LeaderboardTable';
import AdminPanel from './components/AdminPanel';
import { PlayerData, AppSettings } from './types';

const DEFAULT_IMAGE_BG = "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2000&auto=format&fit=crop";

const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    sheetId: '', 
    title: 'SCOREBOARD',
    backgroundMode: 'gradient',
    backgroundColor: '#E2E8F0',
    backgroundGradientStart: '#0062ff',
    backgroundGradientEnd: '#00a2ff',
    backgroundUrl: null,
    showLeftLogo: false, 
    leftLogoUrl: null,
    leftImagePadding: 0,
    showRightLogo: false,
    rightLogoUrl: null,
    rightImagePadding: 0,
    showFooterText: true, 
    footerText: 'GLOBAL BROADCAST FEED // LIVE DATA SYNCHRONIZED',
    showSyncStatus: true, 
    syncStatusStyle: 'broadcast',
    refreshInterval: 5,
    titleColor: '#ffffff',
    titleSize: 6,
    showTitleBar: true,
    primaryColor: '#001533',
    secondaryColor: '#1e293b',
    accentColor: '#334155',
    textColor: '#ffffff',
    fontFamily: "'Inter', sans-serif",
    fontBold: true,
    fontItalic: true,
    headerRankColor: '#94a3b8',
    headerNameColor: '#94a3b8',
    headerRoundColor: '#94a3b8',
    headerTotalColor: '#94a3b8',
    headerFontSize: 100,
    rowMode: 'color',
    rowColor: '#001533',
    rowGradientStart: '#001533',
    rowGradientEnd: '#003366',
    rowOpacity: 0.6,
    rowShape: 'notched',
    rowGap: 8,
    rowRankColor: '#64748b',
    rowRankFontSize: 110,
    rowNameColor: '#ffffff',
    rowNameFontSize: 180,
    rowRoundColor: '#94a3b8',
    rowRoundFontSize: 125,
    rowTotalColor: '#ffffff',
    rowTotalFontSize: 225,
    numRounds: 4,
    numTeams: 10,
    scoreboardVerticalHeight: 85
  });

  const [data, setData] = useState<PlayerData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(5);
  const [error, setError] = useState<string | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncId = useRef<number>(0);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary', settings.primaryColor);
    root.style.setProperty('--secondary', settings.secondaryColor);
    root.style.setProperty('--accent', settings.accentColor);
    root.style.setProperty('--text', settings.textColor);
    root.style.setProperty('--font-main', settings.fontFamily);
  }, [settings]);

  const getBackgroundStyle = () => {
    switch (settings.backgroundMode) {
      case 'gradient':
        return { background: `linear-gradient(135deg, ${settings.backgroundGradientStart}, ${settings.backgroundGradientEnd})` };
      case 'image':
        return { 
          backgroundImage: `url(${settings.backgroundUrl || DEFAULT_IMAGE_BG})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        };
      case 'color':
      default:
        return { backgroundColor: settings.backgroundColor };
    }
  };

  const getSheetUrl = (input: string) => {
    const rawUrl = input.trim();
    if (!rawUrl) return null;
    const buster = `cb=${Date.now()}`;
    const gidMatch = rawUrl.match(/[#&]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : '0';

    if (rawUrl.includes('2PACX-')) {
      const match = rawUrl.match(/2PACX-[a-zA-Z0-9-_]+/);
      return `https://docs.google.com/spreadsheets/d/e/${match?.[0]}/pub?output=csv&gid=${gid}&${buster}`;
    }

    const idMatch = rawUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (idMatch) {
      return `https://docs.google.com/spreadsheets/d/${idMatch[1]}/export?format=csv&gid=${gid}&${buster}`;
    }

    return rawUrl.length > 20 ? `https://docs.google.com/spreadsheets/d/${rawUrl}/export?format=csv&gid=${gid}&${buster}` : null;
  };

  const fetchData = useCallback(async (isInitial = false) => {
    const url = getSheetUrl(settings.sheetId);
    if (!url) return;

    const currentSyncId = ++lastSyncId.current;
    setIsLoading(true);
    if (isInitial) setData([]);
    
    try {
      const response = await fetch(url, { method: 'GET', cache: 'no-store' });
      if (!response.ok) throw new Error(`Access Error (${response.status})`);
      
      const csvText = await response.text();
      if (csvText.toLowerCase().includes('<!doctype html>')) throw new Error('Private link. Set sharing to "Anyone with link".');
      if (currentSyncId !== lastSyncId.current) return;

      const rows = csvText
        .split(/\r?\n/)
        .map(row => row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cell => cell.replace(/^"|"$/g, '').trim()))
        .filter(row => row.length > 1);

      if (rows.length < 2) throw new Error('No entries found in sheet');

      const headers = rows[0].map(h => h.toUpperCase());
      const nameIdx = Math.max(0, headers.findIndex(h => h.includes('NAME') || h.includes('TEAM') || h.includes('PLAYER')));
      
      const players: PlayerData[] = rows.slice(1).map(row => {
        const roundValues: string[] = [];
        for (let i = 1; i <= settings.numRounds; i++) {
          const rIdx = headers.findIndex(h => h === `R${i}` || h === `ROUND ${i}`);
          const actualIdx = rIdx !== -1 ? rIdx : (nameIdx + i);
          roundValues.push(row[actualIdx]?.replace(/[^0-9.-]+/g, "") || '0');
        }

        const totalIdx = headers.findIndex(h => h.includes('TOTAL'));
        const total = totalIdx !== -1 
          ? (row[totalIdx]?.replace(/[^0-9.-]+/g, "") || '0')
          : roundValues.reduce((sum, val) => sum + (parseFloat(val) || 0), 0).toString();

        return {
          ranking: '0',
          name: row[nameIdx] || '---',
          rounds: roundValues,
          total
        };
      }).filter(p => p.name !== '---' && p.name !== '');

      if (players.length > 0) {
        players.sort((a, b) => (parseFloat(b.total) || 0) - (parseFloat(a.total) || 0));
        const finalData = players.map((p, idx) => ({ ...p, ranking: (idx + 1).toString() }));
        setData(finalData.slice(0, settings.numTeams));
        setLastUpdated(new Date().toLocaleTimeString());
        setError(null);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      if (currentSyncId === lastSyncId.current) {
        setIsLoading(false);
        setCountdown(settings.refreshInterval);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => fetchData(false), settings.refreshInterval * 1000);
      }
    }
  }, [settings.sheetId, settings.refreshInterval, settings.numRounds, settings.numTeams]);

  useEffect(() => {
    const int = setInterval(() => setCountdown(c => c > 0 ? c - 1 : settings.refreshInterval), 1000);
    return () => clearInterval(int);
  }, [settings.refreshInterval]);

  useEffect(() => {
    if (settings.sheetId) fetchData(true);
  }, [settings.sheetId, settings.numRounds, settings.numTeams]);

  const renderSyncStatus = () => {
    if (!settings.showSyncStatus) return null;

    const style = settings.syncStatusStyle;
    const isMicro = style === 'micro';
    const isTextOnly = style === 'text-only';
    const isCompact = style === 'compact';
    const isBroadcast = style === 'broadcast';

    return (
      <div className="text-right flex flex-col items-end gap-1">
        <div className={`flex items-center gap-2 px-3 py-1 bg-white/10 rounded-md border border-white/20 backdrop-blur-md transition-all`}>
          {!isTextOnly && (
            <Activity size={10} className={`${isLoading ? "animate-spin text-blue-400" : "text-green-400 animate-pulse"}`} />
          )}
          {!isMicro && (
            <span className="font-mono text-[0.6rem] font-bold uppercase tracking-widest opacity-80">
              {isBroadcast || isCompact ? 'SYNC: ' : ''}{lastUpdated || 'OFFLINE'}
            </span>
          )}
        </div>
        {isBroadcast && (
          <div className="text-[0.5rem] font-black tracking-widest opacity-20 uppercase">
            HB: {countdown}S // {settings.sheetId.slice(-6) || 'NO_ID'}
          </div>
        )}
      </div>
    );
  };

  const getFontStyles = () => ({
    fontWeight: settings.fontBold ? '900' : '400',
    fontStyle: settings.fontItalic ? 'italic' : 'normal'
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950">
      <div 
        className="relative w-full max-w-[1920px] aspect-video shadow-2xl overflow-hidden rounded-2xl group smooth-render flex flex-col"
        style={{ ...getBackgroundStyle(), ...getFontStyles() }}
      >
        {settings.backgroundMode === 'image' && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />
        )}
        
        <div className="pt-[4%] px-[4%]" />

        <header className="relative flex items-center justify-between px-[4%] mb-4 min-h-[8rem]">
          {/* Top Left Image Container */}
          <div className="w-[30%] flex items-center h-full">
            {(settings.showLeftLogo && settings.leftLogoUrl) && (
              <div 
                className="w-full flex items-center transition-all duration-300"
                style={{ paddingLeft: `${settings.leftImagePadding}%` }}
              >
                <div className="w-80 h-24 flex items-center justify-start overflow-hidden">
                  <img src={settings.leftLogoUrl} className="max-w-full max-h-full object-contain" />
                </div>
              </div>
            )}
          </div>
          
          {/* Center Scoreboard Container */}
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <h1 
              className="tracking-tighter drop-shadow-sm uppercase leading-none overflow-visible px-4 whitespace-nowrap" 
              style={{ color: settings.titleColor, fontSize: `${settings.titleSize}rem` }}
            >
              {settings.title}
            </h1>
            {settings.showTitleBar && (
              <div 
                className="h-1 bg-[var(--text)] mt-4 rounded-full opacity-20" 
                style={{ width: `${Math.min(32, settings.title.length * 2)}rem`, backgroundColor: settings.titleColor }}
              />
            )}
          </div>

          {/* Top Right Image Container */}
          <div className="w-[30%] flex items-center justify-end h-full">
             {(settings.showRightLogo && settings.rightLogoUrl) && (
              <div 
                className="w-full flex items-center justify-end transition-all duration-300"
                style={{ paddingRight: `${settings.rightImagePadding}%` }}
              >
                <div className="w-80 h-24 flex items-center justify-end overflow-hidden">
                  <img src={settings.rightLogoUrl} className="max-w-full max-h-full object-contain" />
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-[4%] py-2 flex flex-col items-center justify-center overflow-hidden">
          <div 
            className="w-full flex flex-col transition-all duration-500 ease-in-out"
            style={{ height: `${settings.scoreboardVerticalHeight}%` }}
          >
            {settings.sheetId ? (
              <LeaderboardTable data={data} numRounds={settings.numRounds} settings={settings} />
            ) : (
              <div 
                onClick={() => setShowAdmin(true)}
                className="h-full flex flex-col items-center justify-center bg-black/20 rounded-3xl border-2 border-dashed border-white/10 space-y-4 backdrop-blur-sm cursor-pointer hover:bg-white/5 transition-all group/placeholder"
              >
                <LinkIcon size={60} className="text-white/40 animate-pulse group-hover/placeholder:scale-110 group-hover/placeholder:text-white transition-all duration-300" />
                <div className="text-center">
                  <h2 className="text-3xl uppercase opacity-60 group-hover/placeholder:opacity-100 transition-opacity">Source Disconnected</h2>
                  <p className="text-sm opacity-40 font-bold uppercase tracking-widest group-hover/placeholder:opacity-80 transition-opacity">Connect your Google Sheet in settings</p>
                </div>
              </div>
            )}
          </div>
        </main>

        <footer className="px-[4%] pb-[4%] pt-2 flex justify-between items-end min-h-[64px]">
          <div className="flex-1">
            {settings.showFooterText && (
              <div className="bg-black/10 backdrop-blur-md border border-white/10 rounded-lg px-4 py-2 inline-block">
                <p className="text-[0.6rem] uppercase tracking-[0.2em] opacity-60">
                  {settings.footerText}
                </p>
              </div>
            )}
          </div>
          {renderSyncStatus()}
        </footer>

        <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-50">
          <button onClick={() => setShowAdmin(true)} className="p-2 bg-black/20 backdrop-blur-xl rounded-lg border border-white/20 hover:bg-white/10 transition-all">
            <Settings size={18} className="text-white" />
          </button>
          <button onClick={() => fetchData(true)} className="p-2 bg-black/20 backdrop-blur-xl rounded-lg border border-white/20 hover:bg-white/10 transition-all">
            <RefreshCw size={18} className={`${isLoading ? 'animate-spin' : ''} text-white`} />
          </button>
        </div>

        {error && (
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-3 px-6 py-3 bg-red-600/90 backdrop-blur-xl rounded-full text-white font-black uppercase text-xs shadow-2xl z-[100]">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {showAdmin && (
        <AdminPanel 
          settings={settings} 
          onUpdate={setSettings} 
          onClose={() => setShowAdmin(false)} 
        />
      )}
    </div>
  );
};

export default App;
