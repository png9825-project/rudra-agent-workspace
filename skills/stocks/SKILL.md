---
name: stocks
description: Get stock prices, market data, financial info, and historical charts using yfinance. Use when the user asks about stock prices, tickers, market cap, dividends, earnings, financial statements, or stock history for any publicly traded company.
---

# Stock Data (yfinance)

Use `python3` with `yfinance` (already installed) for all stock/market queries.

## Quick Patterns

### Current price & info
```python
import yfinance as yf
t = yf.Ticker("AAPL")
h = t.history(period="1d")
price = h['Close'].iloc[-1]
info = t.info  # dict with shortName, marketCap, sector, industry, etc.
```

### Historical data
```python
# period: 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max
# interval: 1m, 2m, 5m, 15m, 30m, 60m, 90m, 1h, 1d, 5d, 1wk, 1mo, 3mo
h = t.history(period="1mo", interval="1d")
# columns: Open, High, Low, Close, Volume, Dividends, Stock Splits
```

### Multiple tickers
```python
import yfinance as yf
data = yf.download(["AAPL", "MSFT", "GOOGL"], period="1mo")
```

### Financials
```python
t.financials       # income statement
t.balance_sheet    # balance sheet
t.cashflow         # cash flow
t.earnings_dates   # upcoming/past earnings
t.dividends        # dividend history
t.recommendations  # analyst recommendations
```

### Key info fields
`shortName`, `currentPrice`, `marketCap`, `sector`, `industry`, `trailingPE`, `forwardPE`, `dividendYield`, `fiftyTwoWeekHigh`, `fiftyTwoWeekLow`, `volume`, `averageVolume`

## Notes
- For crypto use tickers like `BTC-USD`, `ETH-USD`
- For indices: `^GSPC` (S&P 500), `^DJI` (Dow), `^IXIC` (Nasdaq)
- Format large numbers (marketCap) as human-readable ($2.3T, $150B, etc.)
- Keep output concise — bullet points, not tables (for Telegram/WhatsApp)
