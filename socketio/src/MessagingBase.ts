import { Socket } from "socket.io";
import { C_MESSAGE, Message, MESSAGE, MessageObject, SENDER } from "./interfaces";

export class MessagingBase {
    protected socket?: Socket;

    constructor(socket?: Socket) {
        this.socket = socket;
    }

    protected emit(message: any) {
        this.socket?.emit(MESSAGE, message);
    }

    protected emitToCustomer(message: any) {
        this.socket?.emit(C_MESSAGE, message);
    }
}

export function getMessage(msg: string, sender: SENDER): Message {
    return {
        sender: sender,
        text: msg,
        timestamp: new Date().toISOString()
    }
}