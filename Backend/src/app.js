const express = require("express");
const app = express();
const cookie = require("cookie-parser");

// Routes 
const authRouter = require("./routes/auth.route");

app.use(express.json());
app.use(cookie());
app.use(express.urlencoded({ extended: true }));


app.use("/api/auth/", authRouter);



module.exports = app;


