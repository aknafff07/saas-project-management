import { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AuthContext } from '../context/AuthContext';
import { getWorkspaces, createWorkspace, updateWorkspace, deleteWorkspace } from '../api/workspaces';
import { LogOut, Plus, Briefcase, Loader2, Edit2, Trash2, X, LayoutGrid, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom'; 

const Dashboard = () => {
  const { logout } = useContext(AuthContext);
  const queryClient = useQueryClient();
  
  // State untuk Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [deletingWorkspace, setDeletingWorkspace] = useState(null);

  // --- QUERIES & MUTATIONS ---
  const { data: workspaces, isLoading, isError } = useQuery({
    queryKey: ['workspaces'],
    queryFn: getWorkspaces,
  });

  const createMutation = useMutation({
    mutationFn: createWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setNewWorkspaceName('');
      setIsCreateModalOpen(false); // Tutup modal setelah sukses
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setEditingWorkspace(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setDeletingWorkspace(null);
    },
  });

  // --- HANDLERS ---
  const handleCreate = (e) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;
    createMutation.mutate(newWorkspaceName);
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!editingWorkspace.name.trim()) return;
    updateMutation.mutate({ id: editingWorkspace.id, name: editingWorkspace.name });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 relative">
      
      {/* NAVBAR: Glassmorphism Effect */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex justify-between items-center transition-all">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-500 p-2.5 rounded-xl shadow-lg shadow-indigo-200 text-white">
            <LayoutGrid size={22} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-blue-600">
            SaaS PM
          </h1>
        </div>
        <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all font-medium text-sm">
          <LogOut size={18} /> Keluar
        </button>
      </nav>

      {/* KONTEN UTAMA */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-800">Workspace Anda</h2>
            <p className="text-slate-500 mt-1">Kelola semua proyek dan tim Anda dalam satu tempat.</p>
          </div>
          <div className="flex gap-3">
            <Link 
              to="/analytics"
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 hover:border-indigo-300 px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all font-medium"
            >
              <BarChart3 size={20} />
              Analitik
            </Link>
            
            <button 
              onClick={() => setIsCreateModalOpen(true)} 
              className="group flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 transition-all active:scale-95 font-medium"
            >
              <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> 
              Buat Workspace
            </button>
          </div>
        </div>

        {/* State Loading & Error */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 opacity-70">
            <Loader2 size={40} className="animate-spin text-indigo-500 mb-4" />
            <p className="text-slate-500 font-medium">Memuat ruang kerja Anda...</p>
          </div>
        )}
        {isError && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-center">
            Terjadi kesalahan saat memuat data. Silakan muat ulang halaman.
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && workspaces?.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="bg-indigo-50 p-6 rounded-full mb-6 text-indigo-400">
              <Briefcase size={48} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Belum ada Workspace</h3>
            <p className="text-slate-500 mb-6 text-center max-w-sm">
              Anda belum memiliki ruang kerja. Buat workspace pertama Anda untuk mulai mengelola proyek.
            </p>
            <button onClick={() => setIsCreateModalOpen(true)} className="text-indigo-600 font-semibold hover:text-indigo-800 transition">
              + Buat Workspace Baru
            </button>
          </div>
        )}

        {/* Grid Daftar Workspace */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workspaces?.map((workspace) => (
            <div key={workspace.id} className="group relative bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:shadow-indigo-100 hover:border-indigo-300 transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col">
              
              {/* Garis Aksen di atas */}
              <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 to-blue-400"></div>

              {/* Tombol Aksi (Muncul saat Hover) */}
              <div className="absolute top-4 right-4 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                <button 
                  onClick={() => setEditingWorkspace({ id: workspace.id, name: workspace.name })}
                  className="p-2 bg-white/90 backdrop-blur border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 shadow-sm transition-colors"
                  title="Edit Workspace"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => setDeletingWorkspace({ id: workspace.id, name: workspace.name })}
                  className="p-2 bg-white/90 backdrop-blur border border-slate-200 rounded-lg text-slate-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50 shadow-sm transition-colors"
                  title="Hapus Workspace"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Area Link */}
              <Link to={`/workspaces/${workspace.id}`} className="flex-1 p-6 flex flex-col justify-between">
                <div>
                  <div className="bg-indigo-50 w-12 h-12 rounded-xl flex items-center justify-center text-indigo-600 mb-5 group-hover:scale-110 transition-transform duration-300">
                    <Briefcase size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 group-hover:text-indigo-700 transition-colors line-clamp-1">
                    {workspace.name}
                  </h3>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-medium text-slate-400">
                  <span>Dibuat pada</span>
                  <span className="text-slate-500">
                    {new Date(workspace.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </main>

      {/* ================= MODALS ================= */}

      {/* MODAL CREATE WORKSPACE */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-800">Workspace Baru</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition"><X size={20}/></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Workspace</label>
                <input 
                  type="text" autoFocus
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all" 
                  placeholder="Contoh: Tim Developer Alpha" 
                  value={newWorkspaceName} 
                  onChange={(e) => setNewWorkspaceName(e.target.value)} 
                  disabled={createMutation.isPending}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition">Batal</button>
                <button type="submit" disabled={createMutation.isPending || !newWorkspaceName.trim()} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center gap-2 shadow-md shadow-indigo-200 transition">
                  {createMutation.isPending ? <Loader2 size={18} className="animate-spin"/> : 'Buat Sekarang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT WORKSPACE */}
      {editingWorkspace && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-800">Edit Workspace</h3>
              <button onClick={() => setEditingWorkspace(null)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition"><X size={20}/></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Baru</label>
                <input 
                  type="text" autoFocus
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all" 
                  value={editingWorkspace.name} 
                  onChange={(e) => setEditingWorkspace({...editingWorkspace, name: e.target.value})}
                  disabled={updateMutation.isPending}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setEditingWorkspace(null)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition">Batal</button>
                <button type="submit" disabled={updateMutation.isPending} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center gap-2 shadow-md shadow-indigo-200 transition">
                  {updateMutation.isPending ? <Loader2 size={18} className="animate-spin"/> : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HAPUS WORKSPACE */}
      {deletingWorkspace && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="mb-6 text-center mt-2">
              <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-5 border-4 border-white shadow-sm ring-1 ring-red-100">
                <Trash2 size={28} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Hapus Workspace?</h3>
              <p className="text-slate-500 text-sm leading-relaxed px-4">
                Tindakan ini tidak dapat dibatalkan. Menghapus <span className="font-bold text-slate-700">"{deletingWorkspace.name}"</span> akan menghapus seluruh data proyek dan tugas secara permanen.
              </p>
            </div>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeletingWorkspace(null)} className="px-5 py-2.5 text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 rounded-xl transition flex-1">
                Batal
              </button>
              <button onClick={() => deleteMutation.mutate(deletingWorkspace.id)} disabled={deleteMutation.isPending} className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-red-700 disabled:bg-red-400 flex items-center justify-center gap-2 transition flex-1 shadow-md shadow-red-200">
                {deleteMutation.isPending ? <Loader2 size={18} className="animate-spin"/> : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;