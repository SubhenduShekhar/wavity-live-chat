import { callUpdateChatHistoryTracker } from "../utils";
import { Response } from "express";
import * as config from "../config.json";
import { Base } from "./base";
import pgp_ from "pg-promise";
import { SENDER } from "../interfaces";
import { dbConfig } from "./dbconnect";

export class ChatHistoryDB extends Base {
    private db;
    private pgp;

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
    postChatMessage(cId: string
        , message: string
        , timestamp: string
        , sender: SENDER
        , res: Response
        , tableId: any) {
        
        dbConfig.cache.put(cId, tableId)
        this.db.any(config.queries.postChatMessage, [tableId, message, timestamp, sender])
            .then(_ => {
                res.send({
                    success: true
                })
            })
            .catch(error => {
                res.status(500);
                res.send({
                    error: error.message
                })
            })
    }

    getChatHistory(tableId: string, res: Response) {
        this.db.any(config.queries.getChatHistory.replace("<TABLE_NAME>", tableId))
            .then(data => {
                res.send(data)
            })
            .catch(error => {
                res.status(500);
                res.send({
                    error: error.message
                })
            })
    }
}