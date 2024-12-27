import { Request, response, Response, Router as router } from "express";
import bodyParser from "body-parser";
import * as config from "../config.json";
import { MessageObject, OPEN, SENDER } from "../interfaces";
import { dbConfig } from "../db/dbconnect";

const rt = router();

var jsonParser = bodyParser.json()

/** Redirected with /issue */

rt.route("/:cId/iscreated")
    .get((req: Request, res: Response) => {
        dbConfig.wavityChatappAdminDB.isChatHistoryCreated(req.params.cId, res);
    })

// {
//     userDetails: {
//         name,
//         contactNo,
//         email
//     },
//     id,
//     messages: MessageObject[]
// }
rt.route("/create")
    .post(jsonParser, (req: Request, res: Response) => {
        dbConfig.wavityChatappAdminDB.createIssue({
            name: req.body.userDetails.name,
            contactNo: req.body.userDetails.contactNo,
            email: req.body.userDetails.email,
            status: OPEN
        }, req.body.id, (data: any, res: Response) => {
            console.log(data)
            setupChatHistory(req.body.id, req.body.messages, res);
        }, res);
    })

function setupChatHistory(id: string, messages: MessageObject[], res: Response) {
    var url: string = config.services.createChatHistory;

    console.log(JSON.stringify({
        cID: id
    }));
    
    fetch(url, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            cId: id
        })
    })
    .then(response => response.json())
    // .then(response => response.json())
    // TODO: impl. interface
    .then(data => {
        console.log(data)
        pushMessagesAfterIssueCreation(messages, data.tableid, res);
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

function pushMessagesAfterIssueCreation(messages: MessageObject[], id: string, res: Response) {
    for(let i = 0; i < messages.length; i ++) {

        pushMessageToHistory({
            text: messages[i].message,
            timestamp: messages[i].timestamp
        }, messages[i].sender, id, res);
    }
    res.send({
        success: true,
        issueId: id,
        status: "CREATED",
        message: "All our agents are offline. We will respond once agents are available"
    })
}

function pushMessageToHistory(msg: any, sender: SENDER, id: string, res: Response): void {
    checkIfIssueCreated(id, async () => {
        return fetch(config.services.pushToChatHistory, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cId: id,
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

function checkIfIssueCreated(cId: string, existsCallBack: () => void, noExistsCallBack: () => void, res: Response) {
    //export URL to config
    const url: string = "http://localhost:8080/issue/" + cId + "/iscreated";

    fetch(url, {
        method: "GET",
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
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

export default rt;