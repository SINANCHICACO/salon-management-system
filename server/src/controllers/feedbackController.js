import Feedback from "../models/Feedback.js";

// GET /api/feedback
export const getFeedback = async (req, res) => {
  try {
    const {
      search,
      status,
      rating,
      category,
      page = 1,
      limit = 100,
    } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (rating && rating !== "All") {
      const parsedRating = Number(rating);

      if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        return res.status(400).json({
          message: "Invalid rating filter.",
        });
      }

      filter.rating = parsedRating;
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search?.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { customer: searchRegex },
        { phone: searchRegex },
        { service: searchRegex },
        { employee: searchRegex },
        { message: searchRegex },
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(500, Math.max(1, Number(limit) || 100));

    const [feedback, total] = await Promise.all([
      Feedback.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),

      Feedback.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: feedback.length,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageLimit),
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch feedback.",
      error: error.message,
    });
  }
};

// GET /api/feedback/:id
export const getFeedbackById = async (req, res) => {
  try {
    const feedback = await Feedback.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback not found.",
      });
    }

    res.status(200).json({
      success: true,
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch feedback.",
      error: error.message,
    });
  }
};

// PATCH /api/feedback/:id/status
export const updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["New", "In Review", "Resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid feedback status.",
      });
    }

    const feedback = await Feedback.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      {
        $set: { status },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Feedback status updated successfully.",
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update feedback status.",
      error: error.message,
    });
  }
};

// PATCH /api/feedback/:id/response
export const respondToFeedback = async (req, res) => {
  try {
    const { response } = req.body;

    if (!response || !response.trim()) {
      return res.status(400).json({
        message: "Please enter a response.",
      });
    }

    const feedback = await Feedback.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      {
        $set: {
          response: response.trim(),
          status: "Resolved",
          respondedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Response saved successfully.",
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save feedback response.",
      error: error.message,
    });
  }
};