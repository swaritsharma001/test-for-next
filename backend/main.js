import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import userRouter from "./routes/userRouter.js"
import dataRouter from "./routes/dataRouter.js"
import pageRouter from "./routes/pageRouter.js"
import teamRouter from "./routes/teamRouter.js"
import aiRouter from "./routes/aiRouter.js"
//importy any schema
import User from "./models/User.js"
import session from "express-session"


async function connect() {
  await mongoose.connect("mongodb+srv://thegangstaguy001:v8uZhle7W43jKERL@cluster0.nh1ewxi.mongodb.net/RoreReality?retryWrites=true&w=majority");
  console.log('Connected to MongoDB');
}

connect()

async function t(){
  const s =await User.find({})
  console.log(s)
}
t()

const app = express();
app.use(express.json())
app.use(session({
  secret: "my-secret",
  resave: false,
}))


app.use(cors({
  origin: ["https://de2188ba-a013-47d8-93f5-8cf4ece263b2-00-hzjrfa00bhsi.sisko.replit.dev:3001", "https://390844e2-a2b5-4a2d-8020-69e99487059a-00-1xjco07t79r6e.sisko.replit.dev"],
  credentials: true,
  optionsSuccessStatus: 200
}));

// Performance middleware
app.use((req, res, next) => {
  // Add performance headers
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

app.use("/user", userRouter)
app.use("/property", dataRouter)
app.use("/page", pageRouter)
app.use("/team", teamRouter)
app.use("/chat", aiRouter)

app.get("/api", (req, res)=>{
  res.json({message: "Hello from server"})
});

app.listen(3000, ()=>{
  console.log("Server is running on port 3000")
})