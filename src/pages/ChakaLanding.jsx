import { useCallback, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import {
  Audience,
  FinalCta,
  Footer,
  HowItWorks,
  SmsBand,
} from '../components/landing/Sections';

const LANDING_NAV_LINKS = [
  { id: 'verify', label: 'QR যাচাই' },
  { id: 'how', label: 'ভাড়া ও জোন' },
  { id: 'audience', label: 'অভিযোগ সেল' },
  { id: 'garage', label: 'গ্যারেজ ও চালক', href: '/admin/login' },
];

/**
 * চাকা (Chaka) — 100% Public Landing Page (`/landing`) for Passengers & Pullers.
 * Strictly follows the 6-part Figma structure with zero Admin / RBAC UI.
 */
export default function ChakaLanding() {
  const [audienceTab, setAudienceTab] = useState('passenger');
  const [scanState, setScanState] = useState('idle'); // idle | scanning | done
  const scanTimer = useRef(null);

  const scrollTo = useCallback((id) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const navigate = useCallback(
    (id) => {
      if (id === 'garage') {
        setAudienceTab('garage');
        scrollTo('audience');
        return;
      }
      if (id === 'audience') {
        setAudienceTab('passenger');
      }
      scrollTo(id);
    },
    [scrollTo]
  );

  const startScan = useCallback(() => {
    clearTimeout(scanTimer.current);
    setScanState('scanning');
    scanTimer.current = setTimeout(() => setScanState('done'), 1600);
  }, []);

  const scanFromAnywhere = useCallback(() => {
    scrollTo('verify');
    startScan();
  }, [scrollTo, startScan]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[#FAF9F6] text-[#0F172A] antialiased selection:bg-amber-200/70"
        style={{ fontFamily: "'Hind Siliguri', 'Plus Jakarta Sans', system-ui, sans-serif" }}
      >
        <style>{`
          html { scroll-behavior: smooth; }
          .font-en { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        `}</style>
        <Navbar
          onNavigate={navigate}
          onPrimaryAction={scanFromAnywhere}
          loginHref="/admin/login"
          links={LANDING_NAV_LINKS}
        />
        <main>
          <Hero onCamera={startScan} scanState={scanState} />
          <HowItWorks />
          <Audience tab={audienceTab} onTab={setAudienceTab} />
          <SmsBand />
          <FinalCta onScan={scanFromAnywhere} />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
