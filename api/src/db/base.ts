import { Response } from "express";
import pgp_ from "pg-promise";
import pg from "pg-promise/typescript/pg-subset";

export abstract class Base {
    protected abstract db: pgp_.IDatabase<{}, pg.IClient>;
	protected abstract pgp: pgp_.IMain<{}, pg.IClient>;
	
    protected initOptions = {
        query(e: any) {
          console.log(e.query);
        }
    };

    protected errorResponse(message: string, res: Response) {
      res.status(500);

      res.send({
        success: false,
        error: message
      })
    }
}