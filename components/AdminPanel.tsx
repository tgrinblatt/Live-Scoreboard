
import React, { useState } from 'react';
import { X, ExternalLink, Upload, Type, Layout, Download, Palette, FileJson, Table, Database, Image as ImageIcon, Layers, Square, Maximize2, MoreHorizontal, Eye, EyeOff, Hash, Activity, Bold, Italic, Heading, MoveHorizontal } from 'lucide-react';
import { AppSettings, RowShape, SyncStyle } from '../types';

interface ColorInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

const BROADCAST_FONTS = [
  { name: 'Inter (Modern)', value: "'Inter', sans-serif" },
  { name: 'Bebas Neue (Impact)', value: "'Bebas Neue', cursive" },
  { name: 'Montserrat (Sport)', value: "'Montserrat', sans-serif" },
  { name: 'Anton (Heavy)', value: "'Anton', sans-serif" },
  { name: 'Oswald (Clean)', value: "'Oswald', sans-serif" },
  { name: 'Syncopate (Wide)', value: "'Syncopate', sans-serif" },
  { name: 'Archivo Black', value: "'Archivo Black', sans-serif" },
  { name: 'Orbitron (Tech)', value: "'Orbitron', sans-serif" },
  { name: 'Kanit (Bold)', value: "'Kanit', sans-serif" },
  { name: 'Roboto Mono (Digital)', value: "'Roboto Mono', monospace" },
  { name: 'Playfair (Elegance)', value: "'Playfair Display', serif" }
];

const SHAPES: { id: RowShape, label: string }[] = [
  { id: 'rectangle', label: 'Square' },
  { id: 'rounded', label: 'Round' },
  { id: 'pill', label: 'Pill' },
  { id: 'angled', label: 'Angled' },
  { id: 'notched', label: 'Notched' }
];

const SYNC_STYLES: { id: SyncStyle, label: string }[] = [
  { id: 'broadcast', label: 'Broadcast (Full)' },
  { id: 'compact', label: 'Compact' },
  { id: 'text-only', label: 'Text Only' },
  { id: 'micro', label: 'Micro (Icon Only)' }
];

const ColorInput: React.FC<ColorInputProps> = ({ label, value, onChange }) => {
  const hexValue = value && value.startsWith('#') ? value : '#ffffff';

  return (
    <div className="space-y-1 w-full font-sans">
      <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block truncate">{label}</label>
      <div className="flex gap-2 items-center">
        <div className="relative w-10 h-10 min-w-[2.5rem] rounded-lg overflow-hidden border border-slate-700 shadow-inner group bg-slate-900 transition-colors hover:border-blue-500/50">
          <input 
            type="color" 
            value={hexValue}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-[-10px] w-[180%] h-[180%] cursor-pointer border-none p-0 opacity-0 z-10"
          />
          <div 
            className="absolute inset-0 pointer-events-none transition-transform group-hover:scale-110" 
            style={{ backgroundColor: hexValue }}
          />
        </div>
        <input 
          type="text" 
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-[10px] font-mono uppercase text-white outline-none focus:border-blue-500 transition-colors"
          placeholder="#FFFFFF"
        />
      </div>
    </div>
  );
};

interface Props {
  settings: AppSettings;
  onUpdate: (settings: AppSettings) => void;
  onClose: () => void;
}

