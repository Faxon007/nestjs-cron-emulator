// src/main.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common'; // Importamos el Logger nativo

async function bootstrap() {
  
  const app = await NestFactory.create(AppModule, {
    // Es crucial mantener bufferLogs para que Nest almacene los logs de inicio
    bufferLogs: true, 
  });
  
  // 🛑 SOLUCIÓN: Usamos el Logger nativo de NestJS. 
  // Esto garantiza que los logs del SchedulerService (this.logger.log) 
  // se impriman en la consola inmediatamente al iniciar.
  app.useLogger(new Logger());

  // El SchedulerService se inicia por sí mismo (onModuleInit)

  // Asumiendo que tu puerto es 3000
  await app.listen(3000, async () => {
    // Este log de consola es la prueba final de que el proceso está escuchando.
    console.log(`Application is running on: ${await app.getUrl()}`);
  });
}

bootstrap();