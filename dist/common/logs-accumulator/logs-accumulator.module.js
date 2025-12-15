"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogsAccumulatorModule = void 0;
const common_1 = require("@nestjs/common");
const logs_accumulator_service_1 = require("./logs-accumulator.service"); // Asegúrate que esta ruta sea correcta
let LogsAccumulatorModule = class LogsAccumulatorModule {
};
exports.LogsAccumulatorModule = LogsAccumulatorModule;
exports.LogsAccumulatorModule = LogsAccumulatorModule = __decorate([
    (0, common_1.Module)({
        // Solo necesitamos el servicio dentro de 'providers'
        providers: [logs_accumulator_service_1.LogsAccumulatorService],
        // 💡 CLAVE: Exportamos el servicio para que otros módulos (como LoggerModule) puedan usarlo
        exports: [logs_accumulator_service_1.LogsAccumulatorService],
    })
], LogsAccumulatorModule);
//# sourceMappingURL=logs-accumulator.module.js.map