"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Queues = void 0;
const base_1 = require("./base");
const pg_promise_1 = __importDefault(require("pg-promise"));
const config = __importStar(require("../config.json"));
class Queues extends base_1.Base {
    constructor() {
        super();
        this.pgp = (0, pg_promise_1.default)(this.initOptions);
        this.db = this.pgp(config.WCA);
    }
    push(issueId, res) {
        this.db.any(config.queries.queue.push, issueId)
            .then(data => {
            res.send({
                status: "success"
            });
        })
            .catch((error) => {
            res.status(500);
            res.send({
                error: error.message
            });
        });
    }
    pop(issueId, res) {
        this.db.any(config.queries.queue.pop, issueId)
            .then(data => {
            res.send({
                success: true,
                issueId: issueId
            });
        })
            .catch((error) => {
            res.status(500);
            res.send({
                success: false,
                error: error.message
            });
        });
    }
    count(res) {
        this.db.one(config.queries.queue.count)
            .then(data => res.send({
            success: true,
            count: data.count
        }))
            .catch((error) => this.errorResponse(error.message, res));
    }
    getFirstInQueue(res) {
        this.db.one(config.queries.queue.getFirst)
            .then(data => this.pop(data.issueid, res))
            .catch((error) => this.errorResponse(error.message, res));
    }
}
exports.Queues = Queues;
