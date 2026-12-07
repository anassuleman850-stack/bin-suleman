import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express, {type Request, type Response} from 'express';
import dotenv from 'dotenv';

dotenv.config({quiet: true});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const portArgIndex = process.argv.indexOf('--port');
const cliPort = portArgIndex !== -1 ? Number(process.argv[portArgIndex + 1]) : NaN;
const PORT = Number.isFinite(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback ensures dev/preview works immediately while honoring configured secrets in production.
const SIGNING_KEY = process.env.PAYMENT_SIGNING_SECRET || crypto.randomBytes(32).toString('hex');

type PaymentMethod = 'cod' | 'bank_transfer' | 'jazzcash' | 'easypaisa' | 'card' | 'custom';

interface VerifyPaymentBody {
  paymentMethod?: PaymentMethod;
  customMethodName?: string;
  requiresReference?: boolean;
  totalAmount?: number;
  subtotal?: number;
  discountAmount?: number;
  shippingFee?: number;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
  cardHolder?: string;
  walletNumber?: string;
  transferReference?: string;
}

function luhnCheck(cardDigits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = cardDigits.length - 1; i >= 0; i--) {
    let digit = Number(cardDigits[i]);
    if (Number.isNaN(digit)) return false;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function signPaymentPayload(payload: string): string {
  return crypto.createHmac('sha256', SIGNING_KEY).update(payload).digest('hex');
}

function generateOrderNumber(): string {
  const num = crypto.randomInt(100000, 999999);
  return `AJ-${num}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  /**
   * Newsletter subscriptions.
   * Append-only JSONL log kept alongside the server (no Firebase schema or rules
   * change required). Duplicate addresses are ignored.
   */
  const newsletterDir = path.join(__dirname, 'data');
  const newsletterFile = path.join(newsletterDir, 'newsletter.jsonl');
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

  app.post('/api/newsletter', async (req: Request, res: Response) => {
    const raw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_PATTERN.test(raw) || raw.length > 160) {
      res.status(400).json({ok: false, message: 'Please enter a valid email address.'});
      return;
    }

    try {
      await fs.promises.mkdir(newsletterDir, {recursive: true});
      let alreadySubscribed = false;
      try {
        const existing = await fs.promises.readFile(newsletterFile, 'utf8');
        alreadySubscribed = existing.includes(JSON.stringify({email: raw}).slice(1, -1));
      } catch {
        // No log file yet.
      }

      if (!alreadySubscribed) {
        await fs.promises.appendFile(
          newsletterFile,
          `${JSON.stringify({email: raw, subscribedAt: new Date().toISOString(), source: 'website'})}\n`,
          'utf8'
        );
      }

      res.json({
        ok: true,
        message: alreadySubscribed
          ? 'You are already on the list — the next letter will reach you.'
          : 'You are on the list. Notes from the atelier arrive once a month.',
      });
    } catch {
      res.status(500).json({ok: false, message: 'We could not save that just now. Please try again.'});
    }
  });

  interface CachedGoldRates {
    expiresAt: number;
    payload: {
      available: boolean;
      fetchedAt: string;
      spotUsdPerOz?: number;
      usdToPkr?: number;
      rates?: {
        rate24k: number;
        rate22k: number;
        rate21k: number;
        rate18k: number;
      };
      source?: string;
    };
  }

  let goldRatesCache: CachedGoldRates | null = null;
  const GRAMS_PER_TROY_OUNCE = 31.1034768;

  app.get('/api/gold-rates', async (_req: Request, res: Response) => {
    const now = Date.now();
    if (goldRatesCache && now < goldRatesCache.expiresAt) {
      res.json(goldRatesCache.payload);
      return;
    }

    try {
      const [goldRes, fxRes] = await Promise.all([
        fetch('https://api.gold-api.com/price/XAU', {
          signal: AbortSignal.timeout(4500),
          headers: {Accept: 'application/json'},
        }),
        fetch('https://open.er-api.com/v6/latest/USD', {
          signal: AbortSignal.timeout(4500),
          headers: {Accept: 'application/json'},
        }),
      ]);

      if (!goldRes.ok || !fxRes.ok) {
        throw new Error(`Upstream status ${goldRes.status}/${fxRes.status}`);
      }

      const goldJson = (await goldRes.json()) as {price?: unknown; updatedAt?: unknown};
      const fxJson = (await fxRes.json()) as {rates?: {PKR?: unknown}};

      const spotUsdPerOz = Number(goldJson?.price);
      const usdToPkr = Number(fxJson?.rates?.PKR);

      if (!Number.isFinite(spotUsdPerOz) || spotUsdPerOz <= 0 || !Number.isFinite(usdToPkr) || usdToPkr <= 0) {
        throw new Error('Invalid spot rate payload');
      }

      const perGram24k = (spotUsdPerOz * usdToPkr) / GRAMS_PER_TROY_OUNCE;
      const payload = {
        available: true,
        fetchedAt: new Date().toISOString(),
        spotUsdPerOz: Math.round(spotUsdPerOz * 100) / 100,
        usdToPkr: Math.round(usdToPkr * 100) / 100,
        rates: {
          rate24k: Math.round(perGram24k),
          rate22k: Math.round(perGram24k * (22 / 24)),
          rate21k: Math.round(perGram24k * (21 / 24)),
          rate18k: Math.round(perGram24k * (18 / 24)),
        },
        source: 'XAU/USD Spot · USD/PKR Live FX',
      };

      goldRatesCache = {
        expiresAt: now + 60_000,
        payload,
      };
      res.json(payload);
    } catch {
      res.json({
        available: false,
        fetchedAt: new Date().toISOString(),
      });
    }
  });

  app.post('/api/payments/verify', (req: Request, res: Response) => {
    const body = (req.body || {}) as VerifyPaymentBody;
    const method = body.paymentMethod;
    const totalAmount = Number(body.totalAmount);
    const subtotal = Number(body.subtotal);
    const discountAmount = Number(body.discountAmount ?? 0);
    const shippingFee = Number(body.shippingFee ?? 0);

    if (
      !method ||
      !['cod', 'bank_transfer', 'jazzcash', 'easypaisa', 'card', 'custom'].includes(method)
    ) {
      res.status(400).json({error: 'Unsupported payment method.'});
      return;
    }

    if (
      !Number.isFinite(totalAmount) ||
      totalAmount < 0 ||
      !Number.isFinite(subtotal) ||
      subtotal < 0 ||
      !Number.isFinite(discountAmount) ||
      discountAmount < 0 ||
      !Number.isFinite(shippingFee) ||
      shippingFee < 0
    ) {
      res.status(400).json({error: 'Invalid order totals.'});
      return;
    }

    const expectedTotal = Math.max(0, Math.round(subtotal - discountAmount + shippingFee));
    if (Math.abs(expectedTotal - Math.round(totalAmount)) > 2) {
      res.status(400).json({error: 'Order total integrity check failed.'});
      return;
    }

    const orderNumber = generateOrderNumber();
    let paymentStatus: 'pending' | 'verified' = 'pending';
    let paymentReference = '';

    if (method === 'card') {
      const rawDigits = String(body.cardNumber || '').replace(/\s|-/g, '');
      const expiry = String(body.cardExpiry || '').trim();
      const cvc = String(body.cardCvc || '').trim();
      const holder = String(body.cardHolder || '').trim();

      if (rawDigits.length < 13 || rawDigits.length > 19 || !/^\d+$/.test(rawDigits) || !luhnCheck(rawDigits)) {
        res.status(400).json({error: 'Please enter a valid debit or credit card number.'});
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        res.status(400).json({error: 'Enter card expiry in MM/YY format.'});
        return;
      }
      const [mm, yy] = expiry.split('/').map(Number);
      const now = new Date();
      const expDate = new Date(2000 + yy, mm, 0, 23, 59, 59);
      if (expDate < now) {
        res.status(400).json({error: 'This card has expired.'});
        return;
      }
      if (!/^\d{3,4}$/.test(cvc)) {
        res.status(400).json({error: 'Enter a valid 3 or 4 digit security code.'});
        return;
      }
      if (holder.length < 2) {
        res.status(400).json({error: 'Enter the cardholder name.'});
        return;
      }

      const last4 = rawDigits.slice(-4);
      paymentReference = `CARD-${last4}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      paymentStatus = 'verified';
    } else if (method === 'jazzcash' || method === 'easypaisa') {
      const wallet = String(body.walletNumber || '').replace(/[\s-]/g, '');
      if (!/^03\d{9}$/.test(wallet)) {
        res.status(400).json({error: 'Enter a valid 11-digit Pakistani mobile wallet number (03XXXXXXXXX).'});
        return;
      }
      const txRef = String(body.transferReference || '').trim();
      if (txRef.length < 4) {
        res.status(400).json({error: 'Enter your mobile wallet transaction or verification reference.'});
        return;
      }
      const prefix = method === 'jazzcash' ? 'JC' : 'EP';
      paymentReference = `${prefix}-${wallet.slice(-4)}-${txRef.slice(0, 16).toUpperCase()}`;
      paymentStatus = 'verified';
    } else if (method === 'bank_transfer') {
      const ref = String(body.transferReference || '').trim();
      if (ref.length < 5) {
        res.status(400).json({error: 'Provide your bank transfer reference / IBFT ID.'});
        return;
      }
      paymentReference = `IBFT-${ref.slice(0, 24).toUpperCase()}`;
      paymentStatus = 'pending';
    } else if (method === 'custom') {
      const methodLabel = String(body.customMethodName || 'CUSTOM')
        .trim()
        .replace(/[^a-zA-Z0-9 _-]/g, '')
        .slice(0, 24)
        .toUpperCase();
      const ref = String(body.transferReference || '').trim();
      if (body.requiresReference && ref.length < 4) {
        res.status(400).json({error: 'Provide your payment transaction reference.'});
        return;
      }
      paymentReference = ref
        ? `${methodLabel || 'CUSTOM'}-${ref.slice(0, 24).toUpperCase()}`
        : `${methodLabel || 'CUSTOM'}-${orderNumber}`;
      paymentStatus = 'pending';
    } else {
      paymentReference = `COD-${orderNumber}`;
      paymentStatus = 'pending';
    }

    const signaturePayload = `${orderNumber}|${method}|${paymentStatus}|${paymentReference}|${Math.round(totalAmount)}`;
    const paymentSignature = signPaymentPayload(signaturePayload);

    res.json({
      orderNumber,
      paymentStatus,
      paymentReference,
      paymentSignature,
    });
  });

  if (!IS_PROD) {
    let viteMiddleware: ((req: Request, res: Response, next: (err?: unknown) => void) => void) | null =
      null;
    let viteInitError: unknown = null;

    const viteReadyPromise = (async () => {
      const {createServer: createViteServer} = await import('vite');
      const disableHmr = process.env.DISABLE_HMR === 'true';
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          // The preview environment proxies each port through a dynamic
          // {port}-{sandbox}.e2b.app host, so Vite's host allowlist is disabled here.
          allowedHosts: true as const,
          ...(disableHmr ? {hmr: false, ws: false} : {}),
        },
        appType: 'spa',
      });
      viteMiddleware = vite.middlewares;
    })().catch((err) => {
      viteInitError = err;
      console.error('Failed to initialize Vite dev server:', err);
    });

    app.use(async (req, res, next) => {
      await viteReadyPromise;
      if (viteInitError) {
        res.status(500).send('Failed to initialize Vite dev server.');
        return;
      }
      if (viteMiddleware) {
        viteMiddleware(req, res, next);
        return;
      }
      next();
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ashraf Jewellers server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
