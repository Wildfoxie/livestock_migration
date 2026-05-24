import React, { useState } from 'react';
import { 
  Search, 
  Map as MapIcon, 
  Layers, 
  Menu, 
  Navigation as NavigationIcon, 
  AlertTriangle, 
  Info, 
  X, 
  ChevronRight, 
  Settings2, 
  Bell, 
  Share2, 
  Plus,
  ShieldCheck,
  Eye,
  BellOff,
  Activity,
  Gauge,
  ArrowUpLeft,
  ChevronUp,
  Footprints
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Herd, MapSettings, NavigationState } from '../types';

interface UIOverlayProps {
  selectedHerd: Herd | null;
  onClearSelection: () => void;
  settings: MapSettings;
  onUpdateSettings: (settings: MapSettings) => void;
  navigation: NavigationState; 
  onStartNavigation: () => void;
  onStopNavigation: () => void;
}

export function UIOverlay({ 
  selectedHerd, 
  onClearSelection, 
  settings, 
  onUpdateSettings, 
  navigation, 
  onStartNavigation,
  onStopNavigation
}: UIOverlayProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [showProtocolInfo, setShowProtocolInfo] = useState(false);
  const [showPastoralInfo, setShowPastoralInfo] = useState(false);
  const [showNavAlert, setShowNavAlert] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'explore' | 'saved'>('search');

  const handleNavClick = () => {
    setShowNavAlert(true);
  };

  const confirmNavigation = () => {
    setShowNavAlert(false);
    onStartNavigation();
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center">
      {/* Search/Navigation Bar Area - Google Maps Style */}
      <div className="w-full max-w-lg px-4 pt-4 pointer-events-auto">
        <AnimatePresence mode="wait">
          {!navigation.isActive ? (
            <motion.div 
              key="search-bar"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.2),0_-1px_0px_rgba(0,0,0,0.02)] border border-slate-200 flex items-center p-1 group transition-all"
            >
              <button className="p-3 text-slate-500 hover:text-slate-800 rounded-full">
                <Menu size={20} />
              </button>
              <input 
                type="text" 
                placeholder="Search Jammu & Kashmir regional routes..." 
                className="flex-1 bg-transparent px-2 py-1 text-sm font-medium outline-none text-slate-800 placeholder-slate-400"
              />
              <div className="h-6 w-px bg-slate-200 mx-1" />
              <div className="flex items-center gap-1">
                 <button className="p-2 text-[#1a73e8] hover:bg-blue-50 rounded-full transition-colors">
                   <Search size={20} />
                 </button>
                 <button 
                   onClick={handleNavClick}
                   disabled={navigation.isActive}
                   className={cn(
                     "p-2 rounded-full transition-all",
                     navigation.isActive ? "text-slate-400" : "text-[#1a73e8] hover:bg-blue-50"
                   )}
                   title="Directions"
                 >
                   <NavigationIcon size={20} />
                 </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="nav-header"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {/* Turn Information Card */}
              <div className="bg-[#1e8e3e] rounded-3xl shadow-xl p-5 text-white flex items-center gap-5 border border-green-600/30">
                <div className="bg-white/20 p-3 rounded-2xl">
                  <ArrowUpLeft size={36} strokeWidth={3} />
                </div>
                <div>
                  <div className="text-3xl font-black mb-0.5">850 <span className="text-xl font-bold opacity-80">m</span></div>
                  <div className="text-lg font-bold opacity-90 leading-tight">Turn left onto NH44 Bypass Road</div>
                </div>
              </div>

              {/* Secondary Navigation Info */}
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-3 px-6 flex items-center justify-between text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Next</span>
                  <span className="text-sm font-black">2.4 km</span>
                </div>
                <div className="h-4 w-px bg-slate-200" />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Exit</span>
                  <span className="text-sm font-black">Pantha Chowk</span>
                </div>
                <div className="h-4 w-px bg-slate-200" />
                <button 
                  onClick={onStopNavigation}
                  className="text-red-500 font-bold text-sm bg-red-50 px-3 py-1 rounded-full hover:bg-red-100 transition-colors"
                >
                  Exit
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter Chips - Hidden during active navigation */}
        {!navigation.isActive && (
          <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-2">
            <Chip 
              label="Seasonal Routes" 
              active={settings.showCorridors} 
              icon={<MapIcon size={14} />} 
              onClick={() => onUpdateSettings({ ...settings, showCorridors: !settings.showCorridors })}
            />
            <Chip 
              label="Livestock Clusters" 
              active={settings.showHerds} 
              icon={<AlertTriangle size={14} />} 
              onClick={() => onUpdateSettings({ ...settings, showHerds: !settings.showHerds })}
            />
            <Chip 
              label="Pastoral Info" 
              active={showPastoralInfo} 
              icon={<Info size={14} />} 
              onClick={() => setShowPastoralInfo(true)}
            />
          </div>
        )}
      </div>

      {/* Side Controls */}
      <div className={cn(
        "absolute right-4 flex flex-col gap-2 pointer-events-auto transition-all",
        navigation.isActive ? "top-52" : "top-40"
      )}>
        <SideButton icon={<Layers size={20} />} onClick={() => setShowSettings(!showSettings)} active={showSettings} />
        <SideButton icon={<Info size={20} />} onClick={() => setShowPastoralInfo(true)} active={showPastoralInfo} />
        {!navigation.isActive && <SideButton icon={<NavigationIcon size={20} className="text-[#1a73e8]" />} onClick={handleNavClick} />}
        <SideButton icon={<Plus size={20} />} onClick={() => {}} className="bg-[#1a73e8] text-white hover:bg-[#1557b0]" />
      </div>

      {/* Bottom Sheet - Herd Details or Default Route Info */}
      <AnimatePresence mode="wait">
        {selectedHerd ? (
          <motion.div
            key="herd-details"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute bottom-0 left-0 right-0 max-w-xl mx-auto bg-white rounded-t-3xl shadow-2xl border-t border-slate-200 pointer-events-auto overflow-hidden pb-8"
          >
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mt-3 mb-6" />
            
            <div className="px-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 leading-tight">{selectedHerd.type} Migration</h2>
                  <p className="text-sm text-slate-500 mt-1">Status: <span className="text-orange-600 font-bold uppercase text-[10px] tracking-widest">{selectedHerd.status}</span></p>
                </div>
                <button 
                  onClick={onClearSelection}
                  className="p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <AlertTriangle size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Population</span>
                  </div>
                  <div className="text-xl font-bold text-slate-800">{selectedHerd.size} <span className="text-sm font-normal text-slate-500">Heads</span></div>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Gauge size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Current Speed</span>
                  </div>
                  <div className="text-xl font-bold text-slate-800">{selectedHerd.speed} <span className="text-sm font-normal text-slate-500">km/h</span></div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-[#e6f4ea] border border-[#ceead6] p-4 rounded-2xl">
                  <div className="flex items-start gap-4">
                    <div className="bg-[#1e8e3e] text-white p-2.5 rounded-full shadow-sm">
                      <ShieldCheck size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-[#137333]">Safe Driving Protocol Active</h4>
                      <p className="text-xs text-[#1e8e3e] mt-1 font-medium leading-relaxed">
                        Wildlife & livestock protection measures are in effect for this segment.
                      </p>
                      
                      <button 
                        onClick={() => setShowProtocolInfo(true)}
                        className="mt-2 text-xs font-bold text-[#1a73e8] flex items-center gap-1 hover:underline"
                      >
                        View protocol details <ChevronRight size={14} />
                      </button>

                      {!navigation.isActive && (
                        <button 
                          onClick={handleNavClick}
                          className="w-full mt-4 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-bold py-3.5 px-6 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98]"
                        >
                          <NavigationIcon size={18} />
                          Start navigation
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm">
                  <Share2 size={18} className="text-[#1a73e8]" />
                  Share information
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="default-info"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-6 left-4 right-4 max-w-sm pointer-events-auto"
          >
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
               <div className="p-4 flex items-center gap-4">
                  <div className="bg-[#e6f4ea] p-3 rounded-xl text-[#1e8e3e]">
                     <ShieldCheck size={24} />
                  </div>
                  <div className="flex-1">
                     <h4 className="font-bold text-slate-800 text-sm">Eco-Aware Navigation</h4>
                     <div className="flex items-center gap-2 mt-0.5">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Route</span>
                       <span className="text-xs font-bold text-slate-600">Jammu &rarr; Sonamarg</span>
                     </div>
                  </div>
                  {!navigation.isActive && (
                    <button 
                      onClick={handleNavClick}
                      className="bg-[#1a73e8] text-white p-3 rounded-full hover:bg-[#1557b0] transition-all shadow-lg active:scale-95"
                    >
                      <NavigationIcon size={22} />
                    </button>
                  )}
               </div>

               {/* Navigation details (duration, distance) included here as requested */}
               <div className="bg-slate-50 border-t border-slate-100 p-3 px-5 flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg font-black text-slate-800">{navigation.duration || "4h 20m"}</span>
                    <span className="text-xs text-slate-400 font-bold">({navigation.distance || "186 km"})</span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#e6f4ea] px-2 py-0.5 rounded-full">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-green-700 uppercase tracking-wider">Fastest Route</span>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Alert Popup (Livestock Movement Warning) */}
      <AnimatePresence>
        {showNavAlert && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-auto bg-black/30 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
            >
              <div className="bg-[#f29900] p-6 text-white text-center">
                <AlertTriangle size={48} className="mx-auto mb-3" />
                <h3 className="text-xl font-bold">Livestock Alert</h3>
                <p className="text-sm opacity-90 font-medium">Active movement detected en route</p>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl space-y-3">
                  <div className="flex gap-3">
                    <Activity size={20} className="text-[#e27100]" />
                    <div>
                      <h4 className="text-sm font-bold text-[#e27100]">Upcoming Segment: NH44</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Multiple herds of sheep are currently moving between Jammu and Anantnag. Expect slow moving clusters.
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-orange-200 flex justify-between text-[11px] font-bold text-orange-700/80">
                    <span>DELAY ESTIMATE: ~15 MIN</span>
                    <span>INTENSITY: HIGH</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 italic text-center px-4 leading-normal">
                  Navigation will commence with Eco-Driving Protocol activated. Please maintain low speeds near animals.
                </p>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setShowNavAlert(false)}
                    className="flex-1 py-3 text-slate-500 font-bold text-sm hover:bg-slate-50 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmNavigation}
                    className="flex-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-md active:scale-95 text-sm"
                  >
                    Understood, Start
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal (Simplified) */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute top-60 right-16 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 pointer-events-auto"
          >
            <h3 className="font-bold mb-3 flex items-center gap-2 text-slate-800">
              <Layers size={18} className="text-[#1a73e8]" /> Map Layers
            </h3>
            <div className="space-y-3">
               <LayerToggle 
                label="Seasonal Routes" 
                enabled={settings.showCorridors} 
                onChange={() => onUpdateSettings({...settings, showCorridors: !settings.showCorridors})}
              />
               <LayerToggle 
                label="Real-time Herds" 
                enabled={settings.showHerds} 
                onChange={() => onUpdateSettings({...settings, showHerds: !settings.showHerds})}
              />
               <LayerToggle 
                label="Safety Alerts" 
                enabled={settings.showAlerts} 
                onChange={() => onUpdateSettings({...settings, showAlerts: !settings.showAlerts})}
              />
                <LayerToggle 
                label="National Highways" 
                enabled={settings.showHighways} 
                onChange={() => onUpdateSettings({...settings, showHighways: !settings.showHighways})}
              />
               <LayerToggle 
                label="Traffic" 
                enabled={settings.showTraffic} 
                onChange={() => onUpdateSettings({...settings, showTraffic: !settings.showTraffic})}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Protocol Detail Info Card Overlay */}
      <AnimatePresence>
        {showProtocolInfo && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-auto bg-black/10">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-100"
            >
              <div className="p-6 bg-[#137333] text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={28} />
                  <h3 className="text-xl font-bold lowercase first-letter:uppercase">Driving Protocols</h3>
                </div>
                <button onClick={() => setShowProtocolInfo(false)} className="bg-white/20 p-1.5 rounded-full hover:bg-white/30 transition-all">
                  <X size={18} />
                </button>
              </div>
              <div className="p-6 space-y-5">
                 <div className="space-y-4">
                    <ProtocolItem 
                      icon={<Gauge size={18} className="text-[#1a73e8]" />} 
                      title="Speed Restriction" 
                      desc="Maximum 30km/h recommended in bio-sensitive zones to prevent collisions." 
                    />
                    
                    <ProtocolItem 
                      icon={<BellOff size={18} className="text-[#1a73e8]" />} 
                      title="No Honking Zone" 
                      desc="Minimizing acoustic disturbance near herds to maintain animal calmness." 
                    />
                    <ProtocolItem 
                      icon={<Activity size={18} className="text-[#1a73e8]" />} 
                      title="Real-time Sync" 
                      desc="Position shared with local nomadic shepherd cooperatives to coordinate crossings." 
                    />
                 </div>
                 <button 
                   onClick={() => setShowProtocolInfo(false)}
                   className="w-full py-4 bg-slate-100 font-bold text-slate-700 rounded-xl hover:bg-slate-200 transition-all text-sm mt-2"
                 >
                   Got it
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pastoral Information Modal */}
      <AnimatePresence>
        {showPastoralInfo && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-auto bg-black/20 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200"
            >
              <div className="p-6 bg-amber-700 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <MapIcon size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Pastoral Traditions</h3>
                    <p className="text-[10px] opacity-80 uppercase tracking-widest font-bold">Transhumance Patterns</p>
                  </div>
                </div>
                <button onClick={() => setShowPastoralInfo(false)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-all">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-6">
                 <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="bg-amber-100 p-3 rounded-2xl text-amber-800 h-fit">
                        <Activity size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">Why do they migrate?</h4>
                        <p className="text-xs text-slate-600 leading-relaxed mt-1">
                          Nomadic tribes like Gujjars and Bakarwals follow seasonal cycles. They move to high-altitude alpine pastures in summer (May-Sept) and return to lower plains in winter to escape the extreme cold and find fresh grazing land for their livestock.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="bg-orange-100 p-3 rounded-2xl text-orange-800 h-fit">
                        <Footprints size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">Ancient Corridors</h4>
                        <p className="text-xs text-slate-600 leading-relaxed mt-1">
                          These routes have been carved over centuries. Animals instinctively follow familiar paths that provide access to water sources and safer mountain crossings, even as modern highways have been built over these traditional trails.
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <ShieldCheck size={16} className="text-green-600" />
                        <span className="text-xs font-bold text-slate-800">Coexistence Tip</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        When you see sheep footprints on the map, you are entering a shared space. Respecting these corridors ensures the safety of the shepherds and maintains the ecological balance of the region.
                      </p>
                    </div>
                 </div>
                 
                 <button 
                   onClick={() => setShowPastoralInfo(false)}
                   className="w-full py-4 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-xl transition-all text-sm shadow-lg shadow-amber-200 shadow-md active:scale-95 flex items-center justify-center gap-2"
                 >
                    Continue Journey
                    <ChevronRight size={18} />
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Chip({ label, active, icon, onClick }: { label: string, active: boolean, icon: React.ReactNode, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all border whitespace-nowrap pointer-events-auto",
        active 
          ? "bg-blue-100 border-blue-200 text-blue-700" 
          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function SideButton({ icon, onClick, active, className }: { icon: React.ReactNode, onClick?: () => void, active?: boolean, className?: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "p-3 rounded-xl shadow-md border transition-all active:scale-90",
        active ? "bg-blue-50 border-blue-200" : "bg-white border-slate-200 hover:bg-slate-50",
        className
      )}
    >
      {icon}
    </button>
  );
}

function LayerToggle({ label, enabled, onChange }: { label: string, enabled: boolean, onChange: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-600">{label}</span>
      <button 
        onClick={onChange}
        className={cn(
          "w-10 h-5 rounded-full transition-all relative",
          enabled ? "bg-blue-600" : "bg-slate-300"
        )}
      >
        <div className={cn(
          "absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
          enabled ? "left-5.5" : "left-0.5"
        )} />
      </button>
    </div>
  );
}

function ProtocolItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex gap-3 items-start">
      <div className="bg-slate-100 p-2 rounded-lg text-slate-600 mt-1">
        {icon}
      </div>
      <div>
        <h5 className="text-sm font-bold text-slate-800">{title}</h5>
        <p className="text-xs text-slate-500 leading-tight">{desc}</p>
      </div>
    </div>
  );
}
