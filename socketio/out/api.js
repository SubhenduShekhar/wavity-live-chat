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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.API = void 0;
const node_fetch_1 = __importDefault(require("node-fetch"));
const interfaces_1 = require("./interfaces");
const config = __importStar(require("./config.json"));
class API {
    GET(url, callback) {
        (0, node_fetch_1.default)(url, {
            headers: interfaces_1.HEADERS
        })
            .then(response => response.json())
            .then(body => callback(body));
    }
    POST(url, requestBody, callback) {
        (0, node_fetch_1.default)(url, {
            body: JSON.stringify(requestBody),
            headers: interfaces_1.HEADERS,
            method: "POST"
        })
            .then(response => response.json())
            .then(body => callback(body));
    }
    pushMessageToHistory(requestBody) {
        console.log(requestBody.issueId);
        this.GET(config.services.isChatHistoryCreated.replace("<issueId>", requestBody.issueId), (responseBody) => {
            if (responseBody.exists)
                this.POST(config.services.pushToChatHistory, requestBody, () => { });
        });
    }
    createIssue(url, requestBody, callback) {
        console.log(JSON.stringify(requestBody, null, 4));
        this.POST(url, requestBody, callback);
    }
    pushToQueue(requestBody, callback) {
        this.POST(config.services.queue.push, requestBody, callback);
    }
    getIssueDetailsByCID(cId, callback) {
        this.GET(config.services.getIssueByCID.replace("<CID>", cId), callback);
    }
}
exports.API = API;