const AdminPanel: React.FC<Props> = ({ settings, onUpdate, onClose }) => {
  const [activeTab, setActiveTab] = useState<'content' | 'design' | 'system'>('content');

  const handleFileChange = (key: keyof AppSettings, toggleKey: keyof AppSettings, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onUpdate({ ...settings, [key]: url, [toggleKey]: true });
    }
  };

  const exportConfig = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leaderboard-config-${Date.now()}.json`;
    a.click();
  };

  const importConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        onUpdate(json);
      } catch (err) {
        alert('Invalid configuration file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300 admin-panel"
      onClick={onClose}
    >
      <div 
        className="bg-slate-800 border-2 border-white/5 rounded-[2rem] shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        <div className="bg-slate-900/50 border-b border-white/5 p-6 pb-0">
          <div className="flex items-center justify-between mb-6">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-900/20">
                   <Layout className="text-white" size={20} />
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">Studio Settings</h2>
             </div>
             <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-all group">
                <X size={24} className="text-slate-400 group-hover:text-white transition-colors" />
             </button>
          </div>
          
          <div className="flex gap-6">
            {(['content', 'design', 'system'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-2 text-xs font-bold uppercase tracking-[0.1em] transition-all border-b-2 ${
                  activeTab === tab ? 'text-blue-500 border-blue-500' : 'text-slate-500 border-transparent hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 p-8 space-y-10 overflow-y-auto bg-slate-800">
          
          {activeTab === 'content' && (
            <div className="space-y-10 animate-in slide-in-from-left-4 duration-300">
              {/* Header Title Text */}
              <section className="space-y-4">
                <label className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Heading size={12} /> Header Identity
                </label>
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    placeholder="Board Title (e.g. SCOREBOARD)"
                    value={settings.title}
                    onChange={(e) => onUpdate({ ...settings, title: e.target.value })}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-5 py-3 text-white outline-none focus:border-blue-500 transition-all text-sm font-bold uppercase"
                  />
                </div>
              </section>

              <section className="space-y-4">
                <label className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Database size={12} /> Live Data Pipeline
                </label>
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    placeholder="Google Sheets Link"
                    value={settings.sheetId}
                    onChange={(e) => onUpdate({ ...settings, sheetId: e.target.value })}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-5 py-3 text-white outline-none focus:border-blue-500 transition-all text-sm font-mono"
                  />
                </div>
              </section>

              <section className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Rounds Count</label>
                   <input type="number" min="1" max="10" value={settings.numRounds} onChange={(e) => onUpdate({ ...settings, numRounds: parseInt(e.target.value) || 1 })} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-5 py-3 text-white font-bold outline-none" />
                </div>
                <div className="space-y-3">
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Teams Count</label>
                   <input type="number" min="1" max="20" value={settings.numTeams} onChange={(e) => onUpdate({ ...settings, numTeams: parseInt(e.target.value) || 1 })} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-5 py-3 text-white font-bold outline-none" />
                </div>
              </section>

              <section className="space-y-6">
                <label className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <ImageIcon size={12} /> Brand Assets
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Top Left Image */}
                  <div className="p-5 bg-slate-900/50 rounded-2xl border border-white/5 space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Top Left Image</span>
                      <button onClick={() => onUpdate({ ...settings, showLeftLogo: !settings.showLeftLogo })} className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all ${settings.showLeftLogo ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        {settings.showLeftLogo ? 'Display ON' : 'Display OFF'}
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="text" placeholder="URL" value={settings.leftLogoUrl || ''} onChange={(e) => onUpdate({ ...settings, leftLogoUrl: e.target.value })} className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white text-[10px] outline-none" />
                      <label className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg cursor-pointer transition-all"><Upload size={14} /><input type="file" className="hidden" onChange={(e) => handleFileChange('leftLogoUrl', 'showLeftLogo', e)} /></label>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2"><MoveHorizontal size={12} /> Padding: {settings.leftImagePadding}%</label>
                       <input type="range" min="0" max="100" step="1" value={settings.leftImagePadding} onChange={(e) => onUpdate({ ...settings, leftImagePadding: parseInt(e.target.value) })} className="w-full accent-blue-500" />
                    </div>
                  </div>

                  {/* Top Right Image */}
                  <div className="p-5 bg-slate-900/50 rounded-2xl border border-white/5 space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Top Right Image</span>
                      <button onClick={() => onUpdate({ ...settings, showRightLogo: !settings.showRightLogo })} className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all ${settings.showRightLogo ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        {settings.showRightLogo ? 'Display ON' : 'Display OFF'}
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="text" placeholder="URL" value={settings.rightLogoUrl || ''} onChange={(e) => onUpdate({ ...settings, rightLogoUrl: e.target.value })} className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white text-[10px] outline-none" />
                      <label className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg cursor-pointer transition-all"><Upload size={14} /><input type="file" className="hidden" onChange={(e) => handleFileChange('rightLogoUrl', 'showRightLogo', e)} /></label>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2"><MoveHorizontal size={12} /> Padding: {settings.rightImagePadding}%</label>
                       <input type="range" min="0" max="100" step="1" value={settings.rightImagePadding} onChange={(e) => onUpdate({ ...settings, rightImagePadding: parseInt(e.target.value) })} className="w-full accent-blue-500" />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'design' && (
            <div className="space-y-12 animate-in slide-in-from-left-4 duration-300 pb-20">
              
              {/* Typography Designer (NEW SECTION) */}
              <section className="space-y-4">
                <label className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Type size={12} /> Typography Controls
                </label>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                    {/* Header Font Size */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                        <span>Table Headers Size</span>
                        <span className="text-emerald-500 font-mono">{settings.headerFontSize}%</span>
                      </label>
                      <input type="range" min="0" max="300" step="1" value={settings.headerFontSize} onChange={(e) => onUpdate({ ...settings, headerFontSize: parseInt(e.target.value) })} className="w-full accent-emerald-500" />
                    </div>
                    {/* Rank Font Size */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                        <span>Rank (Numbers) Size</span>
                        <span className="text-emerald-500 font-mono">{settings.rowRankFontSize}%</span>
                      </label>
                      <input type="range" min="0" max="400" step="1" value={settings.rowRankFontSize} onChange={(e) => onUpdate({ ...settings, rowRankFontSize: parseInt(e.target.value) })} className="w-full accent-emerald-500" />
                    </div>
                    {/* Team Name Font Size */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                        <span>Team Names Size</span>
                        <span className="text-emerald-500 font-mono">{settings.rowNameFontSize}%</span>
                      </label>
                      <input type="range" min="0" max="400" step="1" value={settings.rowNameFontSize} onChange={(e) => onUpdate({ ...settings, rowNameFontSize: parseInt(e.target.value) })} className="w-full accent-emerald-500" />
                    </div>
                    {/* Round Score Font Size */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                        <span>Round Scores Size</span>
                        <span className="text-emerald-500 font-mono">{settings.rowRoundFontSize}%</span>
                      </label>
                      <input type="range" min="0" max="400" step="1" value={settings.rowRoundFontSize} onChange={(e) => onUpdate({ ...settings, rowRoundFontSize: parseInt(e.target.value) })} className="w-full accent-emerald-500" />
                    </div>
                    {/* Total Score Font Size */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                        <span>Total Scores Size</span>
                        <span className="text-emerald-500 font-mono">{settings.rowTotalFontSize}%</span>
                      </label>
                      <input type="range" min="0" max="500" step="1" value={settings.rowTotalFontSize} onChange={(e) => onUpdate({ ...settings, rowTotalFontSize: parseInt(e.target.value) })} className="w-full accent-emerald-500" />
                    </div>
                  </div>
                </div>
              </section>

              {/* 1. ROW DESIGNER */}
              <section className="space-y-4">
                <label className="text-[10px] font-bold text-magenta-500 uppercase tracking-[0.3em] flex items-center gap-2" style={{ color: '#ff00ff' }}>
                  <Square size={12} /> 1. Team Row Geometry & Styling
                </label>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 space-y-6">
                  <div className="flex flex-wrap gap-2">
                    {SHAPES.map(s => (
                      <button key={s.id} onClick={() => onUpdate({ ...settings, rowShape: s.id })} className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${settings.rowShape === s.id ? 'bg-magenta-600 text-white shadow-lg' : 'bg-slate-800 text-slate-500 hover:text-slate-300'}`} style={settings.rowShape === s.id ? { backgroundColor: '#ff00ff' } : {}}>{s.label}</button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="flex bg-slate-900 p-1 rounded-xl w-fit border border-slate-700">
                        {(['color', 'gradient'] as const).map(mode => (
                          <button key={mode} onClick={() => onUpdate({ ...settings, rowMode: mode })} className={`px-4 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all ${settings.rowMode === mode ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}>{mode}</button>
                        ))}
                      </div>
                      {settings.rowMode === 'color' ? (
                        <ColorInput label="Background Color" value={settings.rowColor} onChange={(v) => onUpdate({...settings, rowColor: v})} />
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                           <ColorInput label="Start" value={settings.rowGradientStart} onChange={(v) => onUpdate({...settings, rowGradientStart: v})} />
                           <ColorInput label="End" value={settings.rowGradientEnd} onChange={(v) => onUpdate({...settings, rowGradientEnd: v})} />
                        </div>
                      )}
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Opacity: {Math.round(settings.rowOpacity * 100)}%</label>
                        <input type="range" min="0" max="1" step="0.05" value={settings.rowOpacity} onChange={(e) => onUpdate({ ...settings, rowOpacity: parseFloat(e.target.value) })} className="w-full accent-magenta-500" style={{ accentColor: '#ff00ff' }} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Row Gap: {settings.rowGap}px</label>
                        <input type="range" min="0" max="40" step="1" value={settings.rowGap} onChange={(e) => onUpdate({ ...settings, rowGap: parseInt(e.target.value) })} className="w-full accent-magenta-500" style={{ accentColor: '#ff00ff' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. SCALE DESIGNER */}
              <section className="space-y-4">
                 <label className="text-[10px] font-bold text-yellow-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Maximize2 size={12} /> 2. Layout & Global Scaling
                </label>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 space-y-4">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Vertical Height Fill: {settings.scoreboardVerticalHeight}%</label>
                  <input type="range" min="40" max="100" step="1" value={settings.scoreboardVerticalHeight} onChange={(e) => onUpdate({ ...settings, scoreboardVerticalHeight: parseInt(e.target.value) })} className="w-full accent-yellow-500" />
                </div>
              </section>

              {/* 3. COLORS Studio */}
              <section className="space-y-4">
                <label className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Palette size={12} /> 3. Colors & Branding Studio
                </label>
                <div className="bg-slate-900/50 p-8 rounded-2xl border border-white/5 space-y-10">
                  
                  {/* Header Title Specific Styling */}
                  <div className="space-y-6 pb-6 border-b border-white/5">
                    <div className="flex items-center justify-between">
                      <h5 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2"><Heading size={12} /> Header Title Styling</h5>
                      <button onClick={() => onUpdate({ ...settings, showTitleBar: !settings.showTitleBar })} className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all ${settings.showTitleBar ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        {settings.showTitleBar ? 'Bar ON' : 'Bar OFF'}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                       <ColorInput label="Title Color" value={settings.titleColor} onChange={(v) => onUpdate({...settings, titleColor: v})} />
                       <div className="space-y-2">
                         <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Board Name Size: {settings.titleSize}rem</label>
                         <input type="range" min="1" max="12" step="0.5" value={settings.titleSize} onChange={(e) => onUpdate({ ...settings, titleSize: parseFloat(e.target.value) })} className="w-full accent-emerald-500" />
                       </div>
                    </div>
                  </div>

                  {/* Font Picker & Styles */}
                  <div className="grid grid-cols-2 gap-8 pb-6 border-b border-white/5">
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Broadcast Font</label>
                      <select value={settings.fontFamily} onChange={(e) => onUpdate({ ...settings, fontFamily: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white font-bold text-xs outline-none focus:border-emerald-500">
                        {BROADCAST_FONTS.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
                      </select>
                      
                      <div className="flex gap-2 pt-2">
                        <button 
                          onClick={() => onUpdate({ ...settings, fontBold: !settings.fontBold })}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${settings.fontBold ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-500 hover:text-slate-300'}`}
                        >
                          <Bold size={14} /> Bold
                        </button>
                        <button 
                          onClick={() => onUpdate({ ...settings, fontItalic: !settings.fontItalic })}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${settings.fontItalic ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-500 hover:text-slate-300'}`}
                        >
                          <Italic size={14} /> Italic
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2"><Layout size={12} /> Table Header Colors</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      <ColorInput label="Rank Header" value={settings.headerRankColor} onChange={(v) => onUpdate({...settings, headerRankColor: v})} />
                      <ColorInput label="Name Header" value={settings.headerNameColor} onChange={(v) => onUpdate({...settings, headerNameColor: v})} />
                      <ColorInput label="Round Header" value={settings.headerRoundColor} onChange={(v) => onUpdate({...settings, headerRoundColor: v})} />
                      <ColorInput label="Total Header" value={settings.headerTotalColor} onChange={(v) => onUpdate({...settings, headerTotalColor: v})} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-bold text-magenta-400 uppercase tracking-widest flex items-center gap-2"><Hash size={12} /> Team Row Data Colors</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      <ColorInput label="Rank Text" value={settings.rowRankColor} onChange={(v) => onUpdate({...settings, rowRankColor: v})} />
                      <ColorInput label="Name Text" value={settings.rowNameColor} onChange={(v) => onUpdate({...settings, rowNameColor: v})} />
                      <ColorInput label="Score Text" value={settings.rowRoundColor} onChange={(v) => onUpdate({...settings, rowRoundColor: v})} />
                      <ColorInput label="Total Text" value={settings.rowTotalColor} onChange={(v) => onUpdate({...settings, rowTotalColor: v})} />
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. BACKGROUND DESIGN */}
              <section className="space-y-4">
                <label className="text-[10px] font-bold text-purple-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Layers size={12} /> 4. App-Wide Background
                </label>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 space-y-6">
                  <div className="flex bg-slate-900 p-1 rounded-xl w-fit border border-slate-700">
                    {(['color', 'gradient', 'image'] as const).map(mode => (
                      <button key={mode} onClick={() => onUpdate({ ...settings, backgroundMode: mode })} className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${settings.backgroundMode === mode ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>{mode}</button>
                    ))}
                  </div>
                  {settings.backgroundMode === 'gradient' && (
                    <div className="grid grid-cols-2 gap-4">
                      <ColorInput label="Gradient Start" value={settings.backgroundGradientStart} onChange={(val) => onUpdate({ ...settings, backgroundGradientStart: val })} />
                      <ColorInput label="Gradient End" value={settings.backgroundGradientEnd} onChange={(val) => onUpdate({ ...settings, backgroundGradientEnd: val })} />
                    </div>
                  )}
                </div>
              </section>

              {/* 5. BROADCAST METADATA */}
              <section className="space-y-4">
                 <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Activity size={12} /> 5. Broadcast Metadata Overlays
                </label>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Footer Text (Cyan Overlay)</h5>
                      <button onClick={() => onUpdate({ ...settings, showFooterText: !settings.showFooterText })} className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all ${settings.showFooterText ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        {settings.showFooterText ? 'Display ON' : 'Display OFF'}
                      </button>
                    </div>
                    <input 
                      type="text" 
                      value={settings.footerText} 
                      onChange={(e) => onUpdate({ ...settings, footerText: e.target.value })} 
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sync Monitor (Yellow Overlay)</h5>
                      <button onClick={() => onUpdate({ ...settings, showSyncStatus: !settings.showSyncStatus })} className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all ${settings.showSyncStatus ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        {settings.showSyncStatus ? 'Display ON' : 'Display OFF'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {SYNC_STYLES.map(style => (
                        <button 
                          key={style.id} 
                          onClick={() => onUpdate({ ...settings, syncStatusStyle: style.id })} 
                          className={`px-4 py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all ${settings.syncStatusStyle === style.id ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500 hover:text-slate-300'}`}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="space-y-10 animate-in slide-in-from-left-4 duration-300">
               <section className="space-y-4">
                <label className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Download size={12} /> Config Management
                </label>
                <div className="grid grid-cols-2 gap-4">
                   <button onClick={exportConfig} className="flex items-center justify-center gap-2 py-4 bg-slate-900 hover:bg-slate-700 text-white rounded-xl font-bold text-[10px] uppercase tracking-[0.1em] transition-all border border-slate-700"><Download size={14} /> Export Config</button>
                   <label className="flex items-center justify-center gap-2 py-4 bg-slate-900 hover:bg-slate-700 text-white rounded-xl font-bold text-[10px] uppercase tracking-[0.1em] transition-all border border-slate-700 cursor-pointer"><FileJson size={14} /> Import Config<input type="file" accept=".json" onChange={importConfig} className="hidden" /></label>
                </div>
              </section>
            </div>
          )}
        </div>

        <div className="p-8 bg-slate-900/80 border-t border-white/5 backdrop-blur-md">
           <button onClick={onClose} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-[0.3em] rounded-2xl transition-all shadow-xl">Apply & Go Live</button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
