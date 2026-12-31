import { Journey } from '../components/Journey';
import { PricingBuilder } from '../components/journey/PricingBuilder';

export default function ContratarPage() {
  return process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED === 'true'
    ? <PricingBuilder />
    : <Journey />;
}
