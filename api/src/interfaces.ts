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

export type SENDER = "client" | "agent" | "system"

export interface MessageObject {
    message: string,
    timestamp: string,
    sender: SENDER
}