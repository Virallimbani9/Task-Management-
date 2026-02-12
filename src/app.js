const express = require("express");
const errorHandler = require("./middleware/error.middleware");
const requestLogger = require("./middleware/logger.middleware");

const mainRoutes = require("./routes/main.routes");

const app = express();

app.use(express.json());

app.use(requestLogger);

app.use("/api", mainRoutes);

app.use(errorHandler);

module.exports = app;
