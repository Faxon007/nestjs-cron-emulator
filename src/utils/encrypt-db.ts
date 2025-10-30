import { CryptoUtil } from './crypto.util';

const conn = '!nbvIyUyBA#V73';
const conn2 = 'oracle://CLARO-OYM-RPA:!nbvIyUyBA#V73@pentcloud-oracle-dev-instance.czxks7rzlafy.us-east-1.rds.amazonaws.com:1521/ORCL';
const encrypted = CryptoUtil.encrypt(conn);

console.log('🔒 Encriptado:', encrypted);
console.log('🔓 Desencriptado:', CryptoUtil.decrypt(encrypted));
