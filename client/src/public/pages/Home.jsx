
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Users,
  Scissors,
  Package,
  BarChart3,
  Receipt,
  UserCog,
  Building2,
  ShieldCheck,
  Sparkles,
  Clock3,
  Layers3,
  Zap,
  Activity,
  MapPin,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "../styles/Home.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) return image;

  return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const highlights = [
  {
    number: "01",
    icon: CalendarDays,
    title: "Appointment Management",
    description:
      "Organise bookings, manage schedules and keep your daily salon calendar under control.",
    tag: "DAILY OPERATIONS",
  },
  {
    number: "02",
    icon: Users,
    title: "Customer Management",
    description:
      "Keep customer profiles, contact information and service history connected.",
    tag: "CUSTOMER EXPERIENCE",
  },
  {
    number: "03",
    icon: Scissors,
    title: "Service Management",
    description:
      "Manage salon services, pricing and the services available to your customers.",
    tag: "SALON SERVICES",
  },
  {
    number: "04",
    icon: UserCog,
    title: "Employee Management",
    description:
      "Organise your team, employee schedules, attendance and responsibilities.",
    tag: "TEAM MANAGEMENT",
  },
  {
    number: "05",
    icon: Receipt,
    title: "POS & Billing",
    description:
      "Keep everyday billing and transaction records organised in one place.",
    tag: "BILLING",
  },
  {
    number: "06",
    icon: Package,
    title: "Inventory Management",
    description:
      "Manage salon products, purchases and stock information with better visibility.",
    tag: "INVENTORY",
  },
];

