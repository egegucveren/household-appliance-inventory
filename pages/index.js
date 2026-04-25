import Link from 'next/link';
import Layout from '../components/Layout';

// Renders the homepage with the existing dashboard copy and action cards.
export default function HomePage() {
  return (
    <Layout title="Home">
      <section className="dashboard">
        <div className="dashboard-copy">
          <p className="eyebrow">Inventory dashboard</p>
          <h1>Keep every appliance record ready.</h1>
          <p>Register owners, track warranty dates, and find appliance details from one clean workspace.</p>
          <div className="quick-actions">
            <Link className="primary-action" href="/add">
              Add appliance
            </Link>
            <Link className="secondary-action" href="/search">
              Search serial number
            </Link>
          </div>
        </div>
      </section>

      <figure className="photo-band">
        <img alt="Stainless steel Whirlpool refrigerator door" src="/appliance-photo.jpg?v=4" />
      </figure>

      <section aria-label="Main actions" className="actions">
        <Link href="/add">
          <strong>Add appliance</strong>
          <span>Register user and appliance details.</span>
        </Link>
        <Link href="/search">
          <strong>Search appliance</strong>
          <span>Find an appliance by serial number.</span>
        </Link>
        <Link href="/update">
          <strong>Update appliance</strong>
          <span>Edit appliance and user information.</span>
        </Link>
        <Link href="/delete">
          <strong>Delete appliance</strong>
          <span>Remove an appliance by serial number.</span>
        </Link>
      </section>
    </Layout>
  );
}
