import Head from 'next/head';
import Link from 'next/link';

// Renders the shared page shell with the existing navigation and footer styling.
export default function Layout({ title, children }) {
  return (
    <>
      <Head>
        <title>{title} | Household Appliance Inventory</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <header className="site-header">
        <Link className="brand" href="/">
          <span className="brand-mark">HA</span>
          <span>Household Appliance Inventory</span>
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/add">Add</Link>
          <Link href="/search">Search</Link>
          <Link href="/update">Update</Link>
          <Link href="/delete">Delete</Link>
        </nav>
      </header>
      <main className="page">{children}</main>
      <footer className="site-footer">
        <p>&copy; Ege Gucveren 3155459</p>
      </footer>
    </>
  );
}