function Home() {
  const [businesses, setBusinesses] = useState([]);
  const [businessCount, setBusinessCount] = useState(0);
  const [businessLoading, setBusinessLoading] = useState(true);
  const [businessError, setBusinessError] = useState("");
  const [businessSearch, setBusinessSearch] = useState("");

  const loadBusinesses = async () => {
    try {
      setBusinessLoading(true);
      setBusinessError("");

      const response = await fetch(`${API_URL}/public/businesses`);

      if (!response.ok) {
        throw new Error("Unable to load salon clients.");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Unable to load businesses.");
      }

      const businessList = Array.isArray(data.businesses)
        ? data.businesses
        : [];

      setBusinesses(businessList);

      setBusinessCount(businessList.length);
    } catch (error) {
      console.error("Business directory error:", error);
      setBusinessError(error.message || "Something went wrong.");
      setBusinesses([]);
      setBusinessCount(0);
    } finally {
      setBusinessLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  const filteredBusinesses = businesses.filter((business) => {
    const search = businessSearch.trim().toLowerCase();

    if (!search) return true;

    const searchableFields = [
      business.name,
      business.businessType,
      business.address,
      business.city,
      business.state,
      business.pinCode,
      business.pincode,
      business.postalCode,
    ];

    return searchableFields.some((field) =>
      String(field || "").toLowerCase().includes(search)
    );
  });

  // Scroll reveal animation
  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) =>
        element.classList.add("is-visible")
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [businessLoading, businesses.length]);

  return (
    <div className="home-page">
      <PublicNavbar />

      <main>
        {/* =====================================
            01. HERO SECTION
        ====================================== */}

        <section className="home-hero">
          <div className="home-hero-grid-bg" />
          <div className="home-hero-glow home-glow-one" />
          <div className="home-hero-glow home-glow-two" />
          <div className="home-hero-orbit home-orbit-one" />
          <div className="home-hero-orbit home-orbit-two" />
          <div className="home-hero-orbit home-orbit-three" />

          <div className="home-hero-topline home-container">
            <span>
              <span className="home-live-dot" />
              A SMARTER WAY TO MANAGE SALONS
            </span>

            <span className="home-topline-right">
              <Sparkles size={13} />
              SALON MANAGEMENT SYSTEM
            </span>
          </div>

          <div className="home-container home-hero-grid">
            <div className="home-hero-content">
              <div className="home-eyebrow">
                <span className="home-eyebrow-icon">
                  <Zap size={14} />
                </span>
                THE NEXT GENERATION OF SALON MANAGEMENT
              </div>

              <h1>
                Your salon.
                <br />

                <span className="home-heading-outline">
                  Your vision.
                </span>

                <br />

                <span className="home-heading-highlight">
                  One powerful system.
                </span>
              </h1>

              <p className="home-hero-description">
                Bring your salon operations, people and business
                activities together through one connected digital
                workspace.
              </p>

              <div className="home-hero-actions">
                <Link
                  to="/features"
                  className="home-button home-button-primary"
                >
                  Explore the platform
                  <ArrowUpRight size={17} />
                </Link>

                <Link
                  to="/about"
                  className="home-button home-button-glass"
                >
                  Discover more
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="home-hero-trust">
                <div className="home-trust-icon">
                  <ShieldCheck size={17} />
                </div>

                <div>
                  <strong>Everything connected.</strong>
                  <span>Designed around salon operations.</span>
                </div>
              </div>
            </div>

            {/* DASHBOARD VISUAL */}

            <div className="home-hero-visual">
              <div className="home-visual-orbit home-visual-orbit-a" />
              <div className="home-visual-orbit home-visual-orbit-b" />

              <div className="home-dashboard-shell">
                <div className="home-dashboard-windowbar">
                  <div className="home-window-dots">
                    <span />
                    <span />
                    <span />
                  </div>

                  <span className="home-window-title">
                    SALON / BUSINESS OVERVIEW
                  </span>

                  <span className="home-window-menu">
                    <Layers3 size={14} />
                  </span>
                </div>

                <div className="home-dashboard-body">
                  <aside className="home-dashboard-sidebar">
                    <div className="home-mini-brand">
                      <span>
                        <Scissors size={16} />
                      </span>
                    </div>

                    <i className="active">
                      <BarChart3 size={15} />
                    </i>

                    <i>
                      <CalendarDays size={15} />
                    </i>

                    <i>
                      <Users size={15} />
                    </i>

                    <i>
                      <Package size={15} />
                    </i>

                    <i>
                      <Receipt size={15} />
                    </i>
                  </aside>

                  <div className="home-dashboard-main">
                    <div className="home-dashboard-heading">
                      <div>
                        <span>WORKSPACE OVERVIEW</span>
                        <h3>Your business, in focus.</h3>
                        <p>
                          A connected view of your salon operations.
                        </p>
                      </div>

                      <div className="home-dashboard-avatar">
                        <Building2 size={16} />
                      </div>
                    </div>

                    <div className="home-dashboard-status-row">
                      <span>
                        <i />
                        SYSTEM OVERVIEW
                      </span>

                      <span className="home-dashboard-date">
                        <Clock3 size={12} />
                        DAILY ACTIVITY
                      </span>
                    </div>

                    <div className="home-dashboard-metrics">
                      {[
                        {
                          icon: CalendarDays,
                          label: "Appointments",
                          value: "Schedule",
                        },
                        {
                          icon: Users,
                          label: "Customers",
                          value: "Profiles",
                        },
                        {
                          icon: UserCog,
                          label: "Employees",
                          value: "Team",
                        },
                        {
                          icon: BarChart3,
                          label: "Reports",
                          value: "Insights",
                        },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <div
                            className="home-metric-card"
                            key={item.label}
                          >
                            <span className="home-metric-icon">
                              <Icon size={17} />
                            </span>

                            <small>{item.label}</small>
                            <strong>{item.value}</strong>

                            <span className="home-metric-line">
                              <i />
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="home-dashboard-activity">
                      <div className="home-activity-heading">
                        <div>
                          <span>BUSINESS ACTIVITY</span>
                          <strong>Connected operations</strong>
                        </div>

                        <Activity size={17} />
                      </div>

                      <div className="home-activity-bars">
                        {Array.from({ length: 12 }).map((_, index) => (
                          <i key={index} />
                        ))}
                      </div>

                      <div className="home-activity-footer">
                        <span>ORGANISE</span>
                        <span>MANAGE</span>
                        <span>GROW</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>


              <div className="home-visual-caption">
                <span className="home-caption-line" />
                <span>YOUR BUSINESS. YOUR CONTROL.</span>
              </div>
            </div>
          </div>

          <div className="home-hero-bottom home-container">
            <span>SCROLL TO EXPLORE</span>

            <div className="home-scroll-indicator">
              <span />
            </div>

            <span>01 / 04</span>
          </div>
        </section>

        {/* =====================================
            02. ALL BUSINESSES
        ====================================== */}

        <section className="home-network">
          <div className="home-network-background">
            <span className="network-orb network-orb-one" />
            <span className="network-orb network-orb-two" />
            <span className="network-grid" />
          </div>

          <div className="home-container home-network-container">
            {/* DIRECTORY HEADING */}

            <div className="home-network-heading" data-reveal>
              <div>
                <span className="home-network-eyebrow">
                  <span />
                  DISCOVER OUR NETWORK
                </span>

                <h2>
                  Explore our
                  <br />
                  <span>salon clients.</span>
                </h2>

                <p>
                  Find a salon, discover its services and explore its
                  dedicated website. Your next beauty experience starts
                  here.
                </p>
              </div>

              <div className="home-network-count">
                <span className="network-count-icon">
                  <Building2 size={22} />
                </span>

                <div>
                  <strong>
                    {businessLoading ? "—" : businessCount}
                  </strong>

                  <span>REGISTERED CLIENTS</span>
                </div>
              </div>
            </div>

            {/* BUSINESS SEARCH */}

            <div className="home-business-search" data-reveal>
              <div className="home-business-search-icon">
                <Search size={20} />
              </div>

              <input
                type="search"
                value={businessSearch}
                onChange={(event) =>
                  setBusinessSearch(event.target.value)
                }
                placeholder="Search by salon name, PIN code or location..."
                aria-label="Search businesses by name, PIN code or location"
              />

              {businessSearch && (
                <button
                  type="button"
                  className="home-business-search-clear"
                  onClick={() => setBusinessSearch("")}
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}

              <span className="home-business-search-hint">
                <MapPin size={13} />
                FIND YOUR SALON
              </span>
            </div>

            {/* BUSINESS LOADING */}

            {businessLoading ? (
              <div className="home-network-state">
                <LoaderCircle
                  size={32}
                  className="network-spinner"
                />

                <p>Discovering clients...</p>
              </div>
            ) : businessError ? (
              <div className="home-network-state network-error">
                <AlertCircle size={30} />

                <h3>clients could not be loaded</h3>

                <p>{businessError}</p>

                <button
                  type="button"
                  className="network-retry-button"
                  onClick={loadBusinesses}
                >
                  <RefreshCw size={16} />
                  Try again
                </button>
              </div>
            ) : businesses.length === 0 ? (
              <div className="home-network-state">
                <Building2 size={34} />

                <h3>No published clients yet</h3>

                <p>
                  Published salon websites will appear here when
                  available.
                </p>
              </div>
            ) : filteredBusinesses.length === 0 ? (
              <div className="home-network-state">
                <Search size={32} />

                <h3>No matching clients found</h3>

                <p>
                  Try another salon name, PIN code or location.
                </p>

                <button
                  type="button"
                  className="network-retry-button"
                  onClick={() => setBusinessSearch("")}
                >
                  Clear search
                </button>
              </div>
            ) : (
              <>
                {/* RESULT INFORMATION */}

                <div className="home-business-results">
                  <span>
                    {businessSearch
                      ? "SEARCH RESULTS"
                      : "OUR CLIENT"}
                  </span>

                  <strong>
                    {filteredBusinesses.length}{" "}
                    {filteredBusinesses.length === 1
                      ? "BUSINESS"
                      : "CLIENTS"}
                  </strong>
                </div>

                {/* AUTOMATIC CAROUSEL */}

                <div
                  className={`home-business-carousel ${
                    filteredBusinesses.length < 2
                      ? "carousel-single"
                      : ""
                  }`}
                >
                  <div className="home-business-track">
                    {Array.from({ length: filteredBusinesses.length > 1 ? 2 : 1 }).map((_, groupIndex) => (
                      <div
                        className="home-business-group"
                        key={groupIndex}
                        aria-hidden={groupIndex === 1}
                      >
                        {filteredBusinesses.map((business, index) => {
                          const cover = getImageUrl(
                            business.coverImage || business.logo
                          );

                          const location = [
                            business.city,
                            business.state,
                            business.pinCode ||
                              business.pincode ||
                              business.postalCode,
                          ]
                            .filter(Boolean)
                            .join(", ");

                          return (
                            <Link
                              to={`/salon/${business.slug}`}
                              className="home-business-card"
                              key={
                                `${groupIndex}-` +
                                (business.id || business.slug || index)
                              }
                              tabIndex={groupIndex === 1 ? -1 : 0}
                            >
                              {/* COVER IMAGE */}

                              <div className="home-business-cover">
                                {cover ? (
                                  <img
                                    src={cover}
                                    alt={`${business.name} cover`}
                                    loading="lazy"
                                    onError={(event) => {
                                      event.currentTarget.style.display =
                                        "none";
                                    }}
                                  />
                                ) : (
                                  <div className="home-business-no-image">
                                    <Scissors size={36} />
                                    <span>{business.name}</span>
                                  </div>
                                )}

                                <div className="home-business-cover-shade" />

                                <span className="home-business-type">
                                  {business.businessType ||
                                    "Beauty Business"}
                                </span>

                                <span className="home-business-open">
                                  <ArrowUpRight size={18} />
                                </span>
                              </div>

                              {/* BUSINESS INFORMATION */}

                              <div className="home-business-info">
                                <div className="home-business-title-row">
                                  <div className="home-business-logo">
                                    {business.logo ? (
                                      <img
                                        src={getImageUrl(business.logo)}
                                        alt=""
                                        loading="lazy"
                                      />
                                    ) : (
                                      <Scissors size={19} />
                                    )}
                                  </div>

                                  <div className="home-business-name">
                                    <h3>{business.name}</h3>

                                    <span>
                                      <MapPin size={13} />
                                      {location ||
                                        "Location not provided"}
                                    </span>
                                  </div>
                                </div>

                                <p>
                                  {business.description ||
                                    "Explore this business and discover its services."}
                                </p>

                                <div className="home-business-visit">
                                  <span>VISIT WEBSITE</span>
                                  <ArrowRight size={17} />
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* DIRECTORY FOOTER */}

                <div className="home-network-footer">
                  <div>
                    <span className="network-footer-line" />

                    <p>
                      Showing{" "}
                      <strong>{filteredBusinesses.length}</strong>{" "}
                      of{" "}
                      <strong>{businessCount}</strong>{" "}
                      published clients
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* =====================================
            03. CONNECTED WORKFLOW
        ====================================== */}

        <section className="home-workflow" aria-labelledby="home-workflow-title">
          <div className="home-workflow-orbit home-workflow-orbit-one" />
          <div className="home-workflow-orbit home-workflow-orbit-two" />

          <div className="home-container home-workflow-inner">
            <div className="home-workflow-heading" data-reveal>
              <span className="home-workflow-eyebrow">
                <i />
                EXPLORE OUR SALON CLIENTS
              </span>

              <h2 id="home-workflow-title">
                Every operation.{" "}
                <span>One connected flow.</span>
              </h2>

              <p>
                From the first booking to the final report, keep every part
                of your salon moving together.
              </p>
            </div>

            <div className="home-workflow-steps" aria-label="Salon management workflow">
              {[
                { number: "01", title: "Bookings", icon: CalendarDays },
                { number: "02", title: "Customers", icon: Users },
                { number: "03", title: "Services", icon: Scissors },
                { number: "04", title: "Billing", icon: Receipt },
                { number: "05", title: "Reports", icon: BarChart3 },
              ].map((step, index, items) => {
                const Icon = step.icon;

                return (
                  <React.Fragment key={step.number}>
                    <div
                      className="home-workflow-step"
                      data-reveal
                      style={{ "--card-index": index }}
                    >
                      <span className="home-workflow-step-icon">
                        <Icon size={21} strokeWidth={1.8} />
                      </span>

                      <span className="home-workflow-step-copy">
                        <small>{step.number}</small>
                        <strong>{step.title}</strong>
                      </span>
                    </div>

                    {index < items.length - 1 && (
                      <span className="home-workflow-connector" aria-hidden="true">
                        <ArrowRight size={18} />
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </section>

        {/* =====================================
            04. FEATURES
        ====================================== */}

        <section className="home-features">
          <div className="home-container">
            <div className="home-section-heading" data-reveal>
              <span className="home-section-label">
                <span />
                THE ECOSYSTEM
              </span>

              <div className="home-heading-row">
                <h2>
                  Every operation.
                  <br />
                  <span>One connected flow.</span>
                </h2>

                <p>
                  Essential tools for managing the moving parts of your
                  salon business — thoughtfully brought together.
                </p>
              </div>
            </div>

            <div className="home-feature-grid">
              {highlights.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <article
                    className="home-feature-card"
                    key={feature.title}
                    data-reveal
                    style={{ "--card-index": index }}
                  >
                    <div className="home-feature-card-top">
                      <span className="home-feature-number">
                        {feature.number}
                      </span>

                      <span className="home-feature-tag">
                        {feature.tag}
                      </span>
                    </div>

                    <div className="home-feature-icon-wrap">
                      <div className="home-feature-icon">
                        <Icon size={23} strokeWidth={1.7} />
                      </div>

                      <span className="home-feature-icon-glow" />
                    </div>

                    <h3>{feature.title}</h3>

                    <p>{feature.description}</p>

                    <div className="home-feature-card-bottom">
                      <span>DISCOVER CAPABILITY</span>
                      <ArrowUpRight size={17} />
                    </div>

                    <span className="home-feature-card-shine" />
                  </article>
                );
              })}
            </div>

            <div className="home-features-footer" data-reveal>
              <span>
                <Layers3 size={17} />
                A connected set of salon management capabilities
              </span>

              <Link
                to="/features"
                className="home-button home-button-dark"
                style={{ color: "#ffffff" }}
              >
                View all features
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* =====================================
            05. FINAL CTA
        ====================================== */}

        <section className="home-final">
          <div className="home-final-grid" />
          <div className="home-final-glow" />
          <div className="home-final-ring" />

          <div
            className="home-container home-final-inner"
            data-reveal
          >
            <div className="home-final-overline">
              <Sparkles size={15} />
              A NEW WAY TO MANAGE YOUR SALON
            </div>

            <h2>
              Bring everything
              <br />
              <span>into focus.</span>
            </h2>

            <p>
              Explore a connected approach to salon management and
              discover the tools designed to organise your business
              operations.
            </p>

            <div className="home-final-actions">
              <Link
                to="/features"
                className="home-button home-button-light"
              >
                Explore the platform
                <ArrowUpRight size={17} />
              </Link>

              <Link
                to="/contact"
                className="home-final-contact"
              >
                Talk to our team
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="home-final-bottom">
              <span>SALON MANAGEMENT SYSTEM</span>
              <span>BUILT FOR BETTER OPERATIONS</span>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

export default Home;
