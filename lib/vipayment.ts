import axios from 'axios';

const VIPAYMENT_API_KEY = process.env.VIPAYMENT_API_KEY || '';
const VIPAYMENT_MERCHANT_ID = process.env.VIPAYMENT_MERCHANT_ID || '';

if (!VIPAYMENT_API_KEY || !VIPAYMENT_MERCHANT_ID) {
  console.warn('⚠️ VIPAYMENT_API_KEY or VIPAYMENT_MERCHANT_ID is not set in environment variables.');
}

export const createVIPaymentTransaction = async (amount: number, ref_id: string, customer_name: string) => {
  if (!VIPAYMENT_API_KEY || !VIPAYMENT_MERCHANT_ID) return null;
  
  try {
    const response = await axios.post('https://vipayment.id/api/v1/transaction/create', {
      key: VIPAYMENT_API_KEY,
      merchant_id: VIPAYMENT_MERCHANT_ID,
      method: 'QRIS', // Default to QRIS
      amount: amount,
      merchant_ref: ref_id,
      customer_name: customer_name,
      callback_url: process.env.VIPAYMENT_CALLBACK_URL || 'https://paytopups.vercel.app/api/vip-callback'
    });
    return response.data;
  } catch (error) {
    console.error('VIPayment Create Error:', error);
    return null;
  }
};
