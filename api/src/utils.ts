import { Response } from "express";
import * as config from "./config.json";
import fetch from 'node-fetch';

export async function callUpdateChatHistoryTracker(cId: string, callBack: (data: any) => void, res: Response) {
    var url: string = config.services.updateChatHistoryTracker;
    fetch(url, {
        method: "PUT",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            cId: cId
        })
    })
    .then(response => response.json())
    .then(data => {
        callBack(data)
    })
    .catch(error => {
        res.status(500);
        res.send(error)
    })
}

export function isNullOrEmpty(testString: string | undefined | null) {
    if((testString === undefined) || (testString === null) || (testString === ""))
        return true;
    return false;
}