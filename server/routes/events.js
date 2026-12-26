const express = require('express');
const router = express.Router();
const {protect, admin}= require("../middlewares/auth");
const {createEvent, getEvents, getEventById, updateEvent, deleteEvent} = require("../controllers/eventcontroller");
router.get("/", getEvents);
router.get("/:id", getEventById);
router.post("/", protect, admin, createEvent);
router.put("/:id", protect, admin, updateEvent);
router.delete("/:id", protect, admin, deleteEvent);

// console.log("Events router type:", typeof router);
// console.log("Events router stack:", router.stack.length);

module.exports = router;