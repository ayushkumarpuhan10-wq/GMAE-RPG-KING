import React, { useState } from 'react';
import { TimetableTask, TaskCategory, DailyRecord, TaskPriority } from '../types';
import { Clock, Plus, Trash2, Edit2, Save, Activity, BarChart2, PieChart as PieChartIcon, Calendar as CalendarIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface TimetableViewProps {
  tasks: TimetableTask[];
  setTasks: React.Dispatch<React.SetStateAction<TimetableTask[]>>;
  dailyRecords: DailyRecord[];
  onTaskComplete: (category: TaskCategory) => void;
}

const COLORS = ['#00f3ff', '#ff003c', '#bc13fe', '#34d399', '#fbbf24', '#60a5fa', '#a78bfa'];

const TimetableView: React.FC<TimetableViewProps> = ({ tasks, setTasks, dailyRecords, onTaskComplete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newTask, setNewTask] = useState<Partial<TimetableTask>>({
    title: '',
    category: TaskCategory.WORK,
    priority: TaskPriority.MEDIUM,
    startTime: '08:00',
    endTime: '09:00'
  });

  const handleAddTask = () => {
    if (!newTask.title) return;
    
    const task: TimetableTask = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTask.title,
      category: newTask.category as TaskCategory,
      priority: newTask.priority as TaskPriority,
      startTime: newTask.startTime || '08:00',
      endTime: newTask.endTime || '09:00',
      progress: 0,
      lastReset: new Date().toISOString().split('T')[0],
      completedToday: false
    };
    
    setTasks([...tasks, task]);
    setNewTask({ title: '', category: TaskCategory.WORK, priority: TaskPriority.MEDIUM, startTime: '08:00', endTime: '09:00' });
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleProgressChange = (id: string, newProgress: number) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const wasCompleted = t.completedToday;
        const isCompleted = newProgress === 100;
        
        if (!wasCompleted && isCompleted) {
          onTaskComplete(t.category);
        }
        
        return { ...t, progress: newProgress, completedToday: isCompleted };
      }
      return t;
    }));
  };

  // Prepare data for Daily Graph
  const dailyGraphData = tasks.map(t => ({
    name: t.title.length > 10 ? t.title.substring(0, 10) + '...' : t.title,
    progress: t.progress,
    fill: t.progress === 100 ? '#34d399' : '#00f3ff'
  }));

  // Prepare data for Monthly Graph
  const monthlyGraphData = dailyRecords.map(r => ({
    date: r.date.substring(5), // MM-DD
    productivity: r.productivityScore,
    tasks: r.tasksCompleted
  }));

  // Prepare data for Category Matrix
  const categoryTotals: Record<string, number> = {};
  dailyRecords.forEach(r => {
    Object.entries(r.categoryBreakdown).forEach(([cat, count]) => {
      categoryTotals[cat] = (categoryTotals[cat] || 0) + count;
    });
  });
  
  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

  // Generate last 30 days for the Calendar Heatmap
  const last30Days = Array.from({length: 30}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().split('T')[0];
  });

  const getDayColor = (dateStr: string) => {
    const record = dailyRecords.find(r => r.date === dateStr);
    if (!record) return 'bg-slate-800/50 border-slate-700/50';
    if (record.productivityScore >= 80) return 'bg-emerald-500/80 border-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]';
    if (record.productivityScore >= 50) return 'bg-emerald-500/50 border-emerald-500/50';
    if (record.productivityScore >= 20) return 'bg-emerald-900/50 border-emerald-800/50';
    return 'bg-blue-950/50 border-blue-900/50';
  };

  const priorityWeight = { [TaskPriority.HIGH]: 3, [TaskPriority.MEDIUM]: 2, [TaskPriority.LOW]: 1 };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center bg-black/40 p-6 rounded-3xl border border-blue-500/20 backdrop-blur-xl">
        <div>
          <h2 className="text-2xl font-cyber text-blue-400 tracking-widest flex items-center gap-3">
            <Clock className="text-blue-500" /> DAILY_TIMETABLE
          </h2>
          <p className="text-slate-400 font-mono text-xs mt-2">Resets automatically at 00:00. Slide to 100% to complete.</p>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`px-4 py-2 rounded-xl font-cyber text-xs transition-all flex items-center gap-2 ${isEditing ? 'bg-blue-500 text-black' : 'bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20'}`}
        >
          {isEditing ? <><Save size={14} /> SAVE_CONFIG</> : <><Edit2 size={14} /> EDIT_ROUTINE</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tasks List */}
        <div className="lg:col-span-2 space-y-4">
          {isEditing && (
            <div className="bg-blue-950/20 p-4 rounded-2xl border border-blue-500/30 flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="text-[10px] font-cyber text-blue-400 mb-1 block">TASK_NAME</label>
                <input 
                  type="text" 
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                  className="w-full bg-black/50 border border-blue-500/30 rounded-xl p-2 text-sm font-mono text-white outline-none focus:border-blue-400"
                  placeholder="e.g., Morning Workout"
                />
              </div>
              <div>
                <label className="text-[10px] font-cyber text-blue-400 mb-1 block">CATEGORY</label>
                <select 
                  value={newTask.category}
                  onChange={e => setNewTask({...newTask, category: e.target.value as TaskCategory})}
                  className="bg-black/50 border border-blue-500/30 rounded-xl p-2 text-sm font-mono text-white outline-none"
                >
                  {Object.values(TaskCategory).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-cyber text-blue-400 mb-1 block">PRIORITY</label>
                <select 
                  value={newTask.priority}
                  onChange={e => setNewTask({...newTask, priority: e.target.value as TaskPriority})}
                  className="bg-black/50 border border-blue-500/30 rounded-xl p-2 text-sm font-mono text-white outline-none"
                >
                  {Object.values(TaskPriority).map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-cyber text-blue-400 mb-1 block">TIME</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="time" 
                    value={newTask.startTime}
                    onChange={e => setNewTask({...newTask, startTime: e.target.value})}
                    className="bg-black/50 border border-blue-500/30 rounded-xl p-2 text-sm font-mono text-white outline-none [color-scheme:dark]"
                  />
                  <span className="text-slate-500">-</span>
                  <input 
                    type="time" 
                    value={newTask.endTime}
                    onChange={e => setNewTask({...newTask, endTime: e.target.value})}
                    className="bg-black/50 border border-blue-500/30 rounded-xl p-2 text-sm font-mono text-white outline-none [color-scheme:dark]"
                  />
                </div>
              </div>
              <button 
                onClick={handleAddTask}
                className="bg-blue-500 text-black p-2.5 rounded-xl hover:bg-blue-400 transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
          )}

          <div className="space-y-3">
            {tasks.length === 0 ? (
              <div className="text-center p-8 border border-dashed border-slate-700 rounded-2xl text-slate-500 font-mono text-sm">
                NO_ROUTINE_ESTABLISHED. ENTER_EDIT_MODE_TO_INITIALIZE.
              </div>
            ) : (
              [...tasks].sort((a, b) => {
                if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
                  return priorityWeight[b.priority] - priorityWeight[a.priority];
                }
                return a.startTime.localeCompare(b.startTime);
              }).map(task => (
                <div key={task.id} className={`p-4 rounded-2xl border transition-all ${task.completedToday ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-black/40 border-blue-500/20'}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded-md">
                          {task.startTime} - {task.endTime}
                        </span>
                        <span className="text-[9px] font-cyber text-blue-400 tracking-wider uppercase border border-blue-500/30 px-2 py-0.5 rounded-full">
                          {task.category}
                        </span>
                        <span className={`text-[9px] font-cyber tracking-wider uppercase border px-2 py-0.5 rounded-full ${
                          task.priority === TaskPriority.HIGH ? 'border-red-500/50 text-red-400' :
                          task.priority === TaskPriority.MEDIUM ? 'border-yellow-500/50 text-yellow-400' :
                          'border-blue-500/50 text-blue-400'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                      <h3 className={`font-cyber text-lg ${task.completedToday ? 'text-emerald-400' : 'text-white'}`}>
                        {task.title}
                      </h3>
                    </div>
                    {isEditing && (
                      <button onClick={() => handleDeleteTask(task.id)} className="text-red-400 hover:text-red-300 p-1">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  
                  <div className="relative pt-2">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-2">
                      <span>POTENTIAL_REACHED</span>
                      <span className={task.completedToday ? 'text-emerald-400 font-bold' : 'text-blue-400'}>{task.progress}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={task.progress}
                      onChange={(e) => handleProgressChange(task.id, parseInt(e.target.value))}
                      className="w-full h-2 bg-blue-950/50 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      style={{
                        background: `linear-gradient(to right, ${task.completedToday ? '#34d399' : '#00f3ff'} ${task.progress}%, rgba(0,0,0,0.5) ${task.progress}%)`
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Daily Graph */}
        <div className="space-y-6">
          <div className="bg-black/40 p-6 rounded-3xl border border-blue-500/20 backdrop-blur-xl">
            <h3 className="text-xs font-cyber text-blue-400 tracking-widest mb-6 flex items-center gap-2">
              <Activity size={14} /> DAILY_FREQUENCY
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyGraphData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" width={80} tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(0,243,255,0.3)', borderRadius: '8px', fontFamily: 'monospace', fontSize: '12px' }}
                    itemStyle={{ color: '#00f3ff' }}
                  />
                  <Bar dataKey="progress" radius={[0, 4, 4, 0]}>
                    {dailyGraphData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Report Section */}
      <div className="mt-12 pt-8 border-t border-blue-500/20">
        <h2 className="text-xl font-cyber text-blue-400 tracking-widest mb-8 flex items-center gap-3">
          <BarChart2 className="text-blue-500" /> MONTHLY_MARKSHEET
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Calendar Heatmap (Monthly Task Matrix) */}
          <div className="bg-black/40 p-6 rounded-3xl border border-blue-500/20 backdrop-blur-xl lg:col-span-2">
            <h3 className="text-xs font-cyber text-blue-400 tracking-widest mb-6 flex items-center gap-2">
              <CalendarIcon size={14} /> MONTHLY_TASK_MATRIX (LAST 30 DAYS)
            </h3>
            <div className="flex flex-wrap gap-2">
              {last30Days.map(dateStr => {
                const record = dailyRecords.find(r => r.date === dateStr);
                return (
                  <div 
                    key={dateStr}
                    className={`w-8 h-8 rounded-md border ${getDayColor(dateStr)} relative group cursor-pointer transition-all hover:scale-110`}
                  >
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 w-max bg-black/90 border border-blue-500/50 p-2 rounded-lg shadow-xl backdrop-blur-xl">
                      <p className="text-xs font-mono text-blue-400 mb-1">{dateStr}</p>
                      {record ? (
                        <>
                          <p className="text-[10px] font-mono text-white">Score: <span className="text-emerald-400">{record.productivityScore}%</span></p>
                          <p className="text-[10px] font-mono text-slate-300">Tasks: {record.tasksCompleted}/{record.totalTasks}</p>
                        </>
                      ) : (
                        <p className="text-[10px] font-mono text-slate-500">NO_DATA</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-4 mt-4 text-[10px] font-mono text-slate-500">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-3 h-3 rounded-sm bg-slate-800/50 border border-slate-700/50"></div>
                <div className="w-3 h-3 rounded-sm bg-blue-950/50 border border-blue-900/50"></div>
                <div className="w-3 h-3 rounded-sm bg-emerald-900/50 border border-emerald-800/50"></div>
                <div className="w-3 h-3 rounded-sm bg-emerald-500/50 border border-emerald-500/50"></div>
                <div className="w-3 h-3 rounded-sm bg-emerald-500/80 border border-emerald-400"></div>
              </div>
              <span>More</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Monthly Productivity Graph */}
          <div className="bg-black/40 p-6 rounded-3xl border border-blue-500/20 backdrop-blur-xl">
            <h3 className="text-xs font-cyber text-blue-400 tracking-widest mb-6">PRODUCTIVITY_TREND (LAST 30 DAYS)</h3>
            <div className="h-64 w-full">
              {dailyRecords.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500 font-mono text-xs">INSUFFICIENT_DATA</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyGraphData}>
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(0,243,255,0.3)', borderRadius: '8px', fontFamily: 'monospace', fontSize: '12px' }}
                    />
                    <Line type="monotone" dataKey="productivity" stroke="#00f3ff" strokeWidth={2} dot={{ fill: '#00f3ff', r: 3 }} activeDot={{ r: 5, fill: '#fff' }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Category Matrix */}
          <div className="bg-black/40 p-6 rounded-3xl border border-blue-500/20 backdrop-blur-xl">
            <h3 className="text-xs font-cyber text-blue-400 tracking-widest mb-6 flex items-center gap-2">
              <PieChartIcon size={14} /> TASK_COMPLETION_BY_TYPE
            </h3>
            <div className="h-64 w-full flex flex-col sm:flex-row items-center">
              {pieData.length === 0 ? (
                <div className="w-full text-center text-slate-500 font-mono text-xs">INSUFFICIENT_DATA</div>
              ) : (
                <>
                  <div className="h-full w-full sm:w-1/2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(0,243,255,0.3)', borderRadius: '8px', fontFamily: 'monospace', fontSize: '12px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  {/* Detailed List */}
                  <div className="w-full sm:w-1/2 mt-4 sm:mt-0 sm:pl-4 space-y-3 max-h-full overflow-y-auto custom-scrollbar">
                    {pieData.sort((a,b) => b.value - a.value).map((entry, index) => (
                      <div key={entry.name} className="flex items-center justify-between text-xs font-mono bg-black/30 p-2 rounded-lg border border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                          <span className="text-slate-300">{entry.name}</span>
                        </div>
                        <span className="text-blue-400 font-bold">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimetableView;
