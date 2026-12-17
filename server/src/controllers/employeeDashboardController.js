
import Appointment from "../models/Appointment.js";
import EmployeeAttendance from "../models/EmployeeAttendance.js";
import EmployeeSchedule from "../models/EmployeeSchedule.js";
import EmployeePayroll from "../models/EmployeePayroll.js";
import Business from "../models/Business.js";
import SalonSettings from "../models/SalonSettings.js";

export const getEmployeeDashboard = async (req, res) => {
  try {
    const employee = req.employee;
    const businessId = req.business?._id;

    if (!employee || !businessId) {
      return res.status(401).json({
        success: false,
        message: "Employee or assigned business not found.",
      });
    }

    // Fetch the assigned salon and its saved settings.
    const [business, salonSettings] = await Promise.all([
      Business.findById(businessId)
        .select("name businessType city state")
        .lean(),

      SalonSettings.findOne({ business: businessId })
        .select("businessProfile.logo")
        .lean(),
    ]);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Assigned business not found.",
      });
    }

    // The logo is stored in SalonSettings.businessProfile.logo.
    const businessLogo =
      salonSettings?.businessProfile?.logo || "";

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

    // Fetch only this employee's personal records.
    const [
      appointments,
      attendanceRecord,
      schedule,
      payrollRecord,
    ] = await Promise.all([
      Appointment.find({
        business: businessId,
        date: today,
        $or: [
          { employeeId: employee._id },
          {
            employee: employee.name,
            employeeId: null,
          },
        ],
      })
        .sort({ time: 1 })
        .limit(10)
        .lean(),

      EmployeeAttendance.findOne({
        business: businessId,
        employee: employee._id,
        date: today,
      }).lean(),

      EmployeeSchedule.findOne({
        business: businessId,
        employee: employee._id,
      }).lean(),

      EmployeePayroll.findOne({
        business: businessId,
        employee: employee._id,
        month: currentMonth,
      }).lean(),
    ]);

    const attendance = attendanceRecord || {
      date: today,
      checkIn: "",
      checkOut: "",
      status: "Not Marked",
    };

    let payroll = null;

    if (payrollRecord) {
      const basicSalary = Number(payrollRecord.basicSalary || 0);
      const commissionRate = Number(payrollRecord.commissionRate || 0);
      const serviceRevenue = Number(payrollRecord.serviceRevenue || 0);
      const bonus = Number(payrollRecord.bonus || 0);
      const deductions = Number(payrollRecord.deductions || 0);

      const commission =
        (serviceRevenue * commissionRate) / 100;

      const grossSalary =
        basicSalary + commission + bonus;

      const netSalary = Math.max(
        0,
        grossSalary - deductions
      );

      payroll = {
        ...payrollRecord,
        commission,
        grossSalary,
        netSalary,
      };
    }

    return res.status(200).json({
      success: true,

      employee: {
        id: employee._id,
        name: employee.name,
        role: employee.role,
        department: employee.department,
        branch: employee.branch,
      },

      business: {
        id: business._id,
        name: business.name || "",
        businessType: business.businessType || "",
        city: business.city || "",
        state: business.state || "",
        logo: businessLogo,
      },

      date: today,
      appointments,
      attendance,
      schedule,
      payroll,

      stats: {
        todayAppointments: appointments.length,
      },
    });
  } catch (error) {
    console.error("Employee dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load employee dashboard.",
    });
  }
};