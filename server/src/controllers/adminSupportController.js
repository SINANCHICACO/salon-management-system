
import mongoose from "mongoose";
import SupportTicket from "../models/SupportTicket.js";
import Business from "../models/Business.js";

// ==========================================
// HELPERS
// ==========================================

const allowedStatuses = [
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

const allowedPriorities = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

const populateTicket = (query) => {
  return query
    .populate("business", "name email phone")
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .populate("replies.sender", "name email")
    .populate("statusHistory.changedBy", "name email");
};

// ==========================================
// GET ALL SUPPORT TICKETS
// ==========================================

export const getAllSupportTickets = async (req, res) => {
  try {
    const { status, priority, search } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (priority && priority !== "All") {
      filter.priority = priority;
    }

    if (search?.trim()) {
      const searchTerm = search.trim();

      const businesses = await Business.find({
        name: {
          $regex: searchTerm,
          $options: "i",
        },
      }).select("_id");

      filter.$or = [
        {
          ticketNumber: {
            $regex: searchTerm,
            $options: "i",
          },
        },
        {
          subject: {
            $regex: searchTerm,
            $options: "i",
          },
        },
        {
          message: {
            $regex: searchTerm,
            $options: "i",
          },
        },
        {
          business: {
            $in: businesses.map((item) => item._id),
          },
        },
      ];
    }

    const tickets = await populateTicket(
      SupportTicket.find(filter).sort({ createdAt: -1 })
    );

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    console.error("Get support tickets error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch support tickets.",
    });
  }
};

// ==========================================
// GET SINGLE SUPPORT TICKET
// ==========================================

export const getSupportTicketDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const ticket = await populateTicket(
      SupportTicket.findById(id)
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    return res.status(200).json({
      success: true,
      ticket,
    });
  } catch (error) {
    console.error("Get support ticket details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch ticket details.",
    });
  }
};

// ==========================================
// CREATE SUPPORT TICKET
// ==========================================

export const createSupportTicket = async (req, res) => {
  try {
    const {
      businessId,
      subject,
      message,
      priority,
    } = req.body;

    if (
      !businessId ||
      !mongoose.Types.ObjectId.isValid(businessId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid salon is required.",
      });
    }

    if (!subject?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required.",
      });
    }

    if (
      priority &&
      !allowedPriorities.includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket priority.",
      });
    }

    const business = await Business.findById(businessId);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Salon not found.",
      });
    }

    if (!business.owner) {
      return res.status(400).json({
        success: false,
        message: "This salon does not have an assigned owner.",
      });
    }

    const ticket = await SupportTicket.create({
      ticketNumber: `TKT-${Date.now()}`,
      business: business._id,
      createdBy: business.owner,
      subject: subject.trim(),
      message: message.trim(),
      priority: priority || "Medium",
      status: "Open",

      statusHistory: [
        {
          status: "Open",
          changedBy: business.owner,
          note: "Support ticket created.",
        },
      ],
    });

    const populatedTicket = await populateTicket(
      SupportTicket.findById(ticket._id)
    );

    return res.status(201).json({
      success: true,
      message: "Support ticket created successfully.",
      ticket: populatedTicket,
    });
  } catch (error) {
    console.error("Create support ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create support ticket.",
    });
  }
};

// ==========================================
// UPDATE TICKET STATUS / PRIORITY / ASSIGNEE
// ==========================================

export const updateSupportTicket = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      status,
      priority,
      assignedTo,
      note,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const ticket = await SupportTicket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    // UPDATE STATUS

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid ticket status.",
        });
      }

      if (ticket.status !== status) {
        ticket.status = status;

        const now = new Date();

        ticket.resolvedAt =
          status === "Resolved" ? now : null;

        ticket.closedAt =
          status === "Closed" ? now : null;

        ticket.statusHistory.push({
          status,
          changedBy: req.user?._id || null,
          note: note?.trim() || `Status changed to ${status}.`,
          changedAt: now,
        });
      }
    }

    // UPDATE PRIORITY

    if (priority !== undefined) {
      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid ticket priority.",
        });
      }

      ticket.priority = priority;
    }

    // UPDATE ASSIGNEE

    if (assignedTo !== undefined) {
      if (assignedTo === null || assignedTo === "") {
        ticket.assignedTo = null;
      } else if (
        mongoose.Types.ObjectId.isValid(assignedTo)
      ) {
        ticket.assignedTo = assignedTo;
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid admin ID.",
        });
      }
    }

    await ticket.save();

    const updatedTicket = await populateTicket(
      SupportTicket.findById(id)
    );

    return res.status(200).json({
      success: true,
      message: "Support ticket updated successfully.",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Update support ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update support ticket.",
    });
  }
};

// ==========================================
// ADD REPLY TO SUPPORT TICKET
// ==========================================

export const addSupportReply = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    if (!message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reply message is required.",
      });
    }

    const ticket = await SupportTicket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    ticket.replies.push({
      message: message.trim(),
      sender: req.user._id,
      senderRole: "super_admin",
    });

    await ticket.save();

    const updatedTicket = await populateTicket(
      SupportTicket.findById(id)
    );

    return res.status(201).json({
      success: true,
      message: "Reply added successfully.",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Add support reply error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add reply.",
    });
  }
};
