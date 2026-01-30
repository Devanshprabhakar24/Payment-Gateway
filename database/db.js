import mongoose from 'mongoose';
const MAX_RETRY=3;
const RETRY_DELAY=5000; // in milliseconds


class DatabaseConnection{
    constructor(){
        this.retryCount=0;
        this.connectWithRetry();
        this.isConnected=false;

        mongoose.set("strictQuery", true);
        mongoose.connection.on('connected',()=>{
            console.log("MongoDB connected successfully");
           this.isConnected=true;
        })
        mongoose.connection.on('error',(err)=>{
            console.log("Error connecting to MongoDB:",err);
            this.isConnected=false;
        })

        mongoose.connection,on('disconnected',()=>{  
            console.log("MongoDB disconnected")
            this.isConnected=false;
         })  
    }
}