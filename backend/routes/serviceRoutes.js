
const express = require("express");
const router = express.Router();

const {
    createService,
    getServices,
    updateService,
    deleteService
} = require("../controllers/serviceController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", (req, res, next) => {
    if (req.query.includeInactive === "true") {
        return protect(req, res, () =>
            authorize("admin")(req, res, () => getServices(req, res, next))
        );
    }
    return getServices(req, res, next);
});
router.post("/", protect, authorize("admin"), createService);
router.put("/:id", protect, authorize("admin"), updateService);
router.patch("/:id", protect, authorize("admin"), updateService);
router.delete("/:id", protect, authorize("admin"), deleteService);

module.exports = router;
