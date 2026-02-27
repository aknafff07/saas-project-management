import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasks, createTask, updateTaskStatus, updateTaskDetails, deleteTask } from '../api/tasks';
import { DndContext, useDroppable, useDraggable, closestCorners } from '@dnd-kit/core';
import { ArrowLeft, Plus, Loader2, Edit2, Trash2, X, GripVertical, CheckCircle2, Clock, ListTodo } from 'lucide-react';

// --- KOMPONEN KARTU (DRAGGABLE) ---
const TaskCard = ({ task, onEdit, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { currentStatus: task.status }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 50,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`relative group bg-white p-4 rounded-xl border transition-all duration-200 mb-3 flex flex-col gap-2 
        ${isDragging ? 'shadow-2xl border-indigo-400 rotate-2 scale-105 opacity-90' : 'shadow-sm border-slate-200 hover:border-indigo-300 hover:shadow-md'} 
        cursor-grab active:cursor-grabbing`}
    >
      {/* Tombol Aksi Hover (Gunakan stopPropagation agar tidak ter-drag) */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
        <button 
          onPointerDown={(e) => e.stopPropagation()} 
          onClick={(e) => { e.stopPropagation(); onEdit(task); }}
          className="p-1.5 bg-white/90 backdrop-blur border border-slate-200 rounded-md text-slate-400 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 shadow-sm transition"
        >
          <Edit2 size={14} />
        </button>
        <button 
          onPointerDown={(e) => e.stopPropagation()} 
          onClick={(e) => { e.stopPropagation(); onDelete(task); }}
          className="p-1.5 bg-white/90 backdrop-blur border border-slate-200 rounded-md text-slate-400 hover:text-red-600 hover:border-red-300 hover:bg-red-50 shadow-sm transition"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="flex items-start gap-2 pr-14">
        <GripVertical size={16} className="text-slate-300 mt-0.5 shrink-0 group-hover:text-indigo-400 transition-colors" />
        <h4 className="font-semibold text-slate-800 leading-tight">{task.title}</h4>
      </div>
      
      {task.description && (
        <p className="text-xs text-slate-500 line-clamp-2 pl-6 leading-relaxed">
          {task.description}
        </p>
      )}
    </div>
  );
};

// --- KOMPONEN KOLOM (DROPPABLE) ---
const Column = ({ id, title, icon: Icon, colorClass, bgClass, tasks, onEdit, onDelete }) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div className={`rounded-2xl p-4 flex flex-col min-h-[600px] w-full max-w-sm border transition-colors duration-200 ${bgClass} ${isOver ? 'border-indigo-300 ring-4 ring-indigo-500/10' : 'border-slate-200/60'}`}>
      <div className="flex justify-between items-center mb-5 px-1">
        <div className="flex items-center gap-2">
          <Icon size={18} className={colorClass} />
          <h3 className={`font-bold tracking-wide ${colorClass}`}>{title}</h3>
        </div>
        <span className="bg-white/80 backdrop-blur text-slate-600 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm border border-slate-200/50">
          {tasks.length}
        </span>
      </div>
      
      <div ref={setNodeRef} className="flex-1">
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
};

