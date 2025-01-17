import { Request, response, Response, Router as router, text } from "express";
import bodyParser from "body-parser";
import * as config from "../config.json";
import { MessageObject, OPEN, SENDER } from "../interfaces";
import { dbConfig } from "../db/dbconnect";
import { isNullOrEmpty } from "../utils";

const rt = router();

var jsonParser = bodyParser.json()

/** Redirected with /issue */

rt.route("/:issueId/iscreated")
    .get((req: Request, res: Response) => {
        dbConfig.wavityChatappAdminDB.isChatHistoryCreated(req.params.issueId, res);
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
        }, req.body.id, (data: any, res: Response) =>
            dbConfig
                .wavityChatappAdminDB
                .pushIssueToQueue(req.body.id, req.body.messages, res)
            , res);
    });

rt.route("/cId/:cId/get")
    .get(jsonParser, (req: Request, res: Response) => {
        dbConfig.wavityChatappAdminDB.getIssueDetailsByCID(req.params.cId, res);
    })

rt.route("/issueId/:issueId/get")
    .get(jsonParser, (req: Request, res: Response) => {
        if(isNullOrEmpty(req.params.issueId)) {
            res.status(500)
            res.send({
                success: false,
                error: "/issues/issueId/:issueId/get - issueId is null or empty"
            })
        }
        dbConfig.wavityChatappAdminDB.getIssueByIssueId(req.params.issueId, res);
    })

export default rt;