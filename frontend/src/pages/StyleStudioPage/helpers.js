import { getDiscountedPrice } from '../../utils/format';

// #############
// helpers

export const avail = (variant) =>
  Math.max(
    0,
    (variant?.stock || 0) - (variant?.reservedStock || 0)
  );

export const firstAvailable = (variants = []) =>
  variants.find((variant) => avail(variant) > 0) ||
  variants[0];

let keyCounter = 0;

export const newKey = () => `item-${++keyCounter}`;

export const makeItem = (product, size, color) => {
  const variant = firstAvailable(product.variants);

  return {
    key: newKey(),
    product,
    size: size ?? variant?.size ?? '',
    color: color ?? variant?.color ?? ''
  };
};

export const unitPrice = (product) =>
  getDiscountedPrice(
    product.price,
    product.discountPercentage
  );

export const normalize = (value = '') =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[_\s]+/g, '-');


// #############
// category helpers

export function flattenChildren(categories, parentId, depth = 0) {
  const children = categories
    .filter((category) => {
      const parent =
        category.parent?._id ||
        category.parent ||
        '';

      return String(parent) === String(parentId);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return children.flatMap((category) => [
    { ...category, depth },
    ...flattenChildren(
      categories,
      category._id,
      depth + 1
    )
  ]);
}

export function getCategoryPath(product, categories) {
  const productCategory = product.category;

  let current =
    categories.find(
      (category) =>
        String(category._id) ===
        String(productCategory?._id || productCategory)
    ) ||
    (typeof productCategory === 'object'
      ? productCategory
      : null);

  const path = [];
  let guard = 0;

  while (current && guard < 10) {
    path.unshift(current);

    const parentId =
      current.parent?._id || current.parent;

    if (!parentId) break;

    current = categories.find(
      (category) =>
        String(category._id) === String(parentId)
    );

    guard += 1;
  }

  return path;
}


// #############
// product slot detection

export function getSlotForItem(item, categories) {
  const path = getCategoryPath(
    item.product,
    categories
  );

  const text = path
    .map((category) =>
      normalize(
        `${category.name || ''} ${category.slug || ''}`
      )
    )
    .join(' ');

  if (
    /(shoe|footwear|heel|sneaker|boot|sandal|loafer)/.test(text)
  ) {
    return 'shoes';
  }

  if (
    /(bag|handbag|backpack|clutch|tote)/.test(text)
  ) {
    return 'bags';
  }

  if (
    /(accessor|jewel|watch|belt|sunglass|scarf|necklace|bracelet|ring|earring)/.test(
      text
    )
  ) {
    return 'accessories';
  }

  // Dresses (women) and suits (men) share the same board slot
  if (
    /(dress|dresses|gown|gowns)/.test(text) ||
    /(^|[\s-])(suit|suits|tuxedo|tuxedos)($|[\s-])/.test(text)
  ) {
    return 'dresses';
  }

  if (
    /(bottom|trouser|pant|jean|short|skirt)/.test(text)
  ) {
    return 'lowerWear';
  }

  if (
    /(top|shirt|blouse|t-shirt|tee|sweatshirt|hoodie|jacket|coat|outerwear|sweater)/.test(
      text
    )
  ) {
    return 'tops';
  }

  const rootSlug = normalize(
    path[0]?.slug || path[0]?.name || ''
  );

  if (rootSlug === 'shoes') return 'shoes';
  if (rootSlug === 'bags') return 'bags';
  if (rootSlug === 'accessories') return 'accessories';

  return 'tops';
}