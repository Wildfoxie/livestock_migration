/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Map } from './components/Map';
import { UIOverlay } from './components/UIOverlay';
import { INITIAL_HERDS, CORRIDORS, HIGHWAYS, NAV_ROUTE, LIVESTOCK_ROUTE } from './data/mockData';
import { Herd, MapSettings, NavigationState } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';

export default function App() {
  const [herds, setHerds] = useState<Herd[]>(INITIAL_HERDS);
  const [selectedHerd, setSelectedHerd] = useState<Herd | null>(null);
  const [settings, setSettings] = useState<MapSettings>({
    showHerds: true,
    showCorridors: true,
    showAlerts: true,
    showHighways: true,
    showTraffic: true
  });
  const [navigation, setNavigation] = useState<NavigationState>({
    isActive: false,
    startPoint: [32.7266, 74.8570], // Jammu
    endPoint: [34.3013, 75.2974], // Sonamarg
    currentPos: [32.7266, 74.8570],
    progress: 0,
    distance: "186 km",
    duration: "4h 20m"
  });
  const [livestockProgress, setLivestockProgress] = useState(0);
  const [conflictProgress, setConflictProgress] = useState(0);
  const [activeAlert, setActiveAlert] = useState<{ id: string, message: string } | null>(null);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  // Navigation and Livestock simulation
  useEffect(() => {
    const interval = setInterval(() => {
      // Very slow livestock progress
      setLivestockProgress(prev => {
        const next = prev + 0.0002;
        return next >= 1 ? 0 : next;
      });

      // Conflict livestock progress (even slower)
      setConflictProgress(prev => {
        const next = prev + 0.0003;
        return next >= 1 ? 0 : next;
      });

      if (navigation.isActive) {
        setNavigation(prev => {
          if (prev.progress >= 1) {
            return { ...prev, isActive: false, progress: 1 };
          }

          const newProgress = Math.min(prev.progress + 0.0008, 1);
          
          // Find position on route based on progress
          const routeIndex = Math.floor(newProgress * (NAV_ROUTE.length - 1));
          const nextIndex = Math.min(routeIndex + 1, NAV_ROUTE.length - 1);
          const ratio = (newProgress * (NAV_ROUTE.length - 1)) % 1;
          
          const currentPos: [number, number] = [
            NAV_ROUTE[routeIndex][0] + (NAV_ROUTE[nextIndex][0] - NAV_ROUTE[routeIndex][0]) * ratio,
            NAV_ROUTE[routeIndex][1] + (NAV_ROUTE[nextIndex][1] - NAV_ROUTE[routeIndex][1]) * ratio
          ];

          // Alert logic
          const isEnRouteToAnantnag = routeIndex < 5;
          const alertId = 'nav-alert';
          if (isEnRouteToAnantnag && Math.random() > 0.98 && !activeAlert && !dismissedAlerts.includes(alertId)) {
             setActiveAlert({
               id: alertId,
               message: 'Livestock migration cluster detected ahead on NH44 segment.'
             });
          }

          return {
            ...prev,
            progress: newProgress,
            currentPos
          };
        });
      }
    }, 400);

    return () => clearInterval(interval);
  }, [navigation.isActive, activeAlert, dismissedAlerts]);

  // Simulate real-time movement
  useEffect(() => {
    const interval = setInterval(() => {
      setHerds(currentHerds => currentHerds.map(herd => ({
        ...herd,
        position: [
          herd.position[0] + (Math.random() - 0.5) * 0.001,
          herd.position[1] + (Math.random() - 0.5) * 0.001
        ],
        lastUpdated: new Date().toISOString()
      })));
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Initial alert simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      const alertId = 'alert-1';
      if (settings.showAlerts && !dismissedAlerts.includes(alertId)) {
        setActiveAlert({
          id: alertId,
          message: 'Large sheep herd reported 1.2km north on NH44'
        });
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [settings.showAlerts, dismissedAlerts]);

  const handleHerdSelection = useCallback((herd: Herd | null) => {
    setSelectedHerd(herd);
  }, []);

  const startNavigation = useCallback(() => {
    setNavigation(prev => ({
      ...prev,
      isActive: true,
      progress: 0,
      currentPos: prev.startPoint
    }));
    setActiveAlert({
      id: 'nav-start',
      message: 'Navigation started: Jammu to Sonamarg. Eco-driving mode engaged.'
    });
  }, []);

  const stopNavigation = useCallback(() => {
    setNavigation(prev => ({
      ...prev,
      isActive: false,
      progress: 0,
      currentPos: prev.startPoint
    }));
  }, []);

  return (
    <div className="relative w-screen h-screen bg-slate-100 overflow-hidden font-sans">
      {/* The Map */}
      <Map 
        herds={herds} 
        corridors={CORRIDORS} 
        highways={HIGHWAYS}
        settings={settings}
        navigation={navigation}
        livestockProgress={livestockProgress}
        conflictProgress={conflictProgress}
        onSelection={handleHerdSelection}
      />

      {/* Interface Overlays */}
      <UIOverlay 
        selectedHerd={selectedHerd}
        onClearSelection={() => setSelectedHerd(null)}
        settings={settings}
        onUpdateSettings={setSettings}
        navigation={navigation}
        onStartNavigation={startNavigation}
        onStopNavigation={stopNavigation}
      />

      {/* Proximity Alerts (Toast) */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-50 pointer-events-auto"
          >
            <div className="bg-white rounded-2xl shadow-xl border-l-4 border-l-orange-500 p-4 flex items-start gap-3">
              <div className="bg-orange-100 text-orange-600 p-2 rounded-lg">
                <AlertCircle size={20} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-slate-900 text-sm">Herd Warning Nearby</h4>
                <p className="text-xs text-slate-500 mt-0.5">{activeAlert.message}</p>
              </div>
              <button 
                onClick={() => {
                  if (activeAlert) setDismissedAlerts(prev => [...prev, activeAlert.id]);
                  setActiveAlert(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Attribution />
    </div>
  );
}

function Attribution() {
  return (
    <div className="absolute bottom-1 right-1 z-0 text-[10px] text-slate-400 pointer-events-none bg-white/50 px-1 rounded">
      Map data &copy; OpenStreetMap | Livestock Awareness Addon
    </div>
  );
}

