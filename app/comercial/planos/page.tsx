import { redirect } from 'next/navigation';
import { PlanCatalog } from '../components/home/PlanCatalog';

export default function PlanosPage() {
  if (process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED !== 'true') {
    redirect('/comercial#planos');
  }
  return <PlanCatalog />;
}
