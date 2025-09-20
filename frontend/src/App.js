import React, { useEffect, useState } from "react";
import axios from "axios";
import ContactForm from "./ContactForm";
import ContactList from "./ContactList";
import Pagination from "./Pagination";
import "./App.css";

function App() {
  const [contacts, setContacts] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 5;

  const fetchContacts = async () => {
    const res = await axios.get(`http://localhost:5000/contacts?page=${page}&limit=${limit}`);
    setContacts(res.data.contacts);
    setTotal(res.data.total);
  };

  useEffect(() => { fetchContacts(); }, [page]);

  return (
    <div className="App">
      <div className="app-header">
        <h1 className="app-title">📖 Contact Book</h1>
        <p className="app-subtitle">Manage your contacts with style</p>
      </div>
      <ContactForm onAdd={fetchContacts} />
      <ContactList contacts={contacts} onDelete={fetchContacts} />
      <Pagination page={page} setPage={setPage} total={total} limit={limit} />
    </div>
  );
}

export default App;
