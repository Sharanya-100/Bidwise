const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const validate = require("../middleware/validator");
const upload = require("../config/multer");
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
} = require("../controllers/productController");
const { protect, optionalAuth } = require("../middleware/auth");

// Validation rules
const productValidation = [
  body("title")
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),
  body("description")
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage("Description must be between 10 and 5000 characters"),
  body("category")
    .isIn([
      "Electronics",
      "Fashion",
      "Home & Garden",
      "Sports",
      "Collectibles",
      "Art",
      "Automotive",
      "Books",
      "Toys",
      "Other",
    ])
    .withMessage("Invalid category"),
  body("condition")
    .isIn(["New", "Like New", "Good", "Fair", "Poor"])
    .withMessage("Invalid condition"),
  body("basePrice")
    .isFloat({ min: 0 })
    .withMessage("Base price must be a positive number"),
];

// Routes
router.post(
  "/",
  protect,
  upload.array("images", 5),
  productValidation,
  validate,
  createProduct
);

router.get("/", optionalAuth, getProducts);
router.get("/my/products", protect, getMyProducts);
router.get("/:id", optionalAuth, getProduct);

router.put("/:id", protect, upload.array("images", 5), updateProduct);

router.delete("/:id", protect, deleteProduct);

module.exports = router;
