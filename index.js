require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const configureSecurity = require("./middlewares/security");
const app = express();

configureSecurity(app);

app.use(express.json({ limit: "100kb" }));

mongoose.set("strictQuery", true);
mongoose.connect(process.env.MONGODB_URI);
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

app.listen(process.env.PORT, () => {
  console.log("Server started");
});
