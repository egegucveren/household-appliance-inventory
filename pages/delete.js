import Link from 'next/link';
import { useState } from 'react';
import Layout from '../components/Layout';
import Messages from '../components/Messages';
import SerialLookupForm from '../components/SerialLookupForm';

// Renders the delete flow with lookup, confirmation, and success feedback.
export default function DeletePage() {
  const [serialNumber, setSerialNumber] = useState('');
  const [appliance, setAppliance] = useState(null);
  const [messages, setMessages] = useState([]);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Finds the appliance to be deleted before showing the confirmation panel.
  async function handleFind() {
    setSubmitting(true);

    try {
      const response = await fetch('/api/delete/find', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ serialNumber })
      });
      const payload = await response.json();

      setSerialNumber(payload.serialNumber || '');
      setAppliance(payload.appliance || null);
      setMessages(payload.messages || []);
      setErrors(payload.errors || []);
    } catch (error) {
      setMessages([]);
      setErrors(['Database error: ' + error.message]);
      setAppliance(null);
    } finally {
      setSubmitting(false);
    }
  }

  // Deletes the selected appliance after the user confirms the action.
  async function handleDelete() {
    setSubmitting(true);

    try {
      const response = await fetch('/api/delete/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ serialNumber: appliance?.SerialNumber || '' })
      });
      const payload = await response.json();

      setSerialNumber(payload.serialNumber || '');
      setAppliance(payload.appliance || null);
      setMessages(payload.messages || []);
      setErrors(payload.errors || []);
    } catch (error) {
      setMessages([]);
      setErrors(['Database error: ' + error.message]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout title="Delete Appliance">
      <section className="page-title">
        <p className="eyebrow">Remove record</p>
        <h1>Delete Appliance</h1>
        <p>Find the appliance by serial number and confirm before deleting it.</p>
      </section>

      <Messages errors={errors} messages={messages} />

      <SerialLookupForm
        buttonText="Find appliance"
        onChange={setSerialNumber}
        onSubmit={handleFind}
        serialNumber={serialNumber}
        submitting={submitting}
      />

      {appliance && (
        <section className="result warning">
          <h2>Confirm deletion</h2>
          <p>Check these details before deleting this appliance.</p>
          <dl>
            <dt>Type</dt><dd>{appliance.ApplianceType}</dd>
            <dt>Brand</dt><dd>{appliance.Brand}</dd>
            <dt>Model number</dt><dd>{appliance.ModelNumber}</dd>
            <dt>Serial number</dt><dd>{appliance.SerialNumber}</dd>
            <dt>Owner</dt><dd>{appliance.FirstName} {appliance.LastName}</dd>
            <dt>Email</dt><dd>{appliance.Email}</dd>
          </dl>
          <form onSubmit={(event) => {
            event.preventDefault();
            handleDelete();
          }}>
            <button className="danger" disabled={submitting} type="submit">
              {submitting ? 'Deleting...' : 'Delete this appliance'}
            </button>
          </form>
        </section>
      )}

      <p>
        <Link className="text-link" href="/">
          Back to homepage
        </Link>
      </p>
    </Layout>
  );
}
