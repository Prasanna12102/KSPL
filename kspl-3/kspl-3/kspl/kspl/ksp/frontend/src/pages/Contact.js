import React from "react";
import "./Contact.css"; // Import the CSS file

const Contact = () => {
  return (
    <div className="contact-container">
      <div className="contact-header">
        <h1 className="contact-title">Contact Us</h1>
        <p className="contact-subtitle">
          Get in touch with our team for inquiries, support, or information
        </p>
      </div>

      <div className="contact-grid">
        {/* Operations Office Card */}
        <div className="contact-card">
          <h2 className="card-title">Operations Office</h2>
          <p className="contact-info">
            2nd Floor, Port Administrative Building,<br />
            Beach Road, Kakinada – 533007,<br />
            A.P. India
          </p>
          <p className="contact-info">
            <span className="label">Office:</span>
            <span className="value">+91-884-6601111, 2365889</span>
          </p>
          <p className="contact-info">
            <span className="label">Docks:</span>
            <span className="value">+91-884-6601000, 2368246</span>
          </p>
          <p className="contact-info">
            <span className="label">FAX:</span>
            <span className="value">+91-884-2385402/03/04</span>
          </p>
          <p className="contact-info">
            <span className="label">Email:</span>
            <span className="value">mailkkd@kakinadaseaports.in</span>
          </p>
        </div>

        {/* Registered Office Card */}
        <div className="contact-card">
          <h2 className="card-title">Registered Office</h2>
          <p className="contact-info">
            8-2-418, 3rd Floor, Meenakshi House,<br />
            Road No. 7, Banjara Hills,<br />
            Hyderabad – 500 034, Telangana, India
          </p>
          <p className="contact-info">
            <span className="label">Telephone:</span>
            <span className="value">+91-40-23357733, +91-40-23357744</span>
          </p>
          <p className="contact-info">
            <span className="label">FAX:</span>
            <span className="value">+91-40-23357755</span>
          </p>
          <p className="contact-info">
            <span className="label">CIN:</span>
            <span className="value">U24239TS1998PLC178181</span>
          </p>
          <p className="contact-info">
            <span className="label">Email:</span>
            <span className="value">mailhyd@kakinadaseaports.in</span>
          </p>
        </div>
      </div>

      {/* Emergency Contact Section */}
      <div className="emergency-section">
        <h2 className="emergency-title">Emergency Contact Numbers at Port</h2>
        <div className="emergency-grid">
          <div className="emergency-contact">
            <span className="emergency-label">On Duty Security Shift Supervisor:</span>
            <span className="emergency-number">9866556710</span>
          </div>
          <div className="emergency-contact">
            <span className="emergency-label">On Duty Security Shift Incharge:</span>
            <span className="emergency-number">9000104755</span>
          </div>
          <div className="emergency-contact">
            <span className="emergency-label">On Duty Fire Supervisor:</span>
            <span className="emergency-number">9000552515</span>
          </div>
          <div className="emergency-contact">
            <span className="emergency-label">On Duty Ambulance:</span>
            <span className="emergency-number">7702544401</span>
          </div>
        </div>
      </div>

      {/* Map Section with Google Maps Embed */}
      <div className="map-section">
        <h2 className="map-title">Find Us</h2>
        <div className="map-container">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3825.1109733673903!2d82.2767!3d16.9750!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37a3f1e5f0dc7d%3A0xeaad6e7fc280d5e!2sKakinada%20Deep%20Water%20Port!5e0!3m2!1sen!2sin!4v1654321234567!5m2!1sen!2sin"
            className="map-frame"
            title="Kakinada Sea Port Location"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
        <p className="map-address">
          Kakinada Sea Port Limited, Beach Road, Kakinada – 533007, Andhra Pradesh, India
        </p>
      </div>

      <div className="contact-footer">
        <p>© {new Date().getFullYear()} Kakinada Sea Port Limited. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Contact;


