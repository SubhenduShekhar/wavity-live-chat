export interface CustomerQuery {
    name?: string,
    email?: string,
    contactNo?: string
}

export const CONNECTION = "connection";
export const MESSAGE = "message";
export const C_MESSAGE = "c_message";
export const A_MESSAGE = "a_message"
export const DISCONNECT = "disconnect";
export const USER_DETAILS = "user-details";
export const NS_CUSTOMER = "/customer";
export const NS_AGENT = "/agent";

export type SENDER = "client" | "agent" | "system"

export var ROOMS: string[] = [];

export interface MessageObject {
    message: string,
    timestamp: string,
    sender: SENDER
}

export const HEADERS = {
    'Content-Type': 'application/json'
}

export interface Message {
    text: string,
    timestamp: string,
    sender: SENDER
}