import Link from 'next/link';
import Layout from '../components/Layout';

// Renders a friendly not found page for unknown routes in the Next.js app.
export default function NotFoundPage() {
  return (
    <Layout title="Page Not Found">
      <h1>Page Not Found</h1>
      <div className="notice error">
        <p>That page could not be found.</p>
      </div>
      <p>
        <Link className="text-link" href="/">
          Back to homepage
        </Link>
      </p>
    </Layout>
  );
}
