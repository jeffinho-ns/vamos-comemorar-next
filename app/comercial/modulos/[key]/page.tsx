'use client';

import { useParams } from 'next/navigation';
import { Marketplace } from '../../components/Marketplace';

export default function ModuloPage() {
  const params = useParams<{ key: string }>();
  return <Marketplace initialKey={String(params.key || '')} />;
}
