import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Flower2,
  Gem,
  Menu,
  X,
  LoaderCircle,
  AlertCircle,
  UserRound,
  Droplets,
  Wind,
} from "lucide-react";

import {
  getPublicSalonBySlug,
  getPublicAvailability,
  createPublicBooking,
} from "../services/publicService";

import "../styles/SalonWebsite.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

const CONEXA_URL = "https://conquesttechnosolutions.com/";

const getImageUrl = (image) => {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;

  return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const formatTime = (time) => {
  if (!time) return "";

  const [h, m] = time.split(":");
  const date = new Date();

  date.setHours(Number(h), Number(m), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const businessCopy = {
  "Beauty Salon": [
    "BEAUTY • CONFIDENCE • YOU",
    "Your Beauty, Our Passion.",
    "Where beauty meets confidence, and every detail matters.",
  ],
  "Hair Salon": [
    "STYLE • EXPRESSION • YOU",
    "Your Style, Our Passion.",
    "Modern hairstyles and personalized looks made just for you.",
  ],
  Spa: [
    "RELAX • RECHARGE • RENEW",
    "Pause. Relax. Reconnect.",
    "Escape the everyday and reconnect with your inner calm.",
  ],
  Barbershop: [
    "PRECISION • STYLE • CHARACTER",
    "Sharp Looks. Timeless Confidence.",
    "Expert grooming and precision cuts tailored to you.",
  ],
  "Nail Salon": [
    "DETAILS • ARTISTRY • ELEGANCE",
    "Beautiful Details. Unforgettable Style.",
    "Little details make a beautiful statement.",
  ],
  "Unisex Salon": [
    "STYLE • BEAUTY • EVERYONE",
    "Your Style. Your Identity. Your Moment.",
    "A welcoming space for every style and every story.",
  ],
  Other: [
    "YOUR EXPERIENCE STARTS HERE",
    "A Better Experience Begins Here.",
    "Discover thoughtful services and a team ready to welcome you.",
  ],
};

const categoryFor = (service) =>
  String(service.category || "Other").toLowerCase();

const serviceFallbackColors = [
  "service-placeholder-one",
  "service-placeholder-two",
  "service-placeholder-three",
];

export default function SalonWebsite() {
  const { slug } = useParams();

  const [salon, setSalon] = useState(null);
  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");

  // Booking states
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [availability, setAvailability] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [successBooking, setSuccessBooking] = useState(null);
  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const selectedServiceDetails = useMemo(
    () => services.find((item) => item._id === selectedService),
    [services, selectedService]
  );

  const filteredServices = useMemo(() => {
    if (activeCategory === "all") return services;

    return services.filter((service) =>
      categoryFor(service).includes(activeCategory)
    );
  }, [services, activeCategory]);

  const categories = useMemo(
    () => [
      ...new Set(
        services
          .map(categoryFor)
          .filter((category) => category !== "other")
      ),
    ],
    [services]
  );

  const content =
  businessCopy[salon?.businessType] || businessCopy.Other;

const heroEyebrow = content[0];
const heroQuote = salon?.tagline?.trim() || content[1];

const aboutCopy = salon?.description?.trim() || content[2];

  const fullAddress = salon
    ? [
        salon.address,
        salon.city,
        salon.state,
        salon.pinCode,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  const mapUrl = fullAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        fullAddress
      )}`
    : "";

  const whatsappNumber = salon?.whatsapp?.replace(/\D/g, "");

  const coverPosition = salon?.coverImagePosition || {};
  const coverZoom = Number(coverPosition.zoom ?? 100) / 100;

  const scrollToSection = (event, sectionId) => {
    event.preventDefault();
    setMobileMenuOpen(false);

    const section = document.getElementById(sectionId);
    if (!section) return;

    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const resetAvailability = () => {
    setAvailability([]);
    setSelectedEmployee("");
    setSelectedTime("");
    setBookingError("");
    setBookingMessage("");
  };

  // Load public salon information
  useEffect(() => {
    let active = true;

    const loadSalon = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPublicSalonBySlug(slug);

        if (!active) return;

        setSalon(response.salon);
        setServices(response.services || []);
        setEmployees(response.employees || []);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load this business website."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSalon();

    return () => {
      active = false;
    };
  }, [slug]);

  // Load real availability from backend
  useEffect(() => {
    let active = true;

    if (!bookingDate || !selectedService) {
      setAvailability([]);
      return undefined;
    }

    const loadAvailability = async () => {
      try {
        setAvailabilityLoading(true);
        setBookingError("");
        setSelectedEmployee("");
        setSelectedTime("");

        const response = await getPublicAvailability(
          slug,
          bookingDate,
          selectedService
        );

        if (active) {
          setAvailability(response.availability || []);
        }
      } catch (err) {
        if (active) {
          setAvailability([]);
          setBookingError(
            err.response?.data?.message ||
              "Unable to check available appointments."
          );
        }
      } finally {
        if (active) setAvailabilityLoading(false);
      }
    };

    loadAvailability();

    return () => {
      active = false;
    };
  }, [slug, bookingDate, selectedService]);

  // Submit booking
  const handleBooking = async (event) => {
    event.preventDefault();

    setBookingError("");
    setBookingMessage("");

    if (
      !customerName.trim() ||
      !/^\d{10}$/.test(customerPhone) ||
      !selectedService ||
      !bookingDate ||
      !selectedEmployee ||
      !selectedTime
    ) {
      setBookingError(
        "Please complete all booking details correctly."
      );
      return;
    }

    try {
      setBookingLoading(true);

      const response = await createPublicBooking(slug, {
        customer: customerName.trim(),
        phone: customerPhone,
        serviceId: selectedService,
        employeeId: selectedEmployee,
        date: bookingDate,
        time: selectedTime,
      });

      setSuccessBooking({
  customer: customerName.trim(),
  service: selectedServiceDetails?.name || "Selected Service",
  employee:
    availability.find(
      (item) => item.employeeId === selectedEmployee
    )?.employeeName || "Our Professional",
  date: bookingDate,
  time: selectedTime,
  amount: selectedServiceDetails?.price || 0,
  message:
    response.message ||
    "Your appointment has been booked successfully.",
});

      setCustomerName("");
      setCustomerPhone("");
      setSelectedService("");
      setBookingDate("");
      setSelectedEmployee("");
      setSelectedTime("");
      setAvailability([]);
    } catch (err) {
      setBookingError(
        err.response?.data?.message ||
          "This appointment could not be booked. Please try another slot."
      );

      if (
        err.response?.status === 409 &&
        bookingDate &&
        selectedService
      ) {
        try {
          const refreshed = await getPublicAvailability(
            slug,
            bookingDate,
            selectedService
          );

          setAvailability(refreshed.availability || []);
          setSelectedEmployee("");
          setSelectedTime("");
        } catch {
          setAvailability([]);
        }
      }
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
  return (
    <div className="conexa-loading-screen">
      <div className="conexa-loader-content">
        <img
          src="/cts-logo.png"
          alt="Conquest Techno Solutions"
          className="conexa-loading-logo"
        />

        <div className="conexa-spinner"></div>

        <p>Loading...</p>
      </div>
    </div>
  );
}

  if (error || !salon) {
    return (
      <div className="salon-website-state">
        <AlertCircle size={40} />
        <h2>Website unavailable</h2>
        <p>{error || "This business could not be found."}</p>
        <Link to="/" className="salon-back-link">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="salon-website">
      {/* NAVBAR */}
      <header className="salon-public-nav">
        <a
          href="#home"
          className="salon-public-brand"
          onClick={(e) => scrollToSection(e, "home")}
        >
          <span className="salon-brand-logo">
            {salon.logo ? (
              <img
                src={getImageUrl(salon.logo)}
                alt={`${salon.name} logo`}
              />
            ) : (
              <Flower2 size={25} />
            )}
          </span>

          <span>{salon.name}</span>
        </a>

        <button
          className="salon-mobile-menu"
          type="button"
          onClick={() => setMobileMenuOpen((value) => !value)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>

        <nav className={mobileMenuOpen ? "is-open" : ""}>
          <a href="#home" onClick={(e) => scrollToSection(e, "home")}>
            Home
          </a>
          <a
            href="#services"
            onClick={(e) => scrollToSection(e, "services")}
          >
            Services
          </a>
    
          <a
            href="#contact"
            onClick={(e) => scrollToSection(e, "contact")}
          >
            Contact
          </a>
        </nav>

        <div className="salon-nav-actions">
          {salon.phone && (
            <a
              className="salon-nav-phone"
              href={`tel:${salon.phone}`}
            >
              <Phone size={15} />
              {salon.phone}
            </a>
          )}

          <a
            href="#booking"
            className="salon-nav-book"
            onClick={(e) => scrollToSection(e, "booking")}
          >
            <CalendarDays size={16} />
            Book Now
          </a>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="salon-public-hero" id="home">
          <div className="salon-hero-copy">
            <span className="salon-public-eyebrow">
              {heroEyebrow}
            </span>

            <h1>{heroQuote}</h1>

            <p>{aboutCopy}</p>

            <div className="salon-public-hero-actions">
              <a
                href="#booking"
                className="salon-main-button"
                onClick={(e) => scrollToSection(e, "booking")}
              >
                <CalendarDays size={18} />
                Book Appointment
                <ArrowRight size={18} />
              </a>

              <a
                href="#services"
                className="salon-outline-button"
                onClick={(e) => scrollToSection(e, "services")}
              >
                <Sparkles size={17} />
                View Services
              </a>
            </div>

            <div className="salon-hero-features">
              <div>
                <Scissors />
                <span>Expert Stylists</span>
              </div>
              <div>
                <Gem />
                <span>Premium Products</span>
              </div>
              <div>
                <ShieldCheck />
                <span>Hygienic & Safe</span>
              </div>
              <div>
                <Flower2 />
                <span>Relaxing Ambience</span>
              </div>
            </div>
          </div>

          <div className="salon-hero-image-wrap">
            {salon.coverImage ? (
              <img
                className="salon-public-cover"
                src={getImageUrl(salon.coverImage)}
                alt={`${salon.name} cover`}
                style={{
                  objectPosition: `${coverPosition.x ?? 50}% ${
                    coverPosition.y ?? 50
                  }%`,
                  transform: `scale(${coverZoom})`,
                }}
              />
            ) : (
              <div className="salon-cover-placeholder">
                <Flower2 size={75} />
                <span>{salon.name}</span>
              </div>
            )}
            <div className="salon-cover-overlay" />
          </div>

          <div className="salon-hero-wave salon-wave-bottom" />
        </section>

        {/* SERVICES */}
        <section
          className="salon-services salon-public-section"
          id="services"
        >
          <div className="salon-section-heading centered">
            <span className="salon-kicker">WHAT WE OFFER</span>
            <h2>
              Our <em>Services</em>
            </h2>
            <p>
              Explore our range of services and find the perfect
              experience for you.
            </p>
          </div>

          <div className="salon-category-filters">
            <button
              className={activeCategory === "all" ? "active" : ""}
              onClick={() => setActiveCategory("all")}
              type="button"
            >
              <Sparkles size={16} />
              All Services
            </button>

            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  activeCategory === category ? "active" : ""
                }
                onClick={() => setActiveCategory(category)}
              >
                {category === "hair" ? (
                  <Scissors size={16} />
                ) : category === "skin" ? (
                  <Droplets size={16} />
                ) : category === "spa" ? (
                  <Flower2 size={16} />
                ) : (
                  <Star size={16} />
                )}

                {category.charAt(0).toUpperCase() +
                  category.slice(1)}
              </button>
            ))}
          </div>

          {filteredServices.length ? (
            <div className="salon-service-grid">
              {filteredServices.map((service, index) => {
                const serviceImage = getImageUrl(
                  service.image || service.imageUrl || service.photo
                );

                return (
                  <article
                    className="salon-service-card"
                    key={service._id}
                  >
                    <div className="salon-service-image">
                      {serviceImage ? (
                        <img
                          src={serviceImage}
                          alt={service.name}
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className={`salon-service-placeholder ${
                            serviceFallbackColors[
                              index % serviceFallbackColors.length
                            ]
                          }`}
                        >
                          <Scissors size={32} />
                          <strong>{service.name}</strong>
                        </div>
                      )}

                      <span className="salon-service-image-icon">
                        <Scissors size={22} />
                      </span>
                    </div>

                    <div className="salon-service-card-content">
                      <span className="salon-service-category">
                        {service.category ||
                          salon.businessType ||
                          "SERVICE"}
                      </span>

                      <h3>{service.name}</h3>

                      <p>
                        {service.description ||
                          "Contact us for more details about this service."}
                      </p>

                      <div className="salon-service-meta">
                        <strong>{money(service.price)}</strong>
                        <span>
                          <Clock size={15} />
                          {service.duration} min
                        </span>
                      </div>

                      <a
                        href="#booking"
                        className="salon-service-book-link"
                        onClick={(e) => {
                          setSelectedService(service._id);
                          resetAvailability();
                          scrollToSection(e, "booking");
                        }}
                      >
                        Book This Service
                        <ArrowRight size={17} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="salon-empty-state">
              No services are currently listed in this category.
            </div>
          )}
        </section>

        {/* BOOKING */}
        <section
          className="salon-booking salon-public-section"
          id="booking"
        >
          <div className="salon-section-heading centered salon-booking-heading">
            <span className="salon-kicker">YOUR NEXT EXPERIENCE</span>
            <h2>
              Book an <em>Appointment</em>
            </h2>
            <p>
              Choose your service, date and preferred professional.
              We’ll show you the slots that are actually available.
            </p>
          </div>

          <form
            className="salon-booking-layout"
            onSubmit={handleBooking}
          >
            <div className="salon-booking-main">
              <div className="salon-booking-intro">
                <span className="salon-booking-icon">
                  <CalendarDays size={25} />
                </span>

                <div>
                  <h3>Let’s get you booked.</h3>
                  <p>
                    Complete the details below to reserve your visit.
                  </p>
                </div>
              </div>

              <div className="salon-booking-grid">
                <label>
                  Your Name <b>*</b>
                  <span className="salon-input-wrap">
                    <UserRound />
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) =>
                        setCustomerName(e.target.value)
                      }
                      placeholder="Enter your full name"
                      maxLength={100}
                      required
                    />
                  </span>
                </label>

                <label>
                  Mobile Number <b>*</b>
                  <span className="salon-input-wrap">
                    <Phone />
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) =>
                        setCustomerPhone(
                          e.target.value.replace(/\D/g, "").slice(0, 10)
                        )
                      }
                      placeholder="10-digit mobile number"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      required
                    />
                  </span>
                </label>

                <label>
                  Select Service <b>*</b>
                  <span className="salon-input-wrap">
                    <Scissors />
                    <select
                      value={selectedService}
                      onChange={(e) => {
                        setSelectedService(e.target.value);
                        resetAvailability();
                      }}
                      required
                    >
                      <option value="">Choose a service</option>
                      {services.map((service) => (
                        <option
                          key={service._id}
                          value={service._id}
                        >
                          {service.name} — {money(service.price)} (
                          {service.duration} min)
                        </option>
                      ))}
                    </select>
                  </span>
                </label>

                <label>
                  Preferred Date <b>*</b>
                  <span className="salon-input-wrap">
                    <CalendarDays />
                    <input
                      type="date"
                      min={minDate}
                      value={bookingDate}
                      onChange={(e) => {
                        setBookingDate(e.target.value);
                        resetAvailability();
                      }}
                      required
                    />
                  </span>
                </label>
              </div>

              {selectedServiceDetails && (
                <div className="salon-selected-service">
                  <span className="salon-service-mini-icon">
                    <Scissors />
                  </span>

                  <span>
                    <strong>{selectedServiceDetails.name}</strong>
                    <small>
                      {selectedServiceDetails.duration} minutes
                    </small>
                  </span>

                  <b>{money(selectedServiceDetails.price)}</b>
                </div>
              )}

              {availabilityLoading && (
                <div className="salon-slot-loading">
                  <LoaderCircle className="salon-loading-icon" />
                  Checking real availability...
                </div>
              )}

              {bookingDate &&
                selectedService &&
                !availabilityLoading &&
                availability.length === 0 &&
                !bookingError && (
                  <div className="salon-no-slots">
                    <Clock />
                    <span>
                      <strong>No available slots found.</strong>
                      <small>
                        Please choose another date or service.
                      </small>
                    </span>
                  </div>
                )}

              {availability.length > 0 && (
                <div className="salon-availability-results">
                  <h4>Choose Your Professional & Time</h4>

                  {availability.map((employee) => (
                    <div
                      className="salon-employee-slots"
                      key={employee.employeeId}
                    >
                      <button
                        type="button"
                        className={`salon-employee-option ${
                          selectedEmployee === employee.employeeId
                            ? "active"
                            : ""
                        }`}
                        onClick={() => {
                          setSelectedEmployee(employee.employeeId);
                          setSelectedTime("");
                        }}
                      >
                        <span className="salon-employee-avatar">
                          <UserRound />
                        </span>

                        <span className="salon-employee-info">
                          <strong>{employee.employeeName}</strong>
                          <small>
                            {employee.role || "Professional"}
                          </small>
                        </span>

                        <ArrowRight className="salon-employee-arrow" />
                      </button>

                      {selectedEmployee === employee.employeeId && (
                        <div className="salon-time-slots">
                          <strong>Available Slots</strong>

                          {employee.slots?.length ? (
                            employee.slots.map((slot) => (
                              <button
                                type="button"
                                key={slot.time}
                                className={
                                  selectedTime === slot.time
                                    ? "active"
                                    : ""
                                }
                                onClick={() =>
                                  setSelectedTime(slot.time)
                                }
                              >
                                {formatTime(slot.time)}
                              </button>
                            ))
                          ) : (
                            <small>No available times.</small>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {bookingError && (
                <div className="salon-booking-error">
                  <AlertCircle />
                  {bookingError}
                </div>
              )}

              {bookingMessage && (
                <div className="salon-booking-success">
                  <CheckCircle2 />
                  <span>
                    <strong>Appointment request successful!</strong>
                    <small>{bookingMessage}</small>
                  </span>
                </div>
              )}

              <div className="salon-booking-bottom">
                <div>
                  {selectedServiceDetails && (
                    <>
                      <strong>{selectedServiceDetails.name}</strong>
                      <small>
                        {selectedServiceDetails.duration} minutes
                      </small>
                    </>
                  )}

                  {selectedTime && (
                    <small>Selected: {formatTime(selectedTime)}</small>
                  )}
                </div>

                <strong className="salon-booking-price">
                  {selectedServiceDetails
                    ? money(selectedServiceDetails.price)
                    : ""}
                </strong>

                <button
                  type="submit"
                  disabled={
                    bookingLoading ||
                    availabilityLoading ||
                    !selectedEmployee ||
                    !selectedTime
                  }
                >
                  {bookingLoading ? (
                    <LoaderCircle className="salon-loading-icon" />
                  ) : (
                    <CalendarDays />
                  )}

                  {bookingLoading ? "Booking..." : "Confirm Booking"}
                  <ArrowRight size={17} />
                </button>
              </div>

              <p className="salon-booking-note">
                Your appointment details will be shared with{" "}
                {salon.name}.
              </p>
            </div>
          </form>
        </section>

        {/* TEAM */}
        <section
          className="salon-team salon-public-section"
          id="team"
        >
          <div className="salon-section-heading centered">
            <span className="salon-kicker">
              MEET OUR PROFESSIONALS
            </span>
            <h2>
              Our <em>Team</em>
            </h2>
            <p>
              Meet the people who make your experience special.
            </p>
          </div>

          {employees.length ? (
            <div className="salon-team-grid">
              {employees.map((employee) => {
                const employeeImage = getImageUrl(
                  employee.image ||
                    employee.photo ||
                    employee.profileImage
                );

                return (
                  <article
                    className="salon-team-card"
                    key={employee._id}
                  >
                    <div className="salon-team-photo">
                      {employeeImage ? (
                        <img
                          src={employeeImage}
                          alt={employee.name}
                          loading="lazy"
                        />
                      ) : (
                        <span>{initials(employee.name)}</span>
                      )}
                    </div>

                    <div className="salon-team-info">
                      <h3>{employee.name}</h3>

                      <span className="salon-team-role">
                        {employee.role ||
                          employee.department ||
                          "Stylist"}
                      </span>

                      <p>
                        Professional care and personalized service
                        for every visit.
                      </p>

                      <div className="salon-team-skills">
                        <span><Scissors /></span>
                        <span><Wind /></span>
                        <span><Sparkles /></span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="salon-empty-state">
              Team information will be available soon.
            </div>
          )}
        </section>

        {/* CONTACT */}
        <section
          className="salon-contact salon-public-section"
          id="contact"
        >
          <div className="salon-contact-details">
            <div className="salon-section-heading">
              <span className="salon-kicker">GET IN TOUCH</span>
              <h2>
                Let’s Get in <em>Touch!</em>
              </h2>
              <p>
                Have a question, need assistance, or want to book a
                service? We’re here to help.
              </p>
            </div>

            {fullAddress && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="salon-contact-item"
              >
                <MapPin />
                <span>
                  <strong>Address</strong>
                  <small>{fullAddress}</small>
                  <small className="salon-directions">
                    Get Directions <ArrowUpRight size={13} />
                  </small>
                </span>
              </a>
            )}

            {salon.phone && (
              <a
                href={`tel:${salon.phone}`}
                className="salon-contact-item"
              >
                <Phone />
                <span>
                  <strong>Phone</strong>
                  <small>{salon.phone}</small>
                </span>
              </a>
            )}

            {salon.email && (
              <a
                href={`mailto:${salon.email}`}
                className="salon-contact-item"
              >
                <Mail />
                <span>
                  <strong>Email</strong>
                  <small>{salon.email}</small>
                </span>
              </a>
            )}


{successBooking && (
  <div
    className="salon-success-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="salon-success-title"
  >
    <div className="salon-success-particles">
      {Array.from({ length: 18 }).map((_, i) => (
        <span key={i} style={{ "--particle-index": i }} />
      ))}
    </div>

    <div className="salon-success-card">
      <button
        type="button"
        className="salon-success-close"
        onClick={() => setSuccessBooking(null)}
        aria-label="Close confirmation"
      >
        <X size={21} />
      </button>

      <div className="salon-success-icon-wrap">
        <div className="salon-success-ring" />
        <div className="salon-success-icon">
          <svg viewBox="0 0 52 52">
            <path
              d="M14 27 L22 35 L39 17"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="salon-success-check"
            />
          </svg>
        </div>
      </div>

      <span className="salon-success-eyebrow">
        BOOKING SUCCESSFUL
      </span>

      <h2 id="salon-success-title">
        Appointment <em>Confirmed!</em>
      </h2>

      <p className="salon-success-description">
        Thank you, {successBooking.customer}!
        Your appointment with {salon.name} has been booked successfully.
      </p>

      <div className="salon-success-details">
        <div>
          <span>Service</span>
          <strong>{successBooking.service}</strong>
        </div>

        <div>
          <span>Professional</span>
          <strong>{successBooking.employee}</strong>
        </div>

        <div>
          <span>Date</span>
          <strong>
            {new Date(
              `${successBooking.date}T00:00:00`
            ).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </strong>
        </div>

        <div>
          <span>Time</span>
          <strong>{formatTime(successBooking.time)}</strong>
        </div>

        <div className="salon-success-total">
          <span>Amount</span>
          <strong>{money(successBooking.amount)}</strong>
        </div>
      </div>

      <div className="salon-success-reference">
        <CheckCircle2 size={16} />
        Your booking has been saved successfully.
      </div>

      <button
        type="button"
        className="salon-success-done"
        onClick={() => setSuccessBooking(null)}
      >
        Continue Exploring
        <ArrowRight size={18} />
      </button>

      <small className="salon-success-footer">
        We look forward to welcoming you!
      </small>
    </div>
  </div>
)}


            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="salon-contact-item"
              >
                <MessageCircle />
                <span>
                  <strong>WhatsApp</strong>
                  <small>Chat with our team</small>
                </span>
              </a>
            )}

            <div className="salon-social-links">
              {salon.instagram && (
                <a
                  href={salon.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle
                      cx="18"
                      cy="6"
                      r="0.8"
                      fill="currentColor"
                    />
                  </svg>
                </a>
              )}

              {salon.facebook && (
                <a
                  href={salon.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <span className="salon-facebook-mark">f</span>
                </a>
              )}
            </div>
          </div>

          <div className="salon-hours-card">
            <div className="salon-hours-title">
              <CalendarDays />
              <span>
                <h3>Opening Hours</h3>
                <small>Visit us during our business hours.</small>
              </span>
            </div>

            {Object.entries(salon.hours || {})
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([day, hours]) => (
                <div className="salon-hours-row" key={day}>
                  <span>{days[Number(day)] || day}</span>
                  <strong className={!hours?.enabled ? "closed" : ""}>
                    {hours?.enabled
                      ? `${formatTime(hours.open)} – ${formatTime(
                          hours.close
                        )}`
                      : "Closed"}
                  </strong>
                </div>
              ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="salon-public-footer">
        <div className="salon-footer-brand">
          <span className="salon-footer-logo">
            {salon.logo ? (
              <img
                src={getImageUrl(salon.logo)}
                alt={`${salon.name} logo`}
              />
            ) : (
              <Flower2 size={30} />
            )}
          </span>

          <strong>{salon.name}</strong>
          <p>{heroQuote}</p>
        </div>

        <div className="salon-footer-column">
          <h4>Quick Links</h4>
          <a href="#home" onClick={(e) => scrollToSection(e, "home")}>
            Home
          </a>
          <a
            href="#services"
            onClick={(e) => scrollToSection(e, "services")}
          >
            Our Services
          </a>
          <a
            href="#team"
            onClick={(e) => scrollToSection(e, "team")}
          >
            Our Team
          </a>
          <a
            href="#booking"
            onClick={(e) => scrollToSection(e, "booking")}
          >
            Book Appointment
          </a>
          <a
            href="#contact"
            onClick={(e) => scrollToSection(e, "contact")}
          >
            Contact Us
          </a>
        </div>

        <div className="salon-footer-column">
          <h4>Our Services</h4>
          {services.slice(0, 5).map((service) => (
            <a
              href="#booking"
              key={service._id}
              onClick={(e) => {
                setSelectedService(service._id);
                scrollToSection(e, "booking");
              }}
            >
              {service.name}
            </a>
          ))}
        </div>

        <div className="salon-footer-column salon-footer-connect">
          <h4>Stay Connected</h4>
          <p>
            Get in touch with us to discover our services and latest
            updates.
          </p>

          {salon.email && (
            <a
              href={`mailto:${salon.email}`}
              className="salon-footer-email"
            >
              <Mail size={15} />
              {salon.email}
            </a>
          )}
        </div>

        <div className="salon-footer-bottom">
          <span>
            © {new Date().getFullYear()} {salon.name}. All rights
            reserved.
          </span>

          <a
            href={CONEXA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="salon-powered-by"
          >
            Powered by <strong>Conquest Techno Solutions</strong>
            <ArrowUpRight size={13} />
          </a>
        </div>
      </footer>

      {whatsappNumber && (
        <a
          className="salon-floating-whatsapp"
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle size={24} />
        </a>
      )}
    </div>
  );
}