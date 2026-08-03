import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Plus, Trash2, StickyNote, Bell, Check, Sparkles, AlertCircle } from 'lucide-react';
import { soundFX } from '../utils/audioEffects';

interface ExecutiveTask {
  id: string;
  text: string;
  completed: boolean;
  priority: 'HIGH' | 'NORMAL' | 'URGENT';
  timestamp: string;
}

interface ExecutiveTasksPadProps {
  onSendDirective: (text: string) => void;
}

export const ExecutiveTasksPad: React.FC<ExecutiveTasksPadProps> = ({ onSendDirective }) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'scratchpad'>('tasks');
  const [tasks, setTasks] = useState<ExecutiveTask[]>(() => {
    try {
      const saved = localStorage.getItem('jerry_executive_tasks');
      return saved ? JSON.parse(saved) : [
        {
          id: '1',
          text: 'Review Q3 Executive Operations Briefing',
          completed: false,
          priority: 'URGENT',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        {
          id: '2',
          text: 'Check Satellite Grid & Neural Ping status',
          completed: true,
          priority: 'NORMAL',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ];
    } catch {
      return [];
    }
  });

  const [newTaskText, setNewTaskText] = useState('');
  const [taskPriority, setTaskPriority] = useState<'HIGH' | 'NORMAL' | 'URGENT'>('NORMAL');
  const [notes, setNotes] = useState<string>(() => {
    try {
      return localStorage.getItem('jerry_executive_notes') || 'J.E.R.R.Y. Executive Scratchpad:\n• All neural links operating at nominal baseline.\n• Boss directive: Prioritize high-speed voice responses and camera analysis.';
    } catch {
      return '';
    }
  });

  // Save tasks to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jerry_executive_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks:', e);
    }
  }, [tasks]);

  // Save notes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jerry_executive_notes', notes);
    } catch (e) {
      console.error('Failed to save notes:', e);
    }
  }, [notes]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    soundFX.playBeep();
    const task: ExecutiveTask = {
      id: `task-${Date.now()}`,
      text: newTaskText.trim(),
      completed: false,
      priority: taskPriority,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setTasks((prev) => [task, ...prev]);
    setNewTaskText('');
  };

  const toggleTask = (id: string) => {
    soundFX.playBeep();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    soundFX.playBeep();
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const getPriorityBadge = (p: ExecutiveTask['priority']) => {
    switch (p) {
      case 'URGENT':
        return 'bg-rose-950 text-rose-300 border-rose-500/40';
      case 'HIGH':
        return 'bg-amber-950 text-amber-300 border-amber-500/40';
      default:
        return 'bg-cyan-950 text-cyan-300 border-cyan-500/40';
    }
  };

  return (
    <div className="hud-panel rounded-xl p-3 sm:p-4 border border-cyan-500/30 flex flex-col gap-3">
      {/* Header & Tabs */}
      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-cyan-400 animate-pulse" />
          <h4 className="font-orbitron font-semibold text-xs sm:text-sm text-cyan-200 tracking-wider">
            EXECUTIVE CONTROL & TASKS
          </h4>
        </div>

        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => {
              soundFX.playBeep();
              setActiveTab('tasks');
            }}
            className={`px-2.5 py-1 rounded text-[10px] font-mono-tech transition-all cursor-pointer ${
              activeTab === 'tasks' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Tasks ({tasks.filter((t) => !t.completed).length})
          </button>
          <button
            onClick={() => {
              soundFX.playBeep();
              setActiveTab('scratchpad');
            }}
            className={`px-2.5 py-1 rounded text-[10px] font-mono-tech transition-all cursor-pointer ${
              activeTab === 'scratchpad' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Scratchpad
          </button>
        </div>
      </div>

      {activeTab === 'tasks' ? (
        <div className="flex flex-col gap-3">
          {/* Add Task Form */}
          <form onSubmit={addTask} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add executive directive/task..."
              className="flex-1 min-w-[180px] bg-slate-950 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 font-mono-tech"
            />
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value as any)}
              className="bg-slate-950 border border-cyan-500/30 text-xs font-mono-tech text-cyan-300 rounded-xl px-2 py-2 focus:outline-none cursor-pointer"
            >
              <option value="NORMAL">NORMAL</option>
              <option value="HIGH">HIGH</option>
              <option value="URGENT">URGENT</option>
            </select>
            <button
              type="submit"
              disabled={!newTaskText.trim()}
              className="px-3 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-all cursor-pointer disabled:opacity-40 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          {/* Task List */}
          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 no-scrollbar">
            {tasks.length === 0 ? (
              <p className="text-center font-mono-tech text-xs text-slate-500 py-3">
                No active executive directives logged.
              </p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-2 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                    task.completed
                      ? 'bg-slate-950/40 border-slate-800 opacity-60'
                      : 'bg-slate-900/80 border-cyan-500/20 hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="text-cyan-400 hover:text-cyan-300 cursor-pointer shrink-0"
                    >
                      {task.completed ? <CheckSquare className="w-4 h-4 text-emerald-400" /> : <Square className="w-4 h-4" />}
                    </button>
                    <span
                      className={`text-xs font-mono-tech truncate ${
                        task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                      }`}
                    >
                      {task.text}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono-tech border ${getPriorityBadge(task.priority)}`}>
                      {task.priority}
                    </span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            placeholder="Type executive notes here... auto-saved to local memory."
            className="w-full bg-slate-950 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none rounded-xl p-3 text-xs text-slate-200 font-mono-tech leading-relaxed resize-none"
          />
          <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-500">
            <span>MEM_PERSISTENCE: LOCAL_STORAGE_ACTIVE</span>
            <span className="text-cyan-400/80">Auto-saved</span>
          </div>
        </div>
      )}
    </div>
  );
};
