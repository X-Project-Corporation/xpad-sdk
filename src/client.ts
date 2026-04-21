/* ------------------------------------------------------------------ */
/*  xpad SDK — XpadClient                                             */
/* ------------------------------------------------------------------ */

import {
  DEFAULT_API_URL,
  DEFAULT_RPC_URL,
  FACTORY_ADDRESS,
  FACTORY_ABI,
  ERC20_ABI,
} from './constants';
import {
  XpadClientOptions,
  QuoteParams,
  QuoteResult,
  TokenInfo,
  PriceInfo,
  BuildTxParams,
  ExecuteTradeParams,
  TradeResult,
  GetTokensParams,
  GetTokensResult,
  TxData,
  XpadApiError,
} from './types';
import { apiFetch, buildQueryString, isValidAddress } from './utils';

export class XpadClient {
  private readonly apiUrl: string;
  private readonly rpcUrl: string;

  constructor(options: XpadClientOptions = {}) {
    this.apiUrl = (options.apiUrl ?? DEFAULT_API_URL).replace(/\/+$/, '');
    this.rpcUrl = options.rpcUrl ?? DEFAULT_RPC_URL;
  }

  /* ----------------------------------------------------------------
   *  Quote
   * -------------------------------------------------------------- */

  /**
   * Get a price quote for buying or selling a token.
   *
   * ```ts
   * const quote = await xpad.getQuote({
   *   tokenAddress: '0xc3f4...',
   *   side: 'buy',
   *   amount: '0.1',
   *   slippage: 5,
   * });
   * ```
   */
  async getQuote(params: QuoteParams): Promise<QuoteResult> {
    this.assertAddress(params.tokenAddress);

    const qs = buildQueryString({
      token: params.tokenAddress,
      side: params.side,
      amount: params.amount,
      slippage: params.slippage,
    });

    return apiFetch<QuoteResult>(`${this.apiUrl}/trade/quote${qs}`);
  }

  /* ----------------------------------------------------------------
   *  Token info
   * -------------------------------------------------------------- */

  /**
   * Fetch detailed information about a single token.
   */
  async getToken(tokenAddress: string): Promise<TokenInfo> {
    this.assertAddress(tokenAddress);
    return apiFetch<TokenInfo>(
      `${this.apiUrl}/tokens/contract/${tokenAddress}`,
    );
  }

  /**
   * Get the current price of a token.
   */
  async getPrice(tokenAddress: string): Promise<PriceInfo> {
    this.assertAddress(tokenAddress);
    const qs = buildQueryString({ token: tokenAddress });
    return apiFetch<PriceInfo>(`${this.apiUrl}/trade/price${qs}`);
  }

  /**
   * List tokens with optional filtering and sorting.
   */
  async getTokens(params: GetTokensParams = {}): Promise<GetTokensResult> {
    const qs = buildQueryString({
      limit: params.limit,
      offset: params.offset,
      sort: params.sort,
      graduated: params.graduated,
      search: params.search,
    });
    return apiFetch<GetTokensResult>(`${this.apiUrl}/tokens${qs}`);
  }

  /* ----------------------------------------------------------------
   *  Build transactions (no signer required)
   * -------------------------------------------------------------- */

  /**
   * Build a buy transaction. Returns raw tx data you can sign yourself.
   *
   * ```ts
   * const tx = await xpad.buildBuyTx({
   *   tokenAddress: '0xc3f4...',
   *   amount: '0.1',
   *   slippage: 5,
   *   from: '0xYourWallet...',
   * });
   * // tx = { to, data, value, gasLimit }
   * ```
   */
  async buildBuyTx(params: BuildTxParams): Promise<TxData> {
    this.assertAddress(params.tokenAddress);
    this.assertAddress(params.from);

    const quote = await this.getQuote({
      tokenAddress: params.tokenAddress,
      side: 'buy',
      amount: params.amount,
      slippage: params.slippage,
    });

    return quote.txData;
  }

