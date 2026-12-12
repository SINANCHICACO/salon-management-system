
import Appointment from "../models/Appointment.js";
import EmployeeAttendance from "../models/EmployeeAttendance.js";
import EmployeeSchedule from "../models/EmployeeSchedule.js";
import EmployeePayroll from "../models/EmployeePayroll.js";

export const getEmployeeDashboard = async (req, res) => {
  try {
    const employee = req.employee;
    const businessId = req.business._id;
    const permissions = employee.permissions || [];

    // Use server-local date
    const now = new Date();

    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    const currentMonth = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
    ].join("-");

    const result = {
      success: true,
      employee: {
        id: employee._id,
        name: employee.name,
        role: employee.role,
        department: employee.department,
        branch: employee.branch,
      },
      date: today,
      appointments: null,
      attendance: null,
      schedule: null,
      payroll: null,
      stats: {},
    };

    const tasks = [];

    // PERSONAL APPOINTMENTS
    if (permissions.includes("appointments.view")) {
      tasks.push(
        Appointment.find({
          business: businessId,
          employee: employee.name,
          date: today,
        })
          .sort({ time: 1 })
          .limit(10)
          .lean()
          .then((appointments) => {
            result.appointments = appointments;
            result.stats.todayAppointments = appointments.length;
          })
      );
    }

    // PERSONAL ATTENDANCE
    if (permissions.includes("attendance.view")) {
      tasks.push(
        EmployeeAttendance.findOne({
          business: businessId,
          employee: employee._id,
          date: today,
        })
          .lean()
          .then((attendance) => {
            result.attendance = attendance || {
              date: today,
              checkIn: "",
              checkOut: "",
              status: "Not Marked",
            };
          })
      );
    }

    // PERSONAL SCHEDULE
    if (permissions.includes("schedule.view")) {
      tasks.push(
        EmployeeSchedule.findOne({
          business: businessId,
          employee: employee._id,
        })
          .lean()
          .then((schedule) => {
            result.schedule = schedule || null;
          })
      );
    }

    // PERSONAL PAYROLL
    if (permissions.includes("payroll.view")) {
      tasks.push(
        EmployeePayroll.findOne({
          business: businessId,
          employee: employee._id,
          month: currentMonth,
        })
          .lean()
          .then((payroll) => {
            if (!payroll) {
              result.payroll = null;
              return;
            }

            const commission =
              (payroll.serviceRevenue * payroll.commissionRate) / 100;

            const grossSalary =
              payroll.basicSalary + commission + payroll.bonus;

            const netSalary = Math.max(
              0,
              grossSalary - payroll.deductions
            );

            result.payroll = {
              ...payroll,
              commission,
              grossSalary,
              netSalary,
            };
          })
      );
    }

    await Promise.all(tasks);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Employee dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load employee dashboard.",
    });
  }
};
