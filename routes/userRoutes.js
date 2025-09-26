const express = require("express");
const userController = require("../controllers/userController");

const router = express.Router();

router.get("/signup-34676031", userController.getSignup);
router.post("/signup-34676031", userController.postSignup);

router.get("/login-34676031", userController.getLogin);
router.post("/login-34676031", userController.postLogin);

router.get("/logout-34676031", userController.logout);

module.exports = router;
