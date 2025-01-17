import { Request, Response, Router as router } from "express";
import bodyParser from "body-parser";
import * as cache from "memory-cache";
import { dbConfig } from "../db/dbconnect";

const rt = router();

var jsonParser = bodyParser.json()

rt
    .route("/chathistory/table/create")
    .post(jsonParser, (req: Request, res: Response) => {
        if(req.body.cId === undefined) {
            res.status(500)
            res.send("/chathistory/table/create: cID(customer id) is not provided")
        }
        createTable(req.body, res)
});

rt
    .route("/chathistory/reference/update")
    .put(jsonParser, (req: Request, res: Response) => {
        if(req.body.cId === undefined) {
            res.status(500)
            res.send("/chathistory/reference/update: cId(customer id) is not provided")
        }
        dbConfig.wavityChatappAdminDB.updateChatHistoryTracker(req.body.cId, res)
});

/**
 * {
 *      "cId": "",
 *      "message": "",
 *      "timestamp": "",
 *      "sender": "agent" | "customer"
 * }
 */
rt
    .route("/chathistory/push")
    .post(jsonParser, (req: Request, res: Response) => {
        if(req.body.issueId === undefined) {
            res.status(500)
            res.send({
                "error": "/chathistory/push: issueId is not provided"
            })
        }
        if(req.body.message === undefined) {
            res.status(500)
            res.send({
                "error": "/chathistory/push: message is not provided"
            })
        }
        if(req.body.sender === undefined) {
            res.status(500)
            res.send({
                "error": "/chathistory/push: sender is not provided"
            })
        }
        postMessage(req.body, res);
})

rt
    .route("/chathistory/:cId/get")
    .get(jsonParser, (req: Request, res: Response) => {
        if(req.params.cId === undefined || req.params.cId === null) {
            res.status(500)
            res.send({
                "error": "/chathistory/:customerid/get: cId(customer id) is not provided"
            })
        }

        dbConfig.wavityChatappAdminDB.getChatTableId(req.params.cId, (tableid: string) => {
            dbConfig.chatHistory.getChatHistory(tableid, res);
        }, res)
    });

rt.route("/chathistory/issueId/:issueId/get")
    .get(jsonParser, (req: Request, res: Response) => {
        dbConfig.wavityChatappAdminDB.getChatHistoryTableByIssueIdFromQueue(req.params.issueId, res);
    });

function createTable(body: any, res: Response) {
    dbConfig.chatHistory.createChatHistoryTable(body.cId, res)
}

function postMessage(body: any, res: Response) {
    dbConfig.chatHistory.postChatMessage(body.issueId, body.message, body.timestamp, body.sender, res)
}

export default rt;