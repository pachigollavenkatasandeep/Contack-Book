const express = require("express");
const router = express.Router();
const db = require("../db");

// Validation functions
const validateName = (name) => {
  if (!name || typeof name !== 'string') return "Name is required";
  if (name.trim().length < 2) return "Name must be at least 2 characters";
  if (!/^[a-zA-Z\s]+$/.test(name.trim())) return "Name can only contain letters and spaces";
  return null;
};

const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return "Email is required";
  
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
  
  return null;
};

const validatePhone = (phone) => {
  if (!phone || typeof phone !== 'string') return "Phone number is required";
  const cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.length < 10) return "Phone number must be at least 10 digits";
  if (cleanPhone.length > 15) return "Phone number cannot exceed 15 digits";
  return null;
};

// POST /contacts - Add contact
router.post("/", (req, res) => {
  const { name, email, phone } = req.body;
  
  // Validate all fields
  const nameError = validateName(name);
  const emailError = validateEmail(email);
  const phoneError = validatePhone(phone);
  
  if (nameError || emailError || phoneError) {
    return res.status(400).json({ 
      error: "Validation failed",
      details: {
        name: nameError,
        email: emailError,
        phone: phoneError
      }
    });
  }

  db.run(`INSERT INTO contacts (name, email, phone) VALUES (?, ?, ?)`,
    [name.trim(), email.trim(), phone.trim()],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, name: name.trim(), email: email.trim(), phone: phone.trim() });
    });
});

// GET /contacts?page=1&limit=5
router.get("/", (req, res) => {
  const { page = 1, limit = 5 } = req.query;
  const offset = (page - 1) * limit;

  db.all(`SELECT * FROM contacts LIMIT ? OFFSET ?`, [limit, offset], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    db.get(`SELECT COUNT(*) as count FROM contacts`, (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        contacts: rows,
        total: result.count,
        page: +page,
        limit: +limit
      });
    });
  });
});

// DELETE /contacts/:id
router.delete("/:id", (req, res) => {
  db.run(`DELETE FROM contacts WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(204).send();
  });
});

module.exports = router;
