
import React, { useState } from 'react';
import { Task, TaskCategory } from '../types';
import { ChevronLeft, ChevronRight, Zap, Target, AlertCircle, Info, Calendar as CalIcon } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ tasks }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const startOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
  const endOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
  
  const dates = [];
  for (let i = 0; i < startOfMonth.getDay(); i++) dates.push(null);
  for (let i = 1; i <= endOfMonth.getDate(); i++) dates.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), i));

  const getTasksForDate = (date: Date) => {
    const dStr = date.toISOString().split('T')[0];
    return tasks.filter(t => t.date === dStr);
  };

  const monthData = [
    { name: 'MUTSUKI', kanji: '睦月', meaning: 'Month of Affection', image: 'https://image.pollinations.ai/prompt/naruto%20uzumaki%20anime%20character%20epic%20background?width=1920&height=1080&nologo=true' },
    { name: 'KISARAGI', kanji: '如月', meaning: 'Month of Changing Clothes', image: 'https://image.pollinations.ai/prompt/gojo%20satoru%20jujutsu%20kaisen%20anime%20epic?width=1920&height=1080&nologo=true' },
    { name: 'YAYOI', kanji: '弥生', meaning: 'Month of New Life', image: 'https://image.pollinations.ai/prompt/goku%20dragon%20ball%20anime%20epic?width=1920&height=1080&nologo=true' },
    { name: 'UZUKI', kanji: '卯月', meaning: 'Month of the Hare', image: 'https://image.pollinations.ai/prompt/qin%20shi%20huang%20record%20of%20ragnarok%20anime?width=1920&height=1080&nologo=true' },
    { name: 'SATSUKI', kanji: '皐月', meaning: 'Month of Early Summer', image: 'https://image.pollinations.ai/prompt/levi%20ackerman%20attack%20on%20titan%20anime?width=1920&height=1080&nologo=true' },
    { name: 'MINAZUKI', kanji: '水無月', meaning: 'Month of Water', image: 'https://image.pollinations.ai/prompt/saitama%20one%20punch%20man%20anime?width=1920&height=1080&nologo=true' },
    { name: 'FUMIZUKI', kanji: '文月', meaning: 'Month of Letters', image: 'https://image.pollinations.ai/prompt/ichigo%20kurosaki%20bleach%20anime?width=1920&height=1080&nologo=true' },
    { name: 'HAZUKI', kanji: '葉月', meaning: 'Month of Leaves', image: 'https://image.pollinations.ai/prompt/monkey%20d%20luffy%20one%20piece%20anime?width=1920&height=1080&nologo=true' },
    { name: 'NAGATSUKI', kanji: '長月', meaning: 'Month of Long Nights', image: 'https://image.pollinations.ai/prompt/roronoa%20zoro%20one%20piece%20anime?width=1920&height=1080&nologo=true' },
    { name: 'KANNAZUKI', kanji: '神無月', meaning: 'Month of the Gods', image: 'https://image.pollinations.ai/prompt/edward%20elric%20fullmetal%20alchemist%20anime?width=1920&height=1080&nologo=true' },
    { name: 'SHIMOTSUKI', kanji: '霜月', meaning: 'Month of Frost', image: 'https://image.pollinations.ai/prompt/guts%20berserk%20anime?width=1920&height=1080&nologo=true' },
    { name: 'SHIWASU', kanji: '師走', meaning: 'Month of Running Priests', image: 'https://image.pollinations.ai/prompt/light%20yagami%20death%20note%20anime?width=1920&height=1080&nologo=true' }
  ];

  const currentMonthData = monthData[viewDate.getMonth()];

  const getCategoryColor = (cat: TaskCategory) => {
    switch(cat) {
      case TaskCategory.WORK: return 'border-blue-500 text-blue-400 bg-blue-500/10';
      case TaskCategory.HEALTH: return 'border-emerald-500 text-emerald-400 bg-emerald-500/10';
      case TaskCategory.STUDY: return 'border-purple-500 text-purple-400 bg-purple-500/10';
      case TaskCategory.MENTAL_HEALTH: return 'border-pink-500 text-pink-400 bg-pink-500/10';
      case TaskCategory.DISCIPLINE: return 'border-orange-500 text-orange-400 bg-orange-500/10';
      default: return 'border-slate-500 text-slate-400 bg-slate-500/10';
    }
  };

  const changeMonth = (offset: number) => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1));
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8 relative">
      {/* Anime Background Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-5 bg-cover bg-center mix-blend-screen rounded-3xl transition-all duration-1000"
        style={{ backgroundImage: `url('${currentMonthData.image}')` }}
      ></div>
      
      <div className="lg:col-span-3 space-y-6 relative z-10 backdrop-blur-md bg-black/40 p-6 rounded-3xl border border-blue-500/20">
        <div className="flex justify-between items-end border-b border-blue-900/50 pb-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-cyber text-2xl text-blue-400 neon-text-blue flex items-center gap-3">
              <CalIcon size={24} /> CHRONO_LOG
            </h2>
            <div className="flex items-center gap-3">
              <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-white/10 rounded-full text-blue-400 transition-all"><ChevronLeft size={20}/></button>
              <button onClick={() => changeMonth(1)} className="p-1 hover:bg-white/10 rounded-full text-blue-400 transition-all"><ChevronRight size={20}/></button>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-cyber text-white/90 tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
              {currentMonthData.kanji}
            </div>
            <div className="text-sm font-cyber text-blue-300 tracking-[0.2em] mt-1">
              {currentMonthData.name} <span className="text-slate-500">// {viewDate.getFullYear()}</span>
            </div>
            <div className="text-[10px] font-mono text-purple-400/80 italic mt-1">
              "{currentMonthData.meaning}"
            </div>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map(day => (
            <div key={day} className="p-2 text-center text-[10px] font-cyber text-blue-300/70 border-b border-blue-500/20 pb-3">{day}</div>
          ))}
          {dates.map((date, idx) => {
            const dateTasks = date ? getTasksForDate(date) : [];
            const isToday = date && date.toDateString() === new Date().toDateString();
            const isSelected = date && selectedDate && date.toDateString() === selectedDate.toDateString();

            return (
              <div 
                key={idx} 
                onClick={() => date && setSelectedDate(date)}
                className={`min-h-[110px] border p-2 rounded-xl transition-all cursor-pointer relative group overflow-hidden ${
                  date ? 'bg-black/60 hover:border-blue-400/60 hover:shadow-[0_0_15px_rgba(0,243,255,0.2)]' : 'opacity-0 pointer-events-none'
                } ${
                  isToday ? 'border-purple-500 bg-purple-900/20 shadow-[inset_0_0_20px_rgba(188,19,254,0.2)]' : 'border-blue-900/30'
                } ${
                  isSelected ? 'ring-2 ring-blue-400 border-blue-400 bg-blue-900/20' : ''
                }`}
              >
                {/* Subtle anime grid background for each cell */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:10px_10px] pointer-events-none"></div>
                
                {date && (
                  <div className="relative z-10">
                    <div className={`text-xs font-cyber mb-2 flex justify-between items-center ${isToday ? 'text-purple-300 drop-shadow-[0_0_5px_rgba(188,19,254,0.8)]' : 'text-slate-400'}`}>
                      <span>{date.getDate()}</span>
                      {dateTasks.some(t => t.focusQuality === 'deep') && <Zap size={10} className="text-emerald-400 animate-pulse drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]" />}
                    </div>
                    <div className="space-y-1.5">
                      {dateTasks.slice(0, 3).map(task => (
                        <div key={task.id} className={`text-[8px] font-cyber px-2 py-1 rounded border truncate backdrop-blur-md ${getCategoryColor(task.category)}`}>
                          {task.title}
                        </div>
                      ))}
                      {dateTasks.length > 3 && (
                        <div className="text-[8px] font-cyber text-blue-400/60 text-center pt-1 hover:text-blue-300 transition-colors">
                          +{dateTasks.length - 3} MORE
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-1 space-y-6">
        <div className="bg-black/60 border border-blue-900/30 rounded-[32px] p-6 h-full flex flex-col">
          <h3 className="font-cyber text-xs text-blue-400 mb-6 flex items-center gap-2 uppercase tracking-widest">
            <Info size={14} /> Mission_Details
          </h3>
          
          {selectedDate ? (
            <div className="flex-1 space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div>
                <div className="text-[10px] font-cyber text-slate-500 uppercase mb-1">Temporal_Node</div>
                <div className="text-sm font-cyber text-white">{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()}</div>
              </div>

              <div className="space-y-3">
                <div className="text-[10px] font-cyber text-slate-500 uppercase">Active_Transmissions</div>
                {getTasksForDate(selectedDate).length === 0 ? (
                  <div className="text-[10px] font-cyber text-slate-700 italic">NO_DATA_FOUND</div>
                ) : (
                  getTasksForDate(selectedDate).map(task => (
                    <div key={task.id} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-cyber text-blue-200 leading-tight">{task.title}</span>
                        {task.focusQuality === 'deep' && <Zap size={10} className="text-emerald-400" />}
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex gap-1">
                          <span className={`text-[7px] font-cyber px-1.5 py-0.5 rounded border ${getCategoryColor(task.category)}`}>{task.category}</span>
                          <span className={`text-[7px] font-cyber px-1.5 py-0.5 rounded border ${
                            task.priority === 'High' ? 'text-red-400 border-red-900/50 bg-red-950/20' :
                            task.priority === 'Medium' ? 'text-yellow-400 border-yellow-900/50 bg-yellow-950/20' :
                            'text-green-400 border-green-900/50 bg-green-950/20'
                          }`}>{task.priority || 'Medium'}</span>
                        </div>
                        <span className="text-[8px] font-cyber text-slate-500">{task.startTime}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
              <CalIcon size={40} className="text-blue-900 mb-4" />
              <p className="text-[10px] font-cyber text-blue-900 uppercase tracking-widest">Select_Node_To_Inspect</p>
            </div>
          )}

          <div className="mt-auto pt-6 border-t border-white/5">
             <div className="bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-2xl">
                <div className="text-[8px] font-cyber text-emerald-500 uppercase mb-2">AI_Productivity_Pulse</div>
                <p className="text-[9px] font-cyber text-emerald-200 leading-relaxed italic">"Your neural sync is peaking in the 09:00 - 11:00 window. Schedule high-complexity tasks there."</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
