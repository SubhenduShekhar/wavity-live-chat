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
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageBuilder = void 0;
const interfaces_1 = require("./interfaces");
const MessagingBase_1 = require("./MessagingBase");
const api_1 = require("./api");
const config = __importStar(require("./config.json"));
class MessageBuilder extends MessagingBase_1.MessagingBase {
    constructor(socket) {
        super(socket);
        this.history = [];
        this.isChatHistoryCreated = false;
        this.ticketUserInfo = {
            contactNo: undefined,
            email: undefined,
            name: undefined
        };
        this.api = new api_1.API();
        if (this.id === undefined) {
            this.socket = socket;
        }
    }
    setUserId(userId) {
        this.id = userId;
    }
    getLastMessage(indexFromLast) {
        if (this.history.length > 0) {
            if (indexFromLast === undefined)
                return this.history[this.history.length - 1].message;
            else
                return this.history[this.history.length - indexFromLast].message;
        }
    }
    identifyMsg(msg, timestamp) {
        var _a;
        if (msg.toLowerCase().includes("talk to an agent")) {
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            });
            this.talkToAnAgentFlow();
        }
        else if (this.getLastMessage() && (this.getLastMessage() !== msg)) {
            this.getDataFromMessage(msg, timestamp);
        }
        else {
            (_a = this.socket) === null || _a === void 0 ? void 0 : _a.emit(interfaces_1.MESSAGE, "I cannot undertand you. Please try again");
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            });
        }
        this.api.pushMessageToHistory({
            cId: this.id,
            message: msg,
            timestamp: timestamp,
            sender: "client"
        });
    }
    talkToAnAgentFlow() {
        this.history.push({
            message: "Your name ?",
            timestamp: (new Date()).toISOString(),
            sender: "system"
        });
        this.emitToCustomer("Your name ?");
    }
    getDataFromMessage(msg, timestamp) {
        if (this.getLastMessage() === "Your name ?" && this.ticketUserInfo.name === undefined) {
            this.ticketUserInfo.name = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            });
            this.emitToCustomer("Your email ?");
            this.history.push({
                message: "Your email ?",
                timestamp: (new Date()).toString(),
                sender: "system"
            });
        }
        else if (this.getLastMessage() === "Your email ?" && this.ticketUserInfo.email === undefined) {
            this.ticketUserInfo.email = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "agent"
            });
            this.emitToCustomer("Your contact number ?");
            this.history.push({
                message: "Your contact number ?",
                timestamp: (new Date()).toString(),
                sender: "system"
            });
        }
        else if (this.getLastMessage() === "Your contact number ?" && this.ticketUserInfo.contactNo === undefined) {
            this.ticketUserInfo.contactNo = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            });
            this.api.createIssue(config.services.createIssue, {
                userDetails: this.ticketUserInfo,
                id: this.id,
                messages: this.history
            }, (response) => {
                this.api.pushToQueue({
                    issueId: response.issueId
                }, () => {
                    interfaces_1.ROOMS.push(response.issueId);
                    this.emitToCustomer(response.message);
                });
                // Join a room
                // this.socket?.join(response.issueId)
            });
        }
    }
}
exports.MessageBuilder = MessageBuilder;
