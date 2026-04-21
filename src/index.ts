/* ------------------------------------------------------------------ */
/*  @xpad/sdk — main entry point                                      */
/* ------------------------------------------------------------------ */

export { XpadClient } from './client';

export {
  XpadClientOptions,
  QuoteParams,
  QuoteResult,
  TokenInfo,
  PriceInfo,
  BuildTxParams,
  ExecuteTradeParams,
  TradeResult,
  TxData,
  GetTokensParams,
  GetTokensResult,
  XpadApiError,
} from './types';

export {
  FACTORY_ADDRESS,
  UNISWAP_V2_ROUTER,
  WETH,
  DEFAULT_API_URL,
  DEFAULT_RPC_URL,
  FACTORY_ABI,
  UNISWAP_V2_ROUTER_ABI,
  ERC20_ABI,
} from './constants';

export {
  truncateAddress,
  formatNumber,
  ethToWei,
  weiToEth,
  isValidAddress,
} from './utils';
