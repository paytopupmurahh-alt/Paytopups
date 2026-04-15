import axios from 'axios';
import CryptoJS from 'crypto-js';

const DIGIFLAZZ_USERNAME = process.env.DIGIFLAZZ_USERNAME || '';
const DIGIFLAZZ_API_KEY = process.env.DIGIFLAZZ_API_KEY || '';

if (!DIGIFLAZZ_USERNAME || !DIGIFLAZZ_API_KEY) {
  console.warn('⚠️ DIGIFLAZZ_USERNAME or DIGIFLAZZ_API_KEY is not set in environment variables.');
}

export const getDigiflazzProducts = async () => {
  console.log('--- Digiflazz Debug ---');
  console.log('Username:', DIGIFLAZZ_USERNAME);
  
  if (!DIGIFLAZZ_USERNAME || !DIGIFLAZZ_API_KEY) {
    console.error('Digiflazz credentials missing');
    return [];
  }
  
  const sign = CryptoJS.MD5(DIGIFLAZZ_USERNAME + DIGIFLAZZ_API_KEY + 'pricelist').toString();
  console.log('Sign:', sign);
  
  try {
    const response = await axios.post('https://api.digiflazz.com/v1/price-list', {
      cmd: 'prepaid',
      username: DIGIFLAZZ_USERNAME,
      sign: sign
    });
    
    console.log('Digiflazz Response:', JSON.stringify(response.data, null, 2));

    if (response.data && Array.isArray(response.data.data)) {
      // Mapping and filtering as requested
      const products = response.data.data
        .filter((p: any) => p.category === 'Games')
        .map((p: any) => ({
          id: p.buyer_sku_code,
          name: p.product_name,
          price: p.price,
          category: p.category,
          brand: p.brand,
          seller_name: p.seller_name
        }));
      
      if (products.length === 0) {
        console.warn('Produk tidak tersedia (Games category empty)');
      }
      return products;
    }
    
    console.error('Digiflazz API error or empty data:', response.data);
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
