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
const express_1 = require("express");
const body_parser_1 = __importDefault(require("body-parser"));
const cache = __importStar(require("memory-cache"));
const dbconnect_1 = require("../db/dbconnect");
const rt = (0, express_1.Router)();
var jsonParser = body_parser_1.default.json();
rt
    .route("/chathistory/table/create")
    .post(jsonParser, (req, res) => {
    if (req.body.cId === undefined) {
        res.status(500);
        res.send("/chathistory/table/create: cID(customer id) is not provided");
    }
    createTable(req.body, res);
});
rt
    .route("/chathistory/reference/update")
    .put(jsonParser, (req, res) => {
    if (req.body.cId === undefined) {
        res.status(500);
        res.send("/chathistory/reference/update: cId(customer id) is not provided");
    }
    dbconnect_1.dbConfig.wavityChatappAdminDB.updateChatHistoryTracker(req.body.cId, res);
});
/**
 * {
 *      "cId": "",
 *      "message": "",
 *      "timestamp": "",
 *      "sender": "agent" | "customer"
 * }
 */
rt
    .route("/chathistory/push")
    .post(jsonParser, (req, res) => {
    if (req.body.cId === undefined) {
        res.status(500);
        res.send({
            "error": "/chathistory/push: cId(customer id) is not provided"
        });
    }
    if (req.body.message === undefined) {
        res.status(500);
        res.send({
            "error": "/chathistory/push: message is not provided"
        });
    }
    if (req.body.sender === undefined) {
        res.status(500);
        res.send({
            "error": "/chathistory/push: sender is not provided"
        });
    }
    postMessage(req.body, res);
});
rt
    .route("/chathistory/:cId/get")
    .get(jsonParser, (req, res) => {
    if (req.params.cId === undefined || req.params.cId === null) {
        res.status(500);
        res.send({
            "error": "/chathistory/:customerid/get: cId(customer id) is not provided"
        });
    }
    dbconnect_1.dbConfig.wavityChatappAdminDB.getChatTableId(req.params.cId, (tableid) => {
        dbconnect_1.dbConfig.chatHistory.getChatHistory(tableid, res);
    }, res);
});
function createTable(body, res) {
    dbconnect_1.dbConfig.chatHistory.createChatHistoryTable(body.cId, res);
}
function postMessage(body, res) {
    dbconnect_1.dbConfig.chatHistory.postChatMessage(body.cId, body.message, body.timestamp, body.sender, res, cache.get(body.cId));
}
exports.default = rt;
