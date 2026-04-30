if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const methodOverride = require("method-override");

const User = require("./models/user");
const phoneRoutes = require("./routes/phone");
const userRoutes = require("./routes/user");

const app = express();

// MongoDB connection
const dbUrl = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/rohit-backend";

mongoose
    .connect(dbUrl)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.log("❌ MongoDB connection error:", err));

// EJS setup
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// Session configuration
const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 3600,
});

store.on("error", function (e) {
    console.log("SESSION STORE ERROR", e);
});

const sessionConfig = {
    store,
    secret: process.env.SECRET || "thisshouldbeabettersecret",
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week
        maxAge: 1000 * 60 * 60 * 24 * 7,
    },
};

app.use(session(sessionConfig));

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Make current user and flash messages available in all templates
app.use((req, res, next) => {
    res.locals.currUser = req.user || null;
    res.locals.success = req.session.success || "";
    res.locals.error = req.session.error || "";
    delete req.session.success;
    delete req.session.error;
    next();
});

// Routes
app.use("/phones", phoneRoutes);
app.use("/", userRoutes);

// Home route - redirect to phones
app.get("/", (req, res) => {
    res.redirect("/phones");
});

// 404 handler
app.use((req, res) => {
    res.status(404).send("Page Not Found");
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send("Something went wrong!");
});

const PORT = 8080;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
