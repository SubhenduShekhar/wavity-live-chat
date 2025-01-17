import express from "express";
import chapi from "./components/chatHistoryTable";
import issueControler from "./components/createIssue";
import queue from "./components/queue";
import agent from "./components/agent";
import cors from "cors";

const PORT: number = 8080;

const app = express();

app.use(cors())

app.use("/", chapi)
app.use("/issue", issueControler)
app.use("/queue", queue)
app.use("/agent", agent)

app.listen(PORT, () => {
    console.log("Listening to port " + PORT)
});