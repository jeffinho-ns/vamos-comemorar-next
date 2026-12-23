import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { GROW_BLOCKS, GrowBlock } from '../journeyContent';
import { Reveal } from '../Reveal';
import { CampaignStack } from './CampaignStack';
import { MenuStoreAnimation } from './MenuStoreAnimation';

function Visual({ block }: { block: GrowBlock }) {
  if (block.key === 'campaign') return <CampaignStack prompt={block.prompt ?? ''} />;
  return <MenuStoreAnimation />;
}

export function GrowGroup() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-16 sm:px-8">
      {GROW_BLOCKS.map((block, index) => {
        const reversed = index % 2 === 1;
        return (
          <div key={block.key} className="bg-white py-10 lg:sticky lg:top-[150px]">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <Reveal className={reversed ? 'lg:order-2' : ''}>
                <h3 className="text-3xl font-medium leading-[1.15] tracking-[-.03em] text-[#1d1e20] sm:text-[2.4rem]">{block.title}</h3>
                <p className="mt-5 leading-7 text-slate-600">{block.text}</p>
                <Link href={block.link.href} className="group mt-9 flex items-center justify-between border-b border-slate-200 pb-5 text-lg text-slate-900">
                  {block.link.label}
                  <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </Link>
              </Reveal>
              <Reveal delay={0.1} className={reversed ? 'lg:order-1' : ''}>
                <Visual block={block} />
              </Reveal>
            </div>
          </div>
        );
      })}
    </div>
  );
}
