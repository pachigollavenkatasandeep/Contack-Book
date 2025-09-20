import React, { useState } from "react";
import axios from "axios";

// API base URL - will be set by environment variables in production
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function ContactForm({ onAdd }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Validation functions
  const validateName = (name) => {
    if (!name.trim()) return "Name is required";
    if (name.trim().length < 2) return "Name must be at least 2 characters";
    if (!/^[a-zA-Z\s]+$/.test(name.trim())) return "Name can only contain letters and spaces";
    return "";
  };

  const validateEmail = (email) => {
    if (!email.trim()) return "Email is required";
    
    const trimmedEmail = email.trim();
    
    // Basic format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return "Please enter a valid email address (e.g., user@example.com)";
    }
    
    // Check for common invalid patterns
    if (trimmedEmail.includes('..')) {
      return "Email cannot contain consecutive dots";
    }
    
    if (trimmedEmail.startsWith('.') || trimmedEmail.endsWith('.')) {
      return "Email cannot start or end with a dot";
    }
    
    if (trimmedEmail.includes('@.') || trimmedEmail.includes('.@')) {
      return "Email cannot have dots adjacent to @ symbol";
    }
    
    // Split email into local and domain parts
    const [localPart, domainPart] = trimmedEmail.split('@');
    
    // Validate local part (before @)
    if (localPart.length > 64) {
      return "Email local part cannot exceed 64 characters";
    }
    
    if (!/^[a-zA-Z0-9._+-]+$/.test(localPart)) {
      return "Email local part contains invalid characters";
    }
    
    // Validate domain part (after @)
    if (domainPart.length > 253) {
      return "Email domain cannot exceed 253 characters";
    }
    
    if (!/^[a-zA-Z0-9.-]+$/.test(domainPart)) {
      return "Email domain contains invalid characters";
    }
    
    // Check for valid TLD (top-level domain)
    if (!domainPart.includes('.') || domainPart.split('.').pop().length < 2) {
      return "Email must have a valid domain extension (e.g., .com, .org)";
    }
    
    // Check for common fake domains
    const fakeDomains = ['test.com', 'example.com', 'fake.com', 'invalid.com'];
    if (fakeDomains.includes(domainPart.toLowerCase())) {
      return "Please use a real email address";
    }
    
    return "";
  };

  const validatePhone = (phone) => {
    if (!phone.trim()) return "Phone number is required";
    // Remove all non-digit characters for validation
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) return "Phone number must be at least 10 digits";
    if (cleanPhone.length > 15) return "Phone number cannot exceed 15 digits";
    return "";
  };

  const validateForm = () => {
    const newErrors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone)
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== "");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    
    // Validate field on blur
    let error = "";
    switch (name) {
      case "name":
        error = validateName(value);
        break;
      case "email":
        error = validateEmail(value);
        break;
      case "phone":
        error = validatePhone(value);
        break;
    }
    setErrors({ ...errors, [name]: error });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({ name: true, email: true, phone: true });
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/contacts`, form);
      setForm({ name: "", email: "", phone: "" });
      setErrors({});
      setTouched({});
      onAdd();
    } catch (error) {
      console.error("Error adding contact:", error);
      
      // Handle backend validation errors
      if (error.response && error.response.status === 400 && error.response.data.details) {
        const backendErrors = error.response.data.details;
        setErrors({
          name: backendErrors.name || "",
          email: backendErrors.email || "",
          phone: backendErrors.phone || ""
        });
      } else {
        setErrors({ submit: "Failed to add contact. Please try again." });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPhoneNumber = (value) => {
    // Remove all non-digit characters
    const phoneNumber = value.replace(/\D/g, '');
    
    // Format as XXX-XXX-XXXX
    if (phoneNumber.length >= 6) {
      return phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    } else if (phoneNumber.length >= 3) {
      return phoneNumber.replace(/(\d{3})(\d{0,3})/, '$1-$2');
    }
    return phoneNumber;
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setForm({ ...form, phone: formatted });
    
    if (errors.phone) {
      setErrors({ ...errors, phone: "" });
    }
  };

  return (
    <div className="contact-form">
      <h2 className="form-title">Add New Contact</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input 
            className={`form-input ${touched.name && errors.name ? 'error' : ''}`}
            name="name" 
            value={form.name} 
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Full Name *" 
            required 
          />
          {touched.name && errors.name && (
            <div className="error-message">{errors.name}</div>
          )}
        </div>
        
        <div className="form-group">
          <input 
            className={`form-input ${touched.email && errors.email ? 'error' : ''}`}
            name="email" 
            type="email"
            value={form.email} 
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Email Address *" 
            required 
          />
          {!touched.email && !errors.email && (
            <div className="help-text">Enter a valid email address (e.g., john.doe@gmail.com)</div>
          )}
          {touched.email && errors.email && (
            <div className="error-message">{errors.email}</div>
          )}
        </div>
        
        <div className="form-group">
          <input 
            className={`form-input ${touched.phone && errors.phone ? 'error' : ''}`}
            name="phone" 
            type="tel"
            value={form.phone} 
            onChange={handlePhoneChange}
            onBlur={handleBlur}
            placeholder="Phone Number (XXX-XXX-XXXX) *" 
            required 
          />
          {touched.phone && errors.phone && (
            <div className="error-message">{errors.phone}</div>
          )}
        </div>
        
        {errors.submit && (
          <div className="error-message submit-error">{errors.submit}</div>
        )}
        
        <button 
          className="submit-btn" 
          type="submit" 
          disabled={isSubmitting}
        >
          {isSubmitting ? "Adding..." : "Add Contact"}
        </button>
      </form>
    </div>
  );
}

export default ContactForm;
