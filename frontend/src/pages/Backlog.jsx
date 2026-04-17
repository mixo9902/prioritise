import React, { useState, useEffect, useRef } from 'react';
import backlogService from '../services/backlogService';
import { Search, Plus, X, Check, Filter, ChevronRight } from 'lucide-react';

const BacklogPage = () => {
  const [backlogs, setBacklogs] = useState([]);
  const [selectedBacklog, setSelectedBacklog] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFrameworkFilter, setActiveFrameworkFilter] = useState('All Frameworks');
  const filterRef = useRef(null);

  const frameworksList = ['All Frameworks', 'None', 'RICE', 'ICE', 'MoSCoW', 'Kano', 'Eisenhower'];

  const [isBacklogModalOpen, setIsBacklogModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isFrameworkModalOpen, setIsFrameworkModalOpen] = useState(false);

  const [activeTask, setActiveTask] = useState(null);
  const [newBacklog, setNewBacklog] = useState({ name: '' });
  const [newTask, setNewTask] = useState({ title: '', description: '' });

  useEffect(() => {
    fetchInitialData();
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) setIsFilterOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const data = await backlogService.getBacklogs();
      setBacklogs(data);
      if (data.length > 0) handleSelectBacklog(data[0]);
    } catch (err) {
      console.error("Failed to fetch backlogs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBacklog = async (backlog) => {
    setSelectedBacklog(backlog);
    try {
      const data = await backlogService.getTasksByBacklogId(backlog.id);
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));

    let matchesFramework = true;
    if (activeFrameworkFilter === 'None') {
      matchesFramework = !task.use_rice && !task.use_ice && !task.use_kano && !task.use_moscow && !task.use_eisenhower;
    } else if (activeFrameworkFilter !== 'All Frameworks') {
      const key = `use_${activeFrameworkFilter.toLowerCase()}`;
      matchesFramework = task[key] === true;
    }

    return matchesSearch && matchesFramework;
  });

  const handleCreateBacklog = async (e) => {
    e.preventDefault();
    try {
      const data = await backlogService.createBacklog(newBacklog.name);
      setBacklogs([...backlogs, data]);
      setIsBacklogModalOpen(false);
      setNewBacklog({ name: '' });
      handleSelectBacklog(data);
    } catch (err) { console.error(err); }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const data = await backlogService.createTask(newTask.title, newTask.description, selectedBacklog.id);
      setTasks([...tasks, data]);
      setIsTaskModalOpen(false);
      setNewTask({ title: '', description: '' });
    } catch (err) { console.error(err); }
  };

  const toggleFramework = async (taskId, frameworkKey) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      const newValue = !task[frameworkKey];

      const data = await backlogService.updateTask(taskId, { [frameworkKey]: newValue });

      const updatedTasks = tasks.map(t => t.id === taskId ? data : t);
      setTasks(updatedTasks);
      setActiveTask(data);
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  const renderFrameworkBadges = (task) => {
    const activeMethods = [];
    if (task.use_rice) activeMethods.push({ label: 'RICE', color: 'text-[#CC5F44] border-[#CC5F44]/40 bg-[#CC5F44]/10', score: task.rice_score });
    if (task.use_ice) activeMethods.push({ label: 'ICE', color: 'text-yellow-500 border-yellow-500/40 bg-yellow-500/10', score: task.ice_score });
    if (task.use_kano) activeMethods.push({ label: 'KANO', color: 'text-blue-400 border-blue-400/40 bg-blue-400/10', score: task.kano_priority });
    if (task.use_moscow) activeMethods.push({ label: 'MOSCOW', color: 'text-purple-500 border-purple-500/40 bg-purple-500/10', score: task.moscow_priority });
    if (task.use_eisenhower) activeMethods.push({ label: 'EISENHOWER', color: 'text-green-500 border-green-500/40 bg-green-500/10', score: task.eisenhower_quadrant });

    return activeMethods.length > 0 ? (
      <div className="flex flex-wrap gap-1.5">
        {activeMethods.map((m, idx) => (
          <span key={idx} className={`text-[9px] font-black px-2 py-0.5 border ${m.color}`}>
            {m.label} {m.score !== null && m.score !== undefined ? `(${m.score})` : ''}
          </span>
        ))}
      </div>
    ) : <span className="text-zinc-800 text-[9px] font-black uppercase tracking-widest">None</span>;
  };

  if (loading) return <div className="h-screen bg-[#0D0D0D] flex items-center justify-center text-[#CC5F44] font-bold italic uppercase tracking-tighter">Loading System...</div>;

  return (
    <div className="p-10 bg-[#0D0D0D] min-h-screen text-white font-sans">
      <header className="mb-10 flex justify-between items-end">
        <div>
            <h1 className="text-3xl font-black italic tracking-tighter uppercase">Prioritise</h1>
            <p className="text-zinc-600 text-[10px] uppercase tracking-[0.3em] mt-1">Backlog Management System</p>
        </div>
        <div className="text-right">
            <p className="text-zinc-800 text-[10px] font-black uppercase tracking-widest">Selected Backlog</p>
            <p className="text-[#CC5F44] text-sm font-bold italic">{selectedBacklog?.name || 'None'}</p>
        </div>
      </header>

      <section className="mb-12">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-700 mb-5">Select Backlog</h3>
        <div className="flex flex-wrap gap-4">
          {backlogs.map(b => (
            <button
              key={b.id}
              onClick={() => handleSelectBacklog(b)}
              className={`w-48 h-24 p-6 text-left border transition-all relative group ${
                selectedBacklog?.id === b.id ? 'border-[#CC5F44] bg-[#CC5F44]/5' : 'border-zinc-800 bg-[#111] hover:border-zinc-700'
              }`}
            >
              <p className="font-bold text-sm truncate mb-1 uppercase tracking-tight">{b.name}</p>
              <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">{selectedBacklog?.id === b.id ? tasks.length : '-'} tasks</p>
            </button>
          ))}
          <button onClick={() => setIsBacklogModalOpen(true)} className="w-48 h-24 border border-dashed border-zinc-800 flex items-center justify-center text-zinc-600 text-[11px] font-bold uppercase tracking-widest hover:border-[#CC5F44] hover:text-[#CC5F44] transition-all">
            + Create New
          </button>
        </div>
      </section>

      <div className="bg-[#141414] border border-zinc-800">
        <div className="p-5 border-b border-zinc-800 flex justify-between items-center bg-[#181818]">
          <div className="flex gap-4 items-center">
            <div className="relative w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700" size={14} />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#0D0D0D] border border-zinc-800 rounded-sm px-10 py-2.5 text-xs w-full focus:outline-none focus:border-zinc-600 transition-all text-zinc-300"
                placeholder="Search tasks..."
              />
            </div>

            <div className="relative" ref={filterRef}>
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center gap-3 px-4 py-2.5 bg-[#0D0D0D] border border-zinc-800 text-zinc-500 text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all min-w-[180px] justify-between"
              >
                <div className="flex items-center gap-2">
                  <Filter size={12} /> {activeFrameworkFilter}
                </div>
                <ChevronRight size={12} className={`transition-transform ${isFilterOpen ? 'rotate-90 text-[#CC5F44]' : ''}`} />
              </button>

              {isFilterOpen && (
                <div className="absolute top-full left-0 mt-2 w-full bg-[#111] border border-zinc-800 z-50 shadow-2xl">
                  {frameworksList.map(f => (
                    <button
                      key={f}
                      onClick={() => { setActiveFrameworkFilter(f); setIsFilterOpen(false); }}
                      className={`w-full flex justify-between items-center px-4 py-3 text-[10px] font-black uppercase tracking-widest transition-colors hover:bg-zinc-800/50 ${
                        activeFrameworkFilter === f ? 'bg-[#CC5F44] text-white' : 'text-zinc-500'
                      }`}
                    >
                      {f} {activeFrameworkFilter === f && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button onClick={() => setIsTaskModalOpen(true)} className="bg-[#22C55E] hover:bg-[#1ea34d] text-black font-black py-2.5 px-6 text-[11px] flex items-center gap-2 uppercase tracking-tighter transition-all active:scale-95">
            <Plus size={14} strokeWidth={4} /> Create Task
          </button>
        </div>

        <table className="w-full text-left">
          <thead className="bg-[#1A1A1A] text-zinc-600 text-[9px] uppercase tracking-[0.2em] border-b border-zinc-800">
            <tr>
              <th className="px-8 py-5 font-bold">Task Details</th>
              <th className="px-8 py-5 font-bold">Applied Methods (Score)</th>
              <th className="px-8 py-5 font-bold">Created</th>
              <th className="px-8 py-5 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {filteredTasks.length > 0 ? filteredTasks.map(task => (
              <tr key={task.id} className="hover:bg-white/[0.01] transition-colors group">
                <td className="px-8 py-6">
                  <p className="font-bold text-sm text-zinc-200 group-hover:text-white">{task.title}</p>
                  <p className="text-[11px] text-zinc-600 mt-1 line-clamp-1 max-w-sm">{task.description || '—'}</p>
                </td>
                <td className="px-8 py-6">{renderFrameworkBadges(task)}</td>
                <td className="px-8 py-6 text-zinc-600 text-[11px] font-bold">
                  {new Date(task.created_at).toLocaleDateString()}
                </td>
                <td className="px-8 py-6 text-right">
                  <button
                    onClick={() => { setActiveTask(task); setIsFrameworkModalOpen(true); }}
                    className="bg-zinc-900 border border-zinc-800 text-zinc-500 px-5 py-2 text-[10px] font-black hover:border-[#CC5F44] hover:text-[#CC5F44] transition-all uppercase tracking-widest"
                  >
                    Manage Frameworks
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="4" className="px-8 py-20 text-center text-zinc-700 text-[10px] uppercase font-bold tracking-widest">
                  No tasks found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isBacklogModalOpen && (
        <Modal title="Create Backlog" desc="Define a new project bucket" onClose={() => setIsBacklogModalOpen(false)}>
          <form onSubmit={handleCreateBacklog} className="space-y-6">
            <Input label="Name" value={newBacklog.name} onChange={(v) => setNewBacklog({name: v})} placeholder="e.g. Q4 Roadmap" />
            <button type="submit" className="w-full bg-[#CC5F44] text-white py-4 font-black uppercase text-[11px] tracking-[0.2em] hover:bg-[#b8543b] transition-all">
              Create
            </button>
          </form>
        </Modal>
      )}

      {isTaskModalOpen && (
        <Modal title="Add Task" desc={`Adding to ${selectedBacklog?.name}`} onClose={() => setIsTaskModalOpen(false)}>
          <form onSubmit={handleCreateTask} className="space-y-6">
            <Input label="Title" value={newTask.title} onChange={(v) => setNewTask({...newTask, title: v})} placeholder="Task name..." />
            <Textarea label="Description" value={newTask.description} onChange={(v) => setNewTask({...newTask, description: v})} />
            <button type="submit" className="w-full bg-[#CC5F44] text-white py-4 font-black uppercase text-[11px] tracking-[0.2em] transition-all">
              Confirm
            </button>
          </form>
        </Modal>
      )}

      {isFrameworkModalOpen && (
        <Modal title="Frameworks" desc="Enable/Disable prioritization methods" onClose={() => setIsFrameworkModalOpen(false)} wide>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <FrameworkCard title="RICE" desc="Reach, Impact, Confidence, Effort" active={activeTask?.use_rice} onClick={() => toggleFramework(activeTask.id, 'use_rice')} />
            <FrameworkCard title="ICE" desc="Impact, Confidence, Ease" active={activeTask?.use_ice} onClick={() => toggleFramework(activeTask.id, 'use_ice')} />
            <FrameworkCard title="MoSCoW" desc="Must, Should, Could, Won't" active={activeTask?.use_moscow} onClick={() => toggleFramework(activeTask.id, 'use_moscow')} />
            <FrameworkCard title="Kano" desc="Customer satisfaction model" active={activeTask?.use_kano} onClick={() => toggleFramework(activeTask.id, 'use_kano')} />
          </div>
          <div className="border-t border-zinc-900 pt-6">
            <FrameworkCard title="Eisenhower Matrix" desc="Urgent / Important split" full active={activeTask?.use_eisenhower} onClick={() => toggleFramework(activeTask.id, 'use_eisenhower')} />
          </div>
        </Modal>
      )}
    </div>
  );
};

const Modal = ({ title, desc, children, onClose, wide }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4">
    <div className={`bg-[#0F0F0F] border border-zinc-800 p-12 relative shadow-2xl ${wide ? 'max-w-3xl w-full' : 'max-w-md w-full'}`}>
      <button onClick={onClose} className="absolute top-8 right-8 text-zinc-700 hover:text-white transition-colors"><X size={20} /></button>
      <h2 className="text-2xl font-black mb-2 text-center uppercase tracking-tighter italic">{title}</h2>
      <p className="text-zinc-600 text-[10px] mb-10 text-center uppercase tracking-[0.3em] font-bold">{desc}</p>
      {children}
    </div>
  </div>
);

const Input = ({ label, value, onChange, placeholder }) => (
  <div>
    <label className="block text-[10px] font-black text-zinc-700 uppercase tracking-widest mb-3">{label}</label>
    <input required value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-[#080808] border border-zinc-800 p-4 text-sm text-zinc-300 focus:outline-none focus:border-[#CC5F44] border-l-4 border-l-[#CC5F44] transition-all" />
  </div>
);

const Textarea = ({ label, value, onChange }) => (
  <div>
    <label className="block text-[10px] font-black text-zinc-700 uppercase tracking-widest mb-3">{label}</label>
    <textarea rows="3" value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-[#080808] border border-zinc-800 p-4 text-sm text-zinc-300 focus:outline-none focus:border-[#CC5F44] border-l-4 border-l-[#CC5F44] resize-none transition-all" />
  </div>
);

const FrameworkCard = ({ title, desc, active, full, onClick }) => (
  <div onClick={onClick} className={`p-8 border transition-all cursor-pointer group relative flex justify-between items-center ${active ? 'border-[#CC5F44] bg-[#CC5F44]/5' : 'border-zinc-900 bg-[#141414] hover:border-zinc-800'} ${full ? 'col-span-2' : ''}`}>
    <div>
      <h4 className={`font-black text-sm uppercase italic ${active ? 'text-[#CC5F44]' : 'text-zinc-500 group-hover:text-zinc-300'}`}>{title}</h4>
      <p className="text-[10px] text-zinc-700 mt-1 uppercase font-bold tracking-tight">{desc}</p>
    </div>
    {active && <Check size={18} strokeWidth={4} className="text-[#CC5F44]" />}
  </div>
);

export default BacklogPage;