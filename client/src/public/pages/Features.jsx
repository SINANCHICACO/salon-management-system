
import React, { useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Users,
  Scissors,
  UserCog,
  Clock3,
  CalendarCheck,
  Wallet,
  Receipt,
  Package,
  ShoppingCart,
  BarChart3,
  Megaphone,
  MessageSquare,
  Gift,
  Building2,
  Globe,
  Search,
  MapPin,
  ShieldCheck,
  Settings,
  LayoutDashboard,
  ClipboardList,
  Bell,
  UserCheck,
  FileText,
  BriefcaseBusiness,
  TrendingUp,
} from "lucide-react";

import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";

import "../styles/Features.css";

const featureGroups = [
  {
    id: "operations",
    number: "01",
    eyebrow: "DAILY OPERATIONS",
    title: "Run Your Salon's Daily Activities.",
    description:
      "Manage everyday salon activities from one organised workspace, from customer visits to appointments and billing.",
    features: [
      {
        icon: CalendarDays,
        title: "Appointment Management",
        description:
          "Organise appointments, manage bookings and keep track of the salon's daily schedule.",
      },
      {
        icon: Users,
        title: "Customer Management",
        description:
          "Maintain customer profiles, contact details and service history.",
      },
      {
        icon: Scissors,
        title: "Service Management",
        description:
          "Manage salon services, service details, pricing and availability.",
      },
      {
        icon: Receipt,
        title: "POS & Billing",
        description:
          "Handle customer bills, product sales and everyday salon transactions.",
      },
    ],
  },
  {
    id: "team",
    number: "02",
    eyebrow: "TEAM MANAGEMENT",
    title: "Keep Your Team Organised.",
    description:
      "Manage your salon workforce, coordinate schedules and organise employee responsibilities.",
    features: [
      {
        icon: UserCog,
        title: "Employee Management",
        description:
          "Maintain employee information and manage your salon team.",
      },
      {
        icon: Clock3,
        title: "Attendance Management",
        description:
          "Record and monitor employee attendance.",
      },
      {
        icon: CalendarCheck,
        title: "Schedules & Shifts",
        description:
          "Organise employee working days, schedules and shift availability.",
      },
      {
        icon: ClipboardList,
        title: "Leave Management",
        description:
          "Manage employee leave requests and leave records.",
      },
      {
        icon: Wallet,
        title: "Salary & Commission",
        description:
          "Organise employee salary information and commission records.",
      },
      {
        icon: UserCheck,
        title: "Employee Access",
        description:
          "Provide employees with access to their assigned business and permitted features.",
      },
    ],
  },
  {
    id: "business",
    number: "03",
    eyebrow: "BUSINESS MANAGEMENT",
    title: "Stay in Control of Your Business.",
    description:
      "Keep track of important business resources, expenses and financial activities.",
    features: [
      {
        icon: Package,
        title: "Inventory Management",
        description:
          "Maintain product and stock information for your salon.",
      },
      {
        icon: ShoppingCart,
        title: "Purchase Management",
        description:
          "Organise product purchases and purchase records.",
      },
      {
        icon: Wallet,
        title: "Expense Management",
        description:
          "Record and organise everyday business expenses.",
      },
      {
        icon: BarChart3,
        title: "Finance Management",
        description:
          "Keep business financial activities organised in one place.",
      },
      {
        icon: Building2,
        title: "Branch Management",
        description:
          "Manage multiple salon branches and keep business locations organised.",
      },
      {
        icon: LayoutDashboard,
        title: "Business Dashboard",
        description:
          "Get an organised overview of important salon activities and business information.",
      },
    ],
  },
  {
    id: "growth",
    number: "04",
    eyebrow: "CUSTOMER GROWTH",
    title: "Build Stronger Customer Relationships.",
    description:
      "Organise customer engagement activities and create better ways to connect with your customers.",
    features: [
      {
        icon: Gift,
        title: "Membership Management",
        description:
          "Organise salon memberships and membership-related customer information.",
      },
      {
        icon: Megaphone,
        title: "Marketing Management",
        description:
          "Manage salon marketing activities and customer promotions.",
      },
      {
        icon: MessageSquare,
        title: "Customer Feedback",
        description:
          "Collect and organise customer feedback to understand their experiences.",
      },
      {
        icon: Users,
        title: "Customer History",
        description:
          "Keep customer details and service history available for better service continuity.",
      },
    ],
  },
  {
    id: "analytics",
    number: "05",
    eyebrow: "REPORTS & INSIGHTS",
    title: "Understand Your Business Better.",
    description:
      "Bring important business information together to help you review activities and make informed decisions.",
    features: [
      {
        icon: BarChart3,
        title: "Business Reports",
        description:
          "Review business information and operational reports.",
      },
      {
        icon: TrendingUp,
        title: "Performance Overview",
        description:
          "Understand important business activity and performance information.",
      },
      {
        icon: FileText,
        title: "Operational Records",
        description:
          "Keep track of important records across your salon operations.",
      },
    ],
  },
];

