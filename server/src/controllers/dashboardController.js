
import Appointment from "../models/Appointment.js";
import Customer from "../models/Customer.js";
import Invoice from "../models/Invoice.js";
import Expense from "../models/Expense.js";
import Purchase from "../models/Purchase.js";
import Business from "../models/Business.js";
import Employee from "../models/Employee.js";
import Inventory from "../models/Inventory.js";

// =====================================================
// INDIVIDUAL SALON DASHBOARD
// Existing business-specific dashboard
// =====================================================

export const getDashboard = async (req, res) => {
  try {
    const businessId = req.business._id;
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
      Customer.countDocuments({ business: businessId }),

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

      Appointment.countDocuments({ business: businessId }),
    ]);

    const totalRevenue = totalRevenueResult[0]?.total || 0;
    const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;
    const monthlyExpenses = monthlyExpensesResult[0]?.total || 0;

    const averageSales =
      paidInvoiceCount > 0 ? totalRevenue / paidInvoiceCount : 0;

    return res.status(200).json({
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

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard data.",
    });
  }
};

// =====================================================
// DATE HELPERS FOR OVERALL DASHBOARD
// =====================================================

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateRange = (period, startDate, endDate) => {
  const now = new Date();

  let start;
  let end;

  if (period === "custom") {
    if (
      !startDate ||
      !endDate ||
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
    ) {
      throw new Error(
        "Custom date range requires valid startDate and endDate."
      );
    }

    start = new Date(`${startDate}T00:00:00`);
    end = new Date(`${endDate}T00:00:00`);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start > end
    ) {
      throw new Error("Invalid custom date range.");
    }

    end.setDate(end.getDate() + 1);
  } else if (period === "today") {
    start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    end = new Date(start);
    end.setDate(end.getDate() + 1);
  } else if (period === "week") {
    start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const day = start.getDay();
    const daysSinceMonday = (day + 6) % 7;

    start.setDate(start.getDate() - daysSinceMonday);

    end = new Date(start);
    end.setDate(end.getDate() + 7);
  } else {
    start = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    end = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    );
  }

  return {
    start,
    end,
    startString: formatDate(start),
    endString: formatDate(
      new Date(
        end.getFullYear(),
        end.getMonth(),
        end.getDate() - 1
      )
    ),
  };
};

// =====================================================
// OVERALL DASHBOARD
// Aggregates data across all active businesses
// belonging to the authenticated salon owner.
// =====================================================

