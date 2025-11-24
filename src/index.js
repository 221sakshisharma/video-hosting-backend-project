// require("dotenv").config({path: "./env"});

// this file is the entry point of the application

import connectDB from "./db/index.js";
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config({ 
    path: './.env'
});    

connectDB()
.then(
    () => {
        app.listen(process.env.PORT || 8000, () => {
            console.log(`app is listening on port ${process.env.PORT}`)
        })

        app.on("error", (err) => {
            console.log("app error", err);
            process.exit(1);
        })
    }
)
// this is just a safety function but here error is already handles in the connectDB try-catch
// .catch((err) => {
//     console.log("errrrrrrrror")
// })

/*
// First approach
import mongoose from "mongoose";
import { DB_NAME } from "./constants.js";
import express from "express";
const app = express();

;(async () => {
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)

        // mongo db is connected but if app is not able to talk to it
        app.on("error", (err) => {
            console.log("app error", err);
        })

        app.listen(process.env.PORT, () => {
            console.log(`app is listening on port ${process.env.PORT}`)
        })
    } catch (err){
        console.log("error connecting", err);
    }
})()*/
