import { Request, response, Response, Router as router } from "express";
import bodyParser from "body-parser";
import { dbConfig } from "../db/dbconnect";

const rt = router();

var jsonParser = bodyParser.json()

rt.route("/push")
    .post(jsonParser, (req: Request, res: Response) => {
        dbConfig.queues.push(req.body.issueId, res);
    });

rt.route("/pop")
    .post(jsonParser, (req: Request, res: Response) => {
        dbConfig.queues.pop(req.body.issueId, res);
    });

rt.route("/count")
    .get(jsonParser, (req: Request, res: Response) => {
        dbConfig.queues.count(res);
    });

rt.route("/getFirst")
    .get(jsonParser, (req: Request, res: Response) => {
        dbConfig.queues.getFirstInQueue(res);
    })

export default rt;