import { Socket } from "socket.io";
import { CustomerQuery, MESSAGE, MessageObject, ROOMS } from "./interfaces";
import { getMessage, MessagingBase } from "./MessagingBase";
import { API } from "./api";
import * as config from "./config.json";
import { response } from "express";

export class MessageBuilder extends MessagingBase {
    /**
     * Maps to cId/customer id
     */
    private id: string | undefined;
    public history: MessageObject[] = [];
    public isChatHistoryCreated: boolean = false;
    private api: API;
    private roomId: string = "";
    private issueId: number = -1;
    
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
        this.api.getIssueDetailsByCID(userId, (response => {
            this.issueId = response.issueid;
        }))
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
            this.socket?.emit(MESSAGE, getMessage("I cannot undertand you. Please try again", "system"));
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            })
        }
        // if(this.issueId !== -1)
            this.pushMessage(msg, timestamp, "client")
    }

    public pushMessage(message: string, timestamp: string, sender: string) {
        this.api.pushMessageToHistory({
            issueId: this.issueId,
            message: message,
            timestamp: timestamp,
            sender: sender
        });
    }
    
    private talkToAnAgentFlow() {
        this.history.push({
            message: "Your name ?",
            timestamp: (new Date()).toISOString(),
            sender: "system"
        });
        this.emitToCustomer(getMessage("Your name ?", "system"));
    }

    public setRoomId(roomId: string) {
        this.roomId = roomId;
    }

    public getRoomId() {
        return this.roomId;
    }

    public setIssueId(issueId: number) {
        this.issueId = issueId;
    }

    public getIssueId() {
        return this.issueId;
    }

    private getDataFromMessage(msg: string, timestamp: string) {
        if(this.getLastMessage() === "Your name ?" && this.ticketUserInfo.name === undefined) {
            this.ticketUserInfo.name = msg;
            this.history.push({
                message: msg,
                timestamp: timestamp,
                sender: "client"
            })
            this.emitToCustomer(getMessage("Your email ?", "system"));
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
            this.emitToCustomer(getMessage("Your contact number ?", "system"));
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
                this.issueId = response.issueId;
                console.log("Response issueId : " + response.issueId.toString())
                console.log("this issueId : " + this.issueId.toString())
                ROOMS.push(response.issueId.toString());
                this.emitToCustomer(getMessage(response.message, "system"));

                console.log("Customer is joining at : " + response.issueId.toString());
                // Join a room
                this.setRoomId(response.issueId.toString());
                this.socket?.join(response.issueId.toString())
            })
        }
    }
}