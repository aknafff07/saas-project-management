import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../api/analytics';
import { ArrowLeft, BarChart3, Briefcase, FolderKanban, ListTodo, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Analytics = () => {
  const navigate = useNavigate();

  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['analytics'],
    queryFn: getDashboardStats,
  });

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <Loader2 size={48} className="animate-spin text-indigo-500 mb-4" />
      <p className="text-slate-500 font-medium">Memproses data analitik...</p>
    </div>
  );

  if (isError) return <div className="p-10 text-center text-red-500">Gagal memuat analitik.</div>;

  // Konfigurasi Warna untuk Pie Chart berdasarkan Status Task
  const COLORS = {
    'todo': '#94a3b8',        // Slate 400
    'in_progress': '#3b82f6', // Blue 500
    'done': '#10b981',        // Emerald 500
  };

  const STATUS_LABELS = {
    'todo': 'To Do',
    'in_progress': 'In Progress',
    'done': 'Done',
  };

  // Format data untuk Recharts
  const chartData = stats?.task_status_stats?.map(item => ({
    name: STATUS_LABELS[item.status] || item.status,
    value: item.count,
    color: COLORS[item.status] || '#cbd5e1'
  })) || [];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* NAVBAR: Glassmorphism */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center gap-4 transition-all shadow-sm">
        <button onClick={() => navigate('/dashboard')} className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-xl transition-all">
          <ArrowLeft size={22} />
        </button>
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-500 p-2.5 rounded-xl shadow-lg shadow-indigo-200 text-white">
            <BarChart3 size={22} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-800">
            Ikhtisar Analitik
          </h1>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10">
        
        <div className="mb-10">
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Statistik Global</h2>
          <p className="text-slate-500 mt-1">Ringkasan seluruh aktivitas Anda di semua ruang kerja.</p>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-5">
            <div className="bg-blue-50 text-blue-600 p-4 rounded-xl"><Briefcase size={28}/></div>
            <div>
              <p className="text-sm font-semibold text-slate-500">Total Workspace</p>
              <p className="text-3xl font-bold text-slate-800">{stats?.total_workspaces || 0}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-5">
            <div className="bg-indigo-50 text-indigo-600 p-4 rounded-xl"><FolderKanban size={28}/></div>
            <div>
              <p className="text-sm font-semibold text-slate-500">Total Project</p>
              <p className="text-3xl font-bold text-slate-800">{stats?.total_projects || 0}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-5">
            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl"><ListTodo size={28}/></div>
            <div>
              <p className="text-sm font-semibold text-slate-500">Total Task</p>
              <p className="text-3xl font-bold text-slate-800">{stats?.total_tasks || 0}</p>
            </div>
          </div>
        </div>

        {/* CHARTS AREA */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Pie Chart: Distribusi Status */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Distribusi Status Tugas</h3>
            {chartData.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center text-slate-400">Belum ada data tugas.</div>
            )}
          </div>

          {/* Bar Chart: Perbandingan Status */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Produktivitas Tugas</h3>
            {chartData.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center text-slate-400">Belum ada data tugas.</div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default Analytics;