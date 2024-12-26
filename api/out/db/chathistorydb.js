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
exports.ChatHistoryDB = void 0;
const utils_1 = require("../utils");
const config = __importStar(require("../config.json"));
const base_1 = require("./base");
const pg_promise_1 = __importDefault(require("pg-promise"));
const dbconnect_1 = require("./dbconnect");
class ChatHistoryDB extends base_1.Base {
    constructor() {
        super();
        this.pgp = (0, pg_promise_1.default)(this.initOptions);
        this.db = this.pgp(config.CH);
    }
    createChatHistoryTable(customerId, res) {
        (0, utils_1.callUpdateChatHistoryTracker)(customerId, (data) => {
            // Create chat history table
            this.db.any(config.queries.createChatHistoryTable.replace("<TABLE_NAME>", data.tableid))
                .then(() => {
                res.status(201);
                data["ChatHistoryTable"] = "Created";
                dbconnect_1.dbConfig.cache.put(customerId, data.tableid);
                res.send(data);
            })
                .catch(error => {
                if (error.message.includes("already exists")) {
                    res.status(200);
                    data["ChatHistoryTable"] = "EXISTS";
                    res.send(data);
                }
                else {
                    res.status(200);
                    data["error"] = error.message;
                    res.send(data);
                }
            });
        }, res);
    }
    postChatMessage(cId, message, timestamp, sender, res, tableId) {
        dbconnect_1.dbConfig.cache.put(cId, tableId);
        this.db.any(config.queries.postChatMessage, [tableId, message, timestamp, sender])
            .then(_ => {
            res.send({
                success: true
            });
        })
            .catch(error => {
            res.status(500);
            res.send({
                error: error.message
            });
        });
    }
    getChatHistory(tableId, res) {
        this.db.any(config.queries.getChatHistory.replace("<TABLE_NAME>", tableId))
            .then(data => {
            res.send(data);
        })
            .catch(error => {
            res.status(500);
            res.send({
                error: error.message
            });
        });
    }
}
exports.ChatHistoryDB = ChatHistoryDB;
