/**
 * Truncate an Ethereum address for display: 0x1234...abcd
 */
export declare function truncateAddress(address: string, start?: number, end?: number): string;
/**
 * Format a large number with commas: 4571831.23 -> "4,571,831.23"
 */
export declare function formatNumber(value: string | number, maxDecimals?: number): string;
/**
 * Convert ETH string to wei (as bigint-safe string).
 * Example: "0.1" -> "100000000000000000"
 */
export declare function ethToWei(eth: string): string;
/**
 * Convert wei string to ETH.
 * Example: "100000000000000000" -> "0.1"
 */
export declare function weiToEth(wei: string): string;
/**
 * Validate an Ethereum address (basic format check).
 */
export declare function isValidAddress(address: string): boolean;
/**
 * Build a query string from an object, skipping undefined values.
 */
export declare function buildQueryString(params: Record<string, unknown>): string;
/**
 * Generic fetch wrapper that throws XpadApiError on non-2xx responses.
 */
export declare function apiFetch<T>(url: string, init?: RequestInit): Promise<T>;
//# sourceMappingURL=utils.d.ts.map