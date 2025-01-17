import { Base } from "./base";
import pgp_ from "pg-promise";
import * as config from "../config.json";
import { Response } from "express";

export class Queues extends Base {
    protected db;
    protected pgp;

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
                success: true,
                issueId: issueId
            })
        })
        .catch((error: Error) => {
            res.status(500);
            res.send({
                success: false,
                error: error.message
            })
        })
    }

    count(res: Response) {
        this.db.one(config.queries.queue.count)
        .then(data => res.send({
            success: true,
            count: data.count
        }))
        .catch((error: Error) => this.errorResponse(error.message, res))
    }

    getFirstInQueue(res: Response) {
        this.db.one(config.queries.queue.getFirst)
        .then(data => this.pop(data.issueid, res))
        .catch((error: Error) => this.errorResponse(error.message, res))
    }
}