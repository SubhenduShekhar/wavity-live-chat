import { Socket } from "socket.io";
import { C_MESSAGE, MESSAGE } from "./interfaces";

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