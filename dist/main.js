"use strict";
// src/main.ts
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common"); // Importamos el Logger nativo
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        // Es crucial mantener bufferLogs para que Nest almacene los logs de inicio
        bufferLogs: true,
    });
    // 🛑 SOLUCIÓN: Usamos el Logger nativo de NestJS. 
    // Esto garantiza que los logs del SchedulerService (this.logger.log) 
    // se impriman en la consola inmediatamente al iniciar.
    app.useLogger(new common_1.Logger());
    // El SchedulerService se inicia por sí mismo (onModuleInit)
    // Asumiendo que tu puerto es 3000
    await app.listen(3000, async () => {
        // Este log de consola es la prueba final de que el proceso está escuchando.
        console.log(`Application is running on: ${await app.getUrl()}`);
    });
}
bootstrap();
//# sourceMappingURL=main.js.map