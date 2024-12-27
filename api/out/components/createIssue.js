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
const express_1 = require("express");
const body_parser_1 = __importDefault(require("body-parser"));
const config = __importStar(require("../config.json"));
const interfaces_1 = require("../interfaces");
const dbconnect_1 = require("../db/dbconnect");
const rt = (0, express_1.Router)();
var jsonParser = body_parser_1.default.json();
/** Redirected with /issue */
rt.route("/:cId/iscreated")
    .get((req, res) => {
    dbconnect_1.dbConfig.wavityChatappAdminDB.isChatHistoryCreated(req.params.cId, res);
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
    }, req.body.id, (data, res) => {
        console.log(data);
        setupChatHistory(req.body.id, req.body.messages, res);
    }, res);
});
function setupChatHistory(id, messages, res) {
    var url = config.services.createChatHistory;
    console.log(JSON.stringify({
        cID: id
    }));
    fetch(url, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            cId: id
        })
    })
        .then(response => response.json())
        // .then(response => response.json())
        // TODO: impl. interface
        .then(data => {
        console.log(data);
        pushMessagesAfterIssueCreation(messages, data.tableid, res);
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
function pushMessagesAfterIssueCreation(messages, id, res) {
    for (let i = 0; i < messages.length; i++) {
        pushMessageToHistory({
            text: messages[i].message,
            timestamp: messages[i].timestamp
        }, messages[i].sender, id, res);
    }
    res.send({
        success: true,
        issueId: id,
        status: "CREATED",
        message: "All our agents are offline. We will respond once agents are available"
    });
}
function pushMessageToHistory(msg, sender, id, res) {
    checkIfIssueCreated(id, () => __awaiter(this, void 0, void 0, function* () {
        return fetch(config.services.pushToChatHistory, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cId: id,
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
function checkIfIssueCreated(cId, existsCallBack, noExistsCallBack, res) {
    //export URL to config
    const url = "http://localhost:8080/issue/" + cId + "/iscreated";
    fetch(url, {
        method: "GET",
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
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
exports.default = rt;
