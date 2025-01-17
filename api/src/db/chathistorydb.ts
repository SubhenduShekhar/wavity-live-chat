import { callUpdateChatHistoryTracker } from "../utils";
import { Response } from "express";
import * as config from "../config.json";
import { Base } from "./base";
import pgp_ from "pg-promise";
import { SENDER } from "../interfaces";
import { dbConfig } from "./dbconnect";

export class ChatHistoryDB extends Base {
    protected db;
    protected pgp;

    constructor() {
        super();
        this.pgp = pgp_(this.initOptions);
        this.db = this.pgp(config.CH);
    }

    createChatHistoryTable(customerId: string, res: Response) {
        callUpdateChatHistoryTracker(customerId, (data: any) => {
            // Create chat history table
            this.db.any(config.queries.createChatHistoryTable.replace("<TABLE_NAME>", data.tableid))
            .then(() => {
                res.status(201)
                data["ChatHistoryTable"] = "Created";
                dbConfig.cache.put(customerId, data.tableid);
                res.send(data)
            })
            .catch(error => {
                if(error.message.includes("already exists")) {
                    res.status(200);
                    data["ChatHistoryTable"] = "EXISTS";
                    res.send(data)
                }
                else {
                    res.status(200);
                    data["error"] = error.message;
                    res.send(data)
                }
            })
        }, res)
    }

    postChatMessageByTableId(tableid: number
        , message: string
        , timestamp: string
        , sender: SENDER
        , res: Response) {
        this.db.any(config.queries.postChatMessage, [tableid, message, timestamp, sender])
        .then(_ => {
            res.send({
                success: true
            })
        })
        .catch(error => this.errorResponse(error.message, res));
    }
    postChatMessage(issueId: number
        , message: string
        , timestamp: string
        , sender: SENDER
        , res: Response) {
        dbConfig.wavityChatappAdminDB.postChatMessage(issueId, message, timestamp, sender, res);
    }

    getChatHistory(tableId: string, res: Response) {
        this.db.any(config.queries.getChatHistory.replace("<TABLE_NAME>", tableId))
            .then(data => {
                res.send(data)
            })
            .catch(error => this.errorResponse(error.message, res))
    }
}