import { Response } from "express";
import { Base } from "./base";
import pgp_ from "pg-promise";
import * as config from "../config.json";
import pg from "pg-promise/typescript/pg-subset";
import { isNullOrEmpty } from "../utils";

export default class Agents extends Base {
    protected db: pgp_.IDatabase<{}, pg.IClient>;
    protected pgp: pgp_.IMain<{}, pg.IClient>;

    constructor() {
        super();
        this.pgp = pgp_(this.initOptions);
        this.db = this.pgp(config.WCA);
    }

    registerAgent(status: string, lastAvailable: string | null, username: string, res: Response) {
        if(status === undefined || status === null)
            this.errorResponse("registerAgent(): status is either null or undefined", res);
        if(username === undefined || username === null)
            this.errorResponse("registerAgent(): username is either null or undefined", res);
        
        this.db.one(config.queries.agent.getAgentByUserName, [username])
        .then(data => res.send({
            success: true,
            status: "EXISTS",
            userDetails: {
                agentid: data.agentid,
                status: data.status,
                lastAvailable: data.lastavailable,
                username: data.username
            }
        }))
        .catch(error => {
            if(error.message === "No data returned from the query.") {
                this.db.any(config.queries.agent.register, [username])
                .then(_ => {
                    this.db.one(config.queries.agent.getAgentByUserName, [username])
                    .then(data => {
                        res.send({
                            success: true,
                            status: "CREATED",
                            userDetails: {
                                agentid: data.agentid,
                                status: data.status,
                                lastAvailable: data.lastavailable,
                                username: data.username
                            }
                        })
                    })
                    .catch(error => this.errorResponse(error.message, res));
                })
                .catch(error => this.errorResponse(error.message, res));
            }
            else this.errorResponse(error.message, res);
        });
    }

    login(username: string, lastAvailable: string, res: Response) {
        if(username === undefined || username === null)
            this.errorResponse("login(): username cannot be null or undefined", res);
        if(lastAvailable === undefined || lastAvailable === null)
            this.errorResponse("login(): lastAvailable timestamp cannot be null or undefined", res);

        this.db.any(config.queries.agent.login, [lastAvailable, username])
        .then(_ => res.send({
            success: true
        }))
        .catch(error => this.errorResponse(error.message, res));
    }

    setStatus(username: string, status: string, res: Response) {
        if(username === undefined || username === null)
            this.errorResponse("setStatus(): username cannot be null or undefined", res);
        if(status === undefined || status === null)
            this.errorResponse("setStatus(): status cannot be null or undefined", res);
        if(!config.status.includes(status))
            this.errorResponse("setStatus(): invalid status - " + status, res);

        this.db.any(config.queries.agent.setStatus, [username, status])
        .then(_ => res.send({
            success: true,
            username: username,
            status: status
        }))
        .catch(error => this.errorResponse(error.message, res));
    }

    getStatus(username: string, res: Response) {
        if(isNullOrEmpty(username))
            this.errorResponse("Agents.getStatus(): username cannot be null or undefined", res);

        this.db.one(config.queries.agent.getAgentByUserName, username)
        .then(data => res.send(data))
        .catch((error: Error) => this.errorResponse(error.message, res));
    }
}