
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  ArrowUpRight,
  ChevronDown,
  Building2,
  Users,
  Sparkles,
} from "lucide-react";

import "../styles/PublicNavbar.css";

export default function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  const navbarRef = useRef(null);

  const closeMenu = () => {
    setMenuOpen(false);
    setDemoOpen(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setDemoOpen(false);
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const navLinks = [
    { label: "Home", path: "/" },
    { label: "About", path: "/about" },
    { label: "Features", path: "/features" },
    { label: "Contact", path: "/contact" },
  ];

  const DemoDropdown = () => (
    <div className="public-demo-dropdown">
      <div className="public-demo-heading">
        <span>EXPLORE THE PLATFORM</span>
        <p>Choose your workspace</p>
      </div>

      <div className="public-demo-option">
        <span className="public-demo-option-icon">
          <Building2 size={19} />
        </span>

        <span className="public-demo-option-content">
          <strong>Owner Demo</strong>
          <small>Explore salon business management</small>
        </span>

        <span className="public-demo-soon">Soon</span>
      </div>

      <div className="public-demo-option">
        <span className="public-demo-option-icon">
          <Users size={19} />
        </span>

        <span className="public-demo-option-content">
          <strong>Employee Demo</strong>
          <small>Explore your employee workspace</small>
        </span>

        <span className="public-demo-soon">Soon</span>
      </div>

      <div className="public-demo-footer">
        <Sparkles size={14} />
        Interactive demos are coming soon.
      </div>
    </div>
  );

  return (
    <header className="public-navbar" ref={navbarRef}>
      <div className="public-nav-inner">

        {/* BRAND */}
        <Link
          to="/"
          className="public-brand"
          onClick={closeMenu}
        >
          <span className="public-brand-icon">
  <img
    src="/salonmanagementsystem.png"
    alt="Salon Management System"
    className="public-brand-logo"
  />
</span>
          <span className="public-brand-text">
            <strong>Salon</strong>
            <small>MANAGEMENT SYSTEM</small>
          </span>
        </Link>

        {/* NAVIGATION LINKS */}
        <nav
          className={`public-nav-links ${
            menuOpen ? "open" : ""
          }`}
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* MOBILE DEMO */}
          <div className="public-mobile-demo">
            <button
              type="button"
              className={`public-demo-button ${
                demoOpen ? "active" : ""
              }`}
              onClick={() =>
                setDemoOpen((previous) => !previous)
              }
              aria-expanded={demoOpen}
            >
              Get a Demo
              <ChevronDown
                size={16}
                className={demoOpen ? "rotated" : ""}
              />
            </button>

            {demoOpen && <DemoDropdown />}
          </div>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="public-nav-actions">

          <div className="public-desktop-demo">
            <button
              type="button"
              className={`public-demo-button ${
                demoOpen ? "active" : ""
              }`}
              onClick={() =>
                setDemoOpen((previous) => !previous)
              }
              aria-expanded={demoOpen}
            >
              Get a Demo
              <ChevronDown
                size={16}
                className={demoOpen ? "rotated" : ""}
              />
            </button>

            {demoOpen && <DemoDropdown />}
          </div>

        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="public-menu-toggle"
          onClick={() => {
            setMenuOpen((previous) => !previous);
            setDemoOpen(false);
          }}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>
    </header>
  );
}
