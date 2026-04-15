import crypto from "crypto";

export async function getPriceList() {
      const username = process.env.DIGIFLAZZ_USERNAME;
        const apiKey = process.env.DIGIFLAZZ_API_KEY;

          if (!username || !apiKey) {
                console.log("DIGIFLAZZ ENV NOT SET");
                    return [];
          }

            const sign = crypto
                .createHash("md5")
                    .update(username + apiKey + "pricelist")
                        .digest("hex");

                          const res = await fetch("https://api.digiflazz.com/v1/price-list", {
                                method: "POST",
                                    headers: {
                                              "Content-Type": "application/json",
                                    },
                                        body: JSON.stringify({
                                                  cmd: "prepaid",
                                                        username,
                                                              sign,
                                        }),
                          });

                            const data = await res.json();

                              if (!data || !data.data) {
                                    console.log("DIGIFLAZZ ERROR:", data);
                                        return [];
                              }

                                return data.data;
}

<<<<<<< HEAD
export const getDigiflazzProducts = getPriceList;
=======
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
>>>>>>> 0c01aa94dff4b488725d38978db00aa7aef809d9

export const checkNickname = async (game: string, customer_no: string) => {
  const username = process.env.DIGIFLAZZ_USERNAME;
  const apiKey = process.env.DIGIFLAZZ_API_KEY;

  if (!username || !apiKey) {
    console.log("DIGIFLAZZ ENV NOT SET");
    return null;
  }

  const sign = crypto
    .createHash("md5")
    .update(username + apiKey + "pricelist")
    .digest("hex");

  try {
    const res = await fetch("https://api.digiflazz.com/v1/transaction", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        commands: "pln-subscribe",
        customer_no: customer_no,
        username,
        sign,
      }),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error('Check Nickname Error:', error);
    return null;
  }
};

export const createDigiflazzOrder = async (ref_id: string, sku: string, customer_no: string) => {
  const username = process.env.DIGIFLAZZ_USERNAME;
  const apiKey = process.env.DIGIFLAZZ_API_KEY;

  if (!username || !apiKey) {
    console.log("DIGIFLAZZ ENV NOT SET");
    return null;
  }

  const sign = crypto
    .createHash("md5")
    .update(username + apiKey + ref_id)
    .digest("hex");

  try {
    const res = await fetch("https://api.digiflazz.com/v1/transaction", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        buyer_sku_code: sku,
        customer_no: customer_no,
        ref_id: ref_id,
        sign: sign
      }),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error('Digiflazz Transaction Error:', error);
    return null;
  }
};
