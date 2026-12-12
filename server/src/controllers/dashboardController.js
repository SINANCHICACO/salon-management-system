
import Appointment from "../models/Appointment.js";
import Customer from "../models/Customer.js";
import Invoice from "../models/Invoice.js";
import Expense from "../models/Expense.js";

export const getDashboard = async (req, res) => {
  try {
    const businessId = req.business._id;

    // Use the server's local date for today's appointment lookup.
    const now = new Date();

    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    const monthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const nextMonthStart = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    );

    const [
      totalCustomers,
      totalRevenueResult,
      paidInvoiceCount,
      todayAppointments,
      todayAppointmentCount,
      monthlyRevenueResult,
      monthlyExpensesResult,
      totalAppointmentCount,
    ] = await Promise.all([
      Customer.countDocuments({
        business: businessId,
      }),

      Invoice.aggregate([
        {
          $match: {
            business: businessId,
            paymentStatus: { $in: ["Paid", "Partial"] },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$paidAmount" },
          },
        },
      ]),

      Invoice.countDocuments({
        business: businessId,
        paymentStatus: { $in: ["Paid", "Partial"] },
        paidAmount: { $gt: 0 },
      }),

      Appointment.find({
        business: businessId,
        date: today,
      })
        .sort({ time: 1 })
        .limit(10)
        .lean(),

      Appointment.countDocuments({
        business: businessId,
        date: today,
      }),

      Invoice.aggregate([
        {
          $match: {
            business: businessId,
            invoiceDate: {
              $gte: monthStart,
              $lt: nextMonthStart,
            },
            paymentStatus: { $in: ["Paid", "Partial"] },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$paidAmount" },
          },
        },
      ]),

      Expense.aggregate([
        {
          $match: {
            business: businessId,
            date: {
              $gte: monthStart,
              $lt: nextMonthStart,
            },
            status: "Paid",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),

      Appointment.countDocuments({
        business: businessId,
      }),
    ]);

    const totalRevenue = totalRevenueResult[0]?.total || 0;
    const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;
    const monthlyExpenses = monthlyExpensesResult[0]?.total || 0;

    const averageSales =
      paidInvoiceCount > 0
        ? totalRevenue / paidInvoiceCount
        : 0;

    res.status(200).json({
      success: true,

      stats: {
        totalRevenue,
        todayAppointments: todayAppointmentCount,
        totalCustomers,
        averageSales,
        totalAppointments: totalAppointmentCount,
      },

      appointments: todayAppointments,

      businessOverview: {
        monthlyRevenue,
        monthlyExpenses,
        estimatedProfit: monthlyRevenue - monthlyExpenses,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard data.",
    });
  }
};
