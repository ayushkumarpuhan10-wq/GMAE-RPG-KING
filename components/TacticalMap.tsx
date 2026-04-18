import React, { useState, useEffect, useRef, useMemo } from 'react';
import Globe from 'react-globe.gl';
import * as THREE from 'three';
import { GoogleGenAI } from '@google/genai';
import { Activity, Rocket, Orbit, Disc, Info, Globe as GlobeIcon } from 'lucide-react';
import { Character } from '../types';

interface TacticalMapProps {
  character: Character;
}

const CELESTIAL_BODIES = [
  { id: 'earth', name: 'Earth', type: 'Planet', color: null, texture: '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg', emissive: null },
];

const TacticalMap: React.FC<TacticalMapProps> = ({ character }) => {
  const globeEl = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  
  const [currentBodyId, setCurrentBodyId] = useState('earth');
  const [planetaryData, setPlanetaryData] = useState<string | null>(null);
  const [isFetchingData, setIsFetchingData] = useState(false);

  const currentBody = CELESTIAL_BODIES.find(b => b.id === currentBodyId) || CELESTIAL_BODIES[0];

  useEffect(() => {
    const fetchPlanetData = async () => {
      setIsFetchingData(true);
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) throw new Error("API Key Missing");
        const ai = new GoogleGenAI({ apiKey });
        
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Use Google Search to find real, up-to-date physical features and scientific data about ${currentBody.name} (the celestial body). Then, provide a brief, highly detailed, cyberpunk-style tactical analysis of its physical features, atmosphere, and real scientific facts. Keep it under 150 words. Format as a raw string without markdown.`,
          config: {
            tools: [{ googleSearch: {} }]
          }
        });
        
        setPlanetaryData(response.text || "NO_DATA_AVAILABLE");
      } catch (err: any) {
        console.error("Failed to fetch planetary data", err);
        if (err?.message?.includes('429') || err?.message?.includes('RESOURCE_EXHAUSTED')) {
          setPlanetaryData(`[OFFLINE CACHE] ${currentBody.name}: Extreme environment. High radiation. Proceed with caution.`);
        } else {
          setPlanetaryData("UPLINK_FAILED: UNABLE TO RETRIEVE DATA FROM GALACTIC DATABASE.");
        }
      } finally {
        setIsFetchingData(false);
      }
    };

    fetchPlanetData();
  }, [currentBodyId]);

  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const globeMaterial = useMemo(() => {
    if (currentBodyId === 'solarsystem') {
      return new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
    }
    if (currentBody.texture) return null; // Use texture instead
    const mat = new THREE.MeshPhongMaterial({
      color: currentBody.color || '#ffffff',
      emissive: currentBody.emissive || '#000000',
      emissiveIntensity: currentBody.emissive ? 0.5 : 0
    });
    return mat;
  }, [currentBody, currentBodyId]);

  // Custom rings for Saturn, Black Hole, and Solar System
  const customLayerData = useMemo(() => {
    return [];
  }, [currentBodyId]);

  const renderCustomObject = () => {
    return new THREE.Object3D();
  };

  const handleCustomObjectUpdate = (obj: any, d: any) => {
    // No custom objects to update
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 pb-20 flex flex-col h-[85vh]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-blue-900/30 pb-4 shrink-0 gap-4">
        <div>
          <h2 className="font-cyber text-2xl text-blue-400 neon-text-blue">ASTROMETRICS_LAB</h2>
          <p className="text-[10px] font-cyber text-slate-500 mt-1 tracking-[0.3em]">MULTI_PLANETARY_RECON_SYSTEM</p>
        </div>
        
        {/* Celestial Body Selector */}
        <div className="flex flex-wrap gap-2">
          {CELESTIAL_BODIES.map(body => (
            <button
              key={body.id}
              onClick={() => setCurrentBodyId(body.id)}
              className={`px-3 py-1.5 text-[10px] font-cyber rounded-lg border transition-all ${
                currentBodyId === body.id 
                  ? 'bg-blue-500/20 border-blue-400 text-blue-300 shadow-[0_0_10px_rgba(0,243,255,0.3)]' 
                  : 'bg-black/40 border-blue-900/50 text-slate-500 hover:border-blue-500/50 hover:text-blue-400'
              }`}
            >
              {body.id === 'blackhole' ? <Disc size={12} className="inline mr-1" /> : 
               body.id === 'earth' ? <GlobeIcon size={12} className="inline mr-1" /> :
               <Orbit size={12} className="inline mr-1" />}
              {body.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* 3D Globe Container */}
        <div ref={containerRef} className="flex-1 cyber-card rounded-3xl border border-blue-500/20 bg-black/40 backdrop-blur-xl overflow-hidden relative min-h-[400px]">
          <div className="absolute inset-0 cursor-crosshair flex items-center justify-center">
            {dimensions.width > 0 && (
              <Globe
                ref={globeEl}
                width={dimensions.width}
                height={dimensions.height}
                globeImageUrl={currentBody.texture || undefined}
                bumpImageUrl={currentBodyId === 'earth' ? "//unpkg.com/three-globe/example/img/earth-topology.png" : undefined}
                customThreeObjectUpdate={handleCustomObjectUpdate}
                backgroundColor="rgba(0,0,0,0)"
                atmosphereColor="lightskyblue"
                atmosphereAltitude={0.15}
                globeMaterial={globeMaterial || undefined}
                
                // Custom Objects (Rings, Accretion Disks)
                customLayerData={customLayerData}
                customThreeObject={renderCustomObject}
              />
            )}
          </div>

          {/* Overlay UI */}
          <div className="absolute top-4 left-4 pointer-events-none">
            <div className="flex items-center gap-2 text-blue-400 font-cyber text-xs bg-black/50 px-3 py-1.5 rounded-lg backdrop-blur-md border border-blue-500/30">
              <Activity size={14} className="animate-pulse" /> {currentBody.name.toUpperCase()}_TRACKING_ACTIVE
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-96 flex flex-col gap-4 shrink-0">
          <div className="cyber-card rounded-2xl border border-blue-500/20 bg-black/40 backdrop-blur-xl p-4 flex-1 flex flex-col">
            <h3 className="font-cyber text-xs text-blue-400 flex items-center gap-2 mb-4">
              <Rocket size={14} /> CELESTIAL_DATA
            </h3>
            <div className="space-y-4 flex-1 flex flex-col">
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <div className="text-[10px] font-cyber text-slate-500 mb-1">CLASSIFICATION</div>
                <div className="text-sm font-mono text-blue-300">{currentBody.type}</div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <div className="text-[10px] font-cyber text-slate-500 mb-1">STATUS</div>
                <div className="text-sm font-mono text-slate-300">
                  {currentBodyId === 'blackhole' ? 'EXTREME_GRAVITY_DETECTED' : 'SCANNED_AND_LOGGED'}
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex-1 flex flex-col min-h-[200px]">
                <div className="text-[10px] font-cyber text-slate-500 mb-2 flex items-center gap-2">
                  <Info size={12} /> TACTICAL_ANALYSIS (LIVE_DATA)
                </div>
                <div className="text-xs font-mono text-slate-300 leading-relaxed flex-1 overflow-y-auto custom-scrollbar pr-2">
                  {isFetchingData ? (
                    <span className="animate-pulse text-blue-500/50">ESTABLISHING_UPLINK_WITH_GALACTIC_DATABASE...</span>
                  ) : (
                    planetaryData
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TacticalMap;
