import '@fontsource/press-start-2p/latin-400.css';
import './globals.css';
import './touch.css';

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', interactiveWidget: 'resizes-content' };

export const metadata = {
  title: 'The Forge Lobby · ForgePods',
  description: 'Explore the ForgePods lobby and discover a cloud coding workspace for your browser.',
  icons: { icon: '/pod.svg' }
};
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
