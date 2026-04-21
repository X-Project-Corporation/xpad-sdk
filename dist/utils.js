"use strict";
/* ------------------------------------------------------------------ */
/*  xpad SDK — Utility helpers                                        */
/* ------------------------------------------------------------------ */
Object.defineProperty(exports, "__esModule", { value: true });
exports.truncateAddress = truncateAddress;
exports.formatNumber = formatNumber;
exports.ethToWei = ethToWei;
exports.weiToEth = weiToEth;
exports.isValidAddress = isValidAddress;
exports.buildQueryString = buildQueryString;
exports.apiFetch = apiFetch;
const types_1 = require("./types");
/**
 * Truncate an Ethereum address for display: 0x1234...abcd
 */
function truncateAddress(address, start = 6, end = 4) {
    if (address.length <= start + end + 2)
        return address;
    return `${address.slice(0, start)}...${address.slice(-end)}`;
}
/**
 * Format a large number with commas: 4571831.23 -> "4,571,831.23"
 */
function formatNumber(value, maxDecimals = 6) {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num))
        return '0';
    const parts = num.toFixed(maxDecimals).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    // Trim trailing zeros after decimal
    if (parts[1]) {
        parts[1] = parts[1].replace(/0+$/, '');
        if (parts[1] === '')
            return parts[0];
    }
    return parts.join('.');
}
/**
 * Convert ETH string to wei (as bigint-safe string).
 * Example: "0.1" -> "100000000000000000"
 */
function ethToWei(eth) {
    const parts = eth.split('.');
    const whole = parts[0] || '0';
    let frac = (parts[1] || '').padEnd(18, '0').slice(0, 18);
    // Remove leading zeros for BigInt parsing, but keep the number correct
    const weiStr = whole + frac;
    // Strip leading zeros
    return weiStr.replace(/^0+/, '') || '0';
}
/**
 * Convert wei string to ETH.
 * Example: "100000000000000000" -> "0.1"
 */
function weiToEth(wei) {
    const padded = wei.padStart(19, '0');
    const whole = padded.slice(0, padded.length - 18) || '0';
    let frac = padded.slice(padded.length - 18);
    frac = frac.replace(/0+$/, '');
    if (frac === '')
        return whole;
    return `${whole}.${frac}`;
}
/**
 * Validate an Ethereum address (basic format check).
 */
function isValidAddress(address) {
    return /^0x[0-9a-fA-F]{40}$/.test(address);
}
/**
 * Build a query string from an object, skipping undefined values.
 */
function buildQueryString(params) {
    const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null);
    if (entries.length === 0)
        return '';
    const qs = entries
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&');
    return `?${qs}`;
}
/**
 * Generic fetch wrapper that throws XpadApiError on non-2xx responses.
 */
async function apiFetch(url, init) {
    const res = await fetch(url, init);
    const body = await res.json().catch(() => null);
    if (!res.ok) {
        const msg = (body && typeof body === 'object' && 'message' in body
            ? body.message
            : null) ?? `API request failed with status ${res.status}`;
        throw new types_1.XpadApiError(msg, res.status, body);
    }
    return body;
}
//# sourceMappingURL=utils.js.map