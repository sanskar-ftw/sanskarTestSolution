const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user");
const { userSchema } = require("../schemas");

// Middleware: Joi validation for user registration
const validateUser = (req, res, next) => {
    const { error } = userSchema.validate({
        phoneNumber: req.body.phoneNumber,
        gender: req.body.gender,
        monthlyIncome: req.body.monthlyIncome,
    });
    if (error) {
        const msg = error.details.map((el) => el.message).join(", ");
        req.session.error = msg;
        return res.redirect("/register");
    }
    next();
};

// REGISTER - Show registration form
router.get("/register", (req, res) => {
    res.render("users/register");
});

// REGISTER - Handle registration
router.post("/register", validateUser, async (req, res) => {
    try {
        const { username, password, phoneNumber, gender, monthlyIncome } = req.body;
        const user = new User({ username, phoneNumber, gender, monthlyIncome });
        const registeredUser = await User.register(user, password);
        req.login(registeredUser, (err) => {
            if (err) return next(err);
            req.session.success = "Welcome to PhoneStore!";
            res.redirect("/phones");
        });
    } catch (e) {
        req.session.error = e.message;
        res.redirect("/register");
    }
});

// LOGIN - Show login form
router.get("/login", (req, res) => {
    res.render("users/login");
});

// LOGIN - Handle login
router.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login",
    }),
    (req, res) => {
        req.session.success = `Welcome back, ${req.user.username}!`;
        res.redirect("/phones");
    }
);

// LOGOUT
router.get("/logout", (req, res, next) => {
    req.logout(function (err) {
        if (err) return next(err);
        req.session.success = "Logged out successfully!";
        res.redirect("/phones");
    });
});

module.exports = router;
