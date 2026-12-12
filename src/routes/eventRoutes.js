// Events, attendance, organizers, teams and analytics
const express = require("express");
const { handle, list } = require("./handle");
const { requireUser } = require("../middleware/currentUser");

const filterEvents = require("../functions/filterEvents");
const getEvent = require("../functions/getEvent");
const createEvent = require("../functions/createEvent");
const updateEvent = require("../functions/updateEvent");
const deleteEvent = require("../functions/deleteEvent");
const getMyEvents = require("../functions/getMyEvents");
const getAllTags = require("../functions/getAllTags");
const subscribeToEvent = require("../functions/subscribeToEvent");
const unsubscribeFromEvent = require("../functions/unsubscribeFromEvent");
const addOrganizer = require("../functions/addOrganizer");
const removeOrganizer = require("../functions/removeOrganizer");
const isOrganizer = require("../functions/isOrganizer");
const getEventTeams = require("../functions/getEventTeams");
const createTeam = require("../functions/createTeam");
const joinTeam = require("../functions/joinTeam");
const leaveTeam = require("../functions/leaveTeam");
const getEventAnalytics = require("../functions/getEventAnalytics");

const router = express.Router();

// GET /api/events?search=ai&tags=ai,workshop&tagMode=all&universityIds=1,2&from=...&to=...
router.get("/events", handle((req) =>
  filterEvents({
    search: req.query.search,
    tags: list(req.query.tags),
    tagMode: req.query.tagMode,
    universityIds: list(req.query.universityIds, true),
    from: req.query.from,
    to: req.query.to,
  })
));

router.get("/tags", handle(() => getAllTags()));

router.get("/my-events", requireUser, handle((req) => getMyEvents(req.user.id)));

// One event + what the logged-in user can do with it
router.get("/events/:id", handle(async (req) => {
  const event = await getEvent(req.params.id);
  let me = null;
  if (req.user) {
    const mine = await getMyEvents(req.user.id);
    me = {
      attending: mine.attending.some((e) => e.id === event.id),
      organizer: await isOrganizer(event.id, req.user.id),
      creator: event.createdById === req.user.id,
    };
  }
  return { ...event, me };
}));

router.post("/events", requireUser, handle((req) =>
  createEvent({ ...req.body, createdById: req.user.id })
));

router.put("/events/:id", requireUser, handle((req) =>
  updateEvent(req.params.id, req.user.id, req.body)
));

router.delete("/events/:id", requireUser, handle((req) =>
  deleteEvent(req.params.id, req.user.id)
));

// Attending
router.post("/events/:id/subscribe", requireUser, handle((req) =>
  subscribeToEvent(req.user.id, req.params.id)
));
router.delete("/events/:id/subscribe", requireUser, handle((req) =>
  unsubscribeFromEvent(req.user.id, req.params.id)
));

// Organizers
router.post("/events/:id/organizers", requireUser, handle((req) =>
  addOrganizer(req.params.id, req.user.id, req.body.email)
));
router.delete("/events/:id/organizers/:userId", requireUser, handle((req) =>
  removeOrganizer(req.params.id, req.user.id, req.params.userId)
));

// Teams
router.get("/events/:id/teams", handle((req) => getEventTeams(req.params.id)));
router.post("/events/:id/teams", requireUser, handle((req) =>
  createTeam(req.user.id, req.params.id, req.body.name)
));
router.post("/teams/:id/join", requireUser, handle((req) => joinTeam(req.user.id, req.params.id)));
router.post("/teams/:id/leave", requireUser, handle((req) => leaveTeam(req.user.id, req.params.id)));

// Analytics (organizers only - checked inside the function)
router.get("/events/:id/analytics", requireUser, handle((req) =>
  getEventAnalytics(req.params.id, req.user.id)
));

module.exports = router;
