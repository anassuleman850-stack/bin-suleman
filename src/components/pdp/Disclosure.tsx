import {Minus, Plus} from 'lucide-react';
import type {ReactNode} from 'react';

interface DisclosureProps {
  title: string;
  meta?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

/**
 * Native <details> disclosure: keyboard accessible for free, and it keeps the
 * PDP readable without a wall of copy.
 */
export function Disclosure({title, meta, children, defaultOpen = false}: DisclosureProps) {
  return (
    <details
      open={defaultOpen}
      className="group border-b border-hairline [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4">
        <span className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-charcoal">
          {title}
        </span>
        <span className="flex items-center gap-3 text-softgrey">
          {meta && (
            <span className="hidden text-[10px] tracking-[0.1em] text-softgrey sm:inline">
              {meta}
            </span>
          )}
          <Plus className="when-closed h-3.5 w-3.5" strokeWidth={1.6} />
          <Minus className="when-open h-3.5 w-3.5" strokeWidth={1.6} />
        </span>
      </summary>
      <div className="pb-5 pr-1 text-[12.5px] leading-[1.8] text-charcoal/75">{children}</div>
    </details>
  );
}
