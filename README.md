# 🚀 Crypto Price Checker API

Real-time crypto prices powered by **CoinGecko** (Free, No API key needed!)

---

## 📡 Endpoints

| Endpoint | Description | Example |
|----------|-------------|---------|
| `GET /` | API info | `/` |
| `GET /price/:coin` | Single coin price | `/price/bitcoin` |
| `GET /prices?coins=` | Multiple coins | `/prices?coins=bitcoin,ethereum` |
| `GET /top?limit=10` | Top coins by market cap | `/top?limit=5` |
| `GET /search?q=` | Search coin name | `/search?q=doge` |

---

## 🔧 Render.com pe Deploy Kaise Karein

### Step 1: GitHub pe Code Upload Karo
1. [github.com](https://github.com) par jao
2. New Repository banao → naam: `crypto-price-api`
3. Dono files upload karo: `index.js` aur `package.json`
4. "Commit changes" click karo

### Step 2: Render pe Deploy Karo
1. [render.com](https://render.com) par jao → Sign Up/Login
2. **"New +"** → **"Web Service"** click karo
3. Apna GitHub repo connect karo
4. Yeh settings rakho:
   - **Name:** crypto-price-api
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. **"Create Web Service"** click karo
6. 2-3 minute wait karo → tumhara URL ready!

### Step 3: 4AI par List Karo
- Render se milega URL jaise: `https://crypto-price-api.onrender.com`
- Yahi URL 4AI Marketplace mein paste karo!

---

## 🧪 Test Examples

```
/price/bitcoin
/price/ethereum?vs_currency=usd
/prices?coins=bitcoin,solana,dogecoin
/top?limit=5
/search?q=shiba
```
