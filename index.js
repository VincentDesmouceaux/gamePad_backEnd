require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const configureSecurity = require("./middlewares/security");
const app = express();

configureSecurity(app);

app.use(express.json({ limit: "100kb" }));

mongoose.set("strictQuery", true);

const gameRoutes = require("./routes/game");
const userRoutes = require("./routes/users");
const mygamesRoutes = require("./routes/mygames");
app.use(mygamesRoutes);
app.use(userRoutes);
app.use(gameRoutes);




app.get("/health", (_req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        status: connected ? "healthy" : "unavailable",
        database: connected ? "connected" : "disconnected"
    });
});



app.use((_req, res) => {
  res.status(404).json({
    message: "This route doesn't exist"
  });
});

// Centralized HTTP error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error("Internal request error", err.name);
  res.status(status).json({ message: status === 413 ? "Payload too large" : status === 400 ? "Invalid request" : status === 500 ? "Internal server error" : "Request rejected" });
});

async function start(){
  await mongoose.connect(process.env.MONGODB_URI);
  await require('./models/User').createIndexes();
  app.listen(process.env.PORT,()=>console.log('Server started'));
}
start().catch(error=>{console.error('Startup failed:',error.name);process.exit(1);});
