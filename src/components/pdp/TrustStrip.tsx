import {RotateCcw, ShieldCheck, Store, Truck} from 'lucide-react';

const ITEMS = [
  {
    icon: ShieldCheck,
    title: '916 hallmarked',
    copy: 'Stamped and weighed in front of you',
  },
  {
    icon: Truck,
    title: 'Insured delivery',
    copy: 'Across Pakistan, signature required',
  },
  {
    icon: RotateCcw,
    title: 'Exchange in 7 days',
    copy: 'Unworn pieces, with the invoice',
  },
  {
    icon: Store,
    title: 'Shadman atelier',
    copy: 'Try it in daylight, by appointment',
  },
];

export function TrustStrip() {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-4 border-y border-hairline py-5">
      {ITEMS.map((item) => (
        <li key={item.title} className="flex items-start gap-2.5">
          <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-antique" strokeWidth={1.4} />
          <div>
            <p className="text-[11px] font-medium tracking-[0.02em] text-charcoal">{item.title}</p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-softgrey">{item.copy}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
