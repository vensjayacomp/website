'use client';

import { usePathname } from 'next/navigation';
import FloatingWhatsApp from './FloatingWhatsApp';
import LiveChatWidget from './LiveChatWidget';

/**
 * Renders the floating WhatsApp button and live chat widget only on
 * public-facing pages. Suppressed on /admin/* and /login routes.
 */
export default function FloatingWidgets() {
  const pathname = usePathname();

  // Hide on admin panel and login page
  if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null;
  }

  return (
    <>
      <FloatingWhatsApp />
      <LiveChatWidget />
    </>
  );
}
