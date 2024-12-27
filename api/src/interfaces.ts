export interface CustomerQuery {
    name?: string,
    email?: string,
    contactNo?: string,
    status: STATUS
}

export const CONNECTION = "connection";
export const MESSAGE = "message";
export const C_MESSAGE = "c_message";
export const A_MESSAGE = "a_message"
export const DISCONNECT = "disconnect";
export const USER_DETAILS = "user-details";
export const OPEN = "open"

export type SENDER = "client" | "agent" | "system"
export type STATUS = "closed" | "open" | "in progress"

export interface MessageObject {
    message: string,
    timestamp: string,
    sender: SENDER
}