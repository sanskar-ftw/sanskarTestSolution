const mongoose = require("mongoose");

const phoneSchema = new mongoose.Schema({
    phoneName: {
        type: String,
        required: true,
        trim: true,
    },
    price: {
        type: Number,
        required: true,
    },
    isIOS: {
        type: Boolean,
    },
});

const Phone = mongoose.model("Phone", phoneSchema);

module.exports = Phone;
