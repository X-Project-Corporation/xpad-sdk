/* ------------------------------------------------------------------ */
/*  xpad SDK — TypeScript interfaces                                  */
/* ------------------------------------------------------------------ */

/** Options passed to the XpadClient constructor. */
export interface XpadClientOptions {
  /** Base URL for the xpad Quote API. Default: https://api.xpad.fun/api/v1 */
  apiUrl?: string;
  /** Ethereum JSON-RPC URL. Default: https://eth.llamarpc.com */
  rpcUrl?: string;
}

/* --------------------------  Quote  ------------------------------ */

export interface QuoteParams {
  /** Token contract address. */
  tokenAddress: string;
  /** Trade direction. */
  side: 'buy' | 'sell';
  /** Amount in human-readable units (ETH for buys, tokens for sells). */
  amount: string;
  /** Slippage tolerance in percent (e.g. 5 = 5%). */
  slippage: number;
}

export interface QuoteResult {
  /** Estimated output amount (formatted with symbol). */
  estimatedOutput: string;
  /** Estimated output as a raw number string. */
  estimatedOutputRaw: string;
  /** Price impact as a formatted string (e.g. "0.3%"). */
  priceImpact: string;
  /** Ready-to-sign transaction data. */
  txData: TxData;
  /** Current token price in ETH. */
  priceEth: string;
  /** Current token price in USD. */
  priceUsd: string;
}

/* --------------------------  Token  ------------------------------ */

export interface TokenInfo {
  /** Token contract address. */
  address: string;
  /** Token name. */
  name: string;
  /** Token ticker symbol. */
  symbol: string;
  /** Decimals (usually 18). */
  decimals: number;
  /** Current price in USD. */
  priceUsd: string;
  /** Current price in ETH. */
  priceEth: string;
  /** Market cap in USD. */
  marketCapUsd: string;
  /** 24h trading volume in USD. */
  volume24hUsd: string;
  /** Whether the token has graduated from the bonding curve. */
  graduated: boolean;
  /** Token creator address. */
  creator: string;
  /** Logo image URL (if available). */
  imageUrl?: string;
  /** Token description (if set by creator). */
  description?: string;
  /** Creation timestamp (ISO 8601). */
  createdAt: string;
}

/* --------------------------  Price  ------------------------------ */

export interface PriceInfo {
  /** Token address. */
  address: string;
  /** Price in USD. */
  priceUsd: string;
  /** Price in ETH. */
  priceEth: string;
  /** 24-hour price change as a percentage string. */
  change24h: string;
}

/* --------------------------  Trade  ------------------------------ */

export interface BuildTxParams {
  /** Token contract address. */
  tokenAddress: string;
  /** Amount in human-readable units (ETH for buys, tokens for sells). */
  amount: string;
  /** Slippage tolerance in percent. */
  slippage: number;
  /** Sender address (the wallet that will sign). */
  from: string;
}

export interface ExecuteTradeParams {
  /** Token contract address. */
  tokenAddress: string;
  /** Amount in human-readable units (ETH for buys, tokens for sells). */
  amount: string;
  /** Slippage tolerance in percent. */
  slippage: number;
  /**
   * An ethers v6 Signer that will sign and broadcast the transaction.
   * We type it as `any` so ethers remains an optional peer dependency.
   */
  signer: any;
}

export interface TradeResult {
  /** On-chain transaction hash. */
  txHash: string;
  /** Status: "confirmed" once mined, "pending" immediately after broadcast. */
  status: 'pending' | 'confirmed';
}

/* --------------------------  Tx  --------------------------------- */

export interface TxData {
  /** Target contract address. */
  to: string;
  /** Encoded calldata. */
  data: string;
  /** ETH value to send (in wei, as hex string). */
  value: string;
  /** Estimated gas limit. */
  gasLimit: string;
}

/* -----------------------  Token List  ----------------------------- */

export interface GetTokensParams {
  /** Number of tokens to return. Default 20, max 100. */
  limit?: number;
  /** Pagination offset. */
  offset?: number;
  /** Sort field. */
  sort?: 'volume' | 'marketCap' | 'newest' | 'oldest';
  /** Filter by graduation status. */
  graduated?: boolean;
  /** Search by name or symbol. */
  search?: string;
}

export interface GetTokensResult {
  tokens: TokenInfo[];
  total: number;
}

/* -----------------------  API Error  ----------------------------- */

export class XpadApiError extends Error {
  public readonly status: number;
  public readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = 'XpadApiError';
    this.status = status;
    this.body = body;
  }
}