const accessFeatures = [
  {
    icon: BriefcaseBusiness,
    title: "Salon Owner Portal",
    description:
      "A central workspace for salon owners to manage their businesses, teams, services and daily operations.",
  },
  {
    icon: Users,
    title: "Employee Portal",
    description:
      "A dedicated workspace for employees, with access limited to their assigned business and permissions.",
  },
  {
    icon: ShieldCheck,
    title: "Super Admin Portal",
    description:
      "A separate administrative portal for overseeing the platform and its business accounts.",
  },
  {
    icon: Settings,
    title: "Role-Based Permissions",
    description:
      "Access is organised according to account roles and assigned permissions.",
  },
];

const publicFeatures = [
  {
    icon: Globe,
    title: "Individual Salon Websites",
    description:
      "Each salon can have its own public-facing page with its business information and services.",
  },
  {
    icon: Search,
    title: "Business Directory",
    description:
      "Visitors can discover listed businesses and search using business name, category or location.",
  },
  {
    icon: MapPin,
    title: "Business Information",
    description:
      "Display salon details, location and available business information on its public page.",
  },
  {
    icon: CalendarDays,
    title: "Online Appointment Booking",
    description:
      "Customers can explore services and available appointment slots through the salon's public page.",
  },
  {
    icon: UserCheck,
    title: "Employee & Service Display",
    description:
      "Show salon services and employee information to help customers choose their preferred service.",
  },
  {
    icon: Bell,
    title: "Booking Communication",
    description:
      "Support booking-related confirmation and WhatsApp communication with customers.",
  },
];

