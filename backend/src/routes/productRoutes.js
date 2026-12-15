const express = require("express");
const router = express.Router();

const {
    getProducts,
    getProductById,
    activateWomensSneakers,
    activateWomensBasicTshirts,
    activateWomensHandbags,
    activateMensFormalShoes
} = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");

router.patch(
    "/activate-womens-sneakers",
    protect,
    activateWomensSneakers
);

router.patch(
    "/activate-womens-basic-tshirts",
    protect,
    activateWomensBasicTshirts
);

router.patch(
    "/activate-womens-handbags",
    protect,
    activateWomensHandbags
);

router.patch(
    "/activate-mens-formal-shoes",
    protect,
    activateMensFormalShoes
);

router.get("/", getProducts);
router.get("/:id", getProductById);
module.exports = router;