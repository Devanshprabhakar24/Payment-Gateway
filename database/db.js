import mongoose from 'mongoose';
const MAX_RETRY = 3;
const RETRY_DELAY = 5000; // in milliseconds



class DatabaseConnection {
    constructor() {
        this.retryCount = 0;
        this.isConnected = false;
        mongoose.set("strictQuery", true);
        mongoose.connection.on('connected', () => {
            console.log("MongoDB connected successfully");
            this.isConnected = true;
        });
        mongoose.connection.on('error', (err) => {
            console.log("Error connecting to MongoDB:", err);
            this.isConnected = false;
            this.handleConnectionError();
        });
        mongoose.connection.on('disconnected', async () => {
            console.log("MongoDB disconnected");
            this.isConnected = false;
            await this.handleDisconnect();
        });


        this.connectWithRetry();
    }

    async connect() {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is not defined in environment variables");
        }

        const connectionOptions = {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            family: 4 // Use IPv4, skip IPv6
        };

        if (process.env.NODE_ENV === "development") {
            mongoose.set("debug", true);
        }

        await mongoose.connect(process.env.MONGO_URI, connectionOptions);
        this.retryCount = 0; // reset retry count on successful connection
    }

    async connectWithRetry() {
        try {
            await this.connect();
        } catch (err) {
            console.error("MongoDB connection error:", err);
            await this.handleDisconnect();
        }
    }

    async handleConnectionError() {
        if (this.retryCount < MAX_RETRY) {
            this.retryCount++;
            console.log(`Retrying MongoDB connection (${this.retryCount}/${MAX_RETRY}) in ${RETRY_DELAY / 1000} seconds...`);
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
            return this.connectWithRetry();
        } else {
            console.error("Max MongoDB connection retries reached. Exiting process.");
            process.exit(1);
        }
    }
    async handleDisconnect() {
        console.log(
            "MongoDB disconnected. Attempting to reconnect..."
        )
        await this.connect();

    }

    async closeConnection() {
        try {
            await mongoose.connection.close()
            console.log("MongoDB connection closed");
        } catch (error) {
            console.error("Error closing MongoDB connection:", error);
            process.exit(1);
        }
    }

    getConnectionStatus() {
        return {
            isConnected: this.isConnected,
            readyState: mongoose.connection.readyState,
            host: mongoose.connection.host,
            name: mongoose.connection.name
        };
    }
}

//create a singleton instance
const dbconnection = new DatabaseConnection();
export default dbconnection.connect.bind(dbconnection);
export const getDBstatus = dbconnection.getConnectionStatus.bind(dbconnection);
export const closeDBconnection = dbconnection.closeConnection.bind(dbconnection);