function FeatureCard({ icon: Icon, title, description, revealDelay = 0 }) {
  return (
    <article
      className="feature-card"
      data-scroll-reveal="card"
      style={{ "--card-order": revealDelay }}
    >
      <div className="feature-card-icon">
        <Icon size={22} strokeWidth={1.7} />
      </div>

      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function Features() {
  useEffect(() => {
    const elements = document.querySelectorAll(
      ".features-page [data-scroll-reveal]"
    );

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="features-page">
      <PublicNavbar />

      <main>
        {/* HERO */}
        <section className="features-hero">
          <div className="features-hero-orbit orbit-a"></div>
          <div className="features-hero-orbit orbit-b"></div>

          <div className="features-container features-hero-content" data-scroll-reveal="hero">
            <span className="features-eyebrow">PLATFORM CAPABILITIES</span>

            <h1>
              Every Part of Your
              <br />
              Salon. <span>One Platform.</span>
            </h1>

            <p>
              From appointments and employees to inventory, billing and
              customer relationships, discover the tools designed to bring
              your salon operations together.
            </p>

            <a href="#all-features" className="features-primary-btn">
              Explore All Features
              <ArrowRight size={17} />
            </a>

            <div className="features-hero-meta">
              <span>BUSINESS MANAGEMENT</span>
              <span className="features-meta-dot"></span>
              <span>TEAM COORDINATION</span>
              <span className="features-meta-dot"></span>
              <span>CUSTOMER EXPERIENCE</span>
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="features-intro" id="all-features">
          <div className="features-container features-intro-grid">
            <div data-scroll-reveal="left">
              <span className="features-eyebrow">ONE CONNECTED SYSTEM</span>
              <h2>
                Designed Around
                <br />
                <span>Your Daily Workflow.</span>
              </h2>
            </div>

            <p data-scroll-reveal="right">
              A salon involves many connected responsibilities. This platform
              brings those activities into one organised system, helping
              owners manage operations and employees work within their assigned
              responsibilities.
            </p>
          </div>
        </section>

        {/* FEATURE GROUPS */}
        {featureGroups.map((group, index) => (
          <section
            className={`features-group ${
              index % 2 === 1 ? "features-group-alt" : ""
            }`}
            id={group.id}
            key={group.id}
          >
            <div className="features-container">
              <div className="features-group-heading" data-scroll-reveal="left">
                <div className="features-group-number">{group.number}</div>

                <div>
                  <span className="features-eyebrow">{group.eyebrow}</span>
                  <h2>{group.title}</h2>
                  <p>{group.description}</p>
                </div>
              </div>

              <div className="features-grid">
                {group.features.map((feature, featureIndex) => (
                  <FeatureCard
                    key={feature.title}
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                    revealDelay={featureIndex}
                  />
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* ROLE BASED ACCESS */}
        <section className="features-access">
          <div className="features-container">
            <div className="features-section-heading" data-scroll-reveal="up">
              <span className="features-eyebrow">ACCESS & CONTROL</span>
              <h2>
                The Right Access
                <br />
                <span>For Every Role.</span>
              </h2>
              <p>
                Different responsibilities need different levels of access.
                The platform separates administrative, owner and employee
                workspaces.
              </p>
            </div>

            <div className="features-access-grid">
              {accessFeatures.map((feature, index) => (
                <FeatureCard
                  key={feature.title}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  revealDelay={index}
                />
              ))}
            </div>
          </div>
        </section>

        {/* PUBLIC WEBSITE & BOOKING */}
        <section className="features-public">
          <div className="features-container">
            <div className="features-public-heading" data-scroll-reveal="right">
              <span className="features-eyebrow">BEYOND THE DASHBOARD</span>
              <h2>
                Your Salon's
                <br />
                <span>Digital Presence.</span>
              </h2>
              <p>
                The platform also supports public salon pages, business
                discovery and customer-facing appointment booking.
              </p>
            </div>

            <div className="features-public-grid">
              {publicFeatures.map((feature, index) => (
                <FeatureCard
                  key={feature.title}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  revealDelay={index}
                />
              ))}
            </div>
          </div>
        </section>

        {/* SETTINGS & CONFIGURATION */}
        <section className="features-configuration">
          <div className="features-container features-configuration-inner" data-scroll-reveal="up">
            <div className="features-configuration-icon">
              <Settings size={27} />
            </div>

            <div>
              <span className="features-eyebrow">CONFIGURATION</span>
              <h2>
                Your Business.
                <br />
                <span>Your Settings.</span>
              </h2>
              <p>
                Business settings, account permissions and plan-based business
                access help keep each workspace organised around its business
                requirements.
              </p>
            </div>
          </div>
        </section>

        {/* FINAL INFORMATION */}
        <section className="features-ending">
          <div className="features-container" data-scroll-reveal="up">
            <span className="features-eyebrow">A MORE CONNECTED WAY TO WORK</span>

            <h2>
              All Your Salon Operations.
              <br />
              <span>Working Together.</span>
            </h2>

            <p>
              One organised platform for the people, processes and activities
              that keep a salon business moving.
            </p>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

export default Features;
