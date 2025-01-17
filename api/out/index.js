"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const chatHistoryTable_1 = __importDefault(require("./components/chatHistoryTable"));
const createIssue_1 = __importDefault(require("./components/createIssue"));
const queue_1 = __importDefault(require("./components/queue"));
const agent_1 = __importDefault(require("./components/agent"));
const cors_1 = __importDefault(require("cors"));
const PORT = 8080;
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use("/", chatHistoryTable_1.default);
app.use("/issue", createIssue_1.default);
app.use("/queue", queue_1.default);
app.use("/agent", agent_1.default);
app.listen(PORT, () => {
    console.log("Listening to port " + PORT);
});
