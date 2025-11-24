import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))

app.use(express.json({limit: '16kb '}));

app.use(express.urlencoded({ extended: true, limit: "16kb"}));

app.use(express.static("public"));

app.use(cookieParser())


// routes would go here

import userRouter from "./routes/user.route.js";

// routes declaration
// making a middleware for bringing the routes
app.use("/api/v1/users", userRouter)

export default app;