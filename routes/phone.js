const express = require("express");
const router = express.Router();
const Phone = require("../models/phone");
const { phoneSchema } = require("../schemas");

// Middleware: Joi validation for phone
const validatePhone = (req, res, next) => {
    const { error } = phoneSchema.validate(req.body);
    if (error) {
        const msg = error.details.map((el) => el.message).join(", ");
        req.session.error = msg;
        return res.redirect("/phones/new");
    }
    next();
};

// Middleware: Check if user is logged in
const isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.error = "You must be logged in!";
        return res.redirect("/login");
    }
    next();
};

// INDEX - List all phones
router.get("/", async (req, res) => {
    const phones = await Phone.find({});
    res.render("phones/index", { phones });
});

// NEW - Form to create a new phone
router.get("/new", isLoggedIn, (req, res) => {
    res.render("phones/new");
});

// CREATE - Add a new phone to DB
router.post("/", isLoggedIn, validatePhone, async (req, res) => {
    const { phoneName, price, isIOS } = req.body;
    const phone = new Phone({
        phoneName,
        price,
        isIOS: isIOS === "on" || isIOS === "true" ? true : false,
    });
    await phone.save();
    req.session.success = "Phone created successfully!";
    res.redirect(`/phones/${phone._id}`);
});

// SHOW - Show details of one phone
router.get("/:id", async (req, res) => {
    const phone = await Phone.findById(req.params.id);
    if (!phone) {
        req.session.error = "Phone not found!";
        return res.redirect("/phones");
    }
    res.render("phones/show", { phone });
});

// DELETE - Delete a phone
router.post("/:id/delete", isLoggedIn, async (req, res) => {
    await Phone.findByIdAndDelete(req.params.id);
    req.session.success = "Phone deleted successfully!";
    res.redirect("/phones");
});

module.exports = router;
