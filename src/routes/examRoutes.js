// Exam tracker
const express = require("express");
const { handle, list } = require("./handle");
const { requireUser, requireVerified } = require("../middleware/currentUser");
const saveExamDates = require("../functions/saveExamDates");
const getUniversityExamDates = require("../functions/getUniversityExamDates");
const getExamCalendar = require("../functions/getExamCalendar");

const router = express.Router();

// The University Dashboard: all exam dates of my university
router.get("/exams/mine", requireUser, handle((req) => getUniversityExamDates(req.user.id)));

// Save the dates picked on the dashboard: { scope, type, dates }
router.put("/exams", requireVerified, handle((req) => saveExamDates(req.user.id, req.body)));

// Exam days for the create-event calendar
// GET /api/exams/calendar?from=2026-11-01&to=2026-11-30&universityIds=1,2&cities=Dhaka
router.get("/exams/calendar", handle((req) =>
  getExamCalendar({
    from: req.query.from,
    to: req.query.to,
    universityIds: list(req.query.universityIds, true),
    cities: list(req.query.cities),
  })
));

module.exports = router;
