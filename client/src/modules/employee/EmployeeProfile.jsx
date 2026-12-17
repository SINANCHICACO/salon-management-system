
import { useEffect, useState } from "react";
import {
  UserRound,
  Phone,
  Mail,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Building2,
  Wallet,
  Coins,
  ShieldCheck,
  LockKeyhole,
  CheckCircle2,
  Clock,
  Info,
} from "lucide-react";

import { getMyEmployeeProfile } from "../../services/employeeService";
import "./EmployeeProfile.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getInitials = (name = "Employee") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();


const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="ep-detail-row">
    <div className="ep-detail-icon">
      <Icon size={19} />
    </div>

    <div className="ep-detail-label">{label}</div>

    <div className="ep-detail-value">
      {value || "Not provided"}
    </div>
  </div>
);

const StatusBadge = ({ active, children }) => (
  <span className={`ep-status ${active ? "active" : "inactive"}`}>
    <span />
    {children}
  </span>
);

export default function EmployeeProfile() {
  const [employee, setEmployee] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  // =====================================
  // LOAD ACTUAL EMPLOYEE PROFILE
  // =====================================

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setProfileError("");

        const response = await getMyEmployeeProfile();

        if (!isMounted) return;

        if (!response?.employee) {
          throw new Error("Employee profile not found.");
        }

        setEmployee(response.employee);
      } catch (error) {
        console.error("Load employee profile error:", error);

        if (!isMounted) return;

        setProfileError(
          error.response?.data?.message ||
            error.message ||
            "Unable to load your profile."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // =====================================
  // LOADING STATE
  // =====================================

  if (loading) {
    return (
      <div className="employee-profile-page">
        <div className="ep-page-heading">
          <h1>My Profile</h1>
          <p>Loading your personal information...</p>
        </div>

        <section className="ep-content-card">
          <p>Loading employee details...</p>
        </section>
      </div>
    );
  }

  // =====================================
  // ERROR STATE
  // =====================================

  if (profileError || !employee) {
    return (
      <div className="employee-profile-page">
        <div className="ep-page-heading">
          <div className="ep-breadcrumb">
            My Account <span>/</span> My Profile
          </div>

          <h1>My Profile</h1>

          <p>View your personal, salary and employment information.</p>
        </div>

        <section className="ep-content-card">
          <div className="ep-section-heading">
            <div className="ep-section-icon">
              <Info size={27} />
            </div>

            <div>
              <h2>Unable to Load Profile</h2>
              <p>{profileError || "Employee profile not found."}</p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // =====================================
  // EMPLOYEE DATA
  // =====================================

  const name = employee.name || "Employee";

  const salaryType = employee.salaryType || "monthly";
  const isPercentage = salaryType === "percentage";

  const profileImage =
    employee.profileImage ||
    employee.avatar ||
    employee.photo ||
    "";

  const tabs = [
    {
      id: "personal",
      label: "Personal Information",
      icon: UserRound,
    },
    {
      id: "salary",
      label: "Salary & Account Information",
      icon: Wallet,
    },
    {
      id: "employment",
      label: "Employment Details",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="employee-profile-page">
      {/* PAGE HEADING */}

      <div className="ep-page-heading">
        <div>
          <div className="ep-breadcrumb">
            My Account <span>/</span> My Profile
          </div>

          <h1>My Profile</h1>

          <p>
            View your personal, salary and employment information.
          </p>
        </div>
      </div>

      {/* TABS */}

      <div className="ep-tabs">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              className={`ep-tab ${
                activeTab === tab.id ? "selected" : ""
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={22} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* PERSONAL INFORMATION */}

      {activeTab === "personal" && (
        <section className="ep-content-card">
          <div className="ep-section-heading">
            <div className="ep-section-icon">
              <UserRound size={27} />
            </div>

            <div>
              <h2>Personal Information</h2>
              <p>Your basic information in the system.</p>
            </div>
          </div>

          <div className="ep-personal-layout">
            <div className="ep-photo-card">
              <div className="ep-profile-photo">
                {profileImage ? (
                  <img src={profileImage} alt={name} />
                ) : (
                  <span>{getInitials(name)}</span>
                )}
              </div>

              <div className="ep-photo-name">{name}</div>

              <div className="ep-photo-role">
                {employee.role || "Employee"}
              </div>

              <StatusBadge active={employee.status === "Active"}>
                {employee.status || "Status unavailable"}
              </StatusBadge>
            </div>

            <div className="ep-details-list">
              <DetailRow
                icon={UserRound}
                label="Full Name"
                value={name}
              />

              <DetailRow
                icon={Phone}
                label="Phone Number"
                value={employee.phone}
              />

              <DetailRow
                icon={Mail}
                label="Email Address"
                value={employee.email}
              />
            </div>
          </div>
        </section>
      )}

      {/* SALARY & ACCOUNT INFORMATION */}

      {activeTab === "salary" && (
        <>
          <section className="ep-content-card">
            <div className="ep-section-heading">
              <div className="ep-section-icon">
                <Wallet size={27} />
              </div>

              <div>
                <h2>Salary & Commission</h2>
                <p>Your salary structure and compensation details.</p>
              </div>
            </div>

            <div className="ep-salary-highlight">
              <div className="ep-salary-block">
                <span>Salary Type</span>

                <strong>
                  {isPercentage
                    ? "Percentage Based"
                    : "Monthly Salary"}
                </strong>
              </div>

              {isPercentage ? (
                <div className="ep-salary-block featured">
                  <span>Commission Percentage</span>

                  <strong className="ep-commission-value">
                    {Number(employee.commissionPercentage || 0)}%
                  </strong>

                  <small>On eligible service revenue</small>
                </div>
              ) : (
                <div className="ep-salary-block featured">
                  <span>Fixed Monthly Salary</span>

                  <strong className="ep-commission-value">
                    {formatCurrency(
                      employee.fixedSalary ?? employee.salary
                    )}
                  </strong>

                  <small>Monthly fixed compensation</small>
                </div>
              )}
            </div>

            <div className="ep-details-list ep-salary-details">
              <DetailRow
                icon={Coins}
                label="Fixed Salary"
                value={formatCurrency(
                  employee.fixedSalary ?? employee.salary
                )}
              />

              <DetailRow
                icon={Wallet}
                label="Commission Percentage"
                value={`${Number(
                  employee.commissionPercentage || 0
                )}%`}
              />

              <DetailRow
                icon={Info}
                label="Salary Structure"
                value={
                  isPercentage
                    ? "Commission on eligible service revenue"
                    : "Fixed monthly salary"
                }
              />
            </div>

            <div className="ep-information-note">
              <Info size={19} />

              <span>
                {isPercentage
                  ? `Your commission is ${Number(
                      employee.commissionPercentage || 0
                    )}% on eligible service revenue.`
                  : "Your salary is based on a fixed monthly amount."}
              </span>
            </div>
          </section>

          {/* ACCOUNT INFORMATION */}

          <section className="ep-content-card ep-account-card">
            <div className="ep-section-heading">
              <div className="ep-section-icon">
                <LockKeyhole size={27} />
              </div>

              <div>
                <h2>Account Information</h2>
                <p>Your login account and system access.</p>
              </div>
            </div>

            <div className="ep-details-list">
              <DetailRow
                icon={LockKeyhole}
                label="Login Enabled"
                value={
                  <StatusBadge active={Boolean(employee.loginEnabled)}>
                    {employee.loginEnabled ? "Yes" : "No"}
                  </StatusBadge>
                }
              />

              <DetailRow
                icon={CheckCircle2}
                label="Account Linked"
                value={
                  <StatusBadge
                    active={Boolean(
                      employee.hasLogin ||
                      employee.user ||
                      employee.loginEnabled
                    )}
                  >
                    {employee.hasLogin ||
                    employee.user ||
                    employee.loginEnabled
                      ? "Yes"
                      : "No"}
                  </StatusBadge>
                }
              />

              <DetailRow
                icon={ShieldCheck}
                label="Employee Status"
                value={
                  <StatusBadge active={employee.status === "Active"}>
                    {employee.status || "Unknown"}
                  </StatusBadge>
                }
              />

              <DetailRow
                icon={CalendarDays}
                label="Account Created"
                value={formatDate(employee.createdAt)}
              />

              <DetailRow
                icon={Clock}
                label="Last Updated"
                value={formatDate(employee.updatedAt)}
              />
            </div>
          </section>
        </>
      )}

      {/* EMPLOYMENT DETAILS */}

      {activeTab === "employment" && (
        <section className="ep-content-card">
          <div className="ep-section-heading">
            <div className="ep-section-icon">
              <BriefcaseBusiness size={27} />
            </div>

            <div>
              <h2>Employment Details</h2>
              <p>Your position and employment information.</p>
            </div>
          </div>

          <div className="ep-details-list">
            <DetailRow
              icon={UserRound}
              label="Employee Name"
              value={name}
            />

            <DetailRow
              icon={BriefcaseBusiness}
              label="Role / Position"
              value={employee.role}
            />

            <DetailRow
              icon={Building2}
              label="Department"
              value={employee.department}
            />

            <DetailRow
              icon={MapPin}
              label="Branch"
              value={employee.branch}
            />

            <DetailRow
              icon={CalendarDays}
              label="Joining Date"
              value={formatDate(employee.joiningDate)}
            />

            <DetailRow
              icon={BriefcaseBusiness}
              label="Employment Type"
              value={employee.employmentType}
            />

            <DetailRow
              icon={CheckCircle2}
              label="Employment Status"
              value={
                <StatusBadge active={employee.status === "Active"}>
                  {employee.status || "Unknown"}
                </StatusBadge>
              }
            />
          </div>
        </section>
      )}

      {/* VIEW ONLY NOTICE */}

      <div className="ep-view-only-note">
        <LockKeyhole size={19} />

        <span>
          This is a view-only profile. Contact your salon owner
          if any information needs to be updated.
        </span>
      </div>
    </div>
  );
}
