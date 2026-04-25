import { useState } from 'react';
import ApplianceForm from '../components/ApplianceForm';
import Layout from '../components/Layout';
import { applianceTypes } from '../lib/constants';
import { emptyForm } from '../lib/forms';

// Renders the add appliance page and handles the create flow through a Next.js API route.
export default function AddPage() {
  const [form, setForm] = useState(emptyForm());
  const [messages, setMessages] = useState([]);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Updates the local add form state when the user changes a field.
  function handleFieldChange(name, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value
    }));
  }

  // Sends the add form to the Next.js API layer and updates the UI with the result.
  async function handleSubmit() {
    setSubmitting(true);

    try {
      const response = await fetch('/api/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const payload = await response.json();

      setMessages(payload.messages || []);
      setErrors(payload.errors || []);
      setForm(payload.form || emptyForm());
    } catch (error) {
      setMessages([]);
      setErrors(['Database error: ' + error.message]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout title="Add Appliance">
      <ApplianceForm
        applianceTypes={applianceTypes}
        errors={errors}
        form={form}
        messages={messages}
        mode="add"
        onChange={handleFieldChange}
        onSubmit={handleSubmit}
        submitting={submitting}
        title="Add Appliance"
      />
    </Layout>
  );
}
