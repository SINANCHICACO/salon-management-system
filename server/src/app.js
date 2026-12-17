
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import path from "path";

// ==========================================
// ROUTE IMPORTS
// ==========================================

// Core routes
import healthRoutes from "./routes/healthRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

// Salon management routes
import appointmentRoutes from "./routes/appointmentRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import employeeScheduleRoutes from "./routes/employeeScheduleRoutes.js";
import employeeDashboardRoutes from "./routes/employeeDashboardRoutes.js";
import employeeAppointmentRoutes from "./routes/employeeAppointmentRoutes.js";

// Customer growth routes
import campaignRoutes from "./routes/campaignRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import offerRoutes from "./routes/offerRoutes.js";
import membershipRoutes from "./routes/membershipRoutes.js";
import customerMembershipRoutes from "./routes/customerMembershipRoutes.js";
import customerPackageRoutes from "./routes/customerPackageRoutes.js";

// Employee management routes
import employeeAttendanceRoutes from "./routes/employeeAttendanceRoutes.js";
import leaveRequestRoutes from "./routes/leaveRequestRoutes.js";
import employeePayrollRoutes from "./routes/employeePayrollRoutes.js";

// Inventory and finance routes
import inventoryRoutes from "./routes/inventoryRoutes.js";
import stockMovementRoutes from "./routes/stockMovementRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";

// Analytics and support routes
import reportRoutes from "./routes/reportRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";

// Configuration routes
import branchRoutes from "./routes/branchRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";

const app = express();

// ==========================================
// SECURITY HEADERS
// ==========================================

app.use(helmet());

// ==========================================
// CORS
// ==========================================

const allowedOrigin =
  process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "X-Business-Id",
    ],
  })
);

// ==========================================
// REQUEST BODY PARSING
// ==========================================

app.use(
  express.json({
    limit: "2mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb",
  })
);

// ==========================================
// COOKIE PARSING
// ==========================================

app.use(cookieParser());

// ==========================================
// UPLOADS
// ==========================================

app.use(
  "/uploads",
  express.static(
    path.resolve(process.cwd(), "uploads"),
    {
      setHeaders: (res) => {
        res.setHeader(
          "Cross-Origin-Resource-Policy",
          "cross-origin"
        );
      },
    }
  )
);

// ==========================================
// GENERAL API RATE LIMITER
// ==========================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: true,
  legacyHeaders: false,

  skip: (req) =>
    req.path.startsWith("/auth") ||
    req.path.startsWith("/health"),

  message: {
    success: false,
    message:
      "Too many API requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// ==========================================
// HEALTH CHECK
// ==========================================

app.use("/api/health", healthRoutes);

// ==========================================
// PUBLIC WEBSITE
// ==========================================

app.use("/api/public", publicRoutes);

// ==========================================
// AUTHENTICATION
// ==========================================

// Login and registration have their own rate limiter
// inside authRoutes.js.
// Logout remains accessible even with an expired token.

app.use("/api/auth", authRoutes);

// ==========================================
// NOTIFICATIONS
// ==========================================

app.use("/api/notifications", notificationRoutes);

// ==========================================
// SUPER ADMIN
// ==========================================

app.use("/api/admin", adminRoutes);

// ==========================================
// BUSINESS MANAGEMENT
// ==========================================

app.use("/api/businesses", businessRoutes);

// ==========================================
// SALON OPERATIONS
// ==========================================

app.use("/api/appointments", appointmentRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ==========================================
// EMPLOYEE MANAGEMENT
// ==========================================

app.use("/api/employees", employeeRoutes);
app.use("/api/employee-schedules", employeeScheduleRoutes);
app.use("/api/employee-attendance", employeeAttendanceRoutes);
app.use("/api/leave-requests", leaveRequestRoutes);
app.use("/api/employee-payroll", employeePayrollRoutes);

// ==========================================
// EMPLOYEE SELF-SERVICE
// ==========================================

app.use("/api/employee-dashboard", employeeDashboardRoutes);
app.use("/api/employee-appointments", employeeAppointmentRoutes);

// ==========================================
// INVENTORY MANAGEMENT
// ==========================================

app.use("/api/inventory", inventoryRoutes);
app.use("/api/stock-movements", stockMovementRoutes);
app.use("/api/suppliers", supplierRoutes);

// ==========================================
// SALON OWNER SUPPORT
// ==========================================

app.use("/api/support", supportRoutes);

// ==========================================
// BILLING AND FINANCE
// ==========================================

app.use("/api/invoices", invoiceRoutes);
app.use("/api/expenses", expenseRoutes);

// ==========================================
// CUSTOMER GROWTH
// ==========================================

app.use("/api/feedback", feedbackRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/memberships", membershipRoutes);
app.use("/api/customer-memberships", customerMembershipRoutes);
app.use("/api/customer-packages", customerPackageRoutes);

// ==========================================
// REPORTS AND ANALYTICS
// ==========================================

app.use("/api/reports", reportRoutes);

// ==========================================
// BRANCH MANAGEMENT
// ==========================================

app.use("/api/branches", branchRoutes);

// ==========================================
// SALON SETTINGS
// ==========================================

app.use("/api/settings", settingsRoutes);

// ==========================================
// DEFAULT ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Salon Management System API",
  });
});

// ==========================================
// NOT FOUND
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

export default app;
