
export default async function handler(req, res) {
  try {
    const response = await fetch(
      "https://api.frankfurter.dev/v2/rates?base=USD"
    );

    if (!response.ok) {
      throw new Error("Frankfurter API request failed");
    }

    const rows = await response.json();

    const rates = {
      USD: { rate: 1, date: null }
    };

    for (const row of rows) {
      rates[row.quote] = {
        rate: row.rate,
        date: row.date
      };
    }

    res.setHeader(
      "Cache-Control",
      "s-maxage=1800, stale-while-revalidate=21600"
    );

    return res.status(200).json({
      base: "USD",
      rates,
      updatedAt: new Date().toISOString(),
      source: "Frankfurter"
    });
  } catch (error) {
    return res.status(500).json({
      error: "Unable to retrieve international rates"
    });
  }
}
