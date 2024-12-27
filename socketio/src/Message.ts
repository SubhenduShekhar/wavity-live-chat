import { Socket } from "socket.io";
import { CustomerQuery, MESSAGE, MessageObject, ROOMS } from "./interfaces";
import { MessagingBase } from "./MessagingBase";
import { API } from "./api";
import * as config from "./config.json";

export class MessageBuilder extends MessagingBase {
    /**
     * Maps to cId/customer id
     */
    private id: string | undefined;
    public history: MessageObject[] = [];
    public isChatHistoryCreated: boolean = false;
    private api: API;
    
    ticketUserInfo: CustomerQuery = {
        contactNo: undefined,
        email: undefined,
        name: undefined
    }

    constructor(socket?: Socket) {
        super(socket);
        this.api = new API();
        
        if(this.id === undefined) {
            this.socket = socket;
        }
    }

    public setUserId(userId: string) {
        this.id = userId;
    }

    private getLastMessage(indexFromLast?: number) {
        if(this.history.length > 0) {
            if(indexFromLast === undefined)
                return this.history[this.history.length - 1].message;
            else
                return this.history[this.history.length - indexFromLast].message;
        }
    }

    identifyMsg(msg: string, timestamp: string) {
        if(msg.toLowerCase().includes("talk to an agent")) {
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            })
            this.talkToAnAgentFlow();
        }
        else if(this.getLastMessage() && (this.getLastMessage() !== msg)) {
            this.getDataFromMessage(msg, timestamp);
        }
        else {
            this.socket?.emit(MESSAGE, "I cannot undertand you. Please try again");
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            })
        }
        this.api.pushMessageToHistory({
            cId: this.id,
            message: msg,
            timestamp: timestamp,
            sender: "client"
        });
    }
    
    private talkToAnAgentFlow() {
        this.history.push({
            message: "Your name ?",
            timestamp: (new Date()).toISOString(),
            sender: "system"
        });
        this.emitToCustomer("Your name ?");
    }

    private getDataFromMessage(msg: string, timestamp: string) {
        if(this.getLastMessage() === "Your name ?" && this.ticketUserInfo.name === undefined) {
            this.ticketUserInfo.name = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            })
            this.emitToCustomer("Your email ?");
            this.history.push({
                message: "Your email ?",
                timestamp: (new Date()).toString(),
                sender: "system"
            })
        }
        else if(this.getLastMessage() === "Your email ?" && this.ticketUserInfo.email === undefined) {
            this.ticketUserInfo.email = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "agent"
            })
            this.emitToCustomer("Your contact number ?");
            this.history.push({
                message: "Your contact number ?",
                timestamp: (new Date()).toString(),
                sender: "system"
            })
        }
        else if(this.getLastMessage() === "Your contact number ?" && this.ticketUserInfo.contactNo === undefined) {
            this.ticketUserInfo.contactNo = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            })

            this.api.createIssue(config.services.createIssue, {
                userDetails: this.ticketUserInfo,
                id: this.id,
                messages: this.history
            }, (response) => {
                this.api.pushToQueue({
                    issueId: response.issueId
                }, () => {
                    ROOMS.push(response.issueId);
                    this.emitToCustomer(response.message);
                })
                // Join a room
                // this.socket?.join(response.issueId)
            })
        }
    }
}