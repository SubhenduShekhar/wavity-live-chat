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
}
exports.Base = Base;
