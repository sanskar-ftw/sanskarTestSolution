const Joi = require("joi");

// Server-side validation schema for User
const userSchema = Joi.object({
    phoneNumber: Joi.string().required(),
    gender: Joi.string().required(),
    monthlyIncome: Joi.number().allow("", null),
});

// Server-side validation schema for Phone
const phoneSchema = Joi.object({
    phoneName: Joi.string().required().trim(),
    price: Joi.number().required(),
    isIOS: Joi.boolean().allow("", null),
});

module.exports = { userSchema, phoneSchema };
