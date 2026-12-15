
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Search,
  Scissors,
  Sparkles,
  Store,
  Users,
  Clock3,
  ShieldCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Building2,
} from "lucide-react";

import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import { getPublicBusinesses } from "../services/publicService";

import "../styles/LandingPage.css";

export default function LandingPage() {
  const [businesses, setBusinesses] = useState([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [businessError, setBusinessError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadBusinesses = async () => {
      try {
        setLoadingBusinesses(true);
        setBusinessError("");

        const data = await getPublicBusinesses();

        if (mounted) {
          setBusinesses(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Business loading error:", error);

        if (mounted) {
          setBusinessError(
            "Unable to load businesses. Please try again later."
          );
        }
      } finally {
        if (mounted) {
          setLoadingBusinesses(false);
        }
      }
    };

    loadBusinesses();

    return () => {
      mounted = false;
    };
  }, []);

  const filteredBusinesses = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return businesses;

    return businesses.filter((business) =>
      [
        business.name,
        business.businessType,
        business.city,
        business.state,
        business.address,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [businesses, search]);

  const features = [
    {
      icon: CalendarDays,
      title: "Appointment Management",
      description:
        "Organise appointments, walk-ins, schedules and bookings from one place.",
    },
    {
      icon: Users,
      title: "Customer Management",
      description:
        "Maintain customer profiles, history, preferences and relationships.",
    },
    {
      icon: BriefcaseBusiness,
      title: "Employee Management",
      description:
        "Manage staff, attendance, schedules, leaves and commissions.",
    },
    {
      icon: Store,
      title: "Business Management",
      description:
        "Manage services, inventory, purchases and everyday operations.",
    },
    {
      icon: ShieldCheck,
      title: "Business Control",
      description:
        "Manage access, business permissions and operational settings.",
    },
    {
      icon: Clock3,
      title: "Reports & Analytics",
      description:
        "Understand business performance with organised reports and insights.",
    },
  ];

  return (
    <div className="public-site">
      <PublicNavbar />

      <main>
        {/* HERO */}

        <section className="public-hero" id="home">
          <div className="public-hero-content">
            <span className="public-eyebrow">
              <Sparkles size={15} />
              SMARTER SALON MANAGEMENT
            </span>

            <h1>
              One platform.
              <br />
              <span>Every salon.</span>
              <br />
              Better experiences.
            </h1>

            <p>
              A smarter way to manage salon operations,
              empower employees and deliver exceptional
              customer experiences.
            </p>

            <div className="public-hero-actions">
              <a href="#demo" className="public-primary-button">
                Book a Demo
                <ArrowRight size={18} />
              </a>

              <a href="#about" className="public-secondary-button">
                Discover More
                <ArrowUpRight size={17} />
              </a>
            </div>

            <div className="public-hero-trust">
              <span>
                <CheckCircle2 size={16} />
                Easy Management
              </span>

              <span>
                <CheckCircle2 size={16} />
                All-in-One Platform
              </span>
            </div>
          </div>

          <div className="public-hero-visual">
            <div className="public-hero-image">
              <img
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1100&q=85"
                alt="Modern premium salon interior"
              />

              <div className="public-image-caption">
                <span>THE FUTURE OF SALON MANAGEMENT</span>
                <strong>Manage beautifully.</strong>
              </div>
            </div>

            <div className="public-floating-card">
              <div className="public-floating-icon">
                <CalendarDays size={22} />
              </div>

              <div>
                <strong>Everything Connected</strong>
                <span>Your business, organised.</span>
              </div>
            </div>

            <div className="public-hero-decoration">S</div>
          </div>
        </section>

        {/* PORTALS */}

        <section className="public-portals">
          <div className="public-portal-heading">
            <span className="public-eyebrow">
              ACCESS YOUR WORKSPACE
            </span>

            <h2>
              One platform.
              <span> Two experiences.</span>
            </h2>

            <p>
              Choose your portal to access your workspace.
            </p>
          </div>

          <div className="public-portal-grid">
            <article className="public-portal-card owner-portal">
              <div className="public-portal-icon">
                <Building2 size={27} />
              </div>

              <span className="public-portal-label">
                FOR BUSINESS OWNERS
              </span>

              <h3>Owner Portal</h3>

              <p>
                Take control of your salon. Manage appointments,
                employees, customers, inventory, billing and
                your complete business operations.
              </p>

              <ul>
                <li>Complete business dashboard</li>
                <li>Manage your employees and customers</li>
                <li>Monitor reports and performance</li>
              </ul>

              <Link
                to="/login?portal=owner"
                className="public-portal-button"
              >
                Owner Login
                <ArrowUpRight size={18} />
              </Link>
            </article>

            <article className="public-portal-card employee-portal">
              <div className="public-portal-icon">
                <Users size={27} />
              </div>

              <span className="public-portal-label">
                FOR TEAM MEMBERS
              </span>

              <h3>Employee Portal</h3>

              <p>
                Stay connected with your workplace.
                View your schedule, appointments, attendance
                and assigned responsibilities.
              </p>

              <ul>
                <li>View your daily schedule</li>
                <li>Manage assigned appointments</li>
                <li>Access your work information</li>
              </ul>

              <Link
                to="/login?portal=employee"
                className="public-portal-button"
              >
                Employee Login
                <ArrowUpRight size={18} />
              </Link>
            </article>
          </div>
        </section>

        {/* ABOUT */}

        <section className="public-about public-section" id="about">
          <div className="public-about-image">
            <img
              src="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1000&q=85"
              alt="Professional salon environment"
              loading="lazy"
            />

            <span className="public-image-label">
              BUILT FOR BETTER BUSINESS
            </span>
          </div>

          <div className="public-about-content">
            <span className="public-eyebrow">WHO WE ARE</span>

            <h2>
              Simplifying the way
              <br />
              <span>salons work.</span>
            </h2>

            <p>
              We believe running a salon should be simple,
              organised and efficient.
            </p>

            <p>
              Our Salon Management System brings essential
              business operations together in one platform.
              From managing appointments and customers to
              employees, inventory and finances, everything
              is designed to work together.
            </p>

            <a href="#features" className="public-text-link">
              Discover our platform
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>

        {/* FEATURES */}

        <section
          className="public-features public-section"
          id="features"
        >
          <div className="public-section-heading">
            <span className="public-eyebrow">
              EVERYTHING UNDER ONE ROOF
            </span>

            <h2>
              Powerful tools.
              <br />
              <span>Simpler operations.</span>
            </h2>

            <p>
              All the essential tools your salon needs
              to run smoothly and grow confidently.
            </p>
          </div>

          <div className="public-feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article
                  className="public-feature-card"
                  key={feature.title}
                >
                  <span className="public-feature-number">
                    0{index + 1}
                  </span>

                  <div className="public-feature-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>

                  <ArrowUpRight
                    className="public-feature-arrow"
                    size={19}
                  />
                </article>
              );
            })}
          </div>
        </section>

        {/* HOW IT WORKS */}

        <section
          className="public-how public-section"
          id="how-it-works"
        >
          <div className="public-how-heading">
            <span className="public-eyebrow">
              SIMPLE. CONNECTED. EFFICIENT.
            </span>

            <h2>Everything works together.</h2>

            <p>
              Manage your business through one connected
              management experience.
            </p>
          </div>

          <div className="public-steps">
            <article className="public-step">
              <span>01</span>
              <h3>Set Up</h3>
              <p>
                Register your business and configure your
                salon operations.
              </p>
            </article>

            <article className="public-step">
              <span>02</span>
              <h3>Manage</h3>
              <p>
                Organise employees, customers, appointments
                and everyday operations.
              </p>
            </article>

            <article className="public-step">
              <span>03</span>
              <h3>Grow</h3>
              <p>
                Monitor performance and deliver better
                experiences to your customers.
              </p>
            </article>
          </div>
        </section>

        {/* BUSINESSES */}

        <section
          className="public-businesses public-section"
          id="businesses"
        >
          <div className="public-business-heading">
            <div>
              <span className="public-eyebrow">
                OUR BUSINESS NETWORK
              </span>

              <h2>
                Businesses on
                <br />
                <span>our platform.</span>
              </h2>

              <p>
                Meet the salons and beauty businesses
                connected through our platform.
              </p>
            </div>

            <div className="public-business-count">
              <strong>{businesses.length}</strong>
              <span>Active Businesses</span>
            </div>
          </div>

          <div className="public-business-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search by business name, category or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}
          </div>

          {loadingBusinesses ? (
            <div className="public-business-message">
              <div className="public-loader"></div>
              <p>Discovering businesses...</p>
            </div>
          ) : businessError ? (
            <div className="public-business-message">
              <p>{businessError}</p>
            </div>
          ) : filteredBusinesses.length > 0 ? (
            <div className="public-business-grid">
              {filteredBusinesses.map((business) => (
                <article
                  className="public-business-card"
                  key={business.id || business._id}
                >
                  <div className="public-business-cover">
                    {business.logo ? (
                      <img
                        src={business.logo}
                        alt={business.name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="public-business-placeholder">
                        <Scissors size={36} />
                        <span>{business.name}</span>
                      </div>
                    )}

                    <span className="public-business-category">
                      {business.businessType}
                    </span>
                  </div>

                  <div className="public-business-details">
                    <h3>{business.name}</h3>

                    {business.description && (
                      <p className="public-business-description">
                        {business.description}
                      </p>
                    )}

                    <div className="public-business-location">
                      <MapPin size={15} />

                      <span>
                        {[business.city, business.state]
                          .filter(Boolean)
                          .join(", ") ||
                          business.address ||
                          "Location not provided"}
                      </span>
                    </div>

                    <div className="public-business-card-footer">
                      <span className="public-business-active">
                        <span></span>
                        Active Business
                      </span>

                      <span className="public-business-coming">
                        Website coming soon
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="public-no-businesses">
              <div>
                <Store size={35} />
              </div>

              <h3>
                {search
                  ? "No businesses found"
                  : "Our business network is growing"}
              </h3>

              <p>
                {search
                  ? "Try searching with another name or location."
                  : "Registered and approved businesses will appear here."}
              </p>

              {search && (
                <button onClick={() => setSearch("")}>
                  Clear Search
                </button>
              )}
            </div>
          )}
        </section>

        {/* DEMO CTA */}

        <section className="public-demo" id="demo">
          <div className="public-demo-content">
            <span className="public-eyebrow">
              LET'S GET STARTED
            </span>

            <h2>
              Ready to manage your
              <br />
              salon smarter?
            </h2>

            <p>
              Discover how our Salon Management System
              can simplify your everyday business operations.
            </p>

            <a
              href="mailto:?subject=Salon%20Management%20System%20Demo%20Enquiry"
              className="public-demo-button"
            >
              Request a Demo
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="public-demo-visual">
            <div className="public-demo-circle">
              <Scissors size={46} />
              <span>BETTER MANAGEMENT</span>
              <strong>Better Experiences.</strong>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