  /**
   * Build a sell transaction. Returns raw tx data you can sign yourself.
   */
  async buildSellTx(params: BuildTxParams): Promise<TxData> {
    this.assertAddress(params.tokenAddress);
    this.assertAddress(params.from);

    const quote = await this.getQuote({
      tokenAddress: params.tokenAddress,
      side: 'sell',
      amount: params.amount,
      slippage: params.slippage,
    });

    return quote.txData;
  }

  /* ----------------------------------------------------------------
   *  Execute trades (requires ethers signer)
   * -------------------------------------------------------------- */

  /**
   * Execute a buy: fetches a quote, signs with the provided signer,
   * and broadcasts the transaction.
   *
   * Requires `ethers` v6 as a peer dependency.
   *
   * ```ts
   * const result = await xpad.executeBuy({
   *   tokenAddress: '0xc3f4...',
   *   amount: '0.1',
   *   slippage: 5,
   *   signer: wallet,
   * });
   * console.log(result.txHash);
   * ```
   */
  async executeBuy(params: ExecuteTradeParams): Promise<TradeResult> {
    const from = await params.signer.getAddress();
    const txData = await this.buildBuyTx({
      tokenAddress: params.tokenAddress,
      amount: params.amount,
      slippage: params.slippage,
      from,
    });

    return this.sendTx(params.signer, txData);
  }

  /**
   * Execute a sell: fetches a quote, approves the token spend if needed,
   * signs with the provided signer, and broadcasts the transaction.
   *
   * Requires `ethers` v6 as a peer dependency.
   */
  async executeSell(params: ExecuteTradeParams): Promise<TradeResult> {
    const from = await params.signer.getAddress();

    // Ensure the factory has token approval for the sell amount
    await this.ensureApproval(
      params.signer,
      params.tokenAddress,
      from,
      params.amount,
    );

    const txData = await this.buildSellTx({
      tokenAddress: params.tokenAddress,
      amount: params.amount,
      slippage: params.slippage,
      from,
    });

    return this.sendTx(params.signer, txData);
  }

  /* ----------------------------------------------------------------
   *  Private helpers
   * -------------------------------------------------------------- */

  /** Send a prepared transaction via an ethers Signer. */
  private async sendTx(signer: any, txData: TxData): Promise<TradeResult> {
    const tx = await signer.sendTransaction({
      to: txData.to,
      data: txData.data,
      value: txData.value,
      gasLimit: txData.gasLimit,
    });

    const receipt = await tx.wait();

    return {
      txHash: receipt.hash,
      status: receipt.status === 1 ? 'confirmed' : 'pending',
    };
  }

  /**
   * Ensure the Factory contract has enough ERC-20 allowance for a sell.
   * If the current allowance is insufficient, sends an approval tx first.
   */
  private async ensureApproval(
    signer: any,
    tokenAddress: string,
    owner: string,
    amount: string,
  ): Promise<void> {
    // Dynamically import ethers so the SDK doesn't hard-depend on it
    let ethers: any;
    try {
      ethers = await import('ethers');
    } catch {
      throw new Error(
        'ethers v6 is required for executeBuy/executeSell. Install it: npm install ethers',
      );
    }

    const token = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
    const decimals: number = await token.decimals();
    const amountWei = ethers.parseUnits(amount, decimals);
    const currentAllowance: bigint = await token.allowance(
      owner,
      FACTORY_ADDRESS,
    );

    if (currentAllowance < amountWei) {
      const approveTx = await token.approve(
        FACTORY_ADDRESS,
        ethers.MaxUint256,
      );
      await approveTx.wait();
    }
  }

  /** Throw if the string is not a valid Ethereum address. */
  private assertAddress(address: string): void {
    if (!isValidAddress(address)) {
      throw new XpadApiError(
        `Invalid Ethereum address: ${address}`,
        400,
        null,
      );
    }
  }
}
