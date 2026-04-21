import { XpadClientOptions, QuoteParams, QuoteResult, TokenInfo, PriceInfo, BuildTxParams, ExecuteTradeParams, TradeResult, GetTokensParams, GetTokensResult, TxData } from './types';
export declare class XpadClient {
    private readonly apiUrl;
    private readonly rpcUrl;
    constructor(options?: XpadClientOptions);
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
    getQuote(params: QuoteParams): Promise<QuoteResult>;
    /**
     * Fetch detailed information about a single token.
     */
    getToken(tokenAddress: string): Promise<TokenInfo>;
    /**
     * Get the current price of a token.
     */
    getPrice(tokenAddress: string): Promise<PriceInfo>;
    /**
     * List tokens with optional filtering and sorting.
     */
    getTokens(params?: GetTokensParams): Promise<GetTokensResult>;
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
    buildBuyTx(params: BuildTxParams): Promise<TxData>;
    /**
     * Build a sell transaction. Returns raw tx data you can sign yourself.
     */
    buildSellTx(params: BuildTxParams): Promise<TxData>;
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
    executeBuy(params: ExecuteTradeParams): Promise<TradeResult>;
    /**
     * Execute a sell: fetches a quote, approves the token spend if needed,
     * signs with the provided signer, and broadcasts the transaction.
     *
     * Requires `ethers` v6 as a peer dependency.
     */
    executeSell(params: ExecuteTradeParams): Promise<TradeResult>;
    /** Send a prepared transaction via an ethers Signer. */
    private sendTx;
    /**
     * Ensure the Factory contract has enough ERC-20 allowance for a sell.
     * If the current allowance is insufficient, sends an approval tx first.
     */
    private ensureApproval;
    /** Throw if the string is not a valid Ethereum address. */
    private assertAddress;
}
//# sourceMappingURL=client.d.ts.map