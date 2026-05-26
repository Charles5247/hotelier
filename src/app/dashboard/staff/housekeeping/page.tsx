'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Badge from '@/components/ui/Badge';
import { Home, CheckCircle, Clock, AlertCircle, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface Task {
  id: string;
  roomNumber: string;
  roomType: string;
  taskType: 'cleaning' | 'turndown' | 'deep_clean' | 'maintenance';
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  assignedTo: string;
  notes?: string;
  scheduledFor: string;
}

const TASKS: Task[] = [
  { id: '1', roomNumber: '204', roomType: 'Deluxe Suite', taskType: 'cleaning', priority: 'high', status: 'pending', assignedTo: 'Amara Nwosu', scheduledFor: '10:00 AM' },
  { id: '2', roomNumber: '110', roomType: 'Standard Room', taskType: 'turndown', priority: 'medium', status: 'in_progress', assignedTo: 'Seun Lawal', scheduledFor: '09:30 AM' },
  { id: '3', roomNumber: '401', roomType: 'Presidential Suite', taskType: 'deep_clean', priority: 'high', status: 'pending', assignedTo: 'Amara Nwosu', scheduledFor: '11:00 AM', notes: 'VIP guest arriving at 2PM' },
  { id: '4', roomNumber: '305', roomType: 'Executive Room', taskType: 'cleaning', priority: 'low', status: 'completed', assignedTo: 'Seun Lawal', scheduledFor: '08:00 AM' },
  { id: '5', roomNumber: '202', roomType: 'Family Room', taskType: 'maintenance', priority: 'high', status: 'pending', assignedTo: 'Tunde Adeyemi', scheduledFor: '12:00 PM', notes: 'AC not cooling properly' },
  { id: '6', roomNumber: '115', roomType: 'Standard Room', taskType: 'cleaning', priority: 'medium', status: 'completed', assignedTo: 'Amara Nwosu', scheduledFor: '08:30 AM' },
];

const priorityVariant = { low: 'default', medium: 'warning', high: 'danger' } as const;
const statusVariant = { pending: 'warning', in_progress: 'info', completed: 'success' } as const;

const taskEmoji = { cleaning: '🧹', turndown: '🛏️', deep_clean: '✨', maintenance: '🔧' };

export default function StaffHousekeepingPage() {
  const [tasks, setTasks] = useState<Task[]>(TASKS);
  const [filter, setFilter] = useState<'all' | Task['status']>('all');

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  const updateStatus = (id: string, status: Task['status']) => {
    setTasks((t) => t.map((x) => x.id === id ? { ...x, status } : x));
    toast.success(`Task marked as ${status.replace('_', ' ')}`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Housekeeping</h1>
          <p className="text-gray-400 text-sm mt-0.5">{tasks.filter((t) => t.status === 'pending').length} tasks pending today</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Pending', value: tasks.filter((t) => t.status === 'pending').length, color: 'text-yellow-400' },
            { label: 'In Progress', value: tasks.filter((t) => t.status === 'in_progress').length, color: 'text-blue-400' },
            { label: 'Completed', value: tasks.filter((t) => t.status === 'completed').length, color: 'text-green-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-gray-400 text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
          {(['all', 'pending', 'in_progress', 'completed'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((task) => (
            <div key={task.id} className={`bg-gray-900 border rounded-xl p-4 transition-colors ${task.status === 'completed' ? 'border-gray-700 opacity-70' : task.priority === 'high' ? 'border-red-700/40' : 'border-gray-700'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-2xl mt-0.5">{taskEmoji[task.taskType]}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-white font-semibold text-sm">Room #{task.roomNumber}</h3>
                      <span className="text-gray-500 text-xs">· {task.roomType}</span>
                      <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
                      <Badge variant={statusVariant[task.status]}>{task.status.replace('_', ' ')}</Badge>
                    </div>
                    <p className="text-gray-400 text-sm capitalize">{task.taskType.replace('_', ' ')} · {task.scheduledFor}</p>
                    <p className="text-gray-500 text-xs mt-0.5">Assigned to: {task.assignedTo}</p>
                    {task.notes && (
                      <div className="mt-2 flex items-start gap-1.5 bg-amber-900/20 border border-amber-700/30 rounded-lg px-3 py-2">
                        <AlertCircle size={13} className="text-amber-400 shrink-0 mt-0.5" />
                        <p className="text-amber-300 text-xs">{task.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  {task.status === 'pending' && (
                    <button onClick={() => updateStatus(task.id, 'in_progress')} className="px-3 py-1.5 text-xs bg-blue-700 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-1">
                      <Clock size={11} /> Start
                    </button>
                  )}
                  {task.status === 'in_progress' && (
                    <button onClick={() => updateStatus(task.id, 'completed')} className="px-3 py-1.5 text-xs bg-green-700 hover:bg-green-600 text-white rounded-lg transition-colors flex items-center gap-1">
                      <CheckCircle size={11} /> Done
                    </button>
                  )}
                  {task.status === 'completed' && (
                    <div className="flex items-center gap-1 text-green-400 text-xs">
                      <CheckCircle size={13} /> Complete
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-12 text-center text-gray-500">
              <Home size={36} className="mx-auto mb-2 opacity-40" />
              <p>No tasks found</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
