import mongoose from "mongoose"
import { DB_NAME } from "../constants.js"

const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        // console.log("mongo db host: ", connectionInstance)
        // console.log(`${process.env.MONGODB_URI}`)
    } catch (err) {
        
        console.log("error connecting to mongodb", err);
        process.exit(1);
    }
}

export default connectDB

// just a connection function that connects to mongodb