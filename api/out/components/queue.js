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
rt.route("/push")
    .post(jsonParser, (req, res) => {
    dbconnect_1.dbConfig.queues.push(req.body.issueId, res);
});
rt.route("/pop")
    .post(jsonParser, (req, res) => {
    dbconnect_1.dbConfig.queues.pop(req.body.issueId, res);
});
rt.route("/count")
    .get(jsonParser, (req, res) => {
    dbconnect_1.dbConfig.queues.count(res);
});
rt.route("/getFirst")
    .get(jsonParser, (req, res) => {
    dbconnect_1.dbConfig.queues.getFirstInQueue(res);
});
exports.default = rt;
