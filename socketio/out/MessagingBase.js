"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagingBase = void 0;
const interfaces_1 = require("./interfaces");
class MessagingBase {
    constructor(socket) {
        this.socket = socket;
    }
    emit(message) {
        var _a;
        (_a = this.socket) === null || _a === void 0 ? void 0 : _a.emit(interfaces_1.MESSAGE, message);
    }
    emitToCustomer(message) {
        var _a;
        (_a = this.socket) === null || _a === void 0 ? void 0 : _a.emit(interfaces_1.C_MESSAGE, message);
    }
}
exports.MessagingBase = MessagingBase;
