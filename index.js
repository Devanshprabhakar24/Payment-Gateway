import dotenv from "dotenv";
import e from "express";
import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Sanitizer from "express-mongo-sanitize";
import hpp from "hpp";
import cors from "cors";
import cookie from "cookie-parser";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;


//global rate limiting middleware
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, //15 minutes
    limit: 100,
    message: "Too many requests from this IP, please try again after 15 minutes"
})
//seurity middlewares
app.use("/api", limiter);
app.use(helmet());
app.use(Sanitizer());
app.use(hpp());

//Body parser middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
//logging middleware   
if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
}

//cors
app.use(cors({
    origin: process.env.CLIENT_URL || "https://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "device-remember-me", "X-Requested-With", "Accept", "Origin", "Access-Control-Allow-Credentials"],
}))

///global error handler 
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(err.status || 500).json({
        status: "error",
        message: `Something went wrong! ||err.message`,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack })
    })

})

//api routes

app.use((req, res) => {
    res.status(404).json({
        status: "fail",
        message: "The requested route does not exist"
    })
})











app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});