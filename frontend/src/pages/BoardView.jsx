import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { getBoard } from '../services/boardService';
import { getTasks, updateTask, createTask, deleteTask } from '../services/taskService';
import { suggestEstimate } from '../services/aiService';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import TaskCard from '../components/TaskCard';

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' }
];

const BoardView = () => {
  const { id: boardId } = useParams();
  const queryClient = useQueryClient();
  
  const [tasks, setTasks] = useState({ 'todo': [], 'in-progress': [], 'done': [] });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [newTaskStatus, setNewTaskStatus] = useState('todo');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestedEstimate, setSuggestedEstimate] = useState('');
  const [aiReason, setAiReason] = useState('');
  const [aiError, setAiError] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortByFilter, setSortByFilter] = useState('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: boardData, isLoading: boardLoading } = useQuery({
    queryKey: ['board', boardId],
    queryFn: () => getBoard(boardId),
  });

  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks', boardId, debouncedSearchQuery, priorityFilter, sortByFilter],
    queryFn: () => getTasks({ boardId, search: debouncedSearchQuery, priority: priorityFilter, sortBy: sortByFilter }),
  });

  useEffect(() => {
    if (tasksData?.data) {
      const grouped = { 'todo': [], 'in-progress': [], 'done': [] };
      tasksData.data.forEach(task => {
        if (grouped[task.status]) grouped[task.status].push(task);
      });
      setTasks(grouped);
    }
  }, [tasksData]);

  const updateTaskStatus = useMutation({
    mutationFn: updateTask,
    onSuccess: () => {
      queryClient.invalidateQueries(['activity']);
    }
  });

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const sourceCol = source.droppableId;
    const destCol = destination.droppableId;

    const startTasks = Array.from(tasks[sourceCol]);
    const endTasks = sourceCol === destCol ? startTasks : Array.from(tasks[destCol]);
    const [removed] = startTasks.splice(source.index, 1);

    if (sourceCol === destCol) {
      startTasks.splice(destination.index, 0, removed);
      setTasks(prev => ({ ...prev, [sourceCol]: startTasks }));
    } else {
      removed.status = destCol;
      endTasks.splice(destination.index, 0, removed);
      setTasks(prev => ({
        ...prev,
        [sourceCol]: startTasks,
        [destCol]: endTasks
      }));
      // Server update
      updateTaskStatus.mutate({ id: draggableId, status: destCol });
    }
  };

  const createTaskMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks', boardId]);
      queryClient.invalidateQueries(['activity']);
      closeModal();
    }
  });

  const updateTaskMutation = useMutation({
    mutationFn: updateTask,
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks', boardId]);
      queryClient.invalidateQueries(['activity']);
      closeModal();
    }
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks', boardId]);
      queryClient.invalidateQueries(['activity']);
    }
  });

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const taskData = {
      title: newTaskTitle,
      description: newTaskDesc,
      priority: newTaskPriority,
      dueDate: newTaskDueDate || undefined,
      estimatedEffort: suggestedEstimate ? Number(suggestedEstimate) : undefined,
    };

    if (editingTaskId) {
      updateTaskMutation.mutate({ id: editingTaskId, ...taskData });
    } else {
      createTaskMutation.mutate({
        ...taskData,
        boardId: boardId,
        status: newTaskStatus
      });
    }
  };

  const handleEditTask = (task) => {
    setEditingTaskId(task._id);
    setNewTaskTitle(task.title);
    setNewTaskDesc(task.description || '');
    setNewTaskPriority(task.priority);
    setNewTaskStatus(task.status);
    setNewTaskDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
    setSuggestedEstimate(task.estimatedEffort || '');
    setIsModalOpen(true);
  };

  const handleDeleteTask = (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(taskId);
    }
  };

  const handleGetEstimate = async () => {
    if (!newTaskTitle.trim()) return;
    setAiLoading(true);
    setAiError('');
    setAiReason('');
    try {
      const res = await suggestEstimate({ title: newTaskTitle, description: newTaskDesc });
      
      // Parse out the numbers from effort just in case AI still includes text
      const effortNum = parseInt(String(res.data.effort).replace(/\D/g, ''));
      if (effortNum && !isNaN(effortNum)) {
        setSuggestedEstimate(effortNum);
      } else {
        setSuggestedEstimate(res.data.effort);
      }
      
      if (res.data.dueDate) {
        setNewTaskDueDate(res.data.dueDate.split('T')[0]);
      }
      if (res.data.description) {
        setNewTaskDesc(res.data.description);
      }
      if (res.data.reason) {
        setAiReason(res.data.reason);
      }
      if (res.data.priority) {
        setNewTaskPriority(res.data.priority);
      }
      if (res.data.status) {
        setNewTaskStatus(res.data.status);
      }
    } catch(err) {
      if (err.response?.status === 429) {
        setAiError('Gemini AI free limit reached! Try again later.');
      } else {
        setAiError(err.response?.data?.message || 'Failed to get estimate');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTaskId(null);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskPriority('medium');
    setNewTaskStatus('todo');
    setNewTaskDueDate('');
    setSuggestedEstimate('');
    setAiReason('');
    setAiError('');
  };

  if (boardLoading) return (
    <div className="p-8 h-[calc(100vh-8rem)] flex flex-col gap-6">
      <Skeleton className="h-10 w-1/3 mb-4" />
      <div className="flex gap-6 h-full">
        {[1, 2, 3].map(n => <Skeleton key={n} className="w-80 h-full rounded-xl" />)}
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-5rem)] min-h-[750px] flex flex-col animate-fade-in">
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <Link to="/" className="hover:text-blue-600 transition-colors">Boards</Link>
            <span>/</span>
            <span>{boardData?.data?.title}</span>
          </div>
          <h1 className="text-3xl font-bold">{boardData?.data?.title}</h1>
          <p className="text-slate-500 mt-1">{boardData?.data?.description}</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <Button onClick={() => setIsModalOpen(true)}>+ Add Task</Button>
          <div className="text-[13px] font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 border border-indigo-100 dark:border-indigo-500/20 shadow-sm animate-pulse">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
            </svg>
            Drag & drop tasks to change status
          </div>
        </div>
      </div>

      <div className="glass p-3 mb-6 rounded-xl flex flex-wrap gap-4 items-center">
        <Input 
          className="flex-1 min-w-[200px] h-9" 
          placeholder="Search tasks..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)} 
        />
        <select 
          className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select 
          className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
          value={sortByFilter}
          onChange={(e) => setSortByFilter(e.target.value)}
        >
          <option value="">Sort by (Default)</option>
          <option value="dueDate">Due Date</option>
          <option value="createdAt">Date Created</option>
        </select>
      </div>

    <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 min-h-0 overflow-x-auto overflow-y-hidden pb-4">
          <div className="flex gap-6 h-full items-stretch min-w-max">
            {COLUMNS.map(column => (
              <div key={column.id} className="w-[340px] shrink-0 flex flex-col h-full max-h-full rounded-xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 p-2.5 shadow-sm">
                <div className="flex justify-between items-center mb-3 px-1.5 pt-1 border-b border-slate-200 dark:border-slate-700 pb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      column.id === 'todo' ? 'bg-slate-400' :
                      column.id === 'in-progress' ? 'bg-blue-500' : 'bg-emerald-500'
                    }`} />
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{column.title}</h3>
                  </div>
                  <span className="bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 py-0.5 px-2 rounded-md text-[11px] font-bold border border-slate-200 dark:border-slate-700 shadow-sm">
                    {tasks[column.id]?.length || 0}
                  </span>
                </div>
                
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 min-h-0 overflow-y-auto flex flex-col rounded-lg p-1 transition-all duration-200 border-2 ${
                        snapshot.isDraggingOver 
                          ? 'bg-blue-50/50 dark:bg-blue-900/10 border-dashed border-blue-400 dark:border-blue-500/50' 
                          : 'border-transparent'
                      }`}
                    >
                      {tasksLoading ? (
                        <>
                          <Skeleton className="h-24 w-full mb-3 rounded-xl" />
                          <Skeleton className="h-24 w-full mb-3 rounded-xl" />
                        </>
                      ) : (
                        <>
                          {tasks[column.id]?.map((task, index) => (
                            <TaskCard key={task._id} task={task} index={index} onEdit={handleEditTask} onDelete={handleDeleteTask} />
                          ))}
                          
                          {/* Empty State / Drop Target Indicator */}
                          {tasks[column.id]?.length === 0 && !snapshot.isDraggingOver && (
                            <div className="flex-1 w-full rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 min-h-[120px]">
                              <svg className="w-6 h-6 mb-1 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                              </svg>
                              <span className="text-xs font-medium">Drop tasks here</span>
                            </div>
                          )}
                        </>
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </div>
      </DragDropContext>

      {/* Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-bold mb-4">{editingTaskId ? 'Edit Task' : 'Create New Task'}</h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Title <span className="text-red-500">*</span></label>
                  <button 
                    type="button" 
                    onClick={handleGetEstimate} 
                    disabled={aiLoading || !newTaskTitle} 
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-3 py-1.5 rounded-md shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-50 disabled:pointer-events-none transition-all"
                  >
                    {aiLoading ? (
                      <>
                        <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Auto-filling...
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Auto-fill with AI
                      </>
                    )}
                  </button>
                </div>
                <Input value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} autoFocus required placeholder="E.g. Update user authentication" className="text-base" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Description</label>
                <textarea 
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 min-h-[100px] transition-colors"
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Add more details about this task..."
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Status</label>
                  <select 
                    className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 transition-colors"
                    value={newTaskStatus}
                    onChange={(e) => setNewTaskStatus(e.target.value)}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Priority</label>
                  <select 
                    className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 transition-colors"
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Due Date</label>
                  <Input 
                    type="date"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Est. Effort (hrs)
                  </label>
                  <Input 
                    type="number" 
                    min="1"
                    value={suggestedEstimate} 
                    onChange={(e) => setSuggestedEstimate(e.target.value)} 
                    placeholder="e.g. 5"
                  />
                </div>
              </div>
              
              {/* AI Reason Display */}
              {aiReason && (
                <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 p-3 rounded-lg flex gap-3 items-start animate-fade-in">
                  <div className="bg-blue-100 dark:bg-blue-500/30 p-1.5 rounded-full mt-0.5">
                    <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wider mb-0.5">AI Insights</p>
                    <p className="text-sm text-blue-900/80 dark:text-blue-200/80 leading-relaxed">{aiReason}</p>
                  </div>
                </div>
              )}

              {aiError && <p className="text-xs text-red-500 mt-1 font-medium">{aiError}</p>}
              
              <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button type="button" variant="ghost" onClick={closeModal}>Cancel</Button>
                <Button type="submit" isLoading={createTaskMutation.isLoading || updateTaskMutation.isLoading}>
                  {editingTaskId ? 'Save Changes' : 'Create Task'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoardView;
