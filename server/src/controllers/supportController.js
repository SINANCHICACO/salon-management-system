
import mongoose from "mongoose";
import SupportTicket from "../models/SupportTicket.js";

// ==========================================
// GET MY SUPPORT TICKETS
// ==========================================

export const getMySupportTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({
      business: req.business._id,
      createdBy: req.user._id,
    })
      .sort({ createdAt: -1 })
      .select("-replies");

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    console.error("Get my support tickets error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your support tickets.",
    });
  }
};

// ==========================================
// CREATE SUPPORT TICKET
// ==========================================

export const createMySupportTicket = async (req, res) => {
  try {
    const { subject, message, priority } = req.body;

    if (!subject?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required.",
      });
    }

    const allowedPriorities = [
      "Low",
      "Medium",
      "High",
      "Urgent",
    ];

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket priority.",
      });
    }

    const ticket = await SupportTicket.create({
      ticketNumber: `TKT-${Date.now()}-${Math.floor(
        Math.random() * 10000
      )}`,
      business: req.business._id,
      createdBy: req.user._id,
      subject: subject.trim(),
      message: message.trim(),
      priority: priority || "Medium",
    });

    const populatedTicket = await SupportTicket.findById(ticket._id)
      .populate("business", "name")
      .populate("createdBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Support ticket created successfully.",
      ticket: populatedTicket,
    });
  } catch (error) {
    console.error("Create my support ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create support ticket.",
    });
  }
};

// ==========================================
// GET MY TICKET DETAILS
// ==========================================

export const getMySupportTicketDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const ticket = await SupportTicket.findOne({
      _id: id,
      business: req.business._id,
      createdBy: req.user._id,
    })
      .populate("business", "name")
      .populate("createdBy", "name email")
      .populate("replies.sender", "name email");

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
    console.error("Get my ticket details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch ticket details.",
    });
  }
};

// ==========================================
// REPLY TO MY SUPPORT TICKET
// ==========================================

export const addMySupportReply = async (req, res) => {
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

    const ticket = await SupportTicket.findOne({
      _id: id,
      business: req.business._id,
      createdBy: req.user._id,
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    if (["Resolved", "Closed"].includes(ticket.status)) {
      return res.status(400).json({
        success: false,
        message: "This ticket is already closed for replies.",
      });
    }

    ticket.replies.push({
      message: message.trim(),
      sender: req.user._id,
      senderRole: "salon_owner",
    });

    await ticket.save();

    const updatedTicket = await SupportTicket.findById(ticket._id)
      .populate("business", "name")
      .populate("createdBy", "name email")
      .populate("replies.sender", "name email");

    return res.status(201).json({
      success: true,
      message: "Reply sent successfully.",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Add my support reply error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send reply.",
    });
  }
};
