"use strict";
/* ------------------------------------------------------------------ */
/*  xpad SDK — Constants, contract addresses and ABIs                 */
/* ------------------------------------------------------------------ */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ERC20_ABI = exports.UNISWAP_V2_ROUTER_ABI = exports.FACTORY_ABI = exports.WETH = exports.UNISWAP_V2_ROUTER = exports.FACTORY_ADDRESS = exports.DEFAULT_RPC_URL = exports.DEFAULT_API_URL = void 0;
/** Default xpad Quote API base URL. */
exports.DEFAULT_API_URL = 'https://api.xpad.fun/api/v1';
/** Default Ethereum JSON-RPC endpoint. */
exports.DEFAULT_RPC_URL = 'https://eth.llamarpc.com';
/* -----------------------  Addresses  ----------------------------- */
/** xpad bonding-curve factory contract. */
exports.FACTORY_ADDRESS = '0x01Ea841f961aF744eD25E5D6F7cF791aebeaa3F8';
/** Uniswap V2 Router 02 (used for graduated tokens). */
exports.UNISWAP_V2_ROUTER = '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D';
/** Wrapped Ether (WETH9). */
exports.WETH = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';
/* ---------------------------  ABIs  ------------------------------ */
/**
 * Minimal ABI for the xpad Factory contract.
 * Only includes the functions the SDK needs to call.
 */
exports.FACTORY_ABI = [
    // Buy tokens on the bonding curve
    'function buy(address token, uint256 minOut) payable returns (uint256 amountOut)',
    // Sell tokens back to the bonding curve
    'function sell(address token, uint256 amountIn, uint256 minOut) returns (uint256 ethOut)',
    // Read token info
    'function tokens(address token) view returns (address creator, uint256 supply, uint256 reserveETH, uint256 reserveToken, bool graduated, uint256 creationFee)',
];
/**
 * Minimal ABI for the Uniswap V2 Router 02.
 * Used for tokens that have graduated from the bonding curve.
 */
exports.UNISWAP_V2_ROUTER_ABI = [
    'function swapExactETHForTokens(uint256 amountOutMin, address[] path, address to, uint256 deadline) payable returns (uint256[] amounts)',
    'function swapExactTokensForETH(uint256 amountIn, uint256 amountOutMin, address[] path, address to, uint256 deadline) returns (uint256[] amounts)',
    'function getAmountsOut(uint256 amountIn, address[] path) view returns (uint256[] amounts)',
];
/** Minimal ERC-20 ABI for token approvals and balance checks. */
exports.ERC20_ABI = [
    'function approve(address spender, uint256 amount) returns (bool)',
    'function allowance(address owner, address spender) view returns (uint256)',
    'function balanceOf(address account) view returns (uint256)',
    'function decimals() view returns (uint8)',
    'function symbol() view returns (string)',
    'function name() view returns (string)',
];
//# sourceMappingURL=constants.js.map