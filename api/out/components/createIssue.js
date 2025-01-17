"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const body_parser_1 = __importDefault(require("body-parser"));
const interfaces_1 = require("../interfaces");
const dbconnect_1 = require("../db/dbconnect");
const utils_1 = require("../utils");
const rt = (0, express_1.Router)();
var jsonParser = body_parser_1.default.json();
/** Redirected with /issue */
rt.route("/:issueId/iscreated")
    .get((req, res) => {
    dbconnect_1.dbConfig.wavityChatappAdminDB.isChatHistoryCreated(req.params.issueId, res);
});
// {
//     userDetails: {
//         name,
//         contactNo,
//         email
//     },
//     id,
//     messages: MessageObject[]
// }
rt.route("/create")
    .post(jsonParser, (req, res) => {
    dbconnect_1.dbConfig.wavityChatappAdminDB.createIssue({
        name: req.body.userDetails.name,
        contactNo: req.body.userDetails.contactNo,
        email: req.body.userDetails.email,
        status: interfaces_1.OPEN
    }, req.body.id, (data, res) => dbconnect_1.dbConfig
        .wavityChatappAdminDB
        .pushIssueToQueue(req.body.id, req.body.messages, res), res);
});
rt.route("/cId/:cId/get")
    .get(jsonParser, (req, res) => {
    dbconnect_1.dbConfig.wavityChatappAdminDB.getIssueDetailsByCID(req.params.cId, res);
});
rt.route("/issueId/:issueId/get")
    .get(jsonParser, (req, res) => {
    if ((0, utils_1.isNullOrEmpty)(req.params.issueId)) {
        res.status(500);
        res.send({
            success: false,
            error: "/issues/issueId/:issueId/get - issueId is null or empty"
        });
    }
    dbconnect_1.dbConfig.wavityChatappAdminDB.getIssueByIssueId(req.params.issueId, res);
});
exports.default = rt;
