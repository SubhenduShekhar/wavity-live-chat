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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WavityChatappAdminDB = void 0;
const interfaces_1 = require("../interfaces");
const config = __importStar(require("../config.json"));
const pg_promise_1 = __importDefault(require("pg-promise"));
const base_1 = require("./base");
const chathistorydb_1 = require("./chathistorydb");
const dbconnect_1 = require("./dbconnect");
const utils_1 = require("../utils");
class WavityChatappAdminDB extends base_1.Base {
    constructor() {
        super();
        this.chatHistoryDB = undefined;
        this.pgp = (0, pg_promise_1.default)(this.initOptions);
        this.db = this.pgp(config.WCA);
        if (this.chatHistoryDB === undefined)
            this.chatHistoryDB = new chathistorydb_1.ChatHistoryDB();
    }
    createIssue(data, id, callBack, res) {
        if (id) {
            this.db.any(config.queries.createIssue, [data.name, data.email, data.contactNo, id, data.status])
                .then(data => {
                console.log(data);
                callBack(data, res);
            })
                .catch(error => {
                console.log(error);
                res.status(500);
                res.send({
                    error: error.message,
                    handler: "dbconnect.createIssue()"
                });
            });
        }
        else
            console.log("Undefined id : " + id);
    }
    updateChatHistoryTracker(customerId, res) {
        this.db.any(config.queries.findCustomerInChatHistory, customerId)
            .then((data) => {
            // If no data is found with given cID, then create one
            if (data.length === 0) {
                // Add customer id to the tracker table
                this.db.any(config.queries.putChatHistoryTracker, customerId)
                    .then(() => {
                    this.db.any(config.queries.getTableIdByCustomerId, customerId)
                        .then((data) => {
                        console.log(data);
                        res.status(200);
                        data[0]["tableTracker"] = "UPDATED";
                        res.send(data[0]);
                    })
                        .catch(error => {
                        console.log(error);
                        res.send({
                            error: error.message
                        });
                    });
                })
                    .catch(error => {
                    res.status(500);
                    res.send({
                        error: error.message
                    });
                });
            }
            // If data found with given cID, then return existing one
            else {
                res.status(200);
                data[0]["tableTracker"] = "EXISTS";
                res.send(data[0]);
            }
        })
            .catch(error => {
            res.status(500);
            res.send({
                error: error.message
            });
        });
    }
    postChatMessage(issueId, message, timestamp, sender, res) {
        this.db.one(config.queries.queue.getTableIdByIssueIdFromQueue, issueId)
            .then(data => {
            dbconnect_1.dbConfig.chatHistory.postChatMessageByTableId(data.tableid, message, timestamp, sender, res);
        })
            .catch((error) => this.errorResponse(error.message, res));
    }
    getChatTableId(cId, callBack, res) {
        this.db.any(config.queries.getTableIdByCustomerId, cId)
            .then((data) => {
            if (data.length === 1)
                callBack(data[0].tableid);
            else {
                res.status(500);
                res.send({
                    error: "More than 1 table id found for cId - " + cId
                });
            }
        })
            .catch(error => {
            res.status(500).send({
                error: error.message
            });
        });
    }
    isChatHistoryCreated(issueId, res) {
        this.db.one(config.queries.isChatHistoryCreated, issueId)
            .then(_ => {
            res.send({
                cId: issueId,
                exists: true
            });
        })
            .catch(error => {
            console.log(error.message);
            res.status(500);
            res.send({
                cId: issueId,
                exists: false,
                error: error.message
            });
        });
    }
    pushIssueToQueue(cId, messages, res) {
        this.db.one(config.queries.getIssueIdFromCustomerId, cId)
            .then(data => {
            if (data !== null && data !== undefined) {
                fetch(config.services.pushToQueue, {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        issueId: data.issueid
                    })
                })
                    .then(response => response.json)
                    .then(_ => this.setupChatHistory(cId, messages, data.issueid, res))
                    .catch(error => {
                    res.status(500);
                    res.send({
                        error: error.message,
                        handler: "createIssue.route - /create"
                    });
                });
            }
        });
    }
    setupChatHistory(cId, messages, issueId, res) {
        var url = config.services.createChatHistory;
        console.log(JSON.stringify({
            cID: cId
        }));
        fetch(url, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cId: cId
            })
        })
            .then(response => response.json())
            // TODO: impl. interface
            .then(data => {
            console.log(data);
            this.pushMessagesAfterIssueCreation(messages, data.customerid, res, issueId);
        })
            .catch(error => {
            console.log(error);
            res.status(500);
            res.send({
                error: error.message,
                handler: "createIssue.setupChatHistory()"
            });
        });
    }
    pushMessagesAfterIssueCreation(messages, cId, res, issueId) {
        for (let i = 0; i < messages.length; i++) {
            this.pushMessageToHistory({
                text: messages[i].message,
                timestamp: messages[i].timestamp
            }, messages[i].sender, issueId, res);
        }
        this.pushMessageToHistory({
            text: "All our agents are offline. We will respond once agents are available",
            timestamp: new Date().toISOString()
        }, "system", issueId, res);
        res.send({
            success: true,
            issueId: issueId,
            status: "CREATED",
            message: "All our agents are offline. We will respond once agents are available"
        });
    }
    pushMessageToHistory(msg, sender, issueId, res) {
        this.checkIfIssueCreated(issueId, () => __awaiter(this, void 0, void 0, function* () {
            return fetch(config.services.pushToChatHistory, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    issueId: issueId,
                    message: msg.text,
                    timestamp: msg.timestamp,
                    sender: sender
                })
            })
                .then(response => response.json())
                .then(data => {
                console.log(data);
                if (data === undefined && !data.success)
                    console.log("Failed to push message");
            });
        }), () => { }, res);
    }
    checkIfIssueCreated(issueId, existsCallBack, noExistsCallBack, res) {
        //export URL to config
        const url = "http://localhost:8080/issue/" + issueId + "/iscreated";
        fetch(url, {
            method: "GET",
            headers: {
                'Content-Type': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
            console.log(data);
            if (data.exists)
                existsCallBack();
        })
            .catch(error => {
            res.status(500);
            res.send({
                error: error.message,
                handler: "createIssue.checkIfChatHistoryCreated()"
            });
        });
    }
    getChatHistoryTableByIssueIdFromQueue(issueId, res) {
        if (issueId === null || issueId === undefined)
            this.errorResponse("chathistorydb.getChatHistoryTableByIssueIdFromQueue() issueId cannot be null", res);
        this.db.one(config.queries.queue.getTableIdByIssueIdFromQueue, issueId)
            .then(data => dbconnect_1.dbConfig.chatHistory.getChatHistory(data.tableid, res))
            .catch((error) => this.errorResponse(error.message, res));
    }
    getIssueByIssueId(issueId, res) {
        this.db.one(config.queries.getIssueDetails, issueId)
            .then((data) => res.send(data))
            .catch((error) => {
            if (error.message === interfaces_1.NO_DATA_RETURNED)
                this.errorResponse("No data found with issueId: " + issueId, res);
            else
                this.errorResponse(error.message, res);
        });
    }
    getIssueDetailsByCID(cId, res) {
        if ((0, utils_1.isNullOrEmpty)(cId))
            this.errorResponse("wavityChatappAdmin.getIssueDetailsByCID(): cId is not provided", res);
        this.db.one(config.queries.getIssueIdFromCustomerId, cId)
            .then(data => res.send(data))
            .catch((error) => this.errorResponse(error.message, res));
    }
}
exports.WavityChatappAdminDB = WavityChatappAdminDB;
