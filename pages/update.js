import { useState } from 'react';
import ApplianceForm from '../components/ApplianceForm';
import Layout from '../components/Layout';
import Messages from '../components/Messages';
import SerialLookupForm from '../components/SerialLookupForm';
import { applianceTypes } from '../lib/constants';
import { emptyForm } from '../lib/forms';

// Renders the update flow and swaps from the serial number lookup into the editable form.
export default function UpdatePage() {
  const [lookupSerialNumber, setLookupSerialNumber] = useState('');
  const [form, setForm] = useState(emptyForm());
  const [messages, setMessages] = useState([]);
  const [errors, setErrors] = useState([]);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Updates the local update form state when the user changes a field.
  function handleFieldChange(name, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value
    }));
  }

  // Loads the appliance linked to the entered serial number before showing the edit form.
  async function handleFind() {
    setSubmitting(true);

    try {
      const response = await fetch('/api/update/find', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ serialNumber: lookupSerialNumber })
      });
      const payload = await response.json();

      setLookupSerialNumber(payload.serialNumber || lookupSerialNumber);
      setMessages(payload.messages || []);
      setErrors(payload.errors || []);

      if (payload.form) {
        setForm(payload.form);
        setEditing(true);
      }
    } catch (error) {
      setMessages([]);
      setErrors(['Database error: ' + error.message]);
    } finally {
      setSubmitting(false);
    }
  }

  // Sends the updated appliance form to the API route and keeps the user on the edit screen.
  async function handleUpdate() {
    setSubmitting(true);

    try {
      const response = await fetch('/api/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const payload = await response.json();

      setForm(payload.form || emptyForm());
      setMessages(payload.messages || []);
      setErrors(payload.errors || []);
      setEditing(Boolean(payload.form));
    } catch (error) {
      setMessages([]);
      setErrors(['Database error: ' + error.message]);
    } finally {
      setSubmitting(false);
    }
  }

  if (editing) {
    return (
      <Layout title="Update Appliance">
        <ApplianceForm
          applianceTypes={applianceTypes}
          errors={errors}
          form={form}
          messages={messages}
          mode="update"
          onChange={handleFieldChange}
          onSubmit={handleUpdate}
          submitting={submitting}
          title="Update Appliance"
        />
      </Layout>
    );
  }

  return (
    <Layout title="Update Appliance">
      <section className="page-title">
        <p className="eyebrow">Choose record</p>
        <h1>Update Appliance</h1>
        <p>Start with the serial number, then edit the details on the next screen.</p>
      </section>

      <Messages errors={errors} messages={messages} />

      <SerialLookupForm
        buttonText="Find appliance"
        onChange={setLookupSerialNumber}
        onSubmit={handleFind}
        serialNumber={lookupSerialNumber}
        submitting={submitting}
      />
    </Layout>
  );
}
