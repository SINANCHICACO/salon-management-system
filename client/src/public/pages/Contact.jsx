
import { useState, useEffect } from "react";

import {
  ArrowRight,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";

import "../styles/Contact.css";

const faqs = [
  {
    question: "Who can use Salon Management System?",
    answer:
      "Our platform is designed for salon owners and their employees to manage everyday salon operations through one connected workspace.",
  },
  {
    question: "Can I manage multiple salon businesses?",
    answer:
      "Yes. Salon owners can manage their registered businesses. Available features and access depend on their subscription plan.",
  },
  {
    question: "What features are available on the platform?",
    answer:
      "The platform includes appointment management, customer management, services, employee management, attendance, POS and billing, inventory, purchases, expenses and business reports.",
  },
  {
    question: "Can employees access the platform separately?",
    answer:
      "Yes. Employees have their own portal where they can access their assigned schedules, appointments and other features permitted by their salon owner.",
  },
  {
    question: "Can I manage my salon employees?",
    answer:
      "Yes. Salon owners can manage employee details, schedules, attendance, leave and other available employee-management features.",
  },
  {
    question: "Does the platform support salon billing?",
    answer:
      "Yes. The platform includes POS and billing functionality to help salons manage customer bills and transactions.",
  },
  {
    question: "Can I request a platform demonstration?",
    answer:
      "Owner and employee demonstrations are planned. The demo experiences will be made available once they are ready.",
  },
  {
    question: "Who can I contact for additional software services?",
    answer:
      "For custom software development, website development, integrations and other technical requirements, you can contact Conquest Techno Solutions.",
  },
];

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  // Scroll reveal animation
  useEffect(() => {
    const elements = document.querySelectorAll(".contact-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("contact-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitted(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setSubmitted(true);
  };

  return (
    <div className="contact-page">
      <PublicNavbar />

      <main>
        {/* HERO SECTION */}

        <section className="contact-hero contact-reveal">
          <div className="contact-hero-decoration contact-decoration-one" />
          <div className="contact-hero-decoration contact-decoration-two" />

          <div className="contact-hero-content">
            <span className="contact-eyebrow">
              <Sparkles size={15} />
              WE'RE HERE TO HELP
            </span>

            <h1>
              Let's start a
              <br />
              <span>conversation.</span>
            </h1>

            <p>
              Whether you have a question, need assistance or want
              to explore our platform, we'd love to hear from you.
            </p>

            <a href="#contact-form" className="contact-hero-link">
              Get in touch
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="contact-hero-side">
            <div className="contact-hero-card">
              <div className="contact-hero-card-icon">
                <MessageCircle size={27} />
              </div>

              <span>EVERY GREAT CONNECTION</span>

              <strong>Starts with a conversation.</strong>

              <div className="contact-hero-card-line" />

              <p>
                Your questions matter. Let's find the right way
                forward together.
              </p>
            </div>
          </div>
        </section>

        {/* CONTACT FORM SECTION */}

        <section
          className="contact-form-section"
          id="contact-form"
        >
          <div className="contact-form-layout">

            {/* CONTACT INFORMATION */}

            <div className="contact-form-info contact-reveal">
              <span className="contact-eyebrow">
                GET IN TOUCH
              </span>

              <h2>
                Tell us
                <br />
                <span>how we can help.</span>
              </h2>

              <p>
                Send us your enquiry using the form. Share a little
                about what you need, and we'll be ready to help.
              </p>

              <div className="contact-info-points">
                <div>
                  <span className="contact-info-icon">
                    <Mail size={19} />
                  </span>

                  <div>
                    <strong>Clear communication</strong>
                    <small>
                      Tell us what you need help with.
                    </small>
                  </div>
                </div>

                <div>
                  <span className="contact-info-icon">
                    <Clock3 size={19} />
                  </span>

                  <div>
                    <strong>Send an enquiry anytime</strong>
                    <small>
                      Use the form whenever it's convenient.
                    </small>
                  </div>
                </div>

                <div>
                  <span className="contact-info-icon">
                    <CheckCircle2 size={19} />
                  </span>

                  <div>
                    <strong>One place for your questions</strong>
                    <small>
                      Share your enquiry with our team.
                    </small>
                  </div>
                </div>
              </div>
            </div>

            {/* CONTACT FORM */}

            <div className="contact-form-card contact-reveal">
              <div className="contact-form-heading">
                <span>YOUR MESSAGE</span>
                <h3>Send us an enquiry</h3>
                <p>Fill in the details below.</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="contact-form-row">
                  <div className="contact-field">
                    <label htmlFor="contact-name">
                      Your name <span>*</span>
                    </label>

                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="contact-email">
                      Email address <span>*</span>
                    </label>

                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-subject">
                    Subject <span>*</span>
                  </label>

                  <select
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>
                      Select an enquiry type
                    </option>

                    <option value="General Enquiry">
                      General Enquiry
                    </option>

                    <option value="Business Enquiry">
                      Business Enquiry
                    </option>

                    <option value="Platform Support">
                      Platform Support
                    </option>

                    <option value="Partnership">
                      Partnership
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </select>
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-message">
                    Your message <span>*</span>
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows="6"
                    placeholder="Tell us a little about your enquiry..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* SUCCESS MESSAGE */}

                {submitted && (
                  <div className="contact-form-notice">
                    <CheckCircle2 size={20} />

                    <span>
                      Form validated successfully! Your enquiry details
                      have been checked.
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  className="contact-submit-button"
                >
                  Submit Enquiry
                  <Send size={17} />
                </button>

                <p className="contact-form-note">
                  * Required fields. This form is currently a
                  frontend preview and does not send messages.
                </p>
              </form>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}

        <section className="contact-faq contact-reveal">
          <div className="contact-section-heading">
            <span className="contact-eyebrow">
              QUICK ANSWERS
            </span>

            <h2>
              Frequently asked
              <br />
              <span>questions.</span>
            </h2>

            <p>
              Find answers to common questions about our platform
              and services.
            </p>
          </div>

          <div className="contact-faq-list">
            {faqs.map((faq, index) => (
              <details
                className="contact-faq-item"
                key={faq.question}
              >
                <summary>
                  <span className="contact-faq-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <strong>{faq.question}</strong>

                  <span className="contact-faq-toggle">+</span>
                </summary>

                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

