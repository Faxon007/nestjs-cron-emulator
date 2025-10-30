import * as fs from 'fs';

export class ConfigService {
  private config: any;

  constructor() {
    // Leer JSON plano sin desencriptar
    const data = fs.readFileSync('src/config/config.enc.json', 'utf8');
    this.config = JSON.parse(data);
  }

  get(key: string) {
    return this.config[key];
  }
}
