import Razorpay from 'razorpay';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(401).json({ error: 'Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in Vercel.' });
  }

  try {
    const { amount, currency = 'INR', receipt, notes = {} } = req.body || {};
    const amountInPaise = Math.round(Number(amount) * 100);

    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({ error: 'Minimum order amount is ₹1 (100 paise).' });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: String(currency).toUpperCase(),
      receipt: receipt || `vs_rcpt_${Date.now()}`,
      notes,
    });

    return res.status(200).json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    return res.status(500).json({
      error: err?.error?.description || err?.message || 'Razorpay order creation failed.',
    });
  }
}
