const Task = require('../models/Task');
const Board = require('../models/Board');

const getDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    const tasks = await Task.find({ owner: userId }).populate('board', 'title');
    
    let totalTasks = tasks.length;
    let completedTasks = 0;
    let inProgressTasks = 0;
    let overdueTasksCount = 0;
    
    const now = new Date();

    // Maps for tasksByStatus and tasksByPriority
    const statusCounts = { 'todo': 0, 'in-progress': 0, 'done': 0 };
    const priorityCounts = { 'low': 0, 'medium': 0, 'high': 0 };
    const overdueTasksList = [];

    tasks.forEach(task => {
      // Status
      if (task.status === 'done') completedTasks++;
      if (task.status === 'in-progress') inProgressTasks++;
      if (statusCounts[task.status] !== undefined) statusCounts[task.status]++;

      // Priority
      if (priorityCounts[task.priority] !== undefined) priorityCounts[task.priority]++;

      // Overdue
      if (task.status !== 'done' && task.dueDate && new Date(task.dueDate) < now) {
        overdueTasksCount++;
        overdueTasksList.push(task);
      }
    });

    // Sort overdue tasks by date (most overdue first) and grab top 5
    overdueTasksList.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    const topOverdueTasks = overdueTasksList.slice(0, 5);

    const completionPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const totalBoards = await Board.countDocuments({ owner: userId });

    const tasksByStatus = [
      { _id: 'todo', count: statusCounts['todo'] },
      { _id: 'in-progress', count: statusCounts['in-progress'] },
      { _id: 'done', count: statusCounts['done'] }
    ];

    const tasksByPriority = [
      { _id: 'high', count: priorityCounts['high'] },
      { _id: 'medium', count: priorityCounts['medium'] },
      { _id: 'low', count: priorityCounts['low'] }
    ];

    res.status(200).json({
      success: true,
      data: {
        totalTasks,
        completedTasks,
        inProgressTasks,
        overdueTasks: overdueTasksCount,
        completionPercentage,
        totalBoards,
        tasksByStatus,
        tasksByPriority,
        topOverdueTasks
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getDashboardAnalytics };
