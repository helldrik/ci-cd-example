import './globals.css';

export const metadata = {
  title: 'Ship It | CI/CD demo',
  description: 'A tiny Next.js app for learning continuous delivery.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
