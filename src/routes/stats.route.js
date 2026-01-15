const express = require("express");

const router = express.Router();

router.get('/sumary', getStats);

module.exports = router;