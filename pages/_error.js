import Link from 'next/link';
import Layout from '../components/Layout';

// Renders a simple shared error page for unexpected page-level failures.
export default function ErrorPage({ statusCode }) {
  return (
    <Layout title="Server Error">
      <h1>{statusCode === 404 ? 'Page Not Found' : 'Server Error'}</h1>
      <div className="notice error">
        <p>{statusCode === 404 ? 'That page could not be found.' : 'Something went wrong while loading this page.'}</p>
      </div>
      <p>
        <Link className="text-link" href="/">
          Back to homepage
        </Link>
      </p>
    </Layout>
  );
}

// Determines the status code used by the shared Next.js error page.
ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res?.statusCode || err?.statusCode || 500;
  return { statusCode };
};
