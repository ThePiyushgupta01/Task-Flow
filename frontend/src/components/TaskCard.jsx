import React from 'react';
import { Draggable } from '@hello-pangea/dnd';

const TaskCard = ({ task, index, onEdit, onDelete }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  const formattedDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : null;

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`group bg-white dark:bg-slate-900 p-3 rounded-[10px] border mb-2.5 transition-all duration-200 select-none flex gap-2 ${
            snapshot.isDragging 
              ? 'border-blue-500/50 shadow-2xl ring-1 ring-blue-500/20 scale-[1.04] rotate-2 z-50 cursor-grabbing' 
              : 'border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing hover:border-slate-300 dark:hover:border-slate-700'
          }`}
          style={{ ...provided.draggableProps.style }}
        >
          {/* Drag Handle */}
          <div 
            className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity mt-1 cursor-grab active:cursor-grabbing"
            {...provided.dragHandleProps}
          >
            <svg width="12" height="24" viewBox="0 0 16 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="6" cy="6" r="1.5" fill="currentColor"/>
              <circle cx="10" cy="6" r="1.5" fill="currentColor"/>
              <circle cx="6" cy="12" r="1.5" fill="currentColor"/>
              <circle cx="10" cy="12" r="1.5" fill="currentColor"/>
              <circle cx="6" cy="18" r="1.5" fill="currentColor"/>
              <circle cx="10" cy="18" r="1.5" fill="currentColor"/>
            </svg>
          </div>
          
          {/* Card Content */}
          <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1.5 gap-2">
            <span className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${
              task.priority === 'high' ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10' :
              task.priority === 'medium' ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' :
              'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
            }`}>
              {task.priority === 'high' && <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>}
              {task.priority === 'medium' && <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>}
              {task.priority === 'low' && <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>}
              <span className="capitalize">{task.priority}</span>
            </span>
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button type="button" onClick={() => onEdit(task)} className="p-1 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              </button>
              <button type="button" onClick={() => onDelete(task._id)} className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
          
          <h4 className="font-medium text-sm text-slate-900 dark:text-slate-100 leading-snug mb-1">{task.title}</h4>
          {task.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2 leading-relaxed">{task.description}</p>
          )}
          <div className="flex justify-between items-end mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/50">
             <div className="flex items-center gap-2">
               {task.estimatedEffort && (
                 <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 px-1 py-0.5 rounded">
                   <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                   </svg>
                   {task.estimatedEffort}h
                 </div>
               )}
               {formattedDate && (
                 <div className={`flex items-center gap-1 text-[11px] font-medium px-1 py-0.5 rounded ${
                   isOverdue ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10' : 'text-slate-500 dark:text-slate-400'
                 }`}>
                   <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                   </svg>
                   {formattedDate}
                 </div>
               )}
             </div>
             <div className="w-6 h-6 shrink-0 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-[10px] font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800" title="Assignee">
               {task.user?.name?.charAt(0) || 'U'}
             </div>
          </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
