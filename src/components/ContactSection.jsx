import { useRef, useState } from "react";
import { contact } from "../data/portfolioData";
import "./ContactSection.css";

const SERVICES = [
  "Brand Identity",
  "UX/UI Design",
  "Web Design",
  "Interactive / Motion",
  "Consultation",
];

export default function ContactSection() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    service: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email))
      e.email = "Valid email required";
    if (!form.service) e.service = "Please select a service";
    if (!form.description.trim()) e.description = "Required";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const subject = encodeURIComponent(
      `[Portfolio] ${form.service} – ${form.firstName} ${form.lastName}`
    );
    const body = encodeURIComponent(
      `Name: ${form.firstName} ${form.lastName}\nEmail: ${form.email}\nService: ${form.service}\n\n${form.description}`
    );
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <section className="contact-section">
      <div className="contact-inner">
        <div className="contact-left">
          <div className="section-eyebrow">Get in touch</div>
          <h1 className="contact-heading">
            Contact<br />me
          </h1>
          <div className="contact-meta">
            <p>{contact.location}</p>
            <p>{contact.role}</p>
            <p>{contact.availability}</p>
          </div>
          <div className="contact-links">
            <a href={contact.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href={contact.behance} target="_blank" rel="noreferrer">
              Behance
            </a>
            <a href={contact.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </div>

        <div className="contact-right">
          {sent ? (
            <div className="sent-msg">
              <span className="sent-icon">✦</span>
              <p>Your mail client has opened.<br />Talk soon!</p>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={handleChange("firstName")}
                    placeholder="Jane"
                  />
                  {errors.firstName && (
                    <span className="err">{errors.firstName}</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={handleChange("lastName")}
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <span className="err">{errors.lastName}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={handleChange("email")}
                  placeholder="jane@example.com"
                />
                {errors.email && <span className="err">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label>Service</label>
                <select
                  value={form.service}
                  onChange={handleChange("service")}
                >
                  <option value="">Select a service</option>
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {errors.service && (
                  <span className="err">{errors.service}</span>
                )}
              </div>

              <div className="form-group">
                <label>Project description</label>
                <textarea
                  value={form.description}
                  onChange={handleChange("description")}
                  placeholder="Tell me about your project…"
                  rows={5}
                />
                {errors.description && (
                  <span className="err">{errors.description}</span>
                )}
              </div>

              <button type="submit" className="submit-btn">
                Send message →
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="contact-email-strip">
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </div>
    </section>
  );
}
