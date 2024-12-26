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
exports.createIssue = createIssue;
exports.createChatHistoryTable = createChatHistoryTable;
exports.updateChatHistoryTracker = updateChatHistoryTracker;
exports.postChatMessage = postChatMessage;
exports.getChatTableId = getChatTableId;
exports.getChatHistory = getChatHistory;
const config = __importStar(require("./config.json"));
const pg_promise_1 = __importDefault(require("pg-promise"));
const utils_1 = require("./utils");
const cache = __importStar(require("memory-cache"));
const initOptions = {
    query(e) {
        console.log(e.query);
    }
};
const pgp = (0, pg_promise_1.default)(initOptions);
function createIssue(data, id, callBack) {
    if (id) {
        const db = pgp(config.WCA);
        db.any(config.queries.createIssue, [data.name, data.email, data.contactNo, id])
            .then(data => {
            console.log(data);
            callBack(data);
        })
            .catch(error => console.log(error));
    }
    else
        console.log("Undefined id : " + id);
}
function createChatHistoryTable(customerId, res) {
    (0, utils_1.callUpdateChatHistoryTracker)(customerId, (data) => {
        const db = pgp(config.CH);
        // Create chat history table
        db.any(config.queries.createChatHistoryTable.replace("<TABLE_NAME>", data.tableid))
            .then(() => {
            res.status(201);
            data["ChatHistoryTable"] = "Created";
            cache.put(customerId, data.tableid);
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
function updateChatHistoryTracker(customerId, res) {
    const db = pgp(config.WCA);
    db.any(config.queries.findCustomerInChatHistory, customerId)
        .then((data) => {
        // If no data is found with given cID, then create one
        if (data.length === 0) {
            // Add customer id to the tracker table
            db.any(config.queries.putChatHistoryTracker, customerId)
                .then(() => {
                db.any(config.queries.getTableIdByCustomerId, customerId)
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
function postChatMessage(tableId, cId, message, timestamp, sender, res) {
    const db = pgp(config.WCA);
    console.log(tableId);
    if (tableId === undefined || tableId === null) {
        db.any(config.queries.findTableIdForCustomer, cId)
            .then((data) => {
            if (data.length === 1) {
                const chDB = pgp(config.CH);
                var tableDetails = data[0];
                cache.put(cId, data[0].tableid);
                chDB.any(config.queries.postChatMessage, [tableDetails.tableid, message, timestamp, sender])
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
        })
            .catch(error => {
            res.status(500);
            res.send({
                error: error.message
            });
        });
    }
    else {
        const chDB = pgp(config.CH);
        chDB.any(config.queries.postChatMessage, [tableId, message, timestamp, sender])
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
}
function getChatTableId(cId, callBack, res) {
    const wdb = pgp(config.WCA);
    wdb.any(config.queries.getTableIdByCustomerId, cId)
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
function getChatHistory(tableId, res) {
    const chDb = pgp(config.CH);
    chDb.any(config.queries.getChatHistory.replace("<TABLE_NAME>", tableId))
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
