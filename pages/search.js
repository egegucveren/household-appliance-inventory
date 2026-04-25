import Link from 'next/link';
import { useState } from 'react';
import Layout from '../components/Layout';
import Messages from '../components/Messages';
import SerialLookupForm from '../components/SerialLookupForm';

// Formats a database date into the Irish locale used by the original UI.
function formatIrishDate(value) {
  return new Date(value).toLocaleDateString('en-IE');
}

// Renders the search page and loads appliance details from the Next.js API route.
export default function SearchPage() {
  const [serialNumber, setSerialNumber] = useState('');
  const [appliance, setAppliance] = useState(null);
  const [messages, setMessages] = useState([]);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Sends the serial number lookup request and updates the result panel state.
  async function handleSearch() {
    setSubmitting(true);

    try {
      const response = await fetch('/api/search', {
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

  return (
    <Layout title="Search Appliance">
      <section className="page-title">
        <p className="eyebrow">Find record</p>
        <h1>Search Appliance</h1>
        <p>Enter the serial number to view the appliance and linked owner details.</p>
      </section>

      <Messages errors={errors} messages={messages} />

      <SerialLookupForm
        buttonText="Search"
        onChange={setSerialNumber}
        onSubmit={handleSearch}
        serialNumber={serialNumber}
        submitting={submitting}
      />

      {appliance && (
        <section className="result">
          <div>
            <h2>Appliance</h2>
            <dl>
              <dt>Type</dt><dd>{appliance.ApplianceType}</dd>
              <dt>Brand</dt><dd>{appliance.Brand}</dd>
              <dt>Model number</dt><dd>{appliance.ModelNumber}</dd>
              <dt>Serial number</dt><dd>{appliance.SerialNumber}</dd>
              <dt>Purchase date</dt><dd>{formatIrishDate(appliance.PurchaseDate)}</dd>
              <dt>Warranty expires</dt><dd>{formatIrishDate(appliance.WarrantyExpirationDate)}</dd>
              <dt>Cost</dt><dd>€{Number(appliance.CostOfAppliance).toFixed(2)}</dd>
            </dl>
          </div>

          <div>
            <h2>User</h2>
            <dl>
              <dt>Name</dt><dd>{appliance.FirstName} {appliance.LastName}</dd>
              <dt>Address</dt><dd>{appliance.Address}</dd>
              <dt>Mobile</dt><dd>{appliance.Mobile}</dd>
              <dt>Email</dt><dd>{appliance.Email}</dd>
              <dt>Eircode</dt><dd>{appliance.Eircode}</dd>
            </dl>
          </div>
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
