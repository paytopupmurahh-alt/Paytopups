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

export const getDigiflazzProducts = getPriceList;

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
