import User from "../models/User.js";
import Task from "../models/Task.js";

const getReport = async (req, res) => {
  try {
    const now = new Date();
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(now.getDate() - 56);

    const totalTasksPromise = Task.countDocuments();
    const statusCountsPromise = Task.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const overdueTasksPromise = Task.countDocuments({
      dueDate: { $lt: now },
      status: { $ne: "Completed" },
    });
    const avgDepsPromise = Task.aggregate([
      {
        $project: {
          deps: { $size: { $ifNull: ["$dependencies", []] } },
        },
      },
      { $group: { _id: null, avgDeps: { $avg: "$deps" } } },
    ]);

    const createdByWeekPromise = Task.aggregate([
      { $match: { createdAt: { $gte: eightWeeksAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%U", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const completedByWeekPromise = Task.aggregate([
      { $match: { status: "Completed", updatedAt: { $gte: eightWeeksAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%U", date: "$updatedAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const topBlockingPromise = Task.aggregate([
      { $unwind: "$dependencies" },
      { $group: { _id: "$dependencies", dependents: { $sum: 1 } } },
      { $sort: { dependents: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "tasks",
          localField: "_id",
          foreignField: "_id",
          as: "task",
        },
      },
      { $unwind: "$task" },
      {
        $project: {
          _id: 0,
          taskId: "$task._id",
          title: "$task.title",
          dependents: 1,
        },
      },
    ]);

    const usersPromise = User.find({}, "name email role").lean();
    const perUserPromise = Task.aggregate([
      {
        $group: {
          _id: "$assignedTo",
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ["$status", "Completed"] },
                    { $lt: ["$dueDate", now] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const [
      totalTasks,
      statusCounts,
      overdueTasks,
      avgDeps,
      createdByWeek,
      completedByWeek,
      topBlocking,
      users,
      perUserAgg,
    ] = await Promise.all([
      totalTasksPromise,
      statusCountsPromise,
      overdueTasksPromise,
      avgDepsPromise,
      createdByWeekPromise,
      completedByWeekPromise,
      topBlockingPromise,
      usersPromise,
      perUserPromise,
    ]);

    const statusMap = statusCounts.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    const completedCount = statusMap.Completed || 0;
    const completionRate =
      totalTasks === 0 ? 0 : Math.round((completedCount / totalTasks) * 100);

    const userStatsMap = new Map();
    perUserAgg.forEach((row) => {
      if (row._id) {
        userStatsMap.set(String(row._id), row);
      }
    });

    const perUser = users
      .filter((u) => u.role !== "Admin")
      .map((u) => {
        const stats = userStatsMap.get(String(u._id)) || {
          total: 0,
          completed: 0,
          overdue: 0,
        };
        const rate =
          stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);
        return {
          id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          totalTasks: stats.total,
          completedTasks: stats.completed,
          overdueTasks: stats.overdue,
          completionRate: rate,
        };
      });

    return res.json({
      totals: {
        totalTasks,
        completed: completedCount,
        pending: statusMap.Pending || 0,
        inProgress: statusMap["In Progress"] || 0,
        blocked: statusMap.Blocked || 0,
        overdue: overdueTasks,
        completionRate,
      },
      dependencyHealth: {
        blockedPercent:
          totalTasks === 0 ? 0 : Math.round(((statusMap.Blocked || 0) / totalTasks) * 100),
        avgDependencies: avgDeps[0]?.avgDeps ? Math.round(avgDeps[0].avgDeps * 10) / 10 : 0,
        topBlocking,
      },
      trends: {
        createdByWeek,
        completedByWeek,
      },
      perUser,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load report", error });
  }
};

export { getReport };
