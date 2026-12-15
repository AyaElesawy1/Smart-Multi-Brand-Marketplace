const express = require("express");
const router = express.Router();

const {
    createOutfit,
    getMyOutfits,
    getOutfitById,
    updateOutfit,
    deleteOutfit
} = require("../controllers/outfitController");

const { protect } = require("../middleware/authMiddleware");

// middleware

// all outfit routes require login
router.use(protect);

// create outfit
router.post("/", createOutfit);

// get all my outfits
router.get("/", getMyOutfits);

// get single outfit
router.get("/:id", getOutfitById);

// update outfit
router.put("/:id", updateOutfit);

// delete outfit
router.delete("/:id", deleteOutfit);


module.exports = router;