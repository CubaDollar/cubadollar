
module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.COINGECKO_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "CoinGecko API key is not configured."
    });
  }

  const ids = "bitcoin,ethereum,dogecoin,solana,tether,litecoin";

  const url = new URL(
    "https://api.coingecko.com/api/v3/simple/price"
  );

  url.searchParams.set("ids", ids);
  url.searchParams.set("vs_currencies", "usd");

  try {
    const response = await fetch(url.toString(), {
      headers: {
        "accept": "application/json",
        "x-cg-demo-api-key": apiKey
      }
    });

    if (!response.ok) {
      return res.status(502).json({
        error: "CoinGecko price request failed."
      });
    }

    const prices = await response.json();

    res.setHeader(
      "Cache-Control",
      "s-maxage=60, stale-while-revalidate=300"
    );

    return res.status(200).json({
      ...prices,
      updatedAt: new Date().toISOString(),
      source: "CoinGecko"
    });

  } catch (error) {
    return res.status(502).json({
      error: "Unable to retrieve cryptocurrency prices."
    });
  }
};

