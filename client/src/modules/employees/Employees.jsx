
import { useMemo, useState } from "react";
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
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Employees.css";

const INITIAL_EMPLOYEES = [
  {
    id: 1,
    name: "Priya Nair",
    phone: "9876543210",
    email: "priya@example.com",
    role: "Senior Stylist",
    department: "Hair",
    branch: "Main Branch",
    joiningDate: "2024-02-12",
    salary: 25000,
    employmentType: "Full Time",
    status: "Active",
  },
  {
    id: 2,
    name: "Arjun Kumar",
    phone: "9876543211",
    email: "arjun@example.com",
    role: "Hair Stylist",
    department: "Hair",
    branch: "Main Branch",
    joiningDate: "2024-05-20",
    salary: 20000,
    employmentType: "Full Time",
    status: "Active",
  },
  {
    id: 3,
    name: "Sneha Rao",
    phone: "9876543212",
    email: "sneha@example.com",
    role: "Beauty Therapist",
    department: "Beauty",
    branch: "Main Branch",
    joiningDate: "2023-11-08",
    salary: 23000,
    employmentType: "Full Time",
    status: "Active",
  },
  {
    id: 4,
    name: "Rahul Menon",
    phone: "9876543213",
    email: "rahul@example.com",
    role: "Receptionist",
    department: "Front Desk",
    branch: "Main Branch",
    joiningDate: "2025-01-15",
    salary: 18000,
    employmentType: "Full Time",
    status: "Active",
  },
  {
    id: 5,
    name: "Anjali Das",
    phone: "9876543214",
    email: "anjali@example.com",
    role: "Nail Technician",
    department: "Nails",
    branch: "Main Branch",
    joiningDate: "2024-08-01",
    salary: 16000,
    employmentType: "Part Time",
    status: "Inactive",
  },
];

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  role: "",
  department: "Hair",
  branch: "Main Branch",
  joiningDate: "",
  salary: "",
  employmentType: "Full Time",
  status: "Active",
};

const DEPARTMENTS = ["Hair", "Beauty", "Spa", "Nails", "Front Desk", "Management", "Other"];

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

export default function Employees() {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const stats = useMemo(() => {
    const active = employees.filter((employee) => employee.status === "Active").length;
    const inactive = employees.length - active;

    return {
      total: employees.length,
      active,
      inactive,
      departments: new Set(employees.map((employee) => employee.department)).size,
    };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        employee.name.toLowerCase().includes(searchText) ||
        employee.phone.includes(searchText) ||
        employee.email.toLowerCase().includes(searchText) ||
        employee.role.toLowerCase().includes(searchText);

      const matchesDepartment =
        departmentFilter === "All" || employee.department === departmentFilter;

      const matchesStatus =
        statusFilter === "All" || employee.status === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (employee) => {
    setEditingId(employee.id);
    setForm({
      ...employee,
      salary: String(employee.salary),
    });
    setFormError("");
    setSelectedEmployee(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim() || !form.phone.trim() || !form.role.trim()) {
      setFormError("Please fill in the employee name, phone number and role.");
      return;
    }

    if (!/^\d{10}$/.test(form.phone.trim())) {
      setFormError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormError("Enter a valid email address.");
      return;
    }

    if (Number(form.salary) < 0 || form.salary === "") {
      setFormError("Enter a valid salary amount.");
      return;
    }

    const duplicatePhone = employees.some(
      (employee) =>
        employee.phone === form.phone.trim() && employee.id !== editingId
    );

    if (duplicatePhone) {
      setFormError("An employee with this phone number already exists.");
      return;
    }

    const employeeData = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      role: form.role.trim(),
      salary: Number(form.salary),
    };

    if (editingId) {
      setEmployees((previous) =>
        previous.map((employee) =>
          employee.id === editingId
            ? { ...employee, ...employeeData }
            : employee
        )
      );
    } else {
      setEmployees((previous) => [
        ...previous,
        {
          ...employeeData,
          id: Date.now(),
        },
      ]);
    }

    closeForm();
  };

  const toggleStatus = (employee) => {
    const nextStatus = employee.status === "Active" ? "Inactive" : "Active";

    setEmployees((previous) =>
      previous.map((item) =>
        item.id === employee.id
          ? { ...item, status: nextStatus }
          : item
      )
    );

    setSelectedEmployee((previous) =>
      previous?.id === employee.id
        ? { ...previous, status: nextStatus }
        : previous
    );
  };

  return (
    <div className="employees-page">
      <div className="employees-heading">
        <div>
          <span className="employees-eyebrow">TEAM MANAGEMENT</span>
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

          <button className="employee-primary-btn" onClick={openAddForm}>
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
                onChange={(event) => setDepartmentFilter(event.target.value)}
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((department) => (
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
                <th>MONTHLY SALARY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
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
                        <span>{employee.email || "No email added"}</span>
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
                    {formatCurrency(employee.salary)}
                  </td>

                  <td>
                    <span
                      className={`employee-status ${
                        employee.status === "Active" ? "is-active" : "is-inactive"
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
                      <span>Try changing your search or filters.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="employees-table-footer">
          Showing <strong>{filteredEmployees.length}</strong> of{" "}
          <strong>{employees.length}</strong> employees
        </div>
      </div>

      {showForm && (
        <div className="employee-modal-overlay" onMouseDown={closeForm}>
          <div
            className="employee-modal employee-form-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="employee-modal-header">
              <div>
                <span>TEAM MANAGEMENT</span>
                <h2>{editingId ? "Edit Employee" : "Add New Employee"}</h2>
              </div>
              <button onClick={closeForm} className="employee-modal-close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="employee-form-grid">
                <label>
                  Employee Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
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
                  />
                </label>

                <label>
                  Email Address
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="employee@example.com"
                  />
                </label>

                <label>
                  Job Role *
                  <input
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    placeholder="e.g. Senior Stylist"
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
                  Joining Date
                  <input
                    name="joiningDate"
                    type="date"
                    value={form.joiningDate}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Monthly Salary (₹) *
                  <input
                    name="salary"
                    type="number"
                    min="0"
                    value={form.salary}
                    onChange={handleChange}
                    placeholder="Enter salary"
                  />
                </label>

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

              {formError && (
                <div className="employee-form-error">{formError}</div>
              )}

              <div className="employee-modal-actions">
                <button
                  type="button"
                  className="employee-secondary-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button type="submit" className="employee-primary-btn">
                  {editingId ? "Save Changes" : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                <span>Monthly Salary</span>
                <strong>{formatCurrency(selectedEmployee.salary)}</strong>
              </div>
              <div>
                <Clock size={17} />
                <span>Branch</span>
                <strong>{selectedEmployee.branch}</strong>
              </div>
            </div>

            <div className="employee-modal-actions">
              <button
                className="employee-secondary-btn"
                onClick={() => toggleStatus(selectedEmployee)}
              >
                {selectedEmployee.status === "Active"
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
