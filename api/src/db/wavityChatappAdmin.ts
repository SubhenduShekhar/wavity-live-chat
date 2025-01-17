import { Response } from "express";
import { CustomerQuery, MessageObject, NO_DATA_RETURNED, SENDER } from "../interfaces";
import * as config from "../config.json";
import pgp_ from "pg-promise";
import { Base } from "./base";
import { ChatHistoryDB } from "./chathistorydb";
import { dbConfig } from "./dbconnect";
import { isNullOrEmpty } from "../utils";


export class WavityChatappAdminDB extends Base {
    protected db;
    protected pgp;
    private chatHistoryDB: ChatHistoryDB | undefined = undefined;

    constructor() {
        super();
        this.pgp = pgp_(this.initOptions)
        this.db = this.pgp(config.WCA);

        if(this.chatHistoryDB === undefined)
            this.chatHistoryDB = new ChatHistoryDB();
    }

    createIssue(data: CustomerQuery, id: string | undefined, 
        callBack: (data: any, res: Response) => void, res: Response) {
        if(id) {
            this.db.any(config.queries.createIssue, [data.name, data.email, data.contactNo, id, data.status])
            .then(data => {
                console.log(data);
                
                callBack(data, res)
            })
            .catch(error => {
                console.log(error)
    
                res.status(500);
                res.send({
                    error: error.message,
                    handler: "dbconnect.createIssue()"
                })
            })
        }
        else console.log("Undefined id : " + id);
    }

    updateChatHistoryTracker(customerId: string, res: Response) {    
        this.db.any(config.queries.findCustomerInChatHistory, customerId)
            .then((data) => {
                // If no data is found with given cID, then create one
                if(data.length === 0) {
                    // Add customer id to the tracker table
                    this.db.any(config.queries.putChatHistoryTracker, customerId)
                        .then(() => {
                            this.db.any(config.queries.getTableIdByCustomerId, customerId)
                                .then((data) => {
                                    console.log(data);
                                    res.status(200)
                                    data[0]["tableTracker"] = "UPDATED";
                                    res.send(data[0])
                                })
                                .catch(error => {
                                    console.log(error)
                                    res.send({
                                        error: error.message
                                    })
                                })
                        })
                        .catch(error => {
                            res.status(500);
                            res.send({
                                error: error.message
                            })
                        })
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
                })
            })    
    }

    postChatMessage(issueId: number
        , message: string
        , timestamp: string
        , sender: SENDER
        , res: Response) {
        this.db.one(config.queries.queue.getTableIdByIssueIdFromQueue, issueId)
            .then(data => {
                dbConfig.chatHistory.postChatMessageByTableId(data.tableid, message, timestamp, sender, res);
            })
            .catch((error: Error) => this.errorResponse(error.message, res));
    }
    getChatTableId(cId: string, callBack: (tableId: string) => void, res: Response) {
        this.db.any(config.queries.getTableIdByCustomerId, cId)
        .then((data) => {
            if(data.length === 1)
                callBack(data[0].tableid)
            else {
                res.status(500);
                res.send({
                    error: "More than 1 table id found for cId - " + cId
                })
            }
        })
        .catch(error => {
            res.status(500).send({
                error: error.message
            })
        })
    }

    isChatHistoryCreated(issueId: string, res: Response) {
        this.db.one(config.queries.isChatHistoryCreated, issueId)
        .then(_ => {
            res.send({
                cId: issueId,
                exists: true
            })
        })
        .catch(error => {
            console.log(error.message);
            res.status(500);
            res.send({
                cId: issueId,
                exists: false,
                error: error.message
            })
        })
    }

    pushIssueToQueue(cId: string, messages: MessageObject[], res: Response) {
        this.db.one(config.queries.getIssueIdFromCustomerId, cId)
        .then(data => {
            if(data !== null && data !== undefined) {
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
                    })
                })
            }
        })
    }

    setupChatHistory(cId: string, messages: MessageObject[], issueId: number, res: Response) {
        var url: string = config.services.createChatHistory;
    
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
            console.log(data)
            this.pushMessagesAfterIssueCreation(messages, data.customerid, res, issueId);
        })
        .catch(error => {
            console.log(error);
            res.status(500);
            res.send({
                error: error.message,
                handler: "createIssue.setupChatHistory()"
            })
        })
    }

    pushMessagesAfterIssueCreation(messages: MessageObject[], cId: string, res: Response, issueId: number) {
        for(let i = 0; i < messages.length; i ++) {
    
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
        })
    }

    pushMessageToHistory(msg: any, sender: SENDER, issueId: number, res: Response): void {
        this.checkIfIssueCreated(issueId, async () => {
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
                if(data === undefined && !data.success)
                    console.log("Failed to push message");
            })
        }, () => {}, res);
    }
    
    checkIfIssueCreated(issueId: number, existsCallBack: () => void, noExistsCallBack: () => void, res: Response) {
        //export URL to config
        const url: string = "http://localhost:8080/issue/" + issueId + "/iscreated";
    
        fetch(url, {
            method: "GET",
            headers: {
                'Content-Type': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            console.log(data)
            if(data.exists)
                existsCallBack();
        })
        .catch(error => {
            res.status(500);
            res.send({
                error: error.message,
                handler: "createIssue.checkIfChatHistoryCreated()"
            })
        })
    }

    getChatHistoryTableByIssueIdFromQueue(issueId: string, res: Response) {
        if(issueId === null || issueId === undefined)
            this.errorResponse("chathistorydb.getChatHistoryTableByIssueIdFromQueue() issueId cannot be null", res)

        this.db.one(config.queries.queue.getTableIdByIssueIdFromQueue, issueId)
        .then(data => dbConfig.chatHistory.getChatHistory(data.tableid, res))
        .catch((error: Error) => this.errorResponse(error.message, res));
    }

    getIssueByIssueId(issueId: string, res: Response) {
        this.db.one(config.queries.getIssueDetails, issueId)
        .then((data) => res.send(data))
        .catch((error: Error) => {
            if(error.message === NO_DATA_RETURNED)
                this.errorResponse("No data found with issueId: " + issueId, res)
            else 
                this.errorResponse(error.message, res)
        });
    }

    getIssueDetailsByCID(cId: string | undefined, res: Response) {
        if(isNullOrEmpty(cId)) 
            this.errorResponse("wavityChatappAdmin.getIssueDetailsByCID(): cId is not provided", res);

        this.db.one(config.queries.getIssueIdFromCustomerId, cId)
        .then(data => res.send(data))
        .catch((error: Error) => this.errorResponse(error.message, res));
    }
}