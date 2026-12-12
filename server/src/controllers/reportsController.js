
import Appointment from "../models/Appointment.js";
import Customer from "../models/Customer.js";
import Employee from "../models/Employee.js";
import Expense from "../models/Expense.js";
import Invoice from "../models/Invoice.js";

const getDateRange = (query) => {
  const now = new Date();
  let startDate;
  let endDate = new Date(now);

  if (query.startDate || query.endDate) {
    startDate = query.startDate
      ? new Date(`${query.startDate}T00:00:00.000Z`)
      : new Date(0);

    endDate = query.endDate
      ? new Date(`${query.endDate}T23:59:59.999Z`)
      : new Date(now);
  } else {
    const period = query.period || "30";

    if (period === "year") {
      startDate = new Date(Date.UTC(now.getFullYear(), 0, 1));
    } else {
      const days = [7, 30, 90, 180].includes(Number(period))
        ? Number(period)
        : 30;

      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - days);
    }
  }

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    startDate > endDate
  ) {
    const error = new Error("Invalid report date range.");
    error.statusCode = 400;
    throw error;
  }

  return { startDate, endDate };
};

const dateKey = (date) => {
  const value = new Date(date);

  return value.toISOString().slice(0, 10);
};

const monthKey = (date) => {
  const value = new Date(date);

  return `${value.getUTCFullYear()}-${String(
    value.getUTCMonth() + 1
  ).padStart(2, "0")}`;
};

