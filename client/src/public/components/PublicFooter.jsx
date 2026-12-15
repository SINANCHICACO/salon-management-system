
import { Link } from "react-router-dom";
import {
  Scissors,
  ArrowUpRight,
  Code2,
  Globe,
  Workflow,
  Headset,
} from "lucide-react";

import "../styles/PublicFooter.css";

const CTS_URL = "https://conquesttechnosolutions.com/";

const exploreLinks = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
  { label: "Features", path: "/features" },
  { label: "How It Works", path: "/how-it-works" },
];

const discoverLinks = [
  { label: "Our Businesses", path: "/businesses" },
  { label: "Contact Us", path: "/contact" },
  { label: "Register Business", path: "/create-owner" },
];


const additionalServices = [
  {
    icon: Code2,
    label: "Custom Software Development",
  },
  {
    icon: Globe,
    label: "Website Development",
  },
  {
    icon: Workflow,
    label: "Software Integrations",
  },
  {
    icon: Headset,
    label: "Technical Assistance",
  },
];

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer-main">

        {/* BRAND */}
        <div className="public-footer-brand-column">
          <Link to="/" className="public-footer-brand">
            <span className="public-footer-brand-icon">
              <Scissors size={23} />
            </span>

            <span className="public-footer-brand-text">
              <strong>Salon</strong>
              <small>MANAGEMENT SYSTEM</small>
            </span>
          </Link>

          <p>
            A smarter way to manage salons, empower employees
            and create better business experiences.
          </p>

          <Link to="/contact" className="public-footer-contact-link">
            Get in touch
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* EXPLORE */}
        <div className="public-footer-column">
          <h4>Explore</h4>

          {exploreLinks.map((item) => (
            <Link to={item.path} key={item.path}>
              {item.label}
            </Link>
          ))}
        </div>

        {/* DISCOVER */}
        <div className="public-footer-column">
          <h4>Discover</h4>

          {discoverLinks.map((item) => (
            <Link to={item.path} key={item.path}>
              {item.label}
            </Link>
          ))}
        </div>

      </div>

      {/* CONQUEST TECHNO SOLUTIONS */}
      <div className="public-footer-partner">

        <div className="public-footer-partner-content">

          <span className="public-footer-partner-label">
            NEED ADDITIONAL TECHNOLOGY SERVICES?
          </span>

          <div className="public-footer-cts-brand">
            <a
              href={CTS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="public-footer-cts-logo-link"
              aria-label="Visit Conquest Techno Solutions website"
            >
              <img
                src="public/cts-logo.png"
                alt="Conquest Techno Solutions logo"
                className="public-footer-cts-logo"
              />
            </a>

            <h3>Conquest Techno Solutions</h3>
          </div>

          <p>
            Looking for solutions beyond salon management?
            Get support for custom software, website development,
            integrations and other technology requirements.
          </p>

        </div>

        <div className="public-footer-services">
          {additionalServices.map((service) => {
            const Icon = service.icon;

            return (
              <div
                className="public-footer-service"
                key={service.label}
              >
                <Icon size={17} />
                <span>{service.label}</span>
              </div>
            );
          })}
        </div>

        <a
          href={CTS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="public-footer-partner-link"
        >
          Make an enquiry
          <ArrowUpRight size={16} />
        </a>

      </div>

      {/* BOTTOM BAR */}
      <div className="public-footer-bottom">

        <p>
          © {new Date().getFullYear()} Salon Management System.
          All rights reserved.
        </p>

        <a
          href={CTS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="public-footer-credit"
        >
          Developed by
          <strong>Conquest Techno Solutions</strong>
          <ArrowUpRight size={13} />
        </a>

      </div>
    </footer>
  );
}
