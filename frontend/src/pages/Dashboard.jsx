import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getBoards, createBoard, deleteBoard, updateBoard } from '../services/boardService';
import { getDashboardAnalytics } from '../services/dashboardService';
import { getRecentActivity } from '../services/activityService';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts';

const Dashboard = () => {
  const queryClient = useQueryClient();
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingBoardId, setEditingBoardId] = useState(null);
  const [editingBoardTitle, setEditingBoardTitle] = useState('');

  const STATUS_COLORS = {
    'todo': '#94a3b8',
    'in-progress': '#3b82f6',
    'done': '#22c55e'
  };

  const PRIORITY_COLORS = {
    'high': '#ef4444',
    'medium': '#f59e0b',
    'low': '#10b981'
  };

  const { data: boardsData, isLoading: boardsLoading } = useQuery({
    queryKey: ['boards'],
    queryFn: getBoards
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['analytics'],
    queryFn: getDashboardAnalytics
  });

  const { data: activityData } = useQuery({
    queryKey: ['activity'],
    queryFn: getRecentActivity
  });

  const createMutation = useMutation({
    mutationFn: createBoard,
    onSuccess: () => {
      queryClient.invalidateQueries(['boards']);
      queryClient.invalidateQueries(['analytics']);
      queryClient.invalidateQueries(['activity']);
      setNewBoardTitle('');
      setNewBoardDesc('');
      setIsCreating(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBoard,
    onSuccess: () => {
      queryClient.invalidateQueries(['boards']);
      queryClient.invalidateQueries(['analytics']);
      queryClient.invalidateQueries(['activity']);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateBoard(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['boards']);
      queryClient.invalidateQueries(['activity']);
      setEditingBoardId(null);
    }
  });

  const handleCreateBoard = (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    createMutation.mutate({ title: newBoardTitle, description: newBoardDesc });
  };

  const handleRenameBoard = (e, board) => {
    e.preventDefault();
    e.stopPropagation();
    if (!editingBoardTitle.trim() || editingBoardTitle === board.title) {
      setEditingBoardId(null);
      return;
    }
    updateMutation.mutate({ id: board._id, data: { title: editingBoardTitle } });
  };

  const pieData = analyticsData?.data?.tasksByStatus?.map(s => ({
    name: s._id === 'todo' ? 'To Do' : s._id === 'in-progress' ? 'In Progress' : 'Done',
    value: s.count,
    color: STATUS_COLORS[s._id] || '#cbd5e1'
  })) || [];

  const priorityData = analyticsData?.data?.tasksByPriority?.map(s => ({
    name: s._id.charAt(0).toUpperCase() + s._id.slice(1),
    count: s.count,
    fill: PRIORITY_COLORS[s._id] || '#cbd5e1'
  })) || [];

  return (
    <div className="space-y-8">
      {/* Header and Analytics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-2xl floating-card flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Total Boards</h2>
            <p className="text-4xl font-bold text-slate-900 dark:text-white">{analyticsData?.data?.totalBoards || 0}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          </div>
        </div>
        <div className="glass p-6 rounded-2xl floating-card flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Total Tasks</h2>
            <p className="text-4xl font-bold text-slate-900 dark:text-white">{analyticsData?.data?.totalTasks || 0}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          </div>
        </div>
        <div className="glass p-6 rounded-2xl floating-card flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Completion</h2>
            <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">{analyticsData?.data?.completionPercentage || 0}%</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>
        <div className="glass p-6 rounded-2xl floating-card flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Overdue</h2>
            <p className="text-4xl font-bold text-red-600 dark:text-red-400">{analyticsData?.data?.overdueTasks || 0}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl floating-card flex flex-col">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">Status Breakdown</h2>
          <div className="flex-1 flex items-center min-h-[200px]">
            {pieData.length > 0 && pieData.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip wrapperClassName="dark:!bg-slate-800 dark:!border-slate-700 dark:!text-slate-100 rounded-lg shadow-xl" />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full text-center text-slate-400">No tasks yet</div>
            )}
          </div>
        </div>

        <div className="glass p-6 rounded-2xl floating-card flex flex-col">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">Priority Breakdown</h2>
          <div className="flex-1 flex flex-col justify-center gap-4 min-h-[200px]">
            {priorityData.length > 0 && priorityData.some(d => d.count > 0) ? (
               priorityData.map((p, i) => (
                 <div key={i}>
                   <div className="flex justify-between text-sm mb-1">
                     <span className="font-medium text-slate-700 dark:text-slate-300">{p.name}</span>
                     <span className="text-slate-500">{p.count} tasks</span>
                   </div>
                   <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5">
                     <div className="h-2.5 rounded-full" style={{ width: `${(p.count / Math.max(1, analyticsData?.data?.totalTasks)) * 100}%`, backgroundColor: p.fill }}></div>
                   </div>
                 </div>
               ))
            ) : (
              <div className="w-full text-center text-slate-400">No tasks yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Requires Attention Section */}
      {analyticsData?.data?.topOverdueTasks?.length > 0 && (
        <div className="glass p-6 rounded-2xl floating-card border-l-4 border-l-red-500">
           <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
             <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
             Requires Attention (Overdue)
           </h2>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {analyticsData.data.topOverdueTasks.map(task => (
               <Link to={`/board/${task.board._id}`} key={task._id} className="block p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-red-300 dark:hover:border-red-700 transition-colors bg-white dark:bg-slate-800">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white truncate" title={task.title}>{task.title}</h3>
                    <span className="text-xs px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full shrink-0">Overdue</span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    Due {new Date(task.dueDate).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-slate-400 mt-1 truncate">In Board: {task.board.title}</div>
               </Link>
             ))}
           </div>
        </div>
      )}

      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold mb-1">Your Boards</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage and organize your projects.</p>
        </div>
        {!isCreating && (
          <Button onClick={() => setIsCreating(true)}>+ Create Board</Button>
        )}
      </div>

      {isCreating && (
        <form onSubmit={handleCreateBoard} className="glass p-6 rounded-2xl floating-card animate-slide-up">
          <h3 className="text-lg font-medium mb-4">Create New Board</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <Input 
                value={newBoardTitle} 
                onChange={(e) => setNewBoardTitle(e.target.value)} 
                placeholder="Project Apollo" 
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description (Optional)</label>
              <Input 
                value={newBoardDesc} 
                onChange={(e) => setNewBoardDesc(e.target.value)} 
                placeholder="A brief description..." 
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4 justify-end">
            <Button variant="ghost" onClick={() => setIsCreating(false)} type="button">Cancel</Button>
            <Button type="submit" isLoading={createMutation.isLoading}>Create</Button>
          </div>
        </form>
      )}

      {boardsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass p-6 rounded-2xl flex flex-col gap-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <div className="mt-4 flex justify-end gap-2"><Skeleton className="h-8 w-16" /><Skeleton className="h-8 w-16" /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {boardsData?.data?.map((board) => (
            <div key={board._id} className="glass p-6 rounded-2xl floating-card flex flex-col">
              <Link to={`/board/${board._id}`} className="flex-1 group">
                {editingBoardId === board._id ? (
                  <form onSubmit={(e) => handleRenameBoard(e, board)} className="mb-2" onClick={e => e.preventDefault()}>
                    <Input 
                      value={editingBoardTitle} 
                      onChange={(e) => setEditingBoardTitle(e.target.value)} 
                      autoFocus 
                      className="!py-1 !px-2 !text-lg font-semibold"
                    />
                  </form>
                ) : (
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{board.title}</h3>
                )}
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">{board.description || 'No description'}</p>
                <div className="text-xs text-slate-400 mb-4">Updated {new Date(board.updatedAt).toLocaleDateString()}</div>
              </Link>
              <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-4 mt-auto">
                {editingBoardId === board._id ? (
                  <Button size="sm" onClick={(e) => handleRenameBoard(e, board)} isLoading={updateMutation.isLoading}>Save</Button>
                ) : (
                  <Button size="sm" variant="ghost" onClick={(e) => { e.preventDefault(); setEditingBoardTitle(board.title); setEditingBoardId(board._id); }}>Rename</Button>
                )}
                <Button 
                  variant="danger" 
                  size="sm" 
                  onClick={(e) => {
                    e.preventDefault();
                    if(confirm('Are you sure you want to delete this board and all its tasks?')) {
                      deleteMutation.mutate(board._id);
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
          {boardsData?.data?.length === 0 && !isCreating && (
            <div className="col-span-full text-center py-12 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 mb-4">You haven't created any boards yet.</p>
              <Button onClick={() => setIsCreating(true)}>Create your first board</Button>
            </div>
          )}
        </div>
      )}

      {/* Activity Log */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <div className="glass rounded-2xl overflow-hidden floating-card">
          {activityData?.data?.length > 0 ? (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {activityData.data.map(log => (
                <li key={log._id} className="p-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium text-blue-600 dark:text-blue-400">{log.action}</span>
                      <span className="text-slate-600 dark:text-slate-300 ml-2">
                         {log.metadata?.taskTitle ? `"${log.metadata.taskTitle}"` : ''} 
                         {log.metadata?.boardTitle ? ` (Board: ${log.metadata.boardTitle})` : ''}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center text-slate-500">No recent activity.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
