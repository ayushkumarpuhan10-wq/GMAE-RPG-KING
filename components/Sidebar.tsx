
import React from 'react';
import { LayoutGrid, Calendar, Target, Shield, Zap, User, MessageSquare, PenTool, BrainCircuit, Sparkles, Swords, MapPin, Camera, FileText, Clock } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'tasks', icon: Target, label: 'Tasks' },
    { id: 'timetable', icon: Clock, label: 'Timetable' },
    { id: 'skills', icon: BrainCircuit, label: 'Skill Matrix' },
    { id: 'arena', icon: Swords, label: 'Arena' },
    { id: 'recon', icon: MapPin, label: 'Recon' },
    { id: 'mirror', icon: Camera, label: 'Mirror' },
    { id: 'reflections', icon: Sparkles, label: 'Reflections' },
    { id: 'nexus', icon: MessageSquare, label: 'Nexus Chat' },
    { id: 'notepad', icon: FileText, label: 'Notepad' },
    { id: 'archives', icon: PenTool, label: 'Archives' },
    { id: 'calendar', icon: Calendar, label: 'Schedule' },
    { id: 'stats', icon: Shield, label: 'Matrix' },
    { id: 'hobbies', icon: Zap, label: 'Protocols' },
    { id: 'tools', icon: LayoutGrid, label: 'Utility' },
  ];

  return (
    <aside className="w-20 md:w-64 bg-black/90 border-r border-blue-500/20 flex flex-col items-center py-8 gap-12 transition-all duration-300 backdrop-blur-xl relative z-50">
      <div className="absolute inset-y-0 right-0 w-[1px] bg-gradient-to-b from-transparent via-blue-500/50 to-transparent"></div>
      
      <div className="flex flex-col items-center group cursor-pointer">
        <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/30 shadow-[0_0_20px_rgba(var(--glow-rgb),0.2)] mb-3 rotate-45 group-hover:rotate-90 transition-all duration-500">
          <Shield className="-rotate-45 text-blue-400 group-hover:rotate-45 transition-all" size={24} />
        </div>
        <div className="flex flex-col items-center">
          <span className="font-cyber text-[12px] neon-text tracking-[0.2em] hidden md:block">SYSTEM_RANK_S</span>
          <span className="text-[8px] font-mono text-slate-400 hidden md:block mt-1">AWAKENED_STATE</span>
        </div>
      </div>

      <nav className="flex flex-col gap-2 w-full px-4 overflow-y-auto custom-scrollbar flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all relative group overflow-hidden ${
                isActive 
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50 shadow-[0_0_15px_rgba(var(--glow-rgb),0.3)] transform -skew-x-6' 
                : 'text-slate-400 hover:text-white hover:bg-white/10 border border-transparent transform hover:-skew-x-6'
              }`}
            >
              {isActive && <div className="absolute left-0 top-0 w-2 h-full bg-blue-500 shadow-[0_0_10px_#00f3ff]"></div>}
              <div className={isActive ? 'transform skew-x-6' : 'group-hover:skew-x-6 transition-transform'}>
                <Icon size={20} className={isActive ? 'animate-pulse' : ''} />
              </div>
              <div className={`flex flex-col items-start hidden md:flex ${isActive ? 'transform skew-x-6' : 'group-hover:skew-x-6 transition-transform'}`}>
                <span className={`font-cyber text-[12px] tracking-[0.1em] ${isActive ? 'neon-text' : ''}`}>
                  {item.label.toUpperCase()}
                </span>
                <span className="text-[8px] font-mono text-slate-500 group-hover:text-blue-400 transition-colors">
                  {isActive ? 'LINK_ACTIVE' : 'READY'}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-6 w-full px-4">
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"></div>
        <div className="flex flex-col items-center gap-1">
          <div className="text-[11px] font-cyber text-slate-400 md:block hidden tracking-widest uppercase">Ayush_Kumar_Puhan</div>
          <div className="text-[8px] font-mono text-blue-400 md:block hidden">PLAYER_ONE</div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
