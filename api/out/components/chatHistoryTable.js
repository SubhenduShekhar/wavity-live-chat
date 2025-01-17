"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const body_parser_1 = __importDefault(require("body-parser"));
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
    if (req.body.issueId === undefined) {
        res.status(500);
        res.send({
            "error": "/chathistory/push: issueId is not provided"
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
rt.route("/chathistory/issueId/:issueId/get")
    .get(jsonParser, (req, res) => {
    dbconnect_1.dbConfig.wavityChatappAdminDB.getChatHistoryTableByIssueIdFromQueue(req.params.issueId, res);
});
function createTable(body, res) {
    dbconnect_1.dbConfig.chatHistory.createChatHistoryTable(body.cId, res);
}
function postMessage(body, res) {
    dbconnect_1.dbConfig.chatHistory.postChatMessage(body.issueId, body.message, body.timestamp, body.sender, res);
}
exports.default = rt;
