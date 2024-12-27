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
exports.WavityChatappAdminDB = void 0;
const config = __importStar(require("../config.json"));
const pg_promise_1 = __importDefault(require("pg-promise"));
const base_1 = require("./base");
const chathistorydb_1 = require("./chathistorydb");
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
    postChatMessage(tableId, cId, message, timestamp, sender, res) {
        var _a;
        if (tableId === undefined || tableId === null) {
            this.db.one(config.queries.findTableIdForCustomer, cId)
                .then((findTableIdData) => {
                var _a;
                (_a = this.chatHistoryDB) === null || _a === void 0 ? void 0 : _a.postChatMessage(cId, message, timestamp, sender, res, findTableIdData.tableid);
                // if(data.length === 1) {
                //     //const chDB = pgp(config.CH);
                //     var tableDetails = data[0];
                //     cache.put(cId, data[0].tableid)
                //     chDB.any(config.queries.postChatMessage, [tableDetails.tableid, message, timestamp, sender])
                //         .then(_ => {
                //             res.send({
                //                 success: true
                //             })
                //         })
                //         .catch(error => {
                //             res.status(500);
                //             res.send({
                //                 error: error.message
                //             })
                //         })
                // }
            })
                .catch(error => {
                res.status(500);
                res.send({
                    error: error.message
                });
            });
        }
        else {
            (_a = this.chatHistoryDB) === null || _a === void 0 ? void 0 : _a.postChatMessage(cId, message, timestamp, sender, res, tableId);
            // const chDB = pgp(config.CH);
            // chDB.any(config.queries.postChatMessage, [tableId, message, timestamp, sender])
            //     .then(_ => {
            //         res.send({
            //             success: true
            //         })
            //     })
            //     .catch(error => {
            //         res.status(500);
            //         res.send({
            //             error: error.message
            //         })
            //     })
        }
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
    isChatHistoryCreated(cId, res) {
        this.db.one(config.queries.isChatHistoryCreated, cId)
            .then(_ => {
            res.send({
                cId: cId,
                exists: true
            });
        })
            .catch(error => {
            console.log(error.message);
            res.status(500);
            res.send({
                cId: cId,
                exists: false,
                error: error.message
            });
        });
    }
}
exports.WavityChatappAdminDB = WavityChatappAdminDB;
