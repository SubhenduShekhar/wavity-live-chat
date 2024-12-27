import { Base } from "./base";
import pgp_ from "pg-promise";
import * as config from "../config.json";
import { Response } from "express";

export class Queues extends Base {
    private db;
    private pgp;

    constructor() {
        super();
        this.pgp = pgp_(this.initOptions);
        this.db = this.pgp(config.WCA);
    }

    push(issueId: string, res: Response) {
        this.db.any(config.queries.queue.push, issueId)
            .then(data => {
                res.send({
                    status: "success"
                })
            })
            .catch((error: Error) => {
                res.status(500);
                res.send({
                    error: error.message
                })
            })
    }

    pop(issueId: string, res: Response) {
        this.db.any(config.queries.queue.pop, issueId)
        .then(data => {
            res.send({
                status: "success"
            })
        })
        .catch((error: Error) => {
            res.status(500);
            res.send({
                error: error.message
            })
        })
    }
}