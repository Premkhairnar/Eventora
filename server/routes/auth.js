const express = require("express");
const router = express.Router();
const {register,login,verifyotp} = require("../controllers/authController");
router.post("/register", register);
router.post("/login", login);
router.post("/verifyotp", verifyotp);
module.exports = router;