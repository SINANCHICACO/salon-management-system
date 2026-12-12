import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import LeaveRequest from "../models/LeaveRequest.js";

// Get all leave requests
export const getLeaveRequests = async (req, res) => {
  try {
    const requests = await LeaveRequest.find({
      business: req.business._id,
    })
      .populate("employee", "name role")
      .sort({ createdAt: -1 });

    const formattedRequests = requests.map((request) => ({
      _id: request._id,
      employeeId: request.employee?._id,
      employee: request.employee?.name || "Unknown Employee",
      role: request.employee?.role || "",
      leaveType: request.leaveType,
      fromDate: request.fromDate,
      toDate: request.toDate,
      reason: request.reason,
      status: request.status,
      createdAt: request.createdAt,
    }));

    return res.status(200).json({
      success: true,
      requests: formattedRequests,
    });
  } catch (error) {
    console.error("Get leave requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leave requests",
    });
  }
};

// Create a leave request
export const createLeaveRequest = async (req, res) => {
  try {
    const {
      employeeId,
      leaveType,
      fromDate,
      toDate,
      reason,
    } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(employeeId) ||
      !leaveType ||
      !fromDate ||
      !toDate ||
      !reason?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required leave details",
      });
    }

    const allowedLeaveTypes = [
      "Casual Leave",
      "Sick Leave",
      "Paid Leave",
      "Unpaid Leave",
      "Emergency Leave",
    ];

    if (!allowedLeaveTypes.includes(leaveType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave type",
      });
    }

    const startDate = new Date(`${fromDate}T00:00:00.000Z`);
    const endDate = new Date(`${toDate}T00:00:00.000Z`);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate < startDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid leave date range",
      });
    }

    const employee = await Employee.findOne({
      _id: employeeId,
      business: req.business._id,
      status: "Active",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    const request = await LeaveRequest.create({
      business: req.business._id,
      employee: employeeId,
      leaveType,
      fromDate: startDate,
      toDate: endDate,
      reason: reason.trim(),
      status: "Pending",
    });

    await request.populate("employee", "name role");

    return res.status(201).json({
      success: true,
      message: "Leave request created successfully",
      request: {
        _id: request._id,
        employeeId: request.employee?._id,
        employee: request.employee?.name || "",
        role: request.employee?.role || "",
        leaveType: request.leaveType,
        fromDate: request.fromDate,
        toDate: request.toDate,
        reason: request.reason,
        status: request.status,
        createdAt: request.createdAt,
      },
    });
  } catch (error) {
    console.error("Create leave request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create leave request",
    });
  }
};

// Approve or reject a leave request
export const updateLeaveRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave request ID",
      });
    }

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected",
      });
    }

    const request = await LeaveRequest.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be updated",
      });
    }

    request.status = status;
    await request.save();

    await request.populate("employee", "name role");

    return res.status(200).json({
      success: true,
      message: `Leave request ${status.toLowerCase()} successfully`,
      request: {
        _id: request._id,
        employeeId: request.employee?._id,
        employee: request.employee?.name || "",
        role: request.employee?.role || "",
        leaveType: request.leaveType,
        fromDate: request.fromDate,
        toDate: request.toDate,
        reason: request.reason,
        status: request.status,
        createdAt: request.createdAt,
      },
    });
  } catch (error) {
    console.error("Update leave request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update leave request",
    });
  }
};