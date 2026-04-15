import axios from 'axios';

const FONNTE_API_KEY = process.env.FONNTE_API_KEY || '';

if (!FONNTE_API_KEY) {
  console.warn('⚠️ FONNTE_API_KEY is not set in environment variables.');
}

export const sendOTP = async (target: string, otp: string) => {
  if (!FONNTE_API_KEY) {
    console.error('Fonnte API Key missing. Cannot send OTP.');
    return { success: false, message: 'API Key missing' };
  }
  
  try {
    const response = await axios.post('https://api.fonnte.com/send', {
      target: target,
      message: `Kode OTP Anda adalah: ${otp}. Jangan berikan kode ini kepada siapapun.`,
    }, {
      headers: {
        'Authorization': FONNTE_API_KEY
      }
    });
    return response.data;
  } catch (error) {
    console.error('Fonnte Send Error:', error);
    return null;
  }
};
