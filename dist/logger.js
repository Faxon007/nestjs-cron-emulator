"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
// src/logger.ts (Modificación: Logger sin destino de archivo)
const pino_1 = __importDefault(require("pino"));
// Crea un logger sin destino de archivo/stream
const logger = (0, pino_1.default)({
    level: 'debug', // Capturamos todo
    timestamp: () => `,"time":"${new Date().toISOString()}"`,
    base: null,
});
exports.logger = logger;
//# sourceMappingURL=logger.js.map