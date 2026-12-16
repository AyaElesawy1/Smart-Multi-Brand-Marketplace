export const formatPrice = (amount) => {
  const num = Number(amount || 0);
  return `EGP ${num.toLocaleString("en-US", {
    minimumFractionDigits: num % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
};

export const getDiscountedPrice = (price, discountPercentage = 0) => {
  const base = Number(price || 0);
  const disc = Number(discountPercentage || 0);
  if (disc <= 0) return base;
  return Number((base * (1 - disc / 100)).toFixed(2));
};

export const getPrimaryImage = (product) => {
  if (!product) return "";
  if (Array.isArray(product.images) && product.images.length > 0) {
    const primary = product.images.find((img) => img.isPrimary);
    return (primary || product.images[0])?.url || "";
  }
  return product.productImage || "";
};

export const getTotalAvailableStock = (product) => {
  if (!product || !Array.isArray(product.variants)) return 0;
  return product.variants.reduce((sum, v) => {
    const avail = Math.max(0, (v.stock || 0) - (v.reservedStock || 0));
    return sum + avail;
  }, 0);
};

export const getColorHex = (colorName = "") => {
  const lower = colorName.toLowerCase();
  if (
    lower.includes("black") ||
    lower.includes("noir") ||
    lower.includes("obsidian")
  )
    return "#17120f";
  if (
    lower.includes("ivory") ||
    lower.includes("cream") ||
    lower.includes("beige") ||
    lower.includes("champagne") ||
    lower.includes("sand") ||
    lower.includes("alabaster")
  )
    return "#eadcc9";
  if (lower.includes("white") || lower.includes("pure")) return "#f7f4ef";
  if (
    lower.includes("espresso") ||
    lower.includes("brown") ||
    lower.includes("cocoa") ||
    lower.includes("camel") ||
    lower.includes("cognac") ||
    lower.includes("taupe")
  )
    return "#5c4033";
  if (lower.includes("navy") || lower.includes("midnight")) return "#1e2a3a";
  if (lower.includes("blue") || lower.includes("denim")) return "#4a6b8c";
  if (
    lower.includes("olive") ||
    lower.includes("green") ||
    lower.includes("sage")
  )
    return "#525745";
  if (
    lower.includes("wine") ||
    lower.includes("bordeaux") ||
    lower.includes("red") ||
    lower.includes("burgundy")
  )
    return "#622325";
  if (
    lower.includes("rose") ||
    lower.includes("pink") ||
    lower.includes("blush")
  )
    return "#c99797";
  if (lower.includes("gold")) return "#b89f7d";
  if (
    lower.includes("silver") ||
    lower.includes("grey") ||
    lower.includes("gray")
  )
    return "#a8a8a4";
  if (lower.includes("tortoise")) return "#6b4226";
  return "#705b3e";
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const ORDER_STATUS_LABELS = {
  pending: "Pending Brand Handover",
  confirmed: "Confirmed",
  processing: "Processing",
  handed_over: "Ready / Handed Over",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
