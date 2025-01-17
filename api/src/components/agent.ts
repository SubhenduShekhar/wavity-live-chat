import { Request, Response, Router as router } from "express";
import bodyParser from "body-parser";
import { INVISIBLE } from "../interfaces";
import { dbConfig } from "../db/dbconnect";

const rt = router();

var jsonParser = bodyParser.json()

// {
//     "username": ""
// }
rt.route("/register")
    .post(jsonParser, (req: Request, res: Response) => {
        dbConfig.agent.registerAgent(INVISIBLE, 
            null,
            req.body.username,
            res)
    });

// {
//     "username": ""
// }
rt.route("/login")
    .post(jsonParser, (req: Request, res: Response) => {
        dbConfig.agent.login(req.body.username,
            req.body.lastAvailable,
            res
        );
    });

rt.route("/status")
    .post(jsonParser, (req: Request, res: Response) => {
        dbConfig.agent.setStatus(req.body.username,
            req.body.status,
            res
        );
    })

rt.route("/username/:username/status/get")
    .get(jsonParser, (req: Request, res: Response) => {
        dbConfig.agent.getStatus(req.params.username,
            res
        )
    })

export default rt;