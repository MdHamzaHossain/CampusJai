// Notifications, reports and the admin page
const express = require("express");
const { handle, checkIdParam } = require("./handle");
const { requireUser, requireVerified, requireAdmin } = require("../middleware/currentUser");
const getNotifications = require("../functions/getNotifications");
const markNotificationsRead = require("../functions/markNotificationsRead");
const reportContent = require("../functions/reportContent");
const getOpenReports = require("../functions/getOpenReports");
const resolveReports = require("../functions/resolveReports");
const getAdminActions = require("../functions/getAdminActions");
const getModeratedItems = require("../functions/getModeratedItems");
const unhideEvent = require("../functions/unhideEvent");
const unsuspendUser = require("../functions/unsuspendUser");

const router = express.Router();

// :id must be a valid id, or the answer is 404
router.param("id", checkIdParam);

router.get("/notifications", requireUser, handle((req) => getNotifications(req.user.id)));
router.post("/notifications/read", requireUser, handle((req) => markNotificationsRead(req.user.id)));

// { targetType: "EVENT" | "EXAM_DATE", targetId, reason }
router.post("/reports", requireVerified, handle((req) => reportContent(req.user.id, req.body)));

// Admin page: open reports grouped by item, the decision on them, and the log
router.get("/admin/reports", requireAdmin, handle(() => getOpenReports()));

// { targetType, targetId, action: "DISMISS" | "HIDE" | "SUSPEND", note }
router.post("/admin/reports/resolve", requireAdmin, handle((req) => resolveReports(req.user.id, req.body)));

router.get("/admin/actions", requireAdmin, handle(() => getAdminActions()));

// Undo: hidden events and suspended students, and the buttons to bring them back ({ note })
router.get("/admin/moderated", requireAdmin, handle(() => getModeratedItems()));
router.post("/admin/events/:id/unhide", requireAdmin, handle((req) => unhideEvent(req.user.id, req.params.id, req.body.note)));
router.post("/admin/users/:id/unsuspend", requireAdmin, handle((req) => unsuspendUser(req.user.id, req.params.id, req.body.note)));

module.exports = router;
