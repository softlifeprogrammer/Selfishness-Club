const { validationResult } = require('express-validator');

/* Runs after express-validator checks — returns 422 with all error messages if any fail */
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const messages = errors.array().map(e => e.msg);
        return res.status(422).json({ message: messages[0], errors: messages });
    }
    next();
};

module.exports = validate;
