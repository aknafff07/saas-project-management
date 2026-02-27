import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProjects, createProject, updateProject, deleteProject } from '../api/projects';
import { ArrowLeft, FolderKanban, Plus, Loader2, Edit2, Trash2, X } from 'lucide-react';

const WorkspaceDetail = () => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  // State Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);

  // --- QUERIES & MUTATIONS ---
  const { data: projects, isLoading, isError } = useQuery({
    queryKey: ['projects', workspaceId],
    queryFn: () => getProjects(workspaceId),
  });

  const createMutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', workspaceId] });
      setNewProject({ name: '', description: '' });
      setIsCreateModalOpen(false); // Tutup modal setelah sukses
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', workspaceId] });
      setEditingProject(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', workspaceId] });
      setDeletingProject(null);
    },
  });

  // --- HANDLERS ---
  const handleCreate = (e) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;
    createMutation.mutate({ workspaceId, projectData: newProject });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!editingProject.name.trim()) return;
    updateMutation.mutate({ 
      id: editingProject.id, 
      projectData: { name: editingProject.name, description: editingProject.description } 
    });
  };

  const handleDelete = () => {
    if (deletingProject) {
      deleteMutation.mutate(deletingProject.id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 relative">
      
      {/* NAVBAR: Glassmorphism Effect */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center gap-4 transition-all">
        <button onClick={() => navigate('/dashboard')} className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-xl transition-all">
          <ArrowLeft size={22} />
        </button>
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-500 p-2.5 rounded-xl shadow-lg shadow-indigo-200 text-white">
            <FolderKanban size={22} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-800">
            Daftar Project
          </h1>
        </div>
      </nav>

      {/* KONTEN UTAMA */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-800">Project Anda</h2>
            <p className="text-slate-500 mt-1">Pilih project untuk mulai mengelola tugas di papan Kanban.</p>
          </div>
          <button 
            onClick={() => setIsCreateModalOpen(true)} 
            className="group flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 transition-all active:scale-95 font-medium"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> 
            Buat Project
          </button>
        </div>

        {/* Loading & Error */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 opacity-70">
            <Loader2 size={40} className="animate-spin text-indigo-500 mb-4" />
            <p className="text-slate-500 font-medium">Memuat project Anda...</p>
          </div>
        )}
        {isError && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-center">
            Terjadi kesalahan saat memuat data. Silakan muat ulang halaman.
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && projects?.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="bg-indigo-50 p-6 rounded-full mb-6 text-indigo-400">
              <FolderKanban size={48} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Belum ada Project</h3>
            <p className="text-slate-500 mb-6 text-center max-w-sm">
              Ruang kerja ini masih kosong. Buat project pertama Anda untuk mulai berkolaborasi.
            </p>
            <button onClick={() => setIsCreateModalOpen(true)} className="text-indigo-600 font-semibold hover:text-indigo-800 transition">
              + Buat Project Baru
            </button>
          </div>
        )}

        {/* Grid Daftar Project */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project) => (
            <div key={project.id} className="group relative bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:shadow-indigo-100 hover:border-indigo-300 transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col">
              
              {/* Garis Aksen */}
              <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-400"></div>

              {/* Tombol Aksi Hover */}
              <div className="absolute top-4 right-4 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                <button 
                  onClick={(e) => { e.preventDefault(); setEditingProject(project); }}
                  className="p-2 bg-white/90 backdrop-blur border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 shadow-sm transition-colors"
                  title="Edit Project"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={(e) => { e.preventDefault(); setDeletingProject(project); }}
                  className="p-2 bg-white/90 backdrop-blur border border-slate-200 rounded-lg text-slate-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50 shadow-sm transition-colors"
                  title="Hapus Project"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Area Tautan ke Board */}
              <Link to={`/projects/${project.id}/board`} className="flex-1 p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-800 group-hover:text-indigo-700 transition-colors mb-2 line-clamp-1">
                    {project.name}
                  </h3>
                  <p className="text-sm text-slate-500 mb-6 line-clamp-2 leading-relaxed">
                    {project.description || <span className="italic text-slate-400">Tidak ada deskripsi</span>}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-medium text-slate-400">
                  <span>Dibuat pada</span>
                  <span className="text-slate-500">
                    {new Date(project.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </main>

      {/* ================= MODALS ================= */}

      {/* MODAL CREATE PROJECT */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-800">Project Baru</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition"><X size={20}/></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Project</label>
                <input 
                  type="text" required autoFocus
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all" 
                  placeholder="Contoh: Website e-Commerce" 
                  value={newProject.name} 
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} 
                  disabled={createMutation.isPending}
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Deskripsi Singkat</label>
                <textarea 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all resize-none h-24" 
                  placeholder="Opsional" 
                  value={newProject.description} 
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} 
                  disabled={createMutation.isPending}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition">Batal</button>
                <button type="submit" disabled={createMutation.isPending || !newProject.name.trim()} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center gap-2 shadow-md shadow-indigo-200 transition">
                  {createMutation.isPending ? <Loader2 size={18} className="animate-spin"/> : 'Buat Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT PROJECT */}
      {editingProject && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-800">Edit Project</h3>
              <button onClick={() => setEditingProject(null)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition"><X size={20}/></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Project</label>
                <input 
                  type="text" autoFocus
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all" 
                  value={editingProject.name} 
                  onChange={(e) => setEditingProject({...editingProject, name: e.target.value})}
                  disabled={updateMutation.isPending}
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Deskripsi</label>
                <textarea 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all resize-none h-24" 
                  value={editingProject.description} 
                  onChange={(e) => setEditingProject({...editingProject, description: e.target.value})}
                  disabled={updateMutation.isPending}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setEditingProject(null)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition">Batal</button>
                <button type="submit" disabled={updateMutation.isPending} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center gap-2 shadow-md shadow-indigo-200 transition">
                  {updateMutation.isPending ? <Loader2 size={18} className="animate-spin"/> : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HAPUS PROJECT */}
      {deletingProject && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="mb-6 text-center mt-2">
              <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-5 border-4 border-white shadow-sm ring-1 ring-red-100">
                <Trash2 size={28} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Hapus Project?</h3>
              <p className="text-slate-500 text-sm leading-relaxed px-4">
                Tindakan ini tidak dapat dibatalkan. Menghapus <span className="font-bold text-slate-700">"{deletingProject.name}"</span> akan menghapus seluruh daftar task (tugas) secara permanen.
              </p>
            </div>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeletingProject(null)} className="px-5 py-2.5 text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 rounded-xl transition flex-1">
                Batal
              </button>
              <button onClick={handleDelete} disabled={deleteMutation.isPending} className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-red-700 disabled:bg-red-400 flex items-center justify-center gap-2 transition flex-1 shadow-md shadow-red-200">
                {deleteMutation.isPending ? <Loader2 size={18} className="animate-spin"/> : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default WorkspaceDetail;