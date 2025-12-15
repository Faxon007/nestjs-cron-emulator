"use strict";
// src/app.module.ts
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const config_service_1 = require("./config/config.service");
const executions_entity_1 = require("./executions/executions.entity");
const config_module_1 = require("./config/config.module");
const scheduler_service_1 = require("./jobs/scheduler.service");
const execution_log_entity_1 = require("./scheduler/execution-log.entity");
const rpa_log_entity_1 = require("./services/rpalogs/rpa-log.entity");
const crypto_util_1 = require("./utils/crypto.util");
// IMPORTS DEL SISTEMA DE LOGS
const rpa_logs_module_1 = require("./services/rpalogs/rpa-logs.module");
const rpa_log_interceptor_1 = require("./common/interceptors/rpa-log.interceptor");
const custom_logger_service_1 = require("./common/logger/custom-logger.service");
const logger_module_1 = require("./common/logger/logger.module");
const logs_accumulator_service_1 = require("./common/logs-accumulator/logs-accumulator.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_module_1.ConfigModule,
            // Configuración TypeORM (Asíncrona)
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_module_1.ConfigModule],
                inject: [config_service_1.ConfigService],
                useFactory: (configService) => {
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
                        entities: [executions_entity_1.Execution, execution_log_entity_1.ExecutionLog, rpa_log_entity_1.RpaLogEntity],
                        synchronize: false,
                    };
                },
            }),
            // Requerido para inyectar los repositorios en SchedulerService
            typeorm_1.TypeOrmModule.forFeature([executions_entity_1.Execution, execution_log_entity_1.ExecutionLog, rpa_log_entity_1.RpaLogEntity]),
            logger_module_1.LoggerModule,
            rpa_logs_module_1.RpaLogsModule,
        ],
        providers: [
            // Se mantienen los proveedores de logging para asegurar la visibilidad
            logs_accumulator_service_1.LogsAccumulatorService,
            scheduler_service_1.SchedulerService,
            custom_logger_service_1.CustomLogger,
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: rpa_log_interceptor_1.RpaLogInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map