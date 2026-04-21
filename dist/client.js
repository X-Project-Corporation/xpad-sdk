"use strict";
/* ------------------------------------------------------------------ */
/*  xpad SDK — XpadClient                                             */
/* ------------------------------------------------------------------ */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.XpadClient = void 0;
const constants_1 = require("./constants");
const types_1 = require("./types");
const utils_1 = require("./utils");
class XpadClient {
    constructor(options = {}) {
        this.apiUrl = (options.apiUrl ?? constants_1.DEFAULT_API_URL).replace(/\/+$/, '');
        this.rpcUrl = options.rpcUrl ?? constants_1.DEFAULT_RPC_URL;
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
    async getQuote(params) {
        this.assertAddress(params.tokenAddress);
        const qs = (0, utils_1.buildQueryString)({
            token: params.tokenAddress,
            side: params.side,
            amount: params.amount,
            slippage: params.slippage,
        });
        return (0, utils_1.apiFetch)(`${this.apiUrl}/trade/quote${qs}`);
    }
    /* ----------------------------------------------------------------
     *  Token info
     * -------------------------------------------------------------- */
    /**
     * Fetch detailed information about a single token.
     */
    async getToken(tokenAddress) {
        this.assertAddress(tokenAddress);
        return (0, utils_1.apiFetch)(`${this.apiUrl}/tokens/contract/${tokenAddress}`);
    }
    /**
     * Get the current price of a token.
     */
    async getPrice(tokenAddress) {
        this.assertAddress(tokenAddress);
        const qs = (0, utils_1.buildQueryString)({ token: tokenAddress });
        return (0, utils_1.apiFetch)(`${this.apiUrl}/trade/price${qs}`);
    }
    /**
     * List tokens with optional filtering and sorting.
     */
    async getTokens(params = {}) {
        const qs = (0, utils_1.buildQueryString)({
            limit: params.limit,
            offset: params.offset,
            sort: params.sort,
            graduated: params.graduated,
            search: params.search,
        });
        return (0, utils_1.apiFetch)(`${this.apiUrl}/tokens${qs}`);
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
    async buildBuyTx(params) {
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
    async buildSellTx(params) {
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
    async executeBuy(params) {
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
    async executeSell(params) {
        const from = await params.signer.getAddress();
        // Ensure the factory has token approval for the sell amount
        await this.ensureApproval(params.signer, params.tokenAddress, from, params.amount);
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
    async sendTx(signer, txData) {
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
    async ensureApproval(signer, tokenAddress, owner, amount) {
        // Dynamically import ethers so the SDK doesn't hard-depend on it
        let ethers;
        try {
            ethers = await Promise.resolve().then(() => __importStar(require('ethers')));
        }
        catch {
            throw new Error('ethers v6 is required for executeBuy/executeSell. Install it: npm install ethers');
        }
        const token = new ethers.Contract(tokenAddress, constants_1.ERC20_ABI, signer);
        const decimals = await token.decimals();
        const amountWei = ethers.parseUnits(amount, decimals);
        const currentAllowance = await token.allowance(owner, constants_1.FACTORY_ADDRESS);
        if (currentAllowance < amountWei) {
            const approveTx = await token.approve(constants_1.FACTORY_ADDRESS, ethers.MaxUint256);
            await approveTx.wait();
        }
    }
    /** Throw if the string is not a valid Ethereum address. */
    assertAddress(address) {
        if (!(0, utils_1.isValidAddress)(address)) {
            throw new types_1.XpadApiError(`Invalid Ethereum address: ${address}`, 400, null);
        }
    }
}
exports.XpadClient = XpadClient;
//# sourceMappingURL=client.js.map