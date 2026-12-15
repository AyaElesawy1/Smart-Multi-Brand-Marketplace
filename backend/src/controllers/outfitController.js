const Outfit = require("../models/Outfit");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// #############
// helpers

const getProductPrice = (product) => {
  return product.price * (1 - product.discountPercentage / 100);
};

const populateOutfit = (query) => {
  return query.populate({
    path: "items.product",
    select: [
      "name",
      "slug",
      "description",
      "price",
      "discountPercentage",
      "images",
      "brand",
      "category",
      "gender",
      "variants",
      "averageRating",
      "ratingsCount",
      "status",
    ].join(" "),
    match: {
      status: "active",
    },
    populate: {
      path: "brand",
      select: "name slug logo",
    },
  });
};

const prepareOutfitItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Outfit must contain at least one product.");
  }

  const preparedItems = [];
  let totalPrice = 0;

  for (const item of items) {
    const { productId, selectedSize, selectedColor } = item;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      throw new Error("Invalid product ID.");
    }

    const product = await Product.findOne({
      _id: productId,
      status: "active",
    });

    if (!product) {
      throw new Error(`Product not found or unavailable: ${productId}`);
    }

    // Validate selected variant
    if (product.variants && product.variants.length > 0) {
      const variantExists = product.variants.some((variant) => {
        const sizeMatches = !variant.size || variant.size === selectedSize;

        const colorMatches = !variant.color || variant.color === selectedColor;

        return sizeMatches && colorMatches;
      });

      if (!variantExists) {
        throw new Error(
          `Selected size or color is not available for ${product.name}.`,
        );
      }
    }

    const price = Number(getProductPrice(product).toFixed(2));

    preparedItems.push({
      product: product._id,
      selectedSize: selectedSize || "",
      selectedColor: selectedColor || "",
      price,
    });

    totalPrice += price;
  }

  return {
    items: preparedItems,
    totalPrice: Number(totalPrice.toFixed(2)),
  };
};

// #############
// create outfit

const createOutfit = async (req, res) => {
  try {
    const { name, items, previewImage } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Outfit name is required.",
      });
    }

    const prepared = await prepareOutfitItems(items);

    const outfit = await Outfit.create({
      user: req.user._id,
      name: name.trim(),
      items: prepared.items,
      previewImage,
      totalPrice: prepared.totalPrice,
    });

    const populatedOutfit = await populateOutfit(Outfit.findById(outfit._id));

    res.status(201).json({
      success: true,
      message: "Outfit created successfully.",
      outfit: populatedOutfit,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Error while creating outfit.",
    });
  }
};

// #############
// get my outfits

const getMyOutfits = async (req, res) => {
  try {
    const outfits = await populateOutfit(
      Outfit.find({
        user: req.user._id,
      }).sort({ createdAt: -1 }),
    );

    res.status(200).json({
      success: true,
      count: outfits.length,
      outfits,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error while fetching outfits.",
    });
  }
};

// #############
// get single outfit

const getOutfitById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outfit ID.",
      });
    }

    const outfit = await populateOutfit(
      Outfit.findOne({
        _id: id,
        user: req.user._id,
      }),
    );

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: "Outfit not found.",
      });
    }

    res.status(200).json({
      success: true,
      outfit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error while fetching outfit.",
    });
  }
};

// #############
// update outfit

const updateOutfit = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, items, previewImage } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outfit ID.",
      });
    }

    const outfit = await Outfit.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: "Outfit not found.",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Outfit name cannot be empty.",
        });
      }

      outfit.name = name.trim();
    }

    if (items !== undefined) {
      const prepared = await prepareOutfitItems(items);

      outfit.items = prepared.items;
      outfit.totalPrice = prepared.totalPrice;
    }

    if (previewImage !== undefined) {
      outfit.previewImage = previewImage;
    }

    await outfit.save();

    const updatedOutfit = await populateOutfit(Outfit.findById(outfit._id));

    res.status(200).json({
      success: true,
      message: "Outfit updated successfully.",
      outfit: updatedOutfit,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Error while updating outfit.",
    });
  }
};

// #############
// delete outfit

const deleteOutfit = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid outfit ID.",
      });
    }

    const outfit = await Outfit.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: "Outfit not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Outfit deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error while deleting outfit.",
    });
  }
};

// #############
// exports

module.exports = {
  createOutfit,
  getMyOutfits,
  getOutfitById,
  updateOutfit,
  deleteOutfit,
};
