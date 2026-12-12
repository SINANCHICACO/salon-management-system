
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Pencil,
  Eye,
  X,
  Phone,
  Mail,
  CalendarDays,
  BriefcaseBusiness,
  IndianRupee,
  Filter,
  Clock,
  UserRound,
  MoreVertical,
  LockKeyhole,
  Eye as EyeIcon,
  EyeOff,
  Percent,
  Info,
  UserPlus,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./Employees.css";

import {
  getEmployees,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
} from "../../services/employeeService";

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  role: "",
  department: "Hair",
  branch: "Main Branch",
  joiningDate: "",
  salaryType: "monthly",
  fixedSalary: "",
  commissionPercentage: "",
  employmentType: "Full Time",
  status: "Active",
  enableLogin: false,
  password: "",
  confirmPassword: "",
};

const DEPARTMENTS = [
  "Hair",
  "Beauty",
  "Spa",
  "Nails",
  "Front Desk",
  "Management",
  "Other",
];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const normalizeEmployee = (employee) => ({
  ...employee,
  id: employee._id || employee.id,
  name: employee.name || "",
  phone: employee.phone || "",
  email: employee.email || "",
  role: employee.role || "",
  department: employee.department || "Other",
  branch: employee.branch || "Main Branch",
  joiningDate: employee.joiningDate
    ? String(employee.joiningDate).slice(0, 10)
    : "",
  salaryType: employee.salaryType || "monthly",
  salary: Number(employee.salary) || 0,
  fixedSalary: Number(employee.fixedSalary ?? employee.salary) || 0,
  commissionPercentage: Number(employee.commissionPercentage) || 0,
  employmentType: employee.employmentType || "Full Time",
  status: employee.status || "Active",
  loginEnabled: Boolean(employee.loginEnabled),
});

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const loadEmployees = async () => {
    try {
      setPageError("");

      const response = await getEmployees();
      const employeeList =
        response.employees ||
        response.data?.employees ||
        [];

      setEmployees(employeeList.map(normalizeEmployee));
    } catch (error) {
      console.error("Load employees error:", error);
      setPageError(
        error.response?.data?.message ||
          "Unable to load employees. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const stats = useMemo(() => {
    const active = employees.filter(
      (employee) => employee.status === "Active"
    ).length;

    return {
      total: employees.length,
      active,
      inactive: employees.length - active,
      departments: new Set(
        employees.map((employee) => employee.department)
      ).size,
    };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        employee.name.toLowerCase().includes(searchText) ||
        employee.phone.includes(searchText) ||
        employee.email.toLowerCase().includes(searchText) ||
        employee.role.toLowerCase().includes(searchText);

      const matchesDepartment =
        departmentFilter === "All" ||
        employee.department === departmentFilter;

      const matchesStatus =
        statusFilter === "All" ||
        employee.status === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setShowForm(true);
  };

  const openEditForm = (employee) => {
    setEditingId(employee.id);

    setForm({
      ...EMPTY_FORM,
      name: employee.name,
      phone: employee.phone,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      branch: employee.branch,
      joiningDate: employee.joiningDate,
      salaryType: employee.salaryType,
      fixedSalary: String(employee.fixedSalary || ""),
      commissionPercentage: String(employee.commissionPercentage || ""),
      employmentType: employee.employmentType,
      status: employee.status,
      enableLogin: employee.loginEnabled,
      password: "",
      confirmPassword: "",
    });

    setFormError("");
    setSelectedEmployee(null);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const commissionPreview = useMemo(() => {
    const percentage = Number(form.commissionPercentage) || 0;
    return (1000 * percentage) / 100;
  }, [form.commissionPercentage]);

  const validateForm = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.role.trim()) {
      return "Please fill in the employee name, phone number and job role.";
    }

    if (!/^\d{10}$/.test(form.phone.trim())) {
      return "Enter a valid 10-digit mobile number.";
    }

    if (
      !form.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      return "A valid email address is required.";
    }

    if (!form.joiningDate) {
      return "Please select the employee's joining date.";
    }

    if (form.salaryType === "monthly") {
      if (
        form.fixedSalary === "" ||
        !Number.isFinite(Number(form.fixedSalary)) ||
        Number(form.fixedSalary) <= 0
      ) {
        return "Enter a valid fixed monthly salary.";
      }
    }

    if (form.salaryType === "percentage") {
      const percentage = Number(form.commissionPercentage);

      if (
        form.commissionPercentage === "" ||
        !Number.isFinite(percentage) ||
        percentage <= 0 ||
        percentage > 100
      ) {
        return "Enter a commission percentage between 1 and 100.";
      }
    }

    if (form.enableLogin) {
      if (editingId) {
        if (form.password || form.confirmPassword) {
          if (form.password.length < 8) {
            return "Password must contain at least 8 characters.";
          }

          if (form.password !== form.confirmPassword) {
            return "Passwords do not match.";
          }
        }
      } else {
        if (!form.password || form.password.length < 8) {
          return "Create a password with at least 8 characters.";
        }

        if (form.password !== form.confirmPassword) {
          return "Passwords do not match.";
        }
      }
    }

    const duplicatePhone = employees.some(
      (employee) =>
        employee.phone === form.phone.trim() &&
        employee.id !== editingId
    );

    if (duplicatePhone) {
      return "An employee with this phone number already exists.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const employeeData = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      role: form.role.trim(),
      department: form.department,
      branch: form.branch,
      joiningDate: form.joiningDate,
      salaryType: form.salaryType,
      salary:
        form.salaryType === "monthly"
          ? Number(form.fixedSalary)
          : 0,
      fixedSalary:
        form.salaryType === "monthly"
          ? Number(form.fixedSalary)
          : 0,
      commissionPercentage:
        form.salaryType === "percentage"
          ? Number(form.commissionPercentage)
          : 0,
      employmentType: form.employmentType,
      status: form.status,
      enableLogin: form.enableLogin,
      ...(form.enableLogin && form.password
        ? { password: form.password }
        : {}),
    };

    try {
      setSaving(true);

      if (editingId) {
        const existingEmployee = employees.find(
          (employee) => employee.id === editingId
        );

        await updateEmployee(editingId, employeeData);

        if (existingEmployee?.status !== form.status) {
          await updateEmployeeStatus(editingId, form.status);
        }
      } else {
        const response = await createEmployee(employeeData);

        const createdEmployee =
          response.employee ||
          response.data?.employee;

        if (createdEmployee && form.status === "Inactive") {
          await updateEmployeeStatus(
            createdEmployee._id || createdEmployee.id,
            "Inactive"
          );
        }
      }

      await loadEmployees();
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setFormError("");
    } catch (error) {
      console.error("Save employee error:", error);
      setFormError(
        error.response?.data?.message ||
          "Unable to save employee. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (employee) => {
    const nextStatus =
      employee.status === "Active" ? "Inactive" : "Active";

    try {
      setUpdatingStatus(employee.id);
      setPageError("");

      const response = await updateEmployeeStatus(
        employee.id,
        nextStatus
      );

      const updatedEmployee =
        response.employee ||
        response.data?.employee;

      if (updatedEmployee) {
        const normalized = normalizeEmployee(updatedEmployee);

        setEmployees((previous) =>
          previous.map((item) =>
            item.id === employee.id ? normalized : item
          )
        );

        setSelectedEmployee((previous) =>
          previous?.id === employee.id ? normalized : previous
        );
      } else {
        await loadEmployees();
      }
    } catch (error) {
      console.error("Toggle employee status error:", error);
      setPageError(
        error.response?.data?.message ||
          "Unable to update employee status."
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <div className="employees-page">
      <div className="employees-heading">
        <div>
          <div className="page-breadcrumb">
            Employees <span>/</span> Employee Management
          </div>

          <h1>Employees</h1>
          <p>Manage your salon team, roles and employment details.</p>
        </div>

        <div className="employees-heading-actions">
          <Link
            to="/employees/schedule"
            className="employee-schedule-link"
          >
            <CalendarDays size={17} />
            Employee Schedule
          </Link>

          <button
            className="employee-primary-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Employee
          </button>
        </div>
      </div>

      <div className="employee-stats-grid">
        <div className="employee-stat-card">
          <div className="employee-stat-icon">
            <Users size={20} />
          </div>
          <div>
            <span>Total Employees</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon active">
            <UserCheck size={20} />
          </div>
          <div>
            <span>Active Employees</span>
            <h2>{stats.active}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon inactive">
            <UserX size={20} />
          </div>
          <div>
            <span>Inactive Employees</span>
            <h2>{stats.inactive}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon department">
            <BriefcaseBusiness size={20} />
          </div>
          <div>
            <span>Departments</span>
            <h2>{stats.departments}</h2>
          </div>
        </div>
      </div>

      {pageError && (
        <div className="employee-form-error">{pageError}</div>
      )}

      <div className="employees-content-card">
        <div className="employees-toolbar">
          <div className="employee-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, phone, email or role..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="employee-filters">
            <div className="employee-filter-control">
              <Filter size={16} />
              <select
                value={departmentFilter}
                onChange={(event) =>
                  setDepartmentFilter(event.target.value)
                }
              >
                <option value="All">All Departments</option>
                {[
                  ...new Set([
                    ...DEPARTMENTS,
                    ...employees.map((employee) => employee.department),
                  ]),
                ].map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <select
              className="employee-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="employees-table-wrapper">
          <table className="employees-table">
            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>ROLE / DEPARTMENT</th>
                <th>PHONE</th>
                <th>JOINING DATE</th>
                <th>SALARY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="employees-empty-state">
                      Loading employees...
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className="employee-name-cell">
                          <div className="employee-avatar">
                            {employee.name
                              .split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                          </div>
                          <div>
                            <strong>{employee.name}</strong>
                            <span>
                              {employee.email || "No email added"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="employee-role-cell">
                          <strong>{employee.role}</strong>
                          <span>{employee.department}</span>
                        </div>
                      </td>

                      <td>{employee.phone}</td>
                      <td>{formatDate(employee.joiningDate)}</td>

                      <td className="employee-salary">
                        {employee.salaryType === "percentage"
                          ? `${employee.commissionPercentage}% commission`
                          : formatCurrency(employee.fixedSalary)}
                      </td>

                      <td>
                        <span
                          className={`employee-status ${
                            employee.status === "Active"
                              ? "is-active"
                              : "is-inactive"
                          }`}
                        >
                          <span />
                          {employee.status}
                        </span>
                      </td>

                      <td>
                        <div className="employee-row-actions">
                          <button
                            title="View employee"
                            onClick={() => setSelectedEmployee(employee)}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            title="Edit employee"
                            onClick={() => openEditForm(employee)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title={
                              employee.status === "Active"
                                ? "Deactivate employee"
                                : "Activate employee"
                            }
                            onClick={() => toggleStatus(employee)}
                            disabled={updatingStatus === employee.id}
                          >
                            <MoreVertical size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredEmployees.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        <div className="employees-empty-state">
                          <Users size={30} />
                          <strong>No employees found</strong>
                          <span>
                            Try changing your search or filters.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="employees-table-footer">
          Showing <strong>{filteredEmployees.length}</strong> of{" "}
          <strong>{employees.length}</strong> employees
        </div>
      </div>

      {/* ADD / EDIT EMPLOYEE MODAL */}
      {showForm && (
        <div
          className="employee-modal-overlay employee-new-overlay"
          onMouseDown={closeForm}
        >
          <div
            className="employee-new-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="employee-new-header">
              <div className="employee-new-heading-icon">
                <UserPlus size={27} />
              </div>

              <div className="employee-new-heading-text">
                <h2>{editingId ? "Edit Employee" : "Add Employee"}</h2>
                <p>
                  Add a new employee and set their role, salary and login
                  access.
                </p>
              </div>

              <button
                type="button"
                className="employee-new-close"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="employee-new-form-body">
                <div className="employee-new-grid">
                  <label>
                    Employee Name *
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      required
                    />
                  </label>

                  <label>
                    Mobile Number *
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      inputMode="numeric"
                      required
                    />
                  </label>

                  <label>
                    Email Address *
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="employee@example.com"
                      required
                    />
                  </label>

                  <label>
                    Job Role *
                    <input
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      placeholder="e.g. Senior Stylist"
                      required
                    />
                  </label>

                  <label>
                    Department
                    <select
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                    >
                      {DEPARTMENTS.map((department) => (
                        <option key={department} value={department}>
                          {department}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Branch
                    <select
                      name="branch"
                      value={form.branch}
                      onChange={handleChange}
                    >
                      <option>Main Branch</option>
                      <option>City Branch</option>
                      <option>North Branch</option>
                    </select>
                  </label>

                  <label>
                    Joining Date *
                    <input
                      name="joiningDate"
                      type="date"
                      value={form.joiningDate}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <div className="employee-new-inline-fields">
                    <label>
                      Employment Type
                      <select
                        name="employmentType"
                        value={form.employmentType}
                        onChange={handleChange}
                      >
                        <option>Full Time</option>
                        <option>Part Time</option>
                        <option>Contract</option>
                      </select>
                    </label>

                    <label>
                      Employment Status
                      <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                      >
                        <option>Active</option>
                        <option>Inactive</option>
                      </select>
                    </label>
                  </div>
                </div>

                {/* SALARY TYPE */}
                <section className="employee-salary-section">
                  <h3>Salary Type *</h3>

                  <div className="employee-salary-options">
                    <button
                      type="button"
                      className={`employee-salary-option ${
                        form.salaryType === "monthly" ? "selected" : ""
                      }`}
                      onClick={() =>
                        setForm((previous) => ({
                          ...previous,
                          salaryType: "monthly",
                        }))
                      }
                    >
                      <CalendarDays size={23} />
                      <span>
                        <strong>Monthly Salary</strong>
                        <small>Fixed amount per month</small>
                      </span>
                      <span className="employee-option-radio" />
                    </button>

                    <button
                      type="button"
                      className={`employee-salary-option ${
                        form.salaryType === "percentage" ? "selected" : ""
                      }`}
                      onClick={() =>
                        setForm((previous) => ({
                          ...previous,
                          salaryType: "percentage",
                        }))
                      }
                    >
                      <Percent size={25} />
                      <span>
                        <strong>Percentage Salary</strong>
                        <small>Commission on service revenue</small>
                      </span>
                      <span className="employee-option-radio" />
                    </button>
                  </div>

                  <div className="employee-new-grid employee-salary-inputs">
                    {form.salaryType === "monthly" ? (
                      <label>
                        Fixed Salary (₹) *
                        <div className="employee-input-icon-wrap">
                          <IndianRupee size={17} />
                          <input
                            name="fixedSalary"
                            type="number"
                            min="1"
                            value={form.fixedSalary}
                            onChange={handleChange}
                            placeholder="Enter monthly salary"
                            required
                          />
                        </div>
                      </label>
                    ) : (
                      <label>
                        Commission Percentage *
                        <div className="employee-input-icon-wrap">
                          <Percent size={17} />
                          <input
                            name="commissionPercentage"
                            type="number"
                            min="1"
                            max="100"
                            step="0.01"
                            value={form.commissionPercentage}
                            onChange={handleChange}
                            placeholder="Enter percentage (e.g. 30)"
                            required
                          />
                        </div>
                      </label>
                    )}
                  </div>

                  {form.salaryType === "percentage" && (
                    <div className="employee-commission-info">
                      <div className="employee-commission-explain">
                        <Info size={21} />
                        <div>
                          <strong>How Percentage Salary Works?</strong>
                          <p>
                            The selected percentage will be automatically
                            calculated from the employee's eligible service
                            revenue.
                          </p>
                        </div>
                      </div>

                      <div className="employee-commission-example">
                        <span>Example</span>
                        <p>
                          Service Revenue: <strong>₹1,000</strong>
                          <i />
                          Percentage:{" "}
                          <strong>
                            {Number(form.commissionPercentage) || 0}%
                          </strong>
                        </p>
                        <p>
                          Added to Employee Revenue:{" "}
                          <strong>{formatCurrency(commissionPreview)}</strong>
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                {/* LOGIN ACCESS */}
                <section className="employee-login-section">
                  <div className="employee-login-heading">
                    <div className="employee-login-title">
                      <LockKeyhole size={26} />
                      <div>
                        <strong>Login Access</strong>
                        <p>
                          Create a password for the employee to log in to
                          their portal.
                        </p>
                      </div>
                    </div>

                    <label className="employee-login-toggle">
                      <input
                        type="checkbox"
                        name="enableLogin"
                        checked={form.enableLogin}
                        onChange={handleChange}
                      />
                      <span />
                      Enable Login for this Employee
                    </label>
                  </div>

                  {form.enableLogin && (
                    <div className="employee-new-grid employee-password-grid">
                      <label>
                        Password *
                        <div className="employee-input-icon-wrap">
                          <LockKeyhole size={17} />
                          <input
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Create a password"
                            minLength={8}
                            required={!editingId}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((value) => !value)}
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <EyeIcon size={17} />
                            )}
                          </button>
                        </div>
                      </label>

                      <label>
                        Confirm Password *
                        <div className="employee-input-icon-wrap">
                          <LockKeyhole size={17} />
                          <input
                            name="confirmPassword"
                            type={
                              showConfirmPassword ? "text" : "password"
                            }
                            value={form.confirmPassword}
                            onChange={handleChange}
                            placeholder="Re-enter the password"
                            minLength={8}
                            required={!editingId}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((value) => !value)
                            }
                            aria-label="Toggle confirm password visibility"
                          >
                            {showConfirmPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <EyeIcon size={17} />
                            )}
                          </button>
                        </div>
                      </label>
                    </div>
                  )}
                </section>

                {formError && (
                  <div className="employee-form-error">{formError}</div>
                )}
              </div>

              <div className="employee-new-actions">
                <button
                  type="button"
                  className="employee-secondary-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EMPLOYEE DETAILS */}
      {selectedEmployee && (
        <div
          className="employee-modal-overlay"
          onMouseDown={() => setSelectedEmployee(null)}
        >
          <div
            className="employee-modal employee-details-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="employee-modal-header">
              <div>
                <span>EMPLOYEE PROFILE</span>
                <h2>Employee Details</h2>
              </div>

              <button
                onClick={() => setSelectedEmployee(null)}
                className="employee-modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="employee-profile-header">
              <div className="employee-profile-avatar">
                {selectedEmployee.name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>

              <div>
                <h3>{selectedEmployee.name}</h3>
                <p>{selectedEmployee.role}</p>
                <span
                  className={`employee-status ${
                    selectedEmployee.status === "Active"
                      ? "is-active"
                      : "is-inactive"
                  }`}
                >
                  <span />
                  {selectedEmployee.status}
                </span>
              </div>
            </div>

            <div className="employee-details-grid">
              <div>
                <Phone size={17} />
                <span>Mobile Number</span>
                <strong>{selectedEmployee.phone}</strong>
              </div>

              <div>
                <Mail size={17} />
                <span>Email Address</span>
                <strong>{selectedEmployee.email || "Not provided"}</strong>
              </div>

              <div>
                <BriefcaseBusiness size={17} />
                <span>Department</span>
                <strong>{selectedEmployee.department}</strong>
              </div>

              <div>
                <UserRound size={17} />
                <span>Employment Type</span>
                <strong>{selectedEmployee.employmentType}</strong>
              </div>

              <div>
                <CalendarDays size={17} />
                <span>Joining Date</span>
                <strong>{formatDate(selectedEmployee.joiningDate)}</strong>
              </div>

              <div>
                <IndianRupee size={17} />
                <span>Salary Type</span>
                <strong>
                  {selectedEmployee.salaryType === "percentage"
                    ? `${selectedEmployee.commissionPercentage}% Commission`
                    : formatCurrency(selectedEmployee.fixedSalary)}
                </strong>
              </div>

              <div>
                <Clock size={17} />
                <span>Branch</span>
                <strong>{selectedEmployee.branch}</strong>
              </div>

              <div>
                <LockKeyhole size={17} />
                <span>Login Access</span>
                <strong>
                  {selectedEmployee.loginEnabled ? "Enabled" : "Disabled"}
                </strong>
              </div>
            </div>

            <div className="employee-modal-actions">
              <button
                className="employee-secondary-btn"
                onClick={() => toggleStatus(selectedEmployee)}
                disabled={updatingStatus === selectedEmployee.id}
              >
                {updatingStatus === selectedEmployee.id
                  ? "Updating..."
                  : selectedEmployee.status === "Active"
                    ? "Deactivate"
                    : "Activate"}
              </button>

              <button
                className="employee-primary-btn"
                onClick={() => openEditForm(selectedEmployee)}
              >
                <Pencil size={16} />
                Edit Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