// --- HALAMAN UTAMA KANBAN BOARD ---
const ProjectBoard = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // State Modals
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  // --- QUERIES & MUTATIONS ---
  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => getTasks(projectId),
  });

  const updateStatusMutation = useMutation({
    mutationFn: updateTaskStatus,
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks', projectId] });
      const previousTasks = queryClient.getQueryData(['tasks', projectId]);
      queryClient.setQueryData(['tasks', projectId], (old) => 
        old?.map(task => task.id === taskId ? { ...task, status } : task)
      );
      return { previousTasks };
    },
    onError: (err, newTodo, context) => {
      queryClient.setQueryData(['tasks', projectId], context.previousTasks);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    }
  });

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      setNewTaskTitle('');
    }
  });

  const updateDetailsMutation = useMutation({
    mutationFn: updateTaskDetails,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      setEditingTask(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      setDeletingTask(null);
    }
  });

  // --- HANDLERS ---
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id;
    const currentStatus = active.data.current?.currentStatus;
    const targetStatus = over.id;

    if (currentStatus !== targetStatus) {
      updateStatusMutation.mutate({ taskId, status: targetStatus });
    }
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    createMutation.mutate({ projectId, taskData: { title: newTaskTitle, description: '' } });
  };

  const handleUpdateDetails = (e) => {
    e.preventDefault();
    if (!editingTask.title.trim()) return;
    updateDetailsMutation.mutate({ 
      taskId: editingTask.id, 
      taskData: { 
        title: editingTask.title, 
        description: editingTask.description,
      } 
    });
  };

  const handleDelete = () => {
    if (deletingTask) {
      deleteMutation.mutate(deletingTask.id);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <Loader2 size={48} className="animate-spin text-indigo-500 mb-4" />
      <p className="text-slate-500 font-medium">Memuat papan Kanban...</p>
    </div>
  );

  const todoTasks = tasks?.filter(t => t.status === 'todo') || [];
  const inProgressTasks = tasks?.filter(t => t.status === 'in_progress') || [];
  const doneTasks = tasks?.filter(t => t.status === 'done') || [];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 relative flex flex-col">
      
      {/* NAVBAR: Glassmorphism */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 transition-all shadow-sm">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-xl transition-all">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-800">
            Kanban Board
          </h1>
        </div>
        
        {/* Input Create Task Cepat */}
        <form onSubmit={handleCreateTask} className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="Ketik tugas baru lalu tekan Enter..." 
            className="px-4 py-2.5 bg-slate-100/50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white text-sm w-full md:w-72 transition-all"
            value={newTaskTitle} 
            onChange={(e) => setNewTaskTitle(e.target.value)} 
            disabled={createMutation.isPending}
          />
          <button 
            type="submit" 
            disabled={!newTaskTitle.trim() || createMutation.isPending} 
            className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center justify-center transition-all shadow-md shadow-indigo-200 shrink-0"
          >
            {createMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Plus size={20} />}
          </button>
        </form>
      </nav>

      {/* AREA KANBAN BOARD */}
      <main className="flex-1 p-6 overflow-x-auto overflow-y-hidden">
        <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
          <div className="flex gap-6 items-start h-full pb-10 min-w-max">
            <Column 
              id="todo" title="To Do" icon={ListTodo} 
              colorClass="text-slate-700" bgClass="bg-slate-100/60" 
              tasks={todoTasks} onEdit={setEditingTask} onDelete={setDeletingTask} 
            />
            <Column 
              id="in_progress" title="In Progress" icon={Clock} 
              colorClass="text-blue-700" bgClass="bg-blue-50/60" 
              tasks={inProgressTasks} onEdit={setEditingTask} onDelete={setDeletingTask} 
            />
            <Column 
              id="done" title="Done" icon={CheckCircle2} 
              colorClass="text-emerald-700" bgClass="bg-emerald-50/60" 
              tasks={doneTasks} onEdit={setEditingTask} onDelete={setDeletingTask} 
            />
          </div>
        </DndContext>
      </main>

      {/* ================= MODALS ================= */}

      {/* MODAL EDIT TASK */}
      {editingTask && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-800">Edit Tugas</h3>
              <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition"><X size={20}/></button>
            </div>
            <form onSubmit={handleUpdateDetails}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Judul Tugas</label>
                <input 
                  type="text" autoFocus
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all" 
                  value={editingTask.title} 
                  onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                  disabled={updateDetailsMutation.isPending}
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Rincian / Catatan</label>
                <textarea 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all resize-none h-32" 
                  placeholder="Tambahkan detail tugas di sini..."
                  value={editingTask.description || ''} 
                  onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                  disabled={updateDetailsMutation.isPending}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setEditingTask(null)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition">Batal</button>
                <button type="submit" disabled={updateDetailsMutation.isPending} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center gap-2 shadow-md shadow-indigo-200 transition">
                  {updateDetailsMutation.isPending ? <Loader2 size={18} className="animate-spin"/> : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HAPUS TASK */}
      {deletingTask && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="mb-6 text-center mt-2">
              <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-5 border-4 border-white shadow-sm ring-1 ring-red-100">
                <Trash2 size={28} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Hapus Tugas?</h3>
              <p className="text-slate-500 text-sm leading-relaxed px-4">
                Apakah Anda yakin ingin menghapus tugas <span className="font-bold text-slate-700">"{deletingTask.title}"</span>? Tindakan ini tidak dapat dikembalikan.
              </p>
            </div>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeletingTask(null)} className="px-5 py-2.5 text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 rounded-xl transition flex-1">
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

export default ProjectBoard;