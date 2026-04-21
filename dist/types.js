"use strict";
/* ------------------------------------------------------------------ */
/*  xpad SDK — TypeScript interfaces                                  */
/* ------------------------------------------------------------------ */
Object.defineProperty(exports, "__esModule", { value: true });
exports.XpadApiError = void 0;
/* -----------------------  API Error  ----------------------------- */
class XpadApiError extends Error {
    constructor(message, status, body) {
        super(message);
        this.name = 'XpadApiError';
        this.status = status;
        this.body = body;
    }
}
exports.XpadApiError = XpadApiError;
//# sourceMappingURL=types.js.map