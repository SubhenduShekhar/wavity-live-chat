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
const socket_io_1 = require("socket.io");
const http_1 = require("http");
const Message_1 = require("./Message");
const interfaces_1 = require("./interfaces");
const config = __importStar(require("./config.json"));
const MessagingBase_1 = require("./MessagingBase");
const httpServer = (0, http_1.createServer)();
const io = new socket_io_1.Server(httpServer, config.cors);
io
    .of(interfaces_1.NS_CUSTOMER)
    .on(interfaces_1.CONNECTION, (socket) => {
    console.log("Client connected");
    var messageBuilder = new Message_1.MessageBuilder(socket);
    socket.on(interfaces_1.DISCONNECT, () => {
        console.log('Client disconnected');
    });
    socket.on(interfaces_1.C_MESSAGE, (msg) => {
        if (msg.text !== undefined && msg.text !== "") {
            messageBuilder.identifyMsg(msg.text, msg.timestamp);
            if (messageBuilder.getRoomId() !== "") {
                console.log(msg);
                messageBuilder.pushMessage(msg.text, new Date().toISOString(), "client");
                io.of(interfaces_1.NS_AGENT).in(messageBuilder.getRoomId()).emit(interfaces_1.A_MESSAGE, msg);
            }
        }
    });
    socket.on(interfaces_1.USER_DETAILS, (userId) => {
        if (userId !== undefined && userId !== "")
            messageBuilder.setUserId(userId.text);
    });
});
io
    .of(interfaces_1.NS_AGENT)
    .on(interfaces_1.CONNECTION, (socket) => {
    console.log("Agent connected");
    var messageBuilder = new Message_1.MessageBuilder(socket);
    socket.on(interfaces_1.DISCONNECT, () => {
        console.log('Agent disconnected');
    });
    socket.on(interfaces_1.A_MESSAGE, (msg) => {
        console.log(msg);
        console.log(interfaces_1.ROOMS);
        if (messageBuilder.getRoomId() !== "") {
            console.log(msg);
            messageBuilder.pushMessage(msg.text, new Date().toISOString(), "agent");
            // socket.to(messageBuilder.getRoomId()).emit(C_MESSAGE, msg.text);
            io.of(interfaces_1.NS_CUSTOMER).in(messageBuilder.getRoomId()).emit(interfaces_1.C_MESSAGE, msg);
        }
    });
    socket.on("join", (issueId) => {
        console.log("Agent is joining at : " + issueId.toString());
        messageBuilder.setRoomId(issueId.toString());
        messageBuilder.setIssueId(issueId.toString());
        socket.join(issueId.toString());
    });
});
// io.of("/asd").in("room").emit("message", {});
io.of(interfaces_1.NS_CUSTOMER).use((socket, next) => {
    socket.emit("c_message", (0, MessagingBase_1.getMessage)("Hi there.Thank you for reaching out. I'm here to help you.", "system"));
    next();
});
httpServer.listen(3000);
