import React, { useState, useEffect, useRef } from 'react';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { 
  LayoutDashboard, 
  Upload, 
  Briefcase, 
  FileText, 
  Plus, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  Camera,
  X,
  Download,
  Filter,
  UserCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDropzone } from 'react-dropzone';
import { format } from 'date-fns';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { processReceipt } from './services/geminiService';
import type { Project, User, Expense, Category } from './types';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CATEGORIES: Category[] = ['Transportation', 'Dining', 'PR Gift', 'Printing', 'Venue Rent', 'Misc'];
const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#6b7280'];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload' | 'projects' | 'reports'>('dashboard');
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pRes, uRes, eRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/users'),
        fetch('/api/expenses')
      ]);
      const pData = await pRes.json();
      const uData = await uRes.json();
      const eData = await eRes.json();
      
      if (Array.isArray(pData)) setProjects(pData);
      if (Array.isArray(uData)) {
        setUsers(uData);
        if (uData.length > 0 && !currentUser) {
          setCurrentUser(uData[0]);
        }
      }
      if (Array.isArray(eData)) setExpenses(eData);
      
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col">
        <div className="p-6 border-bottom border-[#E5E7EB]">
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-[#10b981] rounded-lg flex items-center justify-center text-white">
              <FileText size={18} />
            </div>
            PR-Expense <span className="text-[#10b981]">Pro</span>
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={<Upload size={20} />} 
            label="Upload Receipt" 
            active={activeTab === 'upload'} 
            onClick={() => setActiveTab('upload')} 
          />
          <SidebarItem 
            icon={<Briefcase size={20} />} 
            label="Projects" 
            active={activeTab === 'projects'} 
            onClick={() => setActiveTab('projects')} 
          />
          <SidebarItem 
            icon={<FileText size={20} />} 
            label="Reports" 
            active={activeTab === 'reports'} 
            onClick={() => setActiveTab('reports')} 
          />
        </nav>

        <div className="p-4 border-t border-[#E5E7EB]">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-[#F3F4F6]">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-[#E5E7EB]">
              <UserCircle className="text-[#6B7280]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{currentUser?.name}</p>
              <p className="text-xs text-[#6B7280] capitalize">{currentUser?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg font-semibold capitalize">{activeTab}</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={16} />
              <input 
                type="text" 
                placeholder="Search expenses..." 
                className="pl-10 pr-4 py-2 bg-[#F3F4F6] border-none rounded-full text-sm focus:ring-2 focus:ring-[#10b981] outline-none w-64"
              />
            </div>
            <button 
              onClick={() => setActiveTab('upload')}
              className="bg-[#10b981] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#059669] transition-colors flex items-center gap-2"
            >
              <Plus size={16} /> New Expense
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <DashboardView expenses={expenses} projects={projects} />
            )}
            {activeTab === 'upload' && (
              <UploadView 
                projects={projects} 
                users={users} 
                currentUser={currentUser}
                onSuccess={() => {
                  fetchData();
                  setActiveTab('dashboard');
                }} 
              />
            )}
            {activeTab === 'projects' && (
              <ProjectsView projects={projects} onUpdate={fetchData} />
            )}
            {activeTab === 'reports' && (
              <ReportsView expenses={expenses} projects={projects} />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
        active 
          ? "bg-[#10b981]/10 text-[#10b981]" 
          : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#1A1A1A]"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

// --- Views ---

function DashboardView({ expenses, projects }: { expenses: Expense[], projects: Project[] }) {
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const pendingCount = expenses.filter(e => e.status === 'pending').length;

  const expensesByProject = projects.map(p => ({
    name: p.name,
    amount: expenses.filter(e => e.project_id === p.id).reduce((sum, e) => sum + e.amount, 0)
  })).filter(p => p.amount > 0);

  const expensesByCategory = CATEGORIES.map(c => ({
    name: c,
    value: expenses.filter(e => e.category === c).reduce((sum, e) => sum + e.amount, 0)
  })).filter(c => c.value > 0);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Expenses" value={`$${totalAmount.toLocaleString()}`} icon={<FileText className="text-blue-500" />} />
        <StatCard label="Pending Approval" value={pendingCount.toString()} icon={<AlertCircle className="text-orange-500" />} />
        <StatCard label="Active Projects" value={projects.length.toString()} icon={<Briefcase className="text-emerald-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider mb-6">Expenses by Project</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expensesByProject}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#6B7280' }} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#6B7280' }} />
                <Tooltip 
                  cursor={{ fill: '#F9FAFB' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider mb-6">Expenses by Category</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expensesByCategory}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {expensesByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#E5E7EB] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider">Recent Expenses</h3>
          <button className="text-sm text-[#10b981] font-medium hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F9FAFB] text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Vendor</th>
                <th className="px-6 py-4">Project</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {expenses.slice(0, 5).map((e) => (
                <tr key={e.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="px-6 py-4 text-sm">{e.date}</td>
                  <td className="px-6 py-4 text-sm font-medium">{e.vendor}</td>
                  <td className="px-6 py-4 text-sm text-[#6B7280]">{e.project_name}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full bg-[#F3F4F6] text-xs font-medium text-[#4B5563]">
                      {e.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold">${e.amount.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      {e.status === 'approved' ? (
                        <CheckCircle2 size={14} className="text-emerald-500" />
                      ) : (
                        <AlertCircle size={14} className="text-orange-500" />
                      )}
                      <span className={cn(
                        "text-xs font-medium capitalize",
                        e.status === 'approved' ? "text-emerald-600" : "text-orange-600"
                      )}>
                        {e.status}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#F3F4F6] flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-sm font-medium text-[#6B7280]">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function UploadView({ projects, users, currentUser, onSuccess }: { projects: Project[], users: User[], currentUser: User | null, onSuccess: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState<Partial<Expense>>({
    project_id: projects[0]?.id,
    user_id: currentUser?.id,
    proxy_user_id: currentUser?.id,
    date: format(new Date(), 'yyyy-MM-dd'),
    amount: 0,
    vendor: '',
    tax_id: '',
    category: 'Misc',
    invoice_number: '',
    status: 'pending'
  });

  const onDrop = (acceptedFiles: File[]) => {
    const f = acceptedFiles[0];
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] },
    multiple: false 
  } as any);

  const handleProcess = async () => {
    if (!preview) return;
    setProcessing(true);
    try {
      const result = await processReceipt(preview);
      setFormData(prev => ({
        ...prev,
        ...result,
        project_id: prev.project_id || projects[0]?.id,
        user_id: prev.user_id || currentUser?.id,
      }));
    } catch (error) {
      console.error('Processing error:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          image_url: preview // In a real app, upload to S3/Cloudinary first
        })
      });
      if (response.ok) {
        onSuccess();
      }
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      className="max-w-4xl mx-auto"
    >
      <div className="bg-white rounded-3xl border border-[#E5E7EB] shadow-xl overflow-hidden flex flex-col md:flex-row">
        {/* Left: Upload/Preview */}
        <div className="w-full md:w-1/2 bg-[#F9FAFB] p-8 border-r border-[#E5E7EB]">
          {!preview ? (
            <div 
              {...getRootProps()} 
              className={cn(
                "h-full min-h-[400px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 transition-all cursor-pointer",
                isDragActive ? "border-[#10b981] bg-[#10b981]/5" : "border-[#D1D5DB] hover:border-[#10b981]"
              )}
            >
              <input {...getInputProps()} />
              <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
                <Upload className="text-[#10b981]" />
              </div>
              <p className="text-lg font-semibold">Drop receipt here</p>
              <p className="text-sm text-[#6B7280] mt-2">or click to browse files</p>
              <div className="mt-8 flex gap-4">
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E5E7EB] rounded-full text-sm font-medium hover:bg-gray-50">
                  <Camera size={16} /> Take Photo
                </button>
              </div>
            </div>
          ) : (
            <div className="relative h-full min-h-[400px] rounded-2xl overflow-hidden border border-[#E5E7EB] group">
              <img src={preview} alt="Receipt" className="w-full h-full object-contain bg-black" />
              <button 
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
              >
                <X size={20} />
              </button>
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={handleProcess}
                  disabled={processing}
                  className="bg-white text-[#1A1A1A] px-6 py-3 rounded-full font-semibold shadow-xl hover:scale-105 transition-transform disabled:opacity-50"
                >
                  {processing ? 'Processing...' : 'AI Analyze Receipt'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Form */}
        <div className="w-full md:w-1/2 p-8">
          <h3 className="text-xl font-bold mb-6">Expense Details</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#6B7280] uppercase">Project</label>
                <select 
                  className="w-full p-2.5 bg-[#F3F4F6] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10b981] outline-none"
                  value={formData.project_id}
                  onChange={e => setFormData({ ...formData, project_id: parseInt(e.target.value) })}
                  required
                >
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#6B7280] uppercase">Category</label>
                <select 
                  className="w-full p-2.5 bg-[#F3F4F6] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10b981] outline-none"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                  required
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#6B7280] uppercase">Vendor Name</label>
              <input 
                type="text" 
                className="w-full p-2.5 bg-[#F3F4F6] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10b981] outline-none"
                value={formData.vendor}
                onChange={e => setFormData({ ...formData, vendor: e.target.value })}
                placeholder="e.g. Starbucks"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#6B7280] uppercase">Date</label>
                <input 
                  type="date" 
                  className="w-full p-2.5 bg-[#F3F4F6] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10b981] outline-none"
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#6B7280] uppercase">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="w-full p-2.5 bg-[#F3F4F6] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10b981] outline-none font-semibold"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#6B7280] uppercase">Filing For (Proxy)</label>
              <select 
                className="w-full p-2.5 bg-[#F3F4F6] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#10b981] outline-none"
                value={formData.user_id}
                onChange={e => setFormData({ ...formData, user_id: parseInt(e.target.value) })}
                required
              >
                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                disabled={processing || !preview}
                className="w-full bg-[#10b981] text-white py-3 rounded-2xl font-bold hover:bg-[#059669] transition-all disabled:opacity-50 shadow-lg shadow-[#10b981]/20"
              >
                {processing ? 'Saving...' : 'Submit Expense'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}

function ProjectsView({ projects, onUpdate }: { projects: Project[], onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, code: newCode })
      });
      if (response.ok) {
        setNewName('');
        setNewCode('');
        setShowAdd(false);
        onUpdate();
      }
    } catch (error) {
      console.error('Error adding project:', error);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold">Project Management</h3>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-white border border-[#E5E7EB] px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-50 flex items-center gap-2"
        >
          <Plus size={16} /> New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(p => (
          <div key={p.id} className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F3F4F6] flex items-center justify-center text-[#10b981] group-hover:bg-[#10b981] group-hover:text-white transition-colors">
                <Briefcase size={24} />
              </div>
              <span className="text-xs font-mono text-[#6B7280] bg-[#F3F4F6] px-2 py-1 rounded">{p.code}</span>
            </div>
            <h4 className="font-bold text-lg">{p.name}</h4>
            <p className="text-sm text-[#6B7280] mt-1">Active Project</p>
            <div className="mt-6 flex items-center justify-between">
              <button className="text-sm text-[#10b981] font-semibold flex items-center gap-1">
                Details <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
          >
            <h3 className="text-xl font-bold mb-6">Create New Project</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#6B7280] uppercase">Project Name</label>
                <input 
                  type="text" 
                  className="w-full p-3 bg-[#F3F4F6] border-none rounded-xl outline-none focus:ring-2 focus:ring-[#10b981]"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Samsung Launch Event"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#6B7280] uppercase">Project Code</label>
                <input 
                  type="text" 
                  className="w-full p-3 bg-[#F3F4F6] border-none rounded-xl outline-none focus:ring-2 focus:ring-[#10b981]"
                  value={newCode}
                  onChange={e => setNewCode(e.target.value)}
                  placeholder="e.g. P2023_SAM_01"
                  required
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-3 rounded-xl font-semibold text-[#6B7280] hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-xl font-semibold bg-[#10b981] text-white hover:bg-[#059669]"
                >
                  Create
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

function ReportsView({ expenses, projects }: { expenses: Expense[], projects: Project[] }) {
  const [filterProject, setFilterProject] = useState<number | 'all'>('all');

  const filteredExpenses = filterProject === 'all' 
    ? expenses 
    : expenses.filter(e => e.project_id === filterProject);

  const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleExport = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Expenses');

    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Vendor', key: 'vendor', width: 20 },
      { header: 'Project', key: 'project', width: 25 },
      { header: 'Category', key: 'category', width: 15 },
      { header: 'Amount', key: 'amount', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
    ];

    filteredExpenses.forEach(e => {
      worksheet.addRow({
        date: e.date,
        vendor: e.vendor,
        project: e.project_name,
        category: e.category,
        amount: e.amount,
        status: e.status
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `Expense_Report_${filterProject === 'all' ? 'All' : filterProject}_${format(new Date(), 'yyyyMMdd')}.xlsx`);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#10b981]/10 text-[#10b981] flex items-center justify-center">
            <Filter size={20} />
          </div>
          <div>
            <h3 className="font-bold">Report Filters</h3>
            <p className="text-xs text-[#6B7280]">Generate project-based financial summaries</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select 
            className="p-2.5 bg-[#F3F4F6] border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#10b981]"
            value={filterProject}
            onChange={e => setFilterProject(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
          >
            <option value="all">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button 
            onClick={handleExport}
            className="bg-[#10b981] text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#059669] flex items-center gap-2"
          >
            <Download size={16} /> Export Excel
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#E5E7EB] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider">Expense Summary</h3>
          <p className="text-lg font-bold">Total: ${total.toLocaleString()}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F9FAFB] text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Vendor</th>
                <th className="px-6 py-4">Project</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Filer</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredExpenses.map((e) => (
                <tr key={e.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="px-6 py-4 text-sm">{e.date}</td>
                  <td className="px-6 py-4 text-sm font-medium">{e.vendor}</td>
                  <td className="px-6 py-4 text-sm text-[#6B7280]">{e.project_name}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full bg-[#F3F4F6] text-xs font-medium text-[#4B5563]">
                      {e.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#6B7280]">{e.user_name}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-right">${e.amount.toLocaleString()}</td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#6B7280]">
                    No expenses found for the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
