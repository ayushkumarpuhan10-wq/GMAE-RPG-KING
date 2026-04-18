
import React, { useMemo } from 'react';
import { SkillType, SkillRank, SkillProgression, Character } from '../types';
import { Brain, Dumbbell, MessageSquare, Code, ShieldCheck, ChevronRight, TrendingUp, AlertTriangle, Zap, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface SkillMatrixProps {
  character: Character;
  onDirectXP: (skillType: SkillType, xp: number) => void;
}

const SkillMatrix: React.FC<SkillMatrixProps> = ({ character, onDirectXP }) => {
  const skills = Object.values(character.skills) as SkillProgression[];

  const getSkillIcon = (type: SkillType) => {
    switch (type) {
      case SkillType.COGNITIVE: return <Brain size={20} />;
      case SkillType.PHYSICAL: return <Dumbbell size={20} />;
      case SkillType.COMMUNICATION: return <MessageSquare size={20} />;
      case SkillType.TECHNICAL: return <Code size={20} />;
      case SkillType.EMOTIONAL: return <ShieldCheck size={20} />;
    }
  };

  const getSkillColor = (type: SkillType) => {
    switch (type) {
      case SkillType.COGNITIVE: return 'from-blue-600 to-blue-400';
      case SkillType.PHYSICAL: return 'from-red-600 to-red-400';
      case SkillType.COMMUNICATION: return 'from-yellow-600 to-yellow-400';
      case SkillType.TECHNICAL: return 'from-cyan-600 to-cyan-400';
      case SkillType.EMOTIONAL: return 'from-purple-600 to-purple-400';
      default: return 'from-blue-600 to-blue-400';
    }
  };

  const getRankColor = (rank: SkillRank) => {
    switch (rank) {
      case SkillRank.NOVICE: return 'text-slate-500';
      case SkillRank.APPRENTICE: return 'text-blue-400';
      case SkillRank.SKILLED: return 'text-emerald-400';
      case SkillRank.ADVANCED: return 'text-purple-400';
      case SkillRank.ELITE: return 'text-orange-400';
      case SkillRank.MASTER: return 'text-red-500';
    }
  };

  const getNextThreshold = (xp: number) => {
    const thresholds = [1000, 3000, 7000, 15000, 30000, 100000];
    return thresholds.find(t => t > xp) || 100000;
  };

  const checkDecay = (lastActivity: string) => {
    const last = new Date(lastActivity).getTime();
    const now = new Date().getTime();
    const diffDays = (now - last) / (1000 * 60 * 60 * 24);
    return diffDays > 14;
  };

  const getRankValue = (rank: SkillRank) => {
    const ranks = [SkillRank.NOVICE, SkillRank.APPRENTICE, SkillRank.SKILLED, SkillRank.ADVANCED, SkillRank.ELITE, SkillRank.MASTER];
    return ranks.indexOf(rank);
  };

  const getActiveCombos = () => {
    const combos = [];
    const cogRank = getRankValue(character.skills[SkillType.COGNITIVE].rank);
    const techRank = getRankValue(character.skills[SkillType.TECHNICAL].rank);
    const physRank = getRankValue(character.skills[SkillType.PHYSICAL].rank);
    const emoRank = getRankValue(character.skills[SkillType.EMOTIONAL].rank);
    const commRank = getRankValue(character.skills[SkillType.COMMUNICATION].rank);

    if (cogRank >= 2 && techRank >= 2) {
      combos.push({ name: 'Neural_Overclock', bonus: '+20% Learning Speed', color: 'text-cyan-400', desc: 'Cognitive + Technical >= Skilled' });
    }
    if (physRank >= 2 && emoRank >= 2) {
      combos.push({ name: 'Zen_Warrior', bonus: '+15% Stamina Recovery', color: 'text-emerald-400', desc: 'Physical + Emotional >= Skilled' });
    }
    if (commRank >= 2 && emoRank >= 2) {
      combos.push({ name: 'Charismatic_Leader', bonus: '+10% Social Influence', color: 'text-yellow-400', desc: 'Communication + Emotional >= Skilled' });
    }
    if (cogRank >= 2 && physRank >= 2) {
      combos.push({ name: 'Kinetic_Genius', bonus: '+10% Reflexes', color: 'text-red-400', desc: 'Cognitive + Physical >= Skilled' });
    }
    return combos;
  };

  const activeCombos = getActiveCombos();

  const chartData = useMemo(() => {
    return skills.map(s => ({
      name: s.type.substring(0, 3).toUpperCase(),
      xp: s.xp,
      fill: getSkillColor(s.type).split(' ')[0].replace('from-', 'var(--') + ')' // Approximation for chart colors
    }));
  }, [skills]);

  // Map tailwind colors to hex for Recharts
  const getChartColor = (type: SkillType) => {
    switch (type) {
      case SkillType.COGNITIVE: return '#3b82f6'; // blue-500
      case SkillType.PHYSICAL: return '#ef4444'; // red-500
      case SkillType.COMMUNICATION: return '#eab308'; // yellow-500
      case SkillType.TECHNICAL: return '#06b6d4'; // cyan-500
      case SkillType.EMOTIONAL: return '#a855f7'; // purple-500
      default: return '#3b82f6';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center border-b border-blue-900/30 pb-4">
        <div>
          <h2 className="font-cyber text-2xl text-blue-400 neon-text-blue">SKILL_MATRIX_v4.0</h2>
          <p className="text-[10px] font-cyber text-slate-500 mt-1 tracking-[0.3em]">NEURAL_PROGRESSION_OVERRIDE_ACTIVE</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[8px] font-cyber text-slate-600 uppercase">Learning_Efficiency</div>
            <div className="text-xl font-cyber text-emerald-400">x{character.learningEfficiency.toFixed(2)}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <TrendingUp size={24} className="text-emerald-400" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {skills.map(skill => {
          const nextThreshold = getNextThreshold(skill.xp);
          const prevThreshold = [0, 1000, 3000, 7000, 15000, 30000].reverse().find(t => t <= skill.xp) || 0;
          const progress = ((skill.xp - prevThreshold) / (nextThreshold - prevThreshold)) * 100;
          const isDecaying = checkDecay(skill.lastActivity);

          return (
            <div key={skill.type} className="bg-black/60 border border-blue-900/20 rounded-3xl p-6 flex flex-col relative group hover:border-blue-500/40 transition-all">
              {isDecaying && (
                <div className="absolute -top-2 -right-2 bg-red-600 text-white p-1 rounded-full animate-pulse shadow-lg shadow-red-900/50">
                  <AlertTriangle size={16} />
                </div>
              )}
              
              <div className="flex items-center justify-between mb-6">
                <div className={`p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 ${getRankColor(skill.rank)}`}>
                  {getSkillIcon(skill.type)}
                </div>
                <div className="text-right">
                  <div className={`text-[10px] font-cyber uppercase tracking-widest ${getRankColor(skill.rank)}`}>{skill.rank}</div>
                  <div className="text-[8px] font-cyber text-slate-600 mt-1">RANK_STATUS</div>
                </div>
              </div>

              <h3 className="font-cyber text-sm text-white mb-2 uppercase tracking-tighter">{skill.type}</h3>
              
              <div className="flex-1 space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-cyber text-slate-500 uppercase">
                    <span>XP_SYNC</span>
                    <span>{skill.xp} / {nextThreshold}</span>
                  </div>
                  <div className="h-1.5 w-full bg-blue-950/20 rounded-full overflow-hidden border border-blue-900/30">
                    <div 
                      className={`h-full bg-gradient-to-r ${getSkillColor(skill.type)} transition-all duration-1000`}
                      style={{ width: `${Math.max(progress, 2)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-white/5">
                  <div className="text-[8px] font-cyber text-slate-600 uppercase tracking-widest">Sub_Protocols</div>
                  <div className="flex flex-wrap gap-1.5">
                    {skill.subSkills.map(sub => (
                      <span key={sub} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[8px] font-cyber text-slate-400">
                        {sub.toUpperCase()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                <div className="text-[8px] font-cyber text-slate-600 uppercase">Last_Activity</div>
                <div className="text-[8px] font-cyber text-blue-400">{new Date(skill.lastActivity).toLocaleDateString()}</div>
              </div>

              <div className="mt-4">
                <button 
                  onClick={() => onDirectXP(skill.type, 50)}
                  className="w-full py-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-cyber rounded-lg hover:bg-blue-500 hover:text-black transition-all shadow-[0_0_10px_rgba(0,243,255,0.1)] hover:shadow-[0_0_20px_rgba(0,243,255,0.4)]"
                >
                  + DIRECT_XP_INJECT
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 bg-blue-500/5 border border-blue-500/20 rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5"><TrendingUp size={120} /></div>
          <div className="relative z-10">
            <h3 className="font-cyber text-lg text-[var(--theme-color)] mb-4 flex items-center gap-2">
              <TrendingUp size={20} /> NEURAL_EFFICIENCY_METRICS
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="space-y-1">
                <div className="text-[8px] font-cyber text-slate-500 uppercase">Total_Skill_XP</div>
                <div className="text-xl font-cyber text-white">{skills.reduce((acc, s) => acc + s.xp, 0)}</div>
              </div>
              <div className="space-y-1">
                <div className="text-[8px] font-cyber text-slate-500 uppercase">Mastery_Ranks</div>
                <div className="text-xl font-cyber text-purple-400">{skills.filter(s => s.rank === SkillRank.MASTER).length}</div>
              </div>
              <div className="space-y-1">
                <div className="text-[8px] font-cyber text-slate-500 uppercase">Active_Protocols</div>
                <div className="text-xl font-cyber text-emerald-400">{skills.filter(s => !checkDecay(s.lastActivity)).length} / 5</div>
              </div>
              <div className="space-y-1">
                <div className="text-[8px] font-cyber text-slate-500 uppercase">Global_Efficiency</div>
                <div className="text-xl font-cyber text-[var(--theme-color)]">{(character.learningEfficiency * 100).toFixed(0)}%</div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/5">
              <h4 className="text-[10px] font-cyber text-slate-500 uppercase mb-4 flex items-center gap-2">
                <Zap size={12} /> ACTIVE_SKILL_COMBOS
              </h4>
              {activeCombos.length > 0 ? (
                <div className="flex flex-wrap gap-4">
                  {activeCombos.map(combo => (
                    <div key={combo.name} className="flex flex-col gap-1 bg-black/40 p-3 rounded-xl border border-white/10 group hover:border-white/30 transition-all">
                      <div className="flex items-center gap-2">
                        <Zap size={14} className={combo.color} />
                        <span className={`text-xs font-cyber uppercase ${combo.color}`}>{combo.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-white">{combo.bonus}</span>
                      <span className="text-[8px] font-cyber text-slate-500 uppercase mt-1">{combo.desc}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[10px] font-cyber text-slate-600 uppercase">NO_COMBOS_DETECTED. REACH_SKILLED_RANK_IN_MULTIPLE_DISCIPLINES.</div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-black/40 border border-blue-500/20 rounded-3xl p-6 flex flex-col">
          <h3 className="font-cyber text-sm text-[var(--theme-color)] mb-6 flex items-center gap-2">
            <BarChart2 size={16} /> XP_DISTRIBUTION
          </h3>
          <div className="flex-1 min-h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#475569" fontSize={10} fontFamily="Orbitron" tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={10} fontFamily="JetBrains Mono" tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(0,243,255,0.3)', borderRadius: '8px', fontFamily: 'JetBrains Mono', fontSize: '12px' }}
                />
                <Bar dataKey="xp" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getChartColor(skills[index].type)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillMatrix;
