
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, CheckCircle2, AlertCircle } from "lucide-react";

import { registerBusiness } from "../services/businessService";

import "./BusinessRegistration.css";

const initialForm = {
  name: "",
  businessType: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

export default function BusinessRegistration() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.businessType) {
      setError("Business name and business type are required.");
      return;
    }

    try {
      setLoading(true);

      const response = await registerBusiness({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
      });

      setSuccess(
        response.message ||
          "Business registration request submitted successfully."
      );

      setForm(initialForm);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your business registration request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="business-registration-page">
      <div className="business-registration-container">
        <div className="business-registration-heading">
          <div className="business-registration-icon">
            <Building2 size={25} />
          </div>

          <span>BUSINESS MANAGEMENT</span>

          <h2>Register a New Business</h2>

          <p>
            Submit your business details for review by the
            Salon Management Super Admin.
          </p>
        </div>

        {error && (
          <div className="business-registration-alert error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="business-registration-alert success">
            <CheckCircle2 size={18} />
            <div>
              <strong>Request submitted!</strong>
              <p>{success}</p>
              <p>
                Your business will remain pending until it is
                reviewed by the Super Admin.
              </p>
            </div>
          </div>
        )}

        <form
          className="business-registration-form"
          onSubmit={handleSubmit}
        >
          <div className="business-registration-section">
            <h3>Business Information</h3>

            <div className="business-registration-grid">
              <label>
                Business Name <span>*</span>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter business name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Business Type <span>*</span>
                <select
                  name="businessType"
                  value={form.businessType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select business type</option>
                  <option value="Beauty Salon">Beauty Salon</option>
                  <option value="Hair Salon">Hair Salon</option>
                  <option value="Spa">Spa</option>
                  <option value="Barbershop">Barbershop</option>
                  <option value="Nail Salon">Nail Salon</option>
                  <option value="Unisex Salon">Unisex Salon</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>
          </div>

          <div className="business-registration-section">
            <h3>Contact Information</h3>

            <div className="business-registration-grid">
              <label>
                Business Email
                <input
                  type="email"
                  name="email"
                  placeholder="business@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={handleChange}
                />
              </label>
            </div>
          </div>

          <div className="business-registration-section">
            <h3>Business Location</h3>

            <label>
              Full Address
              <textarea
                name="address"
                rows="3"
                placeholder="Enter complete business address"
                value={form.address}
                onChange={handleChange}
              />
            </label>

            <div className="business-registration-grid">
              <label>
                City
                <input
                  type="text"
                  name="city"
                  placeholder="Enter city"
                  value={form.city}
                  onChange={handleChange}
                />
              </label>

              <label>
                State
                <input
                  type="text"
                  name="state"
                  placeholder="Enter state"
                  value={form.state}
                  onChange={handleChange}
                />
              </label>

              <label>
                Pincode
                <input
                  type="text"
                  name="pincode"
                  placeholder="Enter pincode"
                  value={form.pincode}
                  onChange={handleChange}
                />
              </label>
            </div>
          </div>

          <div className="business-registration-note">
            Your request will be reviewed by the Super Admin.
            You can access the business after it has been approved.
          </div>

          <div className="business-registration-actions">
            <button
              type="button"
              className="business-registration-cancel"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="business-registration-submit"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit for Approval"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
