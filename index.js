const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ✅ CORS - sabhi requests allow karo
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  next();
});

// ─────────────────────────────────────────
// 🏠 Root - API Info
// ─────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    name: "Crypto Price Checker API",
    version: "1.0.0",
    description: "Real-time crypto prices powered by CoinGecko",
    endpoints: {
      single_price: "GET /price/:coin  →  e.g. /price/bitcoin",
      multiple_prices: "GET /prices?coins=bitcoin,ethereum,solana",
      top_coins: "GET /top?limit=10",
      search: "GET /search?q=doge",
    },
    supported_currencies: "USD (default)",
    example: "/price/bitcoin",
  });
});

// ─────────────────────────────────────────
// 💰 Single Coin Price
// GET /price/bitcoin
// ─────────────────────────────────────────
app.get("/price/:coin", async (req, res) => {
  try {
    const coin = req.params.coin.toLowerCase();
    const vs = req.query.vs_currency || "usd";

    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coin}&vs_currencies=${vs}&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data[coin]) {
      return res.status(404).json({
        error: "Coin not found",
        message: `'${coin}' nahi mila. Sahi naam use karo jaise: bitcoin, ethereum, solana`,
        hint: "Use /search?q=yourCoin to find correct ID",
      });
    }

    const coinData = data[coin];
    res.json({
      coin: coin,
      currency: vs.toUpperCase(),
      price: coinData[vs],
      market_cap: coinData[`${vs}_market_cap`],
      volume_24h: coinData[`${vs}_24h_vol`],
      change_24h: `${coinData[`${vs}_24h_change`]?.toFixed(2)}%`,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// ─────────────────────────────────────────
// 💹 Multiple Coins at Once
// GET /prices?coins=bitcoin,ethereum,solana
// ─────────────────────────────────────────
app.get("/prices", async (req, res) => {
  try {
    const coins = req.query.coins;
    const vs = req.query.vs_currency || "usd";

    if (!coins) {
      return res.status(400).json({
        error: "Missing parameter",
        message: "?coins=bitcoin,ethereum,solana use karo",
      });
    }

    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coins}&vs_currencies=${vs}&include_24hr_change=true&include_market_cap=true`;
    const response = await fetch(url);
    const data = await response.json();

    const result = {};
    Object.keys(data).forEach((coin) => {
      result[coin] = {
        price: data[coin][vs],
        market_cap: data[coin][`${vs}_market_cap`],
        change_24h: `${data[coin][`${vs}_24h_change`]?.toFixed(2)}%`,
      };
    });

    res.json({
      currency: vs.toUpperCase(),
      coins: result,
      count: Object.keys(result).length,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// ─────────────────────────────────────────
// 🏆 Top Coins by Market Cap
// GET /top?limit=10
// ─────────────────────────────────────────
app.get("/top", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const vs = req.query.vs_currency || "usd";

    const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${vs}&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false`;
    const response = await fetch(url);
    const data = await response.json();

    const result = data.map((coin, i) => ({
      rank: i + 1,
      name: coin.name,
      symbol: coin.symbol.toUpperCase(),
      price: coin.current_price,
      market_cap: coin.market_cap,
      change_24h: `${coin.price_change_percentage_24h?.toFixed(2)}%`,
      ath: coin.ath,
    }));

    res.json({
      currency: vs.toUpperCase(),
      top_coins: result,
      count: result.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// ─────────────────────────────────────────
// 🔍 Search Coin by Name
// GET /search?q=doge
// ─────────────────────────────────────────
app.get("/search", async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ error: "?q=coinname parameter required" });
    }

    const url = `https://api.coingecko.com/api/v3/search?query=${query}`;
    const response = await fetch(url);
    const data = await response.json();

    const results = data.coins.slice(0, 5).map((c) => ({
      id: c.id,
      name: c.name,
      symbol: c.symbol,
      use_this_id: c.id,
    }));

    res.json({
      query: query,
      results: results,
      tip: "Use 'id' value in /price/:coin endpoint",
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// ─────────────────────────────────────────
// 404 Handler
// ─────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    available_routes: ["/", "/price/:coin", "/prices", "/top", "/search"],
  });
});

app.listen(PORT, () => {
  console.log(`✅ Crypto Price API running on port ${PORT}`);
});
