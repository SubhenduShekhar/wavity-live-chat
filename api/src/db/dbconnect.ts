// import * as config from "../config.json";
// import pgp_ from "pg-promise";
// import { CustomerQuery } from "../interfaces";
// import { Response } from "express";
// import { callUpdateChatHistoryTracker } from "../utils";
// import * as cache from "memory-cache";

import { ChatHistoryDB } from "./chathistorydb";
import { WavityChatappAdminDB } from "./wavityChatappAdmin";
import * as cache from "memory-cache";

// const initOptions = {
//     query(e: any) {
//       console.log(e.query);
//     }
// };
// const pgp = pgp_(initOptions)

// // export function createIssue(data: CustomerQuery, id: string | undefined, 
// //     callBack: (data: any, res: Response) => void, res: Response) {
// //     if(id) {
// //         const db = pgp(config.WCA);

// //         db.any(config.queries.createIssue, [data.name, data.email, data.contactNo, id])
// //         .then(data => {
// //             console.log(data);
            
// //             callBack(data, res)
// //         })
// //         .catch(error => {
// //             console.log(error)

// //             res.status(500);
// //             res.send({
// //                 error: error.message,
// //                 handler: "dbconnect.createIssue()"
// //             })
// //         })
// //     }
// //     else console.log("Undefined id : " + id);
// // }

// // export function createChatHistoryTable(customerId: string, res: Response) {

// //     callUpdateChatHistoryTracker(customerId, (data: any) => {
// //         const db = pgp(config.CH);
// //         // Create chat history table
// //         db.any(config.queries.createChatHistoryTable.replace("<TABLE_NAME>", data.tableid))
// //         .then(() => {
// //             res.status(201)
// //             data["ChatHistoryTable"] = "Created";
// //             cache.put(customerId, data.tableid);
// //             res.send(data)
// //         })
// //         .catch(error => {
// //             if(error.message.includes("already exists")) {
// //                 res.status(200);
// //                 data["ChatHistoryTable"] = "EXISTS";
// //                 res.send(data)
// //             }
// //             else {
// //                 res.status(200);
// //                 data["error"] = error.message;
// //                 res.send(data)
// //             }
// //         })
// //     }, res)
// // }

// // export function updateChatHistoryTracker(customerId: string, res: Response) {
// //     const db = pgp(config.WCA);

// //     db.any(config.queries.findCustomerInChatHistory, customerId)
// //         .then((data) => {
// //             // If no data is found with given cID, then create one
// //             if(data.length === 0) {
// //                 // Add customer id to the tracker table
// //                 db.any(config.queries.putChatHistoryTracker, customerId)
// //                     .then(() => {
// //                         db.any(config.queries.getTableIdByCustomerId, customerId)
// //                             .then((data) => {
// //                                 console.log(data);
// //                                 res.status(200)
// //                                 data[0]["tableTracker"] = "UPDATED";
// //                                 res.send(data[0])
// //                             })
// //                             .catch(error => {
// //                                 console.log(error)
// //                                 res.send({
// //                                     error: error.message
// //                                 })
// //                             })
// //                     })
// //                     .catch(error => {
// //                         res.status(500);
// //                         res.send({
// //                             error: error.message
// //                         })
// //                     })
// //             }
// //             // If data found with given cID, then return existing one
// //             else {
// //                 res.status(200);
// //                 data[0]["tableTracker"] = "EXISTS";
// //                 res.send(data[0]);
// //             }
// //         })
// //         .catch(error => {
// //             res.status(500);
// //             res.send({
// //                 error: error.message
// //             })
// //         })    
// // }

// // export function postChatMessage(tableId: string | undefined
// //     , cId: string
// //     , message: string
// //     , timestamp: string
// //     , sender: string
// //     , res: Response) {
// //     const db = pgp(config.WCA);

// //     if(tableId === undefined || tableId === null) {
// //         db.any(config.queries.findTableIdForCustomer, cId)
// //         .then((data) => {
// //             if(data.length === 1) {
// //                 const chDB = pgp(config.CH);
// //                 var tableDetails = data[0];
                
// //                 cache.put(cId, data[0].tableid)
// //                 chDB.any(config.queries.postChatMessage, [tableDetails.tableid, message, timestamp, sender])
// //                     .then(_ => {
// //                         res.send({
// //                             success: true
// //                         })
// //                     })
// //                     .catch(error => {
// //                         res.status(500);
// //                         res.send({
// //                             error: error.message
// //                         })
// //                     })
// //             }
// //         })
// //         .catch(error => {
// //             res.status(500);
// //             res.send({
// //                 error: error.message
// //             })
// //         })
// //     }
// //     else {
// //         const chDB = pgp(config.CH);
// //         chDB.any(config.queries.postChatMessage, [tableId, message, timestamp, sender])
// //             .then(_ => {
// //                 res.send({
// //                     success: true
// //                 })
// //             })
// //             .catch(error => {
// //                 res.status(500);
// //                 res.send({
// //                     error: error.message
// //                 })
// //             })
// //     }
// // }

// // export function getChatTableId(cId: string, callBack: (tableId: string) => void, res: Response) {
// //     const wdb = pgp(config.WCA);

// //     wdb.any(config.queries.getTableIdByCustomerId, cId)
// //         .then((data) => {
// //             if(data.length === 1)
// //                 callBack(data[0].tableid)
// //             else {
// //                 res.status(500);
// //                 res.send({
// //                     error: "More than 1 table id found for cId - " + cId
// //                 })
// //             }
// //         })
// //         .catch(error => {
// //             res.status(500).send({
// //                 error: error.message
// //             })
// //         })
// // }

// // export function getChatHistory(tableId: string, res: Response) {
// //     const chDb = pgp(config.CH);

// //     chDb.any(config.queries.getChatHistory.replace("<TABLE_NAME>", tableId))
// //         .then(data => {
// //             res.send(data)
// //         })
// //         .catch(error => {
// //             res.status(500);
// //             res.send({
// //                 error: error.message
// //             })
// //         })
// // }

// // export function isChatHistoryCreated(cId: string, res: Response) {
// //     const db = pgp(config.WCA);

// //     db.one(config.queries.isChatHistoryCreated, cId)
// //         .then(_ => {
// //             res.send({
// //                 cId: cId,
// //                 exists: true
// //             })
// //         })
// //         .catch(error => {
// //             console.log(error.message);

// //             res.status(500);
// //             res.send({
// //                 cId: cId,
// //                 exists: false,
// //                 error: error.message
// //             })
// //         })
// // }


export const dbConfig = {
    chatHistory: new ChatHistoryDB(),
    wavityChatappAdminDB: new WavityChatappAdminDB(),
    cache: cache
}