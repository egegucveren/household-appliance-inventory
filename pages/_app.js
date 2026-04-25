import '../public/styles.css';

// Loads the shared stylesheet for every Next.js page in the application.
export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}
