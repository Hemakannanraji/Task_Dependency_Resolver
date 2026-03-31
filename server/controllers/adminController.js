import User from "../models/User.js";
import Task from "../models/Task.js";

const getAdminSummary = async (req, res) => {
  try {
    const [userCount, taskCount, taskGroups, users] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([
        {
          $group: {
            _id: "$assignedTo",
            total: { $sum: 1 },
            completed: {
              $sum: {
                $cond: [{ $eq: ["$status", "Completed"] }, 1, 0],
              },
            },
          },
        },
      ]),
      User.find({}, "name email role").lean(),
    ]);

    const map = new Map();
    taskGroups.forEach((g) => {
      if (g._id) {
        map.set(String(g._id), { total: g.total, completed: g.completed });
      }
    });

    const perUser = users
      .filter((u) => u.role !== "Admin")
      .map((u) => {
        const stats = map.get(String(u._id)) || { total: 0, completed: 0 };
        const completionRate =
          stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);
        return {
          id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          totalTasks: stats.total,
          completedTasks: stats.completed,
          completionRate,
        };
      });

    return res.json({
      totals: {
        users: userCount,
        tasks: taskCount,
      },
      perUser,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load admin summary", error });
  }
};

const getCompletionRequestsCount = async (req, res) => {
  try {
    const count = await Task.countDocuments({
      completionRequested: true,
      completionReviewStatus: "pending",
    });
    return res.json({ count });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch request count" });
  }
};

export { getAdminSummary, getCompletionRequestsCount };