const monthLabel = (key) => {
  const [year, month] = key.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(
    "en-IN",
    {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  );
};

const getPeriodKeys = (startDate, endDate) => {
  const keys = [];
  const cursor = new Date(
    Date.UTC(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth(),
      1
    )
  );

  const last = new Date(
    Date.UTC(
      endDate.getUTCFullYear(),
      endDate.getUTCMonth(),
      1
    )
  );

  while (cursor <= last) {
    keys.push(monthKey(cursor));
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return keys;
};

const buildRevenueTrend = (
  invoices,
  expenses,
  startDate,
  endDate
) => {
  const keys = getPeriodKeys(startDate, endDate);

  const revenueMap = {};
  const expenseMap = {};

  keys.forEach((key) => {
    revenueMap[key] = 0;
    expenseMap[key] = 0;
  });

  invoices.forEach((invoice) => {
    const key = monthKey(invoice.invoiceDate);

    if (key in revenueMap) {
      revenueMap[key] += Number(invoice.paidAmount || 0);
    }
  });

  expenses.forEach((expense) => {
    const key = monthKey(expense.date);

    if (key in expenseMap && expense.status === "Paid") {
      expenseMap[key] += Number(expense.amount || 0);
    }
  });

  return keys.map((key) => ({
    month: monthLabel(key),
    revenue: Math.round(revenueMap[key]),
    expenses: Math.round(expenseMap[key]),
  }));
};

const buildServicePerformance = (invoices) => {
  const services = {};

  invoices.forEach((invoice) => {
    (invoice.items || []).forEach((item) => {
      const name = item.serviceName || "Other";

      if (!services[name]) {
        services[name] = {
          name,
          bookings: 0,
          revenue: 0,
        };
      }

      services[name].bookings += Number(item.quantity || 1);
      services[name].revenue += Number(item.lineTotal || 0);
    });
  });

  return Object.values(services).sort(
    (a, b) => b.revenue - a.revenue
  );
};

const buildEmployeePerformance = (appointments) => {
  const employees = {};

  appointments.forEach((appointment) => {
    const name = appointment.employee || "Unassigned";

    if (!employees[name]) {
      employees[name] = {
        name,
        appointments: 0,
        revenue: 0,
      };
    }

    if (appointment.status === "Completed") {
      employees[name].appointments += 1;

      // This is completed appointment value, not collected invoice revenue.
      employees[name].revenue += Number(appointment.amount || 0);
    }
  });

  return Object.values(employees).sort(
    (a, b) => b.revenue - a.revenue
  );
};

const buildAppointmentTrend = (appointments) => {
  const days = {};

  appointments.forEach((appointment) => {
    const key = appointment.date;

    if (!days[key]) {
      days[key] = {
        date: key,
        name: new Date(`${key}T00:00:00`).toLocaleDateString(
          "en-IN",
          {
            weekday: "short",
          }
        ),
        completed: 0,
        cancelled: 0,
        noShow: 0,
      };
    }

    if (appointment.status === "Completed") {
      days[key].completed += 1;
    } else if (appointment.status === "Cancelled") {
      days[key].cancelled += 1;
    } else if (appointment.status === "No Show") {
      days[key].noShow += 1;
    }
  });

  return Object.values(days).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
};

const buildCustomerOverview = async (
  businessId,
  startDate,
  endDate,
  invoices
) => {
  const customers = await Customer.find({
    business: businessId,
  }).select("name phone createdAt totalVisits totalSpent status");

  const newCustomers = customers.filter((customer) => {
    const createdAt = new Date(customer.createdAt);

    return createdAt >= startDate && createdAt <= endDate;
  });

  const newCustomerPhones = new Set(
    newCustomers.map((customer) => customer.phone)
  );

  const invoicedPhones = new Set(
    invoices
      .map((invoice) => invoice.customerPhone)
      .filter(Boolean)
  );

  const returningCustomers = [...invoicedPhones].filter(
    (phone) => !newCustomerPhones.has(phone)
  );

  const totalCustomers = customers.length;
  const newCount = newCustomers.length;
  const returningCount = returningCustomers.length;

  const totalInPeriod = newCount + returningCount;

  return {
    totalCustomers,
    newCustomers: newCount,
    returningCustomers: returningCount,
    returningRate: totalInPeriod
      ? Math.round((returningCount / totalInPeriod) * 100)
      : 0,
    chart: [
      {
        name: "New Customers",
        value: newCount,
      },
      {
        name: "Returning Customers",
        value: returningCount,
      },
    ],
  };
};

const buildExpenseCategories = (expenses) => {
  const categories = {};

  expenses
    .filter((expense) => expense.status === "Paid")
    .forEach((expense) => {
      const category = expense.category || "Other";

      categories[category] =
        (categories[category] || 0) + Number(expense.amount || 0);
    });

  return Object.entries(categories)
    .map(([name, amount]) => ({
      name,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount);
};

const buildBranchPerformance = async (
  businessId,
  appointments,
  employees
) => {
  const employeeBranches = {};

  employees.forEach((employee) => {
    employeeBranches[employee.name] =
      employee.branch || "Main Branch";
  });

  const branches = {};

  appointments.forEach((appointment) => {
    const branch =
      employeeBranches[appointment.employee] || "Unassigned";

    if (!branches[branch]) {
      branches[branch] = {
        name: branch,
        appointments: 0,
        revenue: 0,
      };
    }

    branches[branch].appointments += 1;

    if (appointment.status === "Completed") {
      // Completed appointment value, not collected invoice revenue.
      branches[branch].revenue += Number(appointment.amount || 0);
    }
  });

  employees.forEach((employee) => {
    const branch = employee.branch || "Main Branch";

    if (!branches[branch]) {
      branches[branch] = {
        name: branch,
        appointments: 0,
        revenue: 0,
      };
    }
  });

  return Object.values(branches).sort(
    (a, b) => b.revenue - a.revenue
  );
};

export const getReports = async (req, res) => {
  try {
    const businessId = req.business._id;

    const { startDate, endDate } = getDateRange(req.query);

    const invoiceDateFilter = {
      business: businessId,
      invoiceDate: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    const expenseDateFilter = {
      business: businessId,
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    const appointmentDateFilter = {
      business: businessId,
      date: {
        $gte: dateKey(startDate),
        $lte: dateKey(endDate),
      },
    };

    const [invoices, expenses, appointments, employees] =
      await Promise.all([
        Invoice.find(invoiceDateFilter)
          .sort({ invoiceDate: -1 })
          .lean(),

        Expense.find(expenseDateFilter)
          .sort({ date: -1 })
          .lean(),

        Appointment.find(appointmentDateFilter)
          .sort({ date: -1 })
          .lean(),

        Employee.find({
          business: businessId,
        }).select("name branch status"),
      ]);

    const paidRevenue = invoices.reduce(
      (total, invoice) =>
        total + Number(invoice.paidAmount || 0),
      0
    );

    const paidExpenses = expenses
      .filter((expense) => expense.status === "Paid")
      .reduce(
        (total, expense) =>
          total + Number(expense.amount || 0),
        0
      );

    const pendingExpenses = expenses
      .filter((expense) => expense.status === "Pending")
      .reduce(
        (total, expense) =>
          total + Number(expense.amount || 0),
        0
      );

    const totalAppointments = appointments.length;

    const completedAppointments = appointments.filter(
      (appointment) => appointment.status === "Completed"
    ).length;

    const cancelledAppointments = appointments.filter(
      (appointment) => appointment.status === "Cancelled"
    ).length;

    const noShowAppointments = appointments.filter(
      (appointment) => appointment.status === "No Show"
    ).length;

    const paidInvoices = invoices.filter(
      (invoice) => Number(invoice.paidAmount || 0) > 0
    );

    const averageBill = paidInvoices.length
      ? paidRevenue / paidInvoices.length
      : 0;

    const customerOverview = await buildCustomerOverview(
      businessId,
      startDate,
      endDate,
      invoices
    );

    const revenueTrend = buildRevenueTrend(
      invoices,
      expenses,
      startDate,
      endDate
    );

    const servicePerformance =
      buildServicePerformance(invoices);

    const employeePerformance =
      buildEmployeePerformance(appointments);

    const appointmentTrend =
      buildAppointmentTrend(appointments);

    const branchPerformance =
      await buildBranchPerformance(
        businessId,
        appointments,
        employees
      );

    const expenseCategories =
      buildExpenseCategories(expenses);

    const transactions = [
      ...invoices
        .filter((invoice) => Number(invoice.paidAmount || 0) > 0)
        .map((invoice) => ({
          id: invoice.invoiceNumber,
          date: dateKey(invoice.invoiceDate),
          description: (invoice.items || [])
            .map((item) => item.serviceName)
            .join(", "),
          customer:
            invoice.customerName || "Walk-in Customer",
          type: "Revenue",
          amount: Number(invoice.paidAmount || 0),
        })),

      ...expenses
        .filter((expense) => expense.status === "Paid")
        .map((expense) => ({
          id: `EXP-${expense._id}`,
          date: dateKey(expense.date),
          description: expense.title,
          customer: expense.vendor || "Salon Expense",
          type: "Expense",
          amount: Number(expense.amount || 0),
        })),
    ]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 100);

    return res.status(200).json({
      success: true,

      filters: {
        startDate,
        endDate,
      },

      summary: {
        revenue: Math.round(paidRevenue),
        expenses: Math.round(paidExpenses),
        pendingExpenses: Math.round(pendingExpenses),
        profit: Math.round(paidRevenue - paidExpenses),
        appointments: totalAppointments,
        completedAppointments,
        cancelledAppointments,
        noShowAppointments,
        customers: customerOverview.totalCustomers,
        averageBill: Math.round(averageBill),
        invoiceCount: invoices.length,
      },

      revenueTrend,
      appointmentTrend,
      servicePerformance,
      employeePerformance,
      customerOverview,
      expenseCategories,
      branchPerformance,
      transactions,

      limitations: {
        employeeRevenue:
          "Employee performance uses completed appointment values because invoices do not record the performing employee.",
        branchRevenue:
          "Branch performance uses completed appointment values. Invoices do not currently contain a branch field.",
        branchFilter:
          "Revenue and expenses cannot be accurately filtered by branch until branch information is stored on those records.",
      },
    });
  } catch (error) {
    console.error("Get reports error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to load reports.",
    });
  }
};
