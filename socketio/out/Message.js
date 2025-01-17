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
        this.roomId = "";
        this.issueId = -1;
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
        this.api.getIssueDetailsByCID(userId, (response => {
            this.issueId = response.issueid;
        }));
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
            (_a = this.socket) === null || _a === void 0 ? void 0 : _a.emit(interfaces_1.MESSAGE, (0, MessagingBase_1.getMessage)("I cannot undertand you. Please try again", "system"));
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            });
        }
        // if(this.issueId !== -1)
        this.pushMessage(msg, timestamp, "client");
    }
    pushMessage(message, timestamp, sender) {
        this.api.pushMessageToHistory({
            issueId: this.issueId,
            message: message,
            timestamp: timestamp,
            sender: sender
        });
    }
    talkToAnAgentFlow() {
        this.history.push({
            message: "Your name ?",
            timestamp: (new Date()).toISOString(),
            sender: "system"
        });
        this.emitToCustomer((0, MessagingBase_1.getMessage)("Your name ?", "system"));
    }
    setRoomId(roomId) {
        this.roomId = roomId;
    }
    getRoomId() {
        return this.roomId;
    }
    setIssueId(issueId) {
        this.issueId = issueId;
    }
    getIssueId() {
        return this.issueId;
    }
    getDataFromMessage(msg, timestamp) {
        if (this.getLastMessage() === "Your name ?" && this.ticketUserInfo.name === undefined) {
            this.ticketUserInfo.name = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            });
            this.emitToCustomer((0, MessagingBase_1.getMessage)("Your email ?", "system"));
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
            this.emitToCustomer((0, MessagingBase_1.getMessage)("Your contact number ?", "system"));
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
                var _a;
                this.issueId = response.issueId;
                console.log("Response issueId : " + response.issueId.toString());
                console.log("this issueId : " + this.issueId.toString());
                interfaces_1.ROOMS.push(response.issueId.toString());
                this.emitToCustomer((0, MessagingBase_1.getMessage)(response.message, "system"));
                console.log("Customer is joining at : " + response.issueId.toString());
                // Join a room
                this.setRoomId(response.issueId.toString());
                (_a = this.socket) === null || _a === void 0 ? void 0 : _a.join(response.issueId.toString());
            });
        }
    }
}
exports.MessageBuilder = MessageBuilder;
