"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Base = void 0;
class Base {
    constructor() {
        this.initOptions = {
            query(e) {
                console.log(e.query);
            }
        };
    }
    errorResponse(message, res) {
        res.status(500);
        res.send({
            success: false,
            error: message
        });
    }
}
exports.Base = Base;
