"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_util_1 = require("./crypto.util");
const conn = '!nbvIyUyBA#V73';
const conn2 = 'oracle://CLARO-OYM-RPA:!nbvIyUyBA#V73@pentcloud-oracle-dev-instance.czxks7rzlafy.us-east-1.rds.amazonaws.com:1521/ORCL';
const encrypted = crypto_util_1.CryptoUtil.encrypt(conn);
console.log('🔒 Encriptado:', encrypted);
console.log('🔓 Desencriptado:', crypto_util_1.CryptoUtil.decrypt(encrypted));
//# sourceMappingURL=encrypt-db.js.map