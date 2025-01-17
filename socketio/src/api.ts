import fetch from "node-fetch";
import { HEADERS, MessageObject, SENDER } from "./interfaces";
import * as config from "./config.json";
import { Socket } from "socket.io";

export class API {
    private GET(url: string, callback: (resonseBody: any) => void) {
        fetch(url, {
            headers: HEADERS
        })
        .then(response => response.json())
        .then(body => callback(body));
    }

    private POST(url: string, requestBody: any, callback: (resonseBody: any) => void) {
        fetch(url, {
            body: JSON.stringify(requestBody),
            headers: HEADERS,
            method: "POST"
        })
        .then(response => response.json())
        .then(body => callback(body));
    }

    public pushMessageToHistory(requestBody: any) {
        console.log(requestBody.issueId);
        this.GET(config.services.isChatHistoryCreated.replace("<issueId>", requestBody.issueId), (responseBody: any) => {
            if(responseBody.exists)
                this.POST(config.services.pushToChatHistory, requestBody, () => {});
        })
    }

    public createIssue(url: string, requestBody: any, callback: (responseBody: any) => void) {
        console.log(JSON.stringify(requestBody, null, 4));
        
        this.POST(url, requestBody, callback);
    }

    public pushToQueue(requestBody: any, callback: (responseBody: any) => void) {
        this.POST(config.services.queue.push, requestBody, callback);
    }

    public getIssueDetailsByCID(cId: string, callback: (responseBody: any) => void) {
        this.GET(config.services.getIssueByCID.replace("<CID>", cId), callback);
    }
}