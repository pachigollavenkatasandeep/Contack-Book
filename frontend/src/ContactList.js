 
import React from "react";
import axios from "axios";

// API base URL - will be set by environment variables in production
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function ContactList({ contacts, onDelete }) {
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this contact?")) {
      try {
        await axios.delete(`${API_BASE_URL}/contacts/${id}`);
        onDelete();
      } catch (error) {
        console.error("Error deleting contact:", error);
      }
    }
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (contacts.length === 0) {
    return (
      <div className="contact-list">
        <div className="list-header">Your Contacts</div>
        <div className="empty-state">
          <div className="empty-icon">📇</div>
          <div className="empty-text">No contacts yet</div>
          <div className="empty-subtext">Add your first contact above to get started</div>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-list">
      <div className="list-header">
        Your Contacts ({contacts.length})
      </div>
      {contacts.map((contact) => (
        <div key={contact.id} className="contact-item">
          <div className="contact-avatar">
            {getInitials(contact.name)}
          </div>
          <div className="contact-info">
            <div className="contact-name">{contact.name}</div>
            <div className="contact-details">
              <div className="contact-detail">📧 {contact.email}</div>
              <div className="contact-detail">📞 {contact.phone}</div>
            </div>
          </div>
          <button 
            className="delete-btn" 
            onClick={() => handleDelete(contact.id)}
            title="Delete contact"
          >
            🗑️ Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default ContactList;
