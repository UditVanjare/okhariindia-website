import crypto from 'crypto';
import { ENV } from '../config/env.js';

export const isRealRazorpayConfigured = () => {
  const key = ENV.RAZORPAY_KEY_ID || '';
  const secret = ENV.RAZORPAY_KEY_SECRET || '';
  return (
    Boolean(key && secret) &&
    !key.includes('placeholder') &&
    !key.includes('YOUR_') &&
    !secret.includes('placeholder') &&
    !secret.includes('YOUR_')
  );
};

export const createGatewayOrder = async ({ amount, currency = 'INR', receipt }) => {
  if (isRealRazorpayConfigured()) {
    const auth = Buffer.from(`${ENV.RAZORPAY_KEY_ID}:${ENV.RAZORPAY_KEY_SECRET}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency,
        receipt,
      }),
    });

    if (response.ok) {
      const rzpData = await response.json();
      return {
        id: rzpData.id,
        amount: rzpData.amount,
        currency: rzpData.currency,
        receipt: rzpData.receipt,
        key: ENV.RAZORPAY_KEY_ID,
        isTestMock: false,
      };
    }
  }

  return {
    id: `order_rzp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    amount,
    currency,
    receipt,
    key: ENV.RAZORPAY_KEY_ID,
    isTestMock: true,
  };
};

export const verifyRazorpaySignature = (orderId, paymentId, signature) => {
  if (ENV.NODE_ENV === 'development' && signature === 'dev_mock_signature') {
    return true;
  }
  const body = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');

  return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature));
};

export const verifyWebhookSignature = (rawBody, signature) => {
  const expectedSignature = crypto
    .createHmac('sha256', ENV.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');

  return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature));
};

