import { HomeHero } from './components/home/HomeHero';
import { ClientStrip, ShortcutCards } from './components/home/ClientStrip';
import { PlansSection } from './components/home/PlansSection';
import { PlatformJourney } from './components/home/PlatformJourney';
import { ShowcaseSection } from './components/home/ShowcaseSection';
import { FaqSection } from './components/home/FaqSection';
import { FinalCta } from './components/home/FinalCta';

export default function ComercialHome() {
  return (
    <div className="bg-white text-slate-900">
      <HomeHero />
      <ClientStrip />
      <ShortcutCards />
      <PlansSection />
      <PlatformJourney />
      <ShowcaseSection />
      <FaqSection />
      <FinalCta />
    </div>
  );
}
