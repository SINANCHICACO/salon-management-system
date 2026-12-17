import React, { useEffect } from "react";
import {
  CalendarDays,
  Users,
  BriefcaseBusiness,
  Receipt,
  Package,
  BarChart3,
  Code2,
} from "lucide-react";

import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";

import "../styles/About.css";

const features = [
  {
    icon: CalendarDays,
    title: "Appointments",
    description: "Organise appointments and manage daily salon schedules.",
  },
  {
    icon: Users,
    title: "Customers",
    description: "Maintain customer details and service history.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Employees",
    description: "Manage employees, attendance and work responsibilities.",
  },
  {
    icon: Receipt,
    title: "Billing",
    description: "Handle salon billing and everyday transactions.",
  },
  {
    icon: Package,
    title: "Inventory",
    description: "Keep track of salon products and stock.",
  },
  {
    icon: BarChart3,
    title: "Business Management",
    description: "Organise business activities and monitor performance.",
  },
];

function About() {
  useEffect(() => {
    const elements = document.querySelectorAll(
      ".about-page [data-scroll-reveal]"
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
        threshold: 0.16,
        rootMargin: "0px 0px -55px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="about-page">
      <PublicNavbar />

      <main>
        {/* ABOUT HERO */}
        <section className="about-hero">
          <div className="about-container" data-scroll-reveal="hero">
            <span className="about-eyebrow">ABOUT OUR PLATFORM</span>

            <h1>
              Simplifying the Way
              <br />
              <span>Salons Work.</span>
            </h1>

            <p>
              A complete salon management platform designed to bring everyday
              salon operations together, helping businesses stay organised,
              connected and in control.
            </p>
          </div>
        </section>

        {/* ABOUT INTRODUCTION */}
        <section className="about-introduction">
          <div className="about-container about-intro-grid">
            <div data-scroll-reveal="left">
              <span className="about-eyebrow">WHO WE ARE</span>
              <h2>
                One Platform.
                <br />
                <span>Better Management.</span>
              </h2>
            </div>

            <div className="about-intro-content" data-scroll-reveal="right">
              <p className="about-intro-highlight">
                Managing a salon involves several activities that need to work
                together every day.
              </p>

              <p>
                Salon Management System is designed to simplify these
                responsibilities through a centralised digital platform.
                Instead of managing different activities separately, salon
                businesses can organise their important operations in one
                place.
              </p>

              <p>
                From appointments and customer records to employee management,
                services, billing and inventory, the platform brings essential
                salon workflows together.
              </p>
            </div>
          </div>
        </section>

        {/* WHAT WE DO */}
        <section className="about-what-we-do">
          <div className="about-container">
            <div className="about-heading" data-scroll-reveal="up">
              <span className="about-eyebrow">WHAT WE DO</span>
              <h2>
                Everything Your Salon Needs
                <br />
                <span>To Stay Organised.</span>
              </h2>
              <p>
                Essential tools to manage the different parts of your salon
                business through one connected system.
              </p>
            </div>

            <div className="about-features-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <article
                    className="about-feature-card"
                    key={feature.title}
                    data-scroll-reveal="card"
                    style={{ "--card-order": index }}
                  >
                    <div className="about-feature-icon">
                      <Icon size={23} />
                    </div>

                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* OUR PURPOSE */}
        <section className="about-purpose">
          <div
            className="about-container about-purpose-inner"
            data-scroll-reveal="up"
          >
            <span className="about-eyebrow">WHY WE BUILT IT</span>

            <h2>
              Less Complexity.
              <br />
              <span>More Control.</span>
            </h2>

            <p>
              We believe salon owners should spend less time handling scattered
              administrative tasks and more time focusing on their business
              and customers.
            </p>

            <p>
              Our aim is to make salon management more structured, accessible
              and efficient with technology that supports real business needs.
            </p>
          </div>
        </section>

        {/* DEVELOPMENT COMPANY */}
        <section className="about-developer">
          <div className="about-container">
            <div
              className="about-developer-card"
              data-scroll-reveal="up"
            >
              <div className="about-developer-icon">
                <Code2 size={30} />
              </div>

              <div className="about-developer-content">
                <span className="about-eyebrow">DEVELOPED BY</span>

                <h2>
                  Conquest Techno <span>Solutions</span>
                </h2>

                <p>
                  Conquest Techno Solutions focuses on building digital
                  solutions that help businesses improve the way they operate.
                  From custom software and website development to software
                  integrations and technical assistance, we work towards
                  practical technology solutions for different business needs.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

export default About;
