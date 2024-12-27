import { Response } from "express";
import { CustomerQuery, SENDER } from "../interfaces";
import * as config from "../config.json";
import pgp_ from "pg-promise";
import { Base } from "./base";
import { ChatHistoryDB } from "./chathistorydb";


export class WavityChatappAdminDB extends Base {
    private db;
    private pgp;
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

    postChatMessage(tableId: string | undefined
        , cId: string
        , message: string
        , timestamp: string
        , sender: SENDER
        , res: Response) {
    
        if(tableId === undefined || tableId === null) {
            this.db.one(config.queries.findTableIdForCustomer, cId)
            .then((findTableIdData) => {
                this.chatHistoryDB?.postChatMessage(cId, message, timestamp, sender, res, findTableIdData.tableid);
                // if(data.length === 1) {
                //     //const chDB = pgp(config.CH);
                //     var tableDetails = data[0];
                    
                //     cache.put(cId, data[0].tableid)
                //     chDB.any(config.queries.postChatMessage, [tableDetails.tableid, message, timestamp, sender])
                //         .then(_ => {
                //             res.send({
                //                 success: true
                //             })
                //         })
                //         .catch(error => {
                //             res.status(500);
                //             res.send({
                //                 error: error.message
                //             })
                //         })
                // }
            })
            .catch(error => {
                res.status(500);
                res.send({
                    error: error.message
                })
            })
        }
        else {
            this.chatHistoryDB?.postChatMessage(cId, message, timestamp, sender, res, tableId)
            // const chDB = pgp(config.CH);
            // chDB.any(config.queries.postChatMessage, [tableId, message, timestamp, sender])
            //     .then(_ => {
            //         res.send({
            //             success: true
            //         })
            //     })
            //     .catch(error => {
            //         res.status(500);
            //         res.send({
            //             error: error.message
            //         })
            //     })
        }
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

    isChatHistoryCreated(cId: string, res: Response) {
        this.db.one(config.queries.isChatHistoryCreated, cId)
        .then(_ => {
            res.send({
                cId: cId,
                exists: true
            })
        })
        .catch(error => {
            console.log(error.message);
            res.status(500);
            res.send({
                cId: cId,
                exists: false,
                error: error.message
            })
        })
    }
}