import axios from 'axios';
import CryptoJS from 'crypto-js';

const DIGIFLAZZ_USERNAME = process.env.DIGIFLAZZ_USERNAME || '';
const DIGIFLAZZ_API_KEY = process.env.DIGIFLAZZ_API_KEY || '';

if (!DIGIFLAZZ_USERNAME || !DIGIFLAZZ_API_KEY) {
  console.warn('⚠️ DIGIFLAZZ_USERNAME or DIGIFLAZZ_API_KEY is not set in environment variables.');
}

export const getDigiflazzProducts = async () => {
  if (!DIGIFLAZZ_USERNAME || !DIGIFLAZZ_API_KEY) return [];
  
  const sign = CryptoJS.MD5(DIGIFLAZZ_USERNAME + DIGIFLAZZ_API_KEY + 'pricelist').toString();
  
  try {
    const response = await axios.post('https://api.digiflazz.com/v1/price-list', {
      cmd: 'prepaid',
      username: DIGIFLAZZ_USERNAME,
      sign: sign
    });
    
    if (response.data && Array.isArray(response.data.data)) {
      // Filter only Games category
      return response.data.data.filter((p: any) => p.category === 'Games');
    }
    console.warn('Digiflazz API response data is not an array:', response.data);
    return [];
  } catch (error) {
    console.error('Digiflazz Price List Error:', error);
    return [];
  }
};

export const checkNickname = async (game: string, customer_no: string) => {
  // Note: Digiflazz check-username endpoint varies by provider
  // This is a generic implementation, might need adjustment per game
  try {
    const response = await axios.post('https://api.digiflazz.com/v1/transaction', {
      commands: 'pln-subscribe', // Digiflazz uses this for some checks, or specific inquiry endpoints
      customer_no: customer_no,
    });
    return response.data;
  } catch (error) {
    console.error('Check Nickname Error:', error);
    return null;
  }
};

export const createDigiflazzOrder = async (ref_id: string, sku: string, customer_no: string) => {
  const sign = CryptoJS.MD5(DIGIFLAZZ_USERNAME + DIGIFLAZZ_API_KEY + ref_id).toString();
  
  try {
    const response = await axios.post('https://api.digiflazz.com/v1/transaction', {
      username: DIGIFLAZZ_USERNAME,
      buyer_sku_code: sku,
      customer_no: customer_no,
      ref_id: ref_id,
      sign: sign
    });
    return response.data;
  } catch (error) {
    console.error('Digiflazz Transaction Error:', error);
    return null;
  }
};
