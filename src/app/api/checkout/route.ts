import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const MIN_AMOUNT_CENTS = 100;
const MAX_AMOUNT_CENTS = 50000;

export async function POST(req: NextRequest) {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const { amount } = await req.json();

    if (!Number.isInteger(amount) || amount < MIN_AMOUNT_CENTS || amount > MAX_AMOUNT_CENTS) {
      return NextResponse.json(
        { error: 'El importe debe estar entre 1 € y 500 €' },
        { status: 400 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '');
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'Donation to TAI Oposición',
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/donate?status=success`,
      cancel_url: `${appUrl}/donate?status=canceled`,
    });

    return NextResponse.json({ sessionId: session.id });
  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'No se pudo iniciar el pago. Inténtalo de nuevo.' },
      { status: 500 }
    );
  }
}
