import { Journey } from '../components/Journey';

export default function ContratarPage() {
  return <Journey pricingEnabled={process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED === 'true'} />;
}
