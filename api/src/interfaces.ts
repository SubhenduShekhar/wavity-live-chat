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
export const OPEN = "open";
export const ONLINE = "Online";
export const AWAY = "Away";
export const INVISIBLE = "Invisible";
export const NO_DATA_RETURNED = "No data returned from the query.";

export type SENDER = "client" | "agent" | "system"
export type STATUS = "closed" | "open" | "in progress"
export type AGENT_STATUS = "Online" | "Away" | "Invisible"

export interface MessageObject {
    message: string,
    timestamp: string,
    sender: SENDER
}