export const getOverallDashboard = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const period = req.query.period || "month";

    const allowedPeriods = [
      "today",
      "week",
      "month",
      "custom",
    ];

    if (!allowedPeriods.includes(period)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date filter.",
      });
    }

    let range;

    try {
      range = getDateRange(
        period,
        req.query.startDate,
        req.query.endDate
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    // Only active businesses belonging to this owner.
    const businesses = await Business.find({
      owner: ownerId,
      status: "active",
    })
      .select("_id name businessType")
      .lean();

    // Empty business response.
    if (!businesses.length) {
      return res.status(200).json({
        success: true,
        period,

        dateRange: {
          startDate: range.startString,
          endDate: range.endString,
        },

        summary: {
          totalBusinesses: 0,

          totalRevenue: 0,
          totalExpenses: 0,
          estimatedProfit: 0,

          totalCustomers: 0,
          totalActiveCustomers: 0,
          totalInactiveCustomers: 0,

          totalEmployees: 0,
          totalActiveEmployees: 0,
          totalInactiveEmployees: 0,

          totalAppointments: 0,

          totalPurchases: 0,
          totalPurchasePaid: 0,
          totalPurchasePending: 0,

          totalProducts: 0,
          totalStockQuantity: 0,
          totalStockValue: 0,
          totalLowStockItems: 0,
          totalOutOfStockItems: 0,
        },

        businessBreakdown: [],
        revenueExpenseTrend: [],
        appointmentBreakdown: {},
        purchaseSummary: {
          totalPurchases: 0,
          totalPaid: 0,
          totalPending: 0,
          statuses: {},
        },
      });
    }

    const businessIds = businesses.map(
      (business) => business._id
    );

    const dateMatch = {
      $gte: range.start,
      $lt: range.end,
    };

    const appointmentDateMatch = {
      $gte: range.startString,
      $lte: range.endString,
    };

    // =================================================
    // AGGREGATIONS
    // =================================================

    const [
      revenueByBusiness,
      expensesByBusiness,
      customersByBusiness,
      customersByStatus,
      employeesByStatus,
      appointmentsByBusiness,
      appointmentStatuses,
      purchasesByBusiness,
      purchaseStatuses,
      revenueTrend,
      expenseTrend,
      inventoryByBusiness,
    ] = await Promise.all([
      // 1. Revenue by business.
      Invoice.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            invoiceDate: dateMatch,
            paymentStatus: { $in: ["Paid", "Partial"] },
            paidAmount: { $gt: 0 },
          },
        },
        {
          $group: {
            _id: "$business",
            revenue: { $sum: "$paidAmount" },
            invoiceCount: { $sum: 1 },
          },
        },
      ]),

      // 2. Paid expenses by business.
      Expense.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            date: dateMatch,
            status: "Paid",
          },
        },
        {
          $group: {
            _id: "$business",
            expenses: { $sum: "$amount" },
            expenseCount: { $sum: 1 },
          },
        },
      ]),

      // 3. Total customers by business.
      Customer.aggregate([
        {
          $match: {
            business: { $in: businessIds },
          },
        },
        {
          $group: {
            _id: "$business",
            customers: { $sum: 1 },
          },
        },
      ]),

      // 4. Active and inactive customers by business.
      Customer.aggregate([
        {
          $match: {
            business: { $in: businessIds },
          },
        },
        {
          $group: {
            _id: {
              business: "$business",
              status: "$status",
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // 5. Active and inactive employees by business.
      Employee.aggregate([
        {
          $match: {
            business: { $in: businessIds },
          },
        },
        {
          $group: {
            _id: {
              business: "$business",
              status: "$status",
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // 6. Appointments by business.
      Appointment.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            date: appointmentDateMatch,
          },
        },
        {
          $group: {
            _id: "$business",
            appointments: { $sum: 1 },
          },
        },
      ]),

      // 7. Appointment status breakdown.
      Appointment.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            date: appointmentDateMatch,
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      // 8. Purchases by business.
      Purchase.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            purchaseDate: dateMatch,
            purchaseStatus: { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: "$business",
            totalPurchases: { $sum: "$totalAmount" },
            totalPaid: { $sum: "$paidAmount" },
            purchaseCount: { $sum: 1 },
          },
        },
      ]),

      // 9. Purchase payment status breakdown.
      Purchase.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            purchaseDate: dateMatch,
            purchaseStatus: { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: "$paymentStatus",
            count: { $sum: 1 },
            amount: { $sum: "$totalAmount" },
            paid: { $sum: "$paidAmount" },
          },
        },
      ]),

      // 10. Revenue trend.
      Invoice.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            invoiceDate: dateMatch,
            paymentStatus: { $in: ["Paid", "Partial"] },
            paidAmount: { $gt: 0 },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$invoiceDate",
              },
            },
            revenue: { $sum: "$paidAmount" },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]),

      // 11. Expense trend.
      Expense.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            date: dateMatch,
            status: "Paid",
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$date",
              },
            },
            expenses: { $sum: "$amount" },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]),

      // 12. Current inventory statistics by business.
      Inventory.aggregate([
        {
          $match: {
            business: { $in: businessIds },
            status: "Active",
          },
        },
        {
          $group: {
            _id: "$business",

            totalProducts: { $sum: 1 },

            totalQuantity: { $sum: "$quantity" },

            stockValue: {
              $sum: {
                $multiply: ["$quantity", "$costPrice"],
              },
            },

            lowStockItems: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: ["$quantity", 0] },
                      { $lte: ["$quantity", "$minimumStock"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            outOfStockItems: {
              $sum: {
                $cond: [
                  { $eq: ["$quantity", 0] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    // =================================================
    // CONVERT AGGREGATIONS INTO LOOKUP MAPS
    // =================================================

    const revenueMap = new Map(
      revenueByBusiness.map((item) => [
        String(item._id),
        item,
      ])
    );

    const expenseMap = new Map(
      expensesByBusiness.map((item) => [
        String(item._id),
        item,
      ])
    );

    const customerMap = new Map(
      customersByBusiness.map((item) => [
        String(item._id),
        item.customers,
      ])
    );

    // Customer status map.
    const customerStatusMap = new Map();

    customersByStatus.forEach((item) => {
      const businessId = String(item._id.business);

      if (!customerStatusMap.has(businessId)) {
        customerStatusMap.set(businessId, {
          active: 0,
          inactive: 0,
        });
      }

      const data = customerStatusMap.get(businessId);

      if (item._id.status === "Active") {
        data.active = item.count;
      } else if (item._id.status === "Inactive") {
        data.inactive = item.count;
      }
    });

    // Employee status map.
    const employeeStatusMap = new Map();

    employeesByStatus.forEach((item) => {
      const businessId = String(item._id.business);

      if (!employeeStatusMap.has(businessId)) {
        employeeStatusMap.set(businessId, {
          active: 0,
          inactive: 0,
        });
      }

      const data = employeeStatusMap.get(businessId);

      if (item._id.status === "Active") {
        data.active = item.count;
      } else if (item._id.status === "Inactive") {
        data.inactive = item.count;
      }
    });

    const appointmentMap = new Map(
      appointmentsByBusiness.map((item) => [
        String(item._id),
        item.appointments,
      ])
    );

    const purchaseMap = new Map(
      purchasesByBusiness.map((item) => [
        String(item._id),
        item,
      ])
    );

    const inventoryMap = new Map(
      inventoryByBusiness.map((item) => [
        String(item._id),
        item,
      ])
    );

    // =================================================
    // BUSINESS-WISE BREAKDOWN
    // =================================================

    const businessBreakdown = businesses.map((business) => {
      const id = String(business._id);

      const revenueData = revenueMap.get(id);
      const expenseData = expenseMap.get(id);
      const purchaseData = purchaseMap.get(id);
      const inventoryData = inventoryMap.get(id);

      const customerStatus = customerStatusMap.get(id) || {
        active: 0,
        inactive: 0,
      };

      const employeeStatus = employeeStatusMap.get(id) || {
        active: 0,
        inactive: 0,
      };

      const revenue = revenueData?.revenue || 0;
      const expenses = expenseData?.expenses || 0;

      const activeCustomers = customerStatus.active;
      const inactiveCustomers = customerStatus.inactive;

      const activeEmployees = employeeStatus.active;
      const inactiveEmployees = employeeStatus.inactive;

      return {
        businessId: id,
        businessName: business.name,
        businessType: business.businessType,

        // Financial data.
        revenue,
        expenses,
        estimatedProfit: revenue - expenses,

        // Customer data.
        customers: customerMap.get(id) || 0,
        activeCustomers,
        inactiveCustomers,

        // Employee data.
        employees: activeEmployees + inactiveEmployees,
        activeEmployees,
        inactiveEmployees,

        // Appointment data.
        appointments: appointmentMap.get(id) || 0,

        // Invoice and expense counts.
        invoiceCount: revenueData?.invoiceCount || 0,
        expenseCount: expenseData?.expenseCount || 0,

        // Purchase data.
        totalPurchases: purchaseData?.totalPurchases || 0,
        totalPurchasePaid: purchaseData?.totalPaid || 0,
        purchaseCount: purchaseData?.purchaseCount || 0,

        // Inventory data.
        totalProducts: inventoryData?.totalProducts || 0,
        totalQuantity: inventoryData?.totalQuantity || 0,
        stockValue: inventoryData?.stockValue || 0,
        lowStockItems: inventoryData?.lowStockItems || 0,
        outOfStockItems: inventoryData?.outOfStockItems || 0,
      };
    });

    // =================================================
    // COMBINED TOTALS
    // =================================================

    const sum = (items, field) =>
      items.reduce(
        (total, item) => total + (item[field] || 0),
        0
      );

    const totalRevenue = sum(
      businessBreakdown,
      "revenue"
    );

    const totalExpenses = sum(
      businessBreakdown,
      "expenses"
    );

    const totalCustomers = sum(
      businessBreakdown,
      "customers"
    );

    const totalActiveCustomers = sum(
      businessBreakdown,
      "activeCustomers"
    );

    const totalInactiveCustomers = sum(
      businessBreakdown,
      "inactiveCustomers"
    );

    const totalEmployees = sum(
      businessBreakdown,
      "employees"
    );

    const totalActiveEmployees = sum(
      businessBreakdown,
      "activeEmployees"
    );

    const totalInactiveEmployees = sum(
      businessBreakdown,
      "inactiveEmployees"
    );

    const totalAppointments = sum(
      businessBreakdown,
      "appointments"
    );

    const totalPurchases = sum(
      businessBreakdown,
      "totalPurchases"
    );

    const totalPurchasePaid = sum(
      businessBreakdown,
      "totalPurchasePaid"
    );

    const totalPurchasePending = Math.max(
      0,
      totalPurchases - totalPurchasePaid
    );

    // Inventory totals.
    const totalProducts = sum(
      businessBreakdown,
      "totalProducts"
    );

    const totalStockQuantity = sum(
      businessBreakdown,
      "totalQuantity"
    );

    const totalStockValue = sum(
      businessBreakdown,
      "stockValue"
    );

    const totalLowStockItems = sum(
      businessBreakdown,
      "lowStockItems"
    );

    const totalOutOfStockItems = sum(
      businessBreakdown,
      "outOfStockItems"
    );

    // =================================================
    // REVENUE AND EXPENSE TREND
    // =================================================

    const trendMap = new Map();

    revenueTrend.forEach((item) => {
      trendMap.set(item._id, {
        date: item._id,
        revenue: item.revenue,
        expenses: 0,
      });
    });

    expenseTrend.forEach((item) => {
      const existing = trendMap.get(item._id) || {
        date: item._id,
        revenue: 0,
        expenses: 0,
      };

      existing.expenses = item.expenses;

      trendMap.set(item._id, existing);
    });

    const revenueExpenseTrend = Array.from(
      trendMap.values()
    )
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item) => ({
        ...item,
        profit: item.revenue - item.expenses,
      }));

    // =================================================
    // APPOINTMENT STATUS BREAKDOWN
    // =================================================

    const appointmentBreakdown = {};

    appointmentStatuses.forEach((item) => {
      appointmentBreakdown[item._id] = item.count;
    });

    // =================================================
    // PURCHASE SUMMARY
    // =================================================

    const purchaseSummary = {
      totalPurchases,
      totalPaid: totalPurchasePaid,
      totalPending: totalPurchasePending,
      statuses: {},
    };

    purchaseStatuses.forEach((item) => {
      purchaseSummary.statuses[item._id] = {
        count: item.count,
        amount: item.amount,
        paid: item.paid,
      };
    });

    // =================================================
    // FINAL RESPONSE
    // =================================================

    return res.status(200).json({
      success: true,

      period,

      dateRange: {
        startDate: range.startString,
        endDate: range.endString,
      },

      summary: {
        totalBusinesses: businesses.length,

        // Financial totals.
        totalRevenue,
        totalExpenses,
        estimatedProfit: totalRevenue - totalExpenses,

        // Customer totals.
        totalCustomers,
        totalActiveCustomers,
        totalInactiveCustomers,

        // Employee totals.
        totalEmployees,
        totalActiveEmployees,
        totalInactiveEmployees,

        // Appointment totals.
        totalAppointments,

        // Purchase totals.
        totalPurchases,
        totalPurchasePaid,
        totalPurchasePending,

        // Inventory totals.
        totalProducts,
        totalStockQuantity,
        totalStockValue,
        totalLowStockItems,
        totalOutOfStockItems,
      },

      businessBreakdown,

      revenueExpenseTrend,

      appointmentBreakdown,

      purchaseSummary,
    });
  } catch (error) {
    console.error("Overall dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load overall dashboard data.",
    });
  }
};