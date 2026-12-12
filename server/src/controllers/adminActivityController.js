
import ActivityLog from "../models/ActivityLog.js";

export const getAllActivityLogs = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      date = "",
      page = 1,
      limit = 100,
    } = req.query;

    const filter = {};

    if (category && category !== "All Activities") {
      const categoryMap = {
        Salons: "Business",
        Owners: "Owners",
        Subscriptions: "Subscriptions",
        Payments: "Payments",
        Support: "Support",
        Settings: "Settings",
        Other: "Other",
      };

      filter.category = categoryMap[category] || category;
    }

    if (date) {
      const startDate = new Date(`${date}T00:00:00`);
      const endDate = new Date(`${date}T23:59:59.999`);

      if (!Number.isNaN(startDate.getTime())) {
        filter.createdAt = {
          $gte: startDate,
          $lte: endDate,
        };
      }
    }

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { action: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(500, Math.max(1, Number(limit) || 100));

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate("performedBy", "name email")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),

      ActivityLog.countDocuments(filter),
    ]);

    const formattedLogs = logs.map((log) => ({
      ...log,
      message: log.description,
      date: log.createdAt,
      id: log._id.toString(),
      performedBy: log.performedBy
        ? {
            _id: log.performedBy._id,
            name: log.performedBy.name,
            email: log.performedBy.email,
          }
        : null,
    }));

    res.status(200).json({
      success: true,
      logs: formattedLogs,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
    });
  } catch (error) {
    console.error("Get activity logs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch activity logs.",
    });
  }
};
