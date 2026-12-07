import {ArrowRight, Check} from 'lucide-react';
import {useState} from 'react';
import {Reveal} from '../ui/Reveal';

type Status = 'idle' | 'loading' | 'success' | 'error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: trimmed}),
      });
      const payload = (await response.json().catch(() => ({}))) as {message?: string};
      if (!response.ok) {
        setStatus('error');
        setMessage(payload.message ?? 'We could not save that just now. Please try again.');
        return;
      }
      setStatus('success');
      setMessage(payload.message ?? 'You are on the list. Notes from the atelier arrive once a month.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Network unavailable. Please try again in a moment.');
    }
  };

  return (
    <section className="border-y border-hairline bg-ivory py-16 sm:py-20" aria-labelledby="newsletter-heading">
      <div className="container-editorial grid gap-9 lg:grid-cols-12 lg:items-center lg:gap-14">
        <Reveal className="lg:col-span-6">
          <p className="eyebrow text-antique">The atelier letter</p>
          <h2 id="newsletter-heading" className="display-md mt-3 max-w-[20ch]">
            Notes on gold, craft and new arrivals.
          </h2>
          <p className="mt-3 max-w-[46ch] text-[13px] leading-relaxed text-softgrey">
            One considered email a month — new pieces, the day&apos;s rate and private viewing dates.
            Nothing else.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-6">
          <form onSubmit={submit} className="w-full" noValidate>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status !== 'idle') {
                    setStatus('idle');
                    setMessage('');
                  }
                }}
                placeholder="Your email address"
                aria-invalid={status === 'error'}
                aria-describedby="newsletter-status"
                className="field flex-1"
              />
              <button type="submit" disabled={status === 'loading'} className="btn btn-primary shrink-0">
                {status === 'success' ? (
                  <>
                    Subscribed
                    <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </>
                ) : status === 'loading' ? (
                  'Sending…'
                ) : (
                  <>
                    Subscribe
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </>
                )}
              </button>
            </div>

            <p
              id="newsletter-status"
              role="status"
              aria-live="polite"
              className={`mt-2.5 min-h-[16px] text-[11px] ${
                status === 'error' ? 'text-[#a2412f]' : 'text-softgrey'
              }`}
            >
              {message || 'We never share your address. Unsubscribe in one click.'}
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
