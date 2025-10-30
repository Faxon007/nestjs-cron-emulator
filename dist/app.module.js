"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
// src/app.module.ts
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const config_service_1 = require("./config/config.service");
const executions_entity_1 = require("./executions/executions.entity");
const config_module_1 = require("./config/config.module");
const scheduler_service_1 = require("./jobs/scheduler.service");
const execution_log_entity_1 = require("./scheduler/execution-log.entity");
const crypto_util_1 = require("./utils/crypto.util");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_module_1.ConfigModule, // 👈 ConfigService disponible para inyección
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_module_1.ConfigModule],
                inject: [config_service_1.ConfigService],
                useFactory: (configService) => {
                    // Desencriptar host, user y password
                    const username = crypto_util_1.CryptoUtil.decrypt(configService.get('database').username);
                    const password = crypto_util_1.CryptoUtil.decrypt(configService.get('database').password);
                    return {
                        type: 'oracle',
                        host: configService.get('database').host,
                        port: configService.get('database').port,
                        username,
                        password,
                        sid: configService.get('database').sid,
                        schema: configService.get('database').schema,
                        entities: [executions_entity_1.Execution, execution_log_entity_1.ExecutionLog],
                        synchronize: false,
                    };
                },
            }),
            typeorm_1.TypeOrmModule.forFeature([executions_entity_1.Execution, execution_log_entity_1.ExecutionLog]),
        ],
        providers: [scheduler_service_1.SchedulerService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map