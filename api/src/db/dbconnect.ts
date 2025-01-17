import Agents from "./agents";
import { ChatHistoryDB } from "./chathistorydb";
import { Queues } from "./queues";
import { WavityChatappAdminDB } from "./wavityChatappAdmin";
import * as cache from "memory-cache";


export const dbConfig = {
    chatHistory: new ChatHistoryDB(),
    wavityChatappAdminDB: new WavityChatappAdminDB(),
    queues: new Queues(),
    agent: new Agents(),
    cache: cache
}