# @xpad/sdk

TypeScript SDK for the [xpad.fun](https://xpad.fun) trading API. Buy and sell tokens in 3 lines of code.

## Installation

```bash
npm install @xpad/sdk
```

If you want to execute trades (sign and broadcast), also install ethers:

```bash
npm install @xpad/sdk ethers
```

## Quick Start

```typescript
import { XpadClient } from '@xpad/sdk';

const xpad = new XpadClient();

// Buy a token in 3 lines
const quote = await xpad.getQuote({
  tokenAddress: '0xc3f42ca0dcdfc9390a4ef881cb25116f5682def1',
  side: 'buy',
  amount: '0.1',
  slippage: 5,
});
console.log(quote.estimatedOutput); // "4,571,831.23 XCEO"
console.log(quote.priceImpact);     // "0.3%"
```

## Usage

### Initialize

```typescript
import { XpadClient } from '@xpad/sdk';

const xpad = new XpadClient({
  apiUrl: 'https://api.xpad.fun/api/v1',  // optional, this is the default
  rpcUrl: 'https://eth.llamarpc.com',       // optional
});
```

### Get Token Info

```typescript
const token = await xpad.getToken('0xc3f42ca0dcdfc9390a4ef881cb25116f5682def1');
console.log(token.name, token.priceUsd, token.graduated);
```

### Get Price

```typescript
const price = await xpad.getPrice('0xc3f42ca0dcdfc9390a4ef881cb25116f5682def1');
console.log(price.priceUsd, price.priceEth);
```

### List Tokens

```typescript
const { tokens, total } = await xpad.getTokens({
  limit: 20,
  sort: 'volume',
  graduated: false,
});
```

### Build Transaction (sign yourself)

```typescript
const txData = await xpad.buildBuyTx({
  tokenAddress: '0xc3f42ca0dcdfc9390a4ef881cb25116f5682def1',
  amount: '0.1',
  slippage: 5,
  from: '0xYourWalletAddress',
});
// txData = { to, data, value, gasLimit }
// Sign and send with your preferred library
```

### Execute Trade (with ethers signer)

```typescript
import { ethers } from 'ethers';

const provider = new ethers.JsonRpcProvider('https://eth.llamarpc.com');
const wallet = new ethers.Wallet('0xPRIVATE_KEY', provider);

const result = await xpad.executeBuy({
  tokenAddress: '0xc3f42ca0dcdfc9390a4ef881cb25116f5682def1',
  amount: '0.1',
  slippage: 5,
  signer: wallet,
});
console.log(result.txHash);
```

Selling works the same way. The SDK handles token approval automatically:

```typescript
const result = await xpad.executeSell({
  tokenAddress: '0xc3f42ca0dcdfc9390a4ef881cb25116f5682def1',
  amount: '1000000',
  slippage: 5,
  signer: wallet,
});
```

## API Reference

### `XpadClient`

#### Constructor

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiUrl` | `string` | `https://api.xpad.fun/api/v1` | Quote API base URL |
| `rpcUrl` | `string` | `https://eth.llamarpc.com` | Ethereum RPC URL |

#### Methods

| Method | Returns | Description |
|--------|---------|-------------|
| `getQuote(params)` | `QuoteResult` | Get a price quote with tx data |
| `getToken(address)` | `TokenInfo` | Fetch token details |
| `getPrice(address)` | `PriceInfo` | Get current token price |
| `getTokens(params?)` | `GetTokensResult` | List tokens with filters |
| `buildBuyTx(params)` | `TxData` | Build unsigned buy transaction |
| `buildSellTx(params)` | `TxData` | Build unsigned sell transaction |
| `executeBuy(params)` | `TradeResult` | Sign and broadcast a buy |
| `executeSell(params)` | `TradeResult` | Sign and broadcast a sell |

### Utility Exports

```typescript
import {
  truncateAddress,  // "0x1234...abcd"
  formatNumber,     // "4,571,831.23"
  ethToWei,         // "0.1" -> "100000000000000000"
  weiToEth,         // "100000000000000000" -> "0.1"
  isValidAddress,   // true/false
} from '@xpad/sdk';
```

### Constants

```typescript
import {
  FACTORY_ADDRESS,      // xpad bonding curve factory
  UNISWAP_V2_ROUTER,   // for graduated tokens
  WETH,                 // Wrapped ETH
  FACTORY_ABI,          // minimal factory ABI
  ERC20_ABI,            // minimal ERC-20 ABI
} from '@xpad/sdk';
```

## Contract Addresses

| Contract | Address |
|----------|---------|
| xpad Factory | `0x01Ea841f961aF744eD25E5D6F7cF791aebeaa3F8` |
| Uniswap V2 Router | `0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D` |
| WETH | `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2` |

## Rate Limits

The xpad Quote API has the following rate limits:

- **Quotes**: 30 requests/minute per IP
- **Token info**: 60 requests/minute per IP
- **Token list**: 30 requests/minute per IP

If you exceed the limit, the API returns HTTP 429. The SDK throws an `XpadApiError` with `status: 429`.

## Error Handling

```typescript
import { XpadApiError } from '@xpad/sdk';

try {
  const quote = await xpad.getQuote({ ... });
} catch (err) {
  if (err instanceof XpadApiError) {
    console.log(err.status);  // HTTP status code
    console.log(err.message); // Human-readable message
  }
}
```

## Links

- Website: [xpad.fun](https://xpad.fun)
- Docs: [xpad.fun/developers](https://xpad.fun/developers)
- Telegram: [@xpad_fun](https://t.me/xpad_fun)

## License

MIT
