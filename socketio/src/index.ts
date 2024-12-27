import { ExtendedError, Server, Socket } from "socket.io";
import { createServer } from "http";
import { MessageBuilder } from "./Message";
import { A_MESSAGE, C_MESSAGE, CONNECTION, DISCONNECT, NS_AGENT, NS_CUSTOMER, ROOMS, USER_DETAILS } from "./interfaces";
import * as config from "./config.json";

const httpServer = createServer();

const io = new Server(httpServer, config.cors);



io
    .of(NS_CUSTOMER)
    .on(CONNECTION, (socket) => {
        console.log("Client connected");
        var messageBuilder: MessageBuilder = new MessageBuilder(socket);

        socket.on(DISCONNECT, () => { 
            console.log('Client disconnected');
        });

        socket.on(C_MESSAGE, (msg) => {
            if(msg.text !== undefined && msg.text !== "")
                messageBuilder.identifyMsg(msg.text, msg.timestamp);
        });

        socket.on(USER_DETAILS, (userId) => {
            if(userId !== undefined && userId !== "")
                messageBuilder.setUserId(userId.text)
        });
    }
);

io
    .of(NS_AGENT)
    .on(CONNECTION, (socket) => {
        console.log("Agent connected");
        var messageBuilder: MessageBuilder = new MessageBuilder(socket);

        socket.on(DISCONNECT, () => { 
            console.log('Agent disconnected');
        });

        socket.on(A_MESSAGE, (msg) => {
            console.log(msg);
            console.log(ROOMS);
        });
    }
);

io.of(NS_CUSTOMER).use((socket: Socket, next: (err?: ExtendedError) => void) => {
    socket.emit("c_message", "Hi there.Thank you for reaching out. I'm here to help you.");
    next();
});

httpServer.listen(3000);