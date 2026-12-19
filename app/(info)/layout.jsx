import Link from 'next/link';
import './info.css';

export default function InfoLayout({children}) {
  return <div className="guide-page">
    <header><Link href="/"><img src="/pod.svg" alt="" width="34"/> ForgePods</Link></header>
    <main>{children}</main>
    <footer><nav aria-label="Help and policies">
      <Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/support">Support</Link>
    </nav><a href="mailto:forgepods@gmail.com">forgepods@gmail.com</a></footer>
  </div>;
}
