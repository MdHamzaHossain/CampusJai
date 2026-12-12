// Notifications, reports and the admin page
const express = require("express");
const { handle } = require("./handle");
const { requireUser, requireAdmin } = require("../middleware/currentUser");
const getNotifications = require("../functions/getNotifications");
const markNotificationsRead = require("../functions/markNotificationsRead");
const reportContent = require("../functions/reportContent");
const getOpenReports = require("../functions/getOpenReports");

const router = express.Router();

router.get("/notifications", requireUser, handle((req) => getNotifications(req.user.id)));
router.post("/notifications/read", requireUser, handle((req) => markNotificationsRead(req.user.id)));

// { targetType: "EVENT" | "EXAM_DATE", targetId, reason }
router.post("/reports", requireUser, handle((req) => reportContent(req.user.id, req.body)));

// Admin page (placeholder in the UI for now)
router.get("/admin/reports", requireAdmin, handle(() => getOpenReports()));

module.exports = router;
