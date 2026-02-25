import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Activity, 
  MoreVertical, 
  Clock, 
  RefreshCw,
  X,
  Paperclip,
  MessageCircle,
  History,
  LayoutDashboard,
  Megaphone,
  FileCode,
  Moon,
  Sun,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Filter
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('ACTIVE');
  const [data, setData] = useState({ agents: [], tasks: [], logs: [] });
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedAgentDetails, setSelectedAgentDetails] = useState(null);
  const [taskComments, setTaskComments] = useState([]);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);
  const [newTask, setNewTask] = useState({
    title: '',
    agent: 'Rudra',
    status: 'ASSIGNED',
    priority: 'Medium'
  });

  const fetchData = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/dashboard');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
      });
      const result = await res.json();
      if (result.ok) {
        setShowCreateTask(false);
        setNewTask({ title: '', agent: 'Rudra', status: 'ASSIGNED', priority: 'Medium' });
        fetchData(); // Refresh data
      }
    } catch (err) {
      console.error('Failed to create task', err);
    }
  };

  const handleModelChange = async (agentName, newModel) => {
    try {
      const res = await fetch('http://localhost:3000/api/agents/model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: agentName, model: newModel })
      });
      if (res.ok) {
        fetchData(); // Refresh data to show new model in UI
      }
    } catch (err) {
      console.error('Failed to update model', err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await fetch('http://localhost:3000/api/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, status: newStatus })
      });
      if (res.ok) {
        fetchData();
        // Also update selected task to reflect change immediately in modal
        setSelectedTask(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const fetchComments = async (taskId) => {
    try {
      const res = await fetch(`http://localhost:3000/api/tasks/${taskId}/comments`);
      const json = await res.json();
      setTaskComments(json);
    } catch (err) {
      console.error('Failed to fetch comments', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const res = await fetch(`http://localhost:3000/api/tasks/${taskId}`, { method: 'DELETE' });
      if (res.ok) {
        setSelectedTask(null);
        setConfirmDelete(null);
        fetchData();
      }
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  const getFilteredTasks = (status) => {
    return data.tasks.filter(t => {
      const matchStatus = t.status.toUpperCase() === status;
      const matchPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
      return matchStatus && matchPriority;
    });
  };

  const handleAgentSelect = async (agent) => {
    setSelectedAgent(agent);
    setSelectedAgentDetails(null); // Clear previous details
    try {
        const res = await fetch(`http://localhost:3000/api/agents/${agent.name.toLowerCase()}/identity`);
        if (res.ok) {
            const details = await res.json();
            setSelectedAgentDetails(details);
        } else {
            console.error('Failed to fetch agent identity', res.statusText);
        }
    } catch (err) {
        console.error('Failed to fetch agent identity', err);
    }
  };

  useEffect(() => {
    if (selectedTask) {
      fetchComments(selectedTask.id);
    }
  }, [selectedTask]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="h-screen w-full flex items-center justify-center bg-[#F0F2F5]">
      <RefreshCw className="animate-spin text-[#0064E0]" size={32} />
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F0F2F5] dark:bg-black text-[#1C1E21] dark:text-gray-100 font-mission overflow-hidden selection:bg-blue-100 transition-colors">
      
      {/* Sidebar: AGENTS */}
      <aside className="w-36 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-colors">
        <div className="p-5 flex items-center gap-2">
          <div className="w-1 h-1 rounded-full bg-gold" />
          <h2 className="font-bold text-[11px] tracking-[0.2em] text-secondary dark:text-gray-400 uppercase">Agents</h2>
          <span className="ml-auto text-[10px] font-bold text-gray-300 dark:text-gray-600">{data.agents.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5">
          {data.agents.map((agent) => (
            <div 
              key={agent.name} 
              onClick={() => handleAgentSelect(agent)}
              className={`p-2 rounded-lg cursor-pointer flex flex-col items-center gap-1 transition-all group ${selectedAgent?.name === agent.name ? 'bg-gray-100 dark:bg-gray-800' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg grayscale group-hover:grayscale-0 transition-all border border-gray-100 dark:border-gray-700">
                  {agent.name === 'Friday' ? '🛠️' : 
                   agent.name === 'Rudra' ? '🔱' : 
                   agent.name === 'Vision' ? '👁️' : '🤖'}
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900 ${agent.status === 'Working' ? 'bg-green-500 shadow-[0_0_4px_rgba(34,197,94,0.8)]' : 'bg-gray-300'}`} />
              </div>
              <p className="text-[11px] font-bold truncate leading-none text-center w-full">{agent.name}</p>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="h-20 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 flex items-center gap-10 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-gold" />
            <h1 className="font-black text-[14px] tracking-[0.15em] text-primary dark:text-white uppercase">Mission Control</h1>
          </div>
          
          <div className="flex gap-14">
            <div className="flex flex-col">
              <span className="text-[24px] font-bold leading-none tracking-tight">{data.agents.length}</span>
              <span className="text-[9px] text-secondary dark:text-gray-400 font-bold uppercase tracking-[0.1em] mt-1">Agents Active</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[24px] font-bold leading-none tracking-tight">{data.tasks.filter(t => t.status.toUpperCase() !== 'DONE' && t.status.toUpperCase() !== 'GANESH').length}</span>
              <span className="text-[9px] text-secondary dark:text-gray-400 font-bold uppercase tracking-[0.1em] mt-1">Tasks in Queue</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[24px] font-bold leading-none tracking-tight text-red-500">{data.tasks.filter(t => t.priority === 'High' && t.status.toUpperCase() !== 'DONE').length}</span>
              <span className="text-[9px] text-secondary dark:text-gray-400 font-bold uppercase tracking-[0.1em] mt-1">High Priority</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[24px] font-bold leading-none tracking-tight text-green-500">{data.tasks.filter(t => t.status.toUpperCase() === 'DONE').length}</span>
              <span className="text-[9px] text-secondary dark:text-gray-400 font-bold uppercase tracking-[0.1em] mt-1">Completed</span>
            </div>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-2 ml-4">
            <Filter size={14} className="text-secondary dark:text-gray-400" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border-none rounded-lg text-[10px] font-black tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-300"
            >
              <option value="ALL">All Priority</option>
              <option value="High">🔴 High</option>
              <option value="Medium">🟡 Medium</option>
              <option value="Low">🟢 Low</option>
            </select>
          </div>

          <div className="flex gap-1 ml-auto bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center justify-center w-10 h-10 rounded-lg text-secondary hover:text-primary dark:text-gray-400 dark:hover:text-white transition-all"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {[
              { id: 'ACTIVE', icon: LayoutDashboard },
              { id: 'CHAT', icon: MessageCircle },
              { id: 'BROADCAST', icon: Megaphone },
              { id: 'DOCS', icon: FileCode }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => {
                  if (tab.id === 'BROADCAST') {
                    setShowCreateTask(true);
                  } else if (tab.id === 'DOCS') {
                    window.open('/docs', '_blank');
                  } else {
                    setActiveTab(tab.id);
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black tracking-widest transition-all ${
                  activeTab === tab.id ? 'bg-white text-primary shadow-sm' : 'text-secondary hover:text-primary'
                }`}
              >
                <tab.icon size={14} />
                {tab.id}
              </button>
            ))}
          </div>
        </header>

        {/* Kanban Board */}
        <div className="flex-1 overflow-x-auto p-8 flex gap-8 bg-[#F8F9FA] dark:bg-black transition-colors">
          {['ASSIGNED', 'IN PROGRESS', 'REVIEW', 'GANESH', 'DONE'].map(status => (
            <div key={status} className="flex-shrink-0 w-[300px] flex flex-col gap-5">
              <div className="flex items-center gap-2 px-1">
                <div className={`w-2 h-2 rounded-full ${
                  status === 'ASSIGNED' ? 'bg-yellow-400' : 
                  status === 'IN PROGRESS' ? 'bg-blue-500' : 
                  status === 'REVIEW' ? 'bg-orange-400' : 
                  status === 'GANESH' ? 'bg-gold' : // New status color
                  'bg-green-status'
                }`} />
                <h3 className="text-[10px] font-black tracking-[0.25em] text-secondary dark:text-gray-400 uppercase">{status}</h3>
                <span className="text-[10px] font-bold text-gray-300 dark:text-gray-600 ml-auto">
                  {getFilteredTasks(status).length}
                </span>
              </div>
              
              <div className="flex-1 space-y-4">
                {getFilteredTasks(status)
                  .map(task => (
                    <div 
                      key={task.id} 
                      onClick={() => setSelectedTask(task)}
                      className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-all cursor-pointer group active:scale-[0.98]"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black text-secondary dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded tracking-widest uppercase">{task.id}</span>
                          <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            task.priority === 'High' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                            task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                          }`}>{task.priority}</span>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 group-hover:bg-blue-400 transition-colors" />
                      </div>
                      <h4 className="text-[14px] font-bold leading-[1.4] text-primary dark:text-gray-100 mb-5">{task.title}</h4>
                      <div className="flex items-center gap-2 border-t border-gray-50 dark:border-gray-800 pt-4">
                        <div className="w-6 h-6 rounded-full bg-gray-900 dark:bg-gray-700 flex items-center justify-center text-[9px] font-bold text-white uppercase ring-4 ring-white dark:ring-gray-900">
                          {task.agent[0]}
                        </div>
                        <span className="text-[10px] font-bold text-secondary dark:text-gray-400">{task.agent}</span>
                        <div className="ml-auto flex items-center gap-1 text-[9px] font-bold text-gray-300 dark:text-gray-600 italic">
                          <Clock size={10} />
                          {task.time}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* MODAL: TASK DETAIL */}
        {selectedTask && (
          <div className="absolute inset-0 z-50 flex justify-end bg-black/5 dark:bg-black/40 backdrop-blur-sm">
            <div className="w-[500px] bg-white dark:bg-gray-900 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l dark:border-gray-800">
              <div className="p-6 border-b dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span className="text-[10px] font-black tracking-widest text-secondary dark:text-gray-400 uppercase">Task Detail</span>
                </div>
                <button onClick={() => setSelectedTask(null)} className="text-secondary hover:text-primary dark:text-gray-400 dark:hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8">
                <h2 className="text-2xl font-black tracking-tight mb-4 dark:text-white">{selectedTask.title}</h2>
                <div className="flex gap-4 mb-8">
                  <div className="flex-1">
                    <label className="block text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">Status</label>
                    <select 
                      value={selectedTask.status.toUpperCase()}
                      onChange={(e) => handleStatusChange(selectedTask.id, e.target.value)}
                      className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border-none rounded-lg text-[10px] font-black tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-300"
                    >
                      {['ASSIGNED', 'IN PROGRESS', 'REVIEW', 'GANESH', 'DONE'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">Priority</label>
                    <span className={`inline-block px-3 py-2 rounded-lg text-[10px] font-black tracking-widest uppercase ${
                      selectedTask.priority === 'High' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                      selectedTask.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                    }`}>{selectedTask.priority}</span>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">&nbsp;</label>
                    {confirmDelete === selectedTask.id ? (
                      <div className="flex gap-1">
                        <button onClick={() => handleDeleteTask(selectedTask.id)} className="px-3 py-2 bg-red-500 text-white rounded-lg text-[10px] font-black tracking-widest hover:bg-red-600 transition-colors">
                          CONFIRM
                        </button>
                        <button onClick={() => setConfirmDelete(null)} className="px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-[10px] font-black tracking-widest hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors dark:text-gray-300">
                          CANCEL
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => setConfirmDelete(selectedTask.id)} className="px-3 py-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
                
                <section className="mb-10">
                  <h3 className="text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-4">Description</h3>
                  <p className="text-sm text-secondary dark:text-gray-400 leading-relaxed whitespace-pre-wrap">
                    {selectedTask.description || `Detailed analysis and execution plan for ${selectedTask.title}. This involves multi-agent coordination and systematic verification.`}
                  </p>
                </section>

                <section className="mb-10">
                  <h3 className="text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-4">Assignee</h3>
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 w-fit">
                    <div className="w-10 h-10 rounded-full bg-black dark:bg-gray-700 flex items-center justify-center text-white font-bold">
                      {selectedTask.agent[0]}
                    </div>
                    <div>
                      <p className="text-[13px] font-bold dark:text-gray-200">{selectedTask.agent}</p>
                      <p className="text-[10px] text-secondary dark:text-gray-400">Assigned Specialist</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-4 flex items-center gap-2">
                    <MessageCircle size={12} /> Comments ({taskComments.length})
                  </h3>
                  <div className="space-y-4">
                    {taskComments.length > 0 ? (
                      taskComments.map((c) => (
                        <div key={c.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[11px] font-black dark:text-gray-300">{c.agent_name}</span>
                            <span className="text-[9px] font-bold text-gray-300 dark:text-gray-600">{c.timestamp}</span>
                          </div>
                          <p className="text-[12px] text-secondary dark:text-gray-400 whitespace-pre-wrap">{c.comment}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-gray-300 dark:text-gray-600 italic">No comments yet.</p>
                    )}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: AGENT PROFILE */}
        {selectedAgent && (
          <div className="absolute inset-0 z-50 flex justify-center items-center bg-black/20 dark:bg-black/60 backdrop-blur-md">
            <div className="w-[450px] bg-white dark:bg-gray-900 rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border dark:border-gray-800">
              <div className="p-6 border-b dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                  <span className="text-[10px] font-black tracking-widest text-secondary dark:text-gray-400 uppercase">Agent Profile</span>
                </div>
                <button onClick={() => setSelectedAgent(null)} className="text-secondary hover:text-primary dark:text-gray-400 dark:hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-10 text-center">
                <div className="w-24 h-24 rounded-[32px] bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 mx-auto flex items-center justify-center text-4xl mb-6 shadow-sm">
                  {selectedAgent.name === 'Friday' ? '🛠️' : 
                   selectedAgent.name === 'Rudra' ? '🔱' : 
                   selectedAgent.name === 'Vision' ? '👁️' : '🤖'}
                </div>
                <h2 className="text-2xl font-black tracking-tight dark:text-white">{selectedAgentDetails?.name || selectedAgent.name}</h2>
                <p className="text-secondary dark:text-gray-400 font-bold text-sm mb-2">{selectedAgentDetails?.role || selectedAgent.role}</p>
                {selectedAgentDetails?.specialization && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Specialization: {selectedAgentDetails.specialization}</p>
                )}
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 dark:bg-green-900/20 text-green-status rounded-full text-[10px] font-black tracking-widest uppercase mb-8">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-status animate-pulse" />
                  {selectedAgent.status}
                </div>

                {/* Model Selection - available for all agents */}
                <div className="mb-8 text-left">
                  <label className="block text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">
                    {selectedAgent.name === 'Rudra' ? 'Primary Model' : 'Sub-Agent Model'}
                  </label>
                  <select 
                    value={selectedAgent.model || 'copilot/gpt-4.1'}
                    onChange={(e) => handleModelChange(selectedAgent.name, e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white dark:bg-gray-900 dark:text-gray-300 font-bold"
                  >
                    <optgroup label="Copilot (Local Proxy)">
                      <option value="copilot/gpt-4.1">GPT 4.1</option>
                      <option value="opus">Claude Opus 4.6</option>
                      <option value="copilot/claude-sonnet-4.6">Claude Sonnet 4.6</option>
                    </optgroup>
                    <optgroup label="Google Antigravity">
                      <option value="sonnet">Sonnet (Claude 4.6)</option>
                      <option value="sonnet-think">Sonnet Thinking</option>
                      <option value="gemini-flash">Gemini 3 Flash</option>
                      <option value="gemini-low">Gemini 3 Pro Low</option>
                    </optgroup>
                    <optgroup label="Gemini CLI">
                      <option value="gemini-2.5">Gemini 2.5 Flash</option>
                    </optgroup>
                    <optgroup label="Free / Pool">
                      <option value="kimi">Kimi K2.5</option>
                      <option value="Kimi-Pool">Kimi Pool (Multi-Key)</option>
                      <option value="Gemini-Pool">Gemini Pool (60 RPM)</option>
                      <option value="GLM">GLM 4.7</option>
                    </optgroup>
                  </select>
                  {selectedAgent.name !== 'Rudra' && (
                    <p className="text-[9px] text-gray-400 dark:text-gray-600 mt-2 italic">
                      Model used when Rudra spawns this agent via sessions_spawn
                    </p>
                  )}
                </div>

                {selectedAgentDetails?.responsibilities && selectedAgentDetails.responsibilities.length > 0 && (
                  <div className="mb-8 text-left">
                    <h3 className="text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">Responsibilities</h3>
                    <ul className="text-sm text-secondary dark:text-gray-400 list-disc list-inside space-y-1">
                      {selectedAgentDetails.responsibilities.map((r, i) => <li key={i}>{r.replace('-','').trim()}</li>)}
                    </ul>
                  </div>
                )}

                {selectedAgentDetails?.myapproach && selectedAgentDetails.myapproach.length > 0 && (
                  <div className="mb-8 text-left">
                    <h3 className="text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">My Approach</h3>
                    <ul className="text-sm text-secondary dark:text-gray-400 list-decimal list-inside space-y-1">
                      {selectedAgentDetails.myapproach.map((a, i) => <li key={i}>{a.replace('-','').trim()}</li>)}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1 border-t border-b border-gray-100 dark:border-gray-800 py-6 mb-8 text-left">
                  <button className="flex flex-col items-center gap-2 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 text-gold shadow-sm">
                    <Activity size={18} />
                    <span className="text-[10px] font-black tracking-widest uppercase">Attention</span>
                  </button>
                  <button className="flex flex-col items-center gap-2 py-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-secondary dark:text-gray-400">
                    <History size={18} />
                    <span className="text-[10px] font-black tracking-widest uppercase">Timeline</span>
                  </button>
                  <button className="flex flex-col items-center gap-2 py-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-secondary dark:text-gray-400">
                    <MessageCircle size={18} />
                    <span className="text-[10px] font-black tracking-widest uppercase">Messages</span>
                  </button>
                </div>

                <p className="text-[12px] text-secondary dark:text-gray-400 leading-relaxed text-left px-4 italic">
                  "Specialized in high-precision business operations and strategic oversight. Currently coordinating {data.tasks.filter(t => t.agent === selectedAgent.name).length} missions."
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: CREATE TASK */}
        {showCreateTask && (
          <div className="absolute inset-0 z-50 flex justify-center items-center bg-black/20 dark:bg-black/60 backdrop-blur-md">
            <div className="w-[500px] bg-white dark:bg-gray-900 rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border dark:border-gray-800">
              <div className="p-6 border-b dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span className="text-[10px] font-black tracking-widest text-secondary dark:text-gray-400 uppercase">Create New Task</span>
                </div>
                <button onClick={() => setShowCreateTask(false)} className="text-secondary hover:text-primary dark:text-gray-400 dark:hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreateTask} className="p-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">Task Title</label>
                    <textarea
                      required
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none bg-white dark:bg-gray-900 dark:text-gray-100"
                      placeholder="Describe the task..."
                      rows="4"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">Assign To</label>
                      <select
                        value={newTask.agent}
                        onChange={(e) => setNewTask({ ...newTask, agent: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white dark:bg-gray-900 dark:text-gray-300 font-bold"
                      >
                        {data.agents.map(a => (
                          <option key={a.name} value={a.name}>{a.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black tracking-widest text-gray-300 dark:text-gray-600 uppercase mb-2">Priority</label>
                      <select
                        value={newTask.priority}
                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white dark:bg-gray-900 dark:text-gray-300 font-bold"
                      >
                        <option value="High">🔴 High</option>
                        <option value="Medium">🟡 Medium</option>
                        <option value="Low">🟢 Low</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowCreateTask(false)}
                    className="flex-1 px-6 py-3 rounded-xl border border-gray-200 dark:border-gray-800 text-secondary dark:text-gray-400 font-bold text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 rounded-xl bg-blue-500 text-white font-bold text-sm hover:bg-blue-600 transition-colors"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Activity Feed: LIVE */}
      <aside className="w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex flex-col shadow-2xl transition-colors">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
          <Activity size={18} className="text-[#0064E0] animate-pulse" />
          <h2 className="font-black text-[12px] tracking-[0.2em] text-primary dark:text-white uppercase italic">Live</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {data.logs.map((log, i) => (
            <div key={i} className="flex gap-4 relative">
              {i !== data.logs.length - 1 && <div className="absolute left-[7.5px] top-6 bottom-[-32px] w-px bg-gray-100 dark:bg-gray-800" />}
              <div className="w-[16px] h-[16px] rounded-full bg-white dark:bg-gray-900 border-2 border-[#0064E0] mt-1 z-10 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[#0064E0]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-black text-primary dark:text-white uppercase tracking-tighter">{log.agent}</span>
                  <span className="text-[9px] font-bold text-gray-300 dark:text-gray-600 italic">{log.time}</span>
                </div>
                <div className="bg-[#F8F9FA] dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                  <p className="text-[12px] text-secondary dark:text-gray-400 leading-snug font-medium">
                    {log.action}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
