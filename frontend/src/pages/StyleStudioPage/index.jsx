import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../../context/StoreContext";
import { Container, PageHeader } from "../../components/ui";
import { errMsg } from "../../utils/api";
import { getPrimaryImage } from "../../utils/format";
import {
  avail,
  makeItem,
  unitPrice,
  normalize,
  flattenChildren,
  getSlotForItem,
} from "./helpers";

import GenderSelector from "./components/GenderSelector";
import FiltersBar from "./components/FiltersBar";
import ProductsPanel from "./components/ProductsPanel";
import OutfitStudio from "./components/OutfitStudio";
import LookBreakdown from "./components/LookBreakdown";
import SavedLooks from "./components/SavedLooks";

// #############
// main component

export default function StyleStudioPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { categories, addToCart, showToast } = useStore();

  // #############
  // filters

  const [gender, setGender] = useState("women");
  const [section, setSection] = useState("clothing");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);

  // #############
  // products

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // #############
  // current outfit

  const [items, setItems] = useState([]);
  const [boardIndexes, setBoardIndexes] = useState({});
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  // #############
  // saved looks

  const [looks, setLooks] = useState([]);
  const [looksLoading, setLooksLoading] = useState(false);
  const [busyLook, setBusyLook] = useState("");

  // #############
  // category data

  const topCategory = useMemo(
    () =>
      categories.find(
        (category) =>
          category.gender === gender &&
          normalize(category.slug) === section &&
          !category.parent,
      ),
    [categories, gender, section],
  );

  const subcategories = useMemo(
    () => (topCategory ? flattenChildren(categories, topCategory._id) : []),
    [categories, topCategory],
  );

  const selectedCategory = useMemo(
    () =>
      categories.find(
        (category) => String(category._id) === String(selectedCategoryId),
      ),
    [categories, selectedCategoryId],
  );

  // #############
  // filter effects

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setSelectedCategoryId("");
    setPage(1);
  }, [gender, section]);

  // #############
  // gender change

  const changeGender = (nextGender) => {
    setGender(nextGender);
  };

  // #############
  // fetch products

  useEffect(() => {
    if (!topCategory) {
      setProducts([]);
      setTotalPages(1);
      setLoadingProducts(false);
      return undefined;
    }

    let cancelled = false;

    setLoadingProducts(true);

    const params = new URLSearchParams({
      gender,
      category: selectedCategory?._id || topCategory._id,
      includeSubcategories: "true",
      limit: "30",
      page: String(page),
      sort: "rating",
    });

    if (debounced) {
      params.set("search", debounced);
    }

    api
      .get(`/products?${params}`)
      .then(({ data }) => {
        if (cancelled) return;

        setProducts((previous) =>
          page === 1
            ? data.products || []
            : [...previous, ...(data.products || [])],
        );

        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        if (cancelled) return;

        setProducts([]);
        setTotalPages(1);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingProducts(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [gender, topCategory, selectedCategory, debounced, page]);

  // #############
  // load saved looks

  const loadLooks = useCallback(async () => {
    if (!isAuthenticated) {
      setLooks([]);
      return;
    }

    setLooksLoading(true);

    try {
      const { data } = await api.get("/outfits");

      setLooks(data.outfits || []);
    } catch {
      setLooks([]);
    } finally {
      setLooksLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadLooks();
  }, [loadLooks]);

  // #############
  // add product

  const addProduct = (product) => {
    if (items.some((item) => item.product._id === product._id)) {
      return showToast("This piece is already in your look.");
    }

    setItems((previous) => [...previous, makeItem(product)]);
  };

  // #############
  // update / remove items

  const updateItem = (updatedItem) => {
    setItems((previous) =>
      previous.map((item) =>
        item.key === updatedItem.key ? updatedItem : item,
      ),
    );
  };

  const removeItem = (key) => {
    setItems((previous) => previous.filter((item) => item.key !== key));
  };

  // #############
  // group items

  const groupedItems = useMemo(() => {
    const groups = {
      tops: [],
      lowerWear: [],
      dresses: [],
      shoes: [],
      bags: [],
      accessories: [],
    };

    items.forEach((item) => {
      const slot = getSlotForItem(item, categories);

      if (groups[slot]) {
        groups[slot].push(item);
      } else {
        groups.tops.push(item);
      }
    });

    return groups;
  }, [items, categories]);

  const hasDress = groupedItems.dresses.length > 0;

  // #############
  // board carousel

  const activeIndex = (slot) => {
    const length = groupedItems[slot]?.length || 0;
    if (!length) return 0;
    return (boardIndexes[slot] || 0) % length;
  };

  const changeBoardIndex = (slot, direction, lengthOverride) => {
    const length = lengthOverride ?? groupedItems[slot]?.length ?? 0;
    if (length < 2) return;

    setBoardIndexes((previous) => ({
      ...previous,
      [slot]: ((previous[slot] || 0) + direction + length) % length,
    }));
  };

  // #############
  // totals

  const subtotal = items.reduce(
    (sum, item) => sum + unitPrice(item.product),
    0,
  );

  const total = subtotal;

  // #############
  // reset

  const reset = () => {
    setItems([]);
    setBoardIndexes({});
    setName("");
    setEditingId(null);
  };

  // #############
  // save look

  const saveLook = async () => {
    if (!isAuthenticated) {
      showToast("Please sign in to save your look.", "error");

      return navigate("/signin", {
        state: {
          from: "/style-studio",
        },
      });
    }

    if (!name.trim()) {
      return showToast("Give your look a name first.", "error");
    }

    if (items.length === 0) {
      return showToast("Add at least one piece to your look.", "error");
    }

    setSaving(true);

    const payload = {
      name: name.trim(),

      items: items.map((item) => ({
        productId: item.product._id,
        selectedSize: item.size,
        selectedColor: item.color,
      })),

      previewImage: getPrimaryImage(items[0].product),
    };

    try {
      if (editingId) {
        await api.put(`/outfits/${editingId}`, payload);
      } else {
        await api.post("/outfits", payload);
      }

      showToast(editingId ? "Look updated." : "Look saved.", "success");

      reset();
      loadLooks();
    } catch (error) {
      showToast(errMsg(error), "error");
    } finally {
      setSaving(false);
    }
  };

  // #############
  // hydrate saved look

  const hydrate = async (outfit) => {
    const results = await Promise.all(
      outfit.items.map(async (entry) => {
        try {
          const { data } = await api.get(
            `/products/${entry.product?._id || entry.product}`,
          );

          return {
            product: data.product,
            size: entry.selectedSize,
            color: entry.selectedColor,
          };
        } catch {
          return null;
        }
      }),
    );

    return results.filter(Boolean);
  };

  // #############
  // edit saved look

  const editLook = async (outfit) => {
    setBusyLook(outfit._id);

    const full = await hydrate(outfit);
    setBusyLook("");
    if (full.length < outfit.items.length) {
      showToast(
        "Some pieces are no longer available and were skipped.",
        "error",
      );
    }

    setItems(
      full.map((entry) => makeItem(entry.product, entry.size, entry.color)),
    );

    setBoardIndexes({});
    setName(outfit.name);
    setEditingId(outfit._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // #############
  // add saved look to cart

  const bagLook = async (outfit) => {
    setBusyLook(outfit._id);

    const full = await hydrate(outfit);
    let added = 0;
    for (const entry of full) {
      const variant = (entry.product.variants || []).find(
        (v) => v.size === entry.size && v.color === entry.color && avail(v) > 0,
      );
      if (!variant) continue;
      try {
        await addToCart(entry.product._id, variant._id, 1);

        added += 1;
      } catch {
        // Skip unavailable products
      }
    }

    setBusyLook("");
    showToast(
      added > 0
        ? `${added} pieces added to your bag.`
        : "None of these pieces could be added right now.",
      added > 0 ? "success" : "error",
    );
  };

  // #############
  // add current look to cart

  const addAllToBag = async () => {
    if (items.length === 0) {
      return showToast("Add some pieces to your look first.");
    }
    let added = 0;
    for (const item of items) {
      const variant = (item.product.variants || []).find(
        (v) => v.size === item.size && v.color === item.color && avail(v) > 0,
      );
      if (!variant) continue;

      try {
        await addToCart(item.product._id, variant._id, 1);

        added += 1;
      } catch {
        // Skip unavailable items
      }
    }

    showToast(
      added > 0
        ? `${added} of ${items.length} pieces added to your bag.`
        : "No available items could be added.",
      added > 0 ? "success" : "error",
    );
  };

  // #############
  // delete saved look

  const deleteLook = async (outfit) => {
    if (!window.confirm(`Delete "${outfit.name}"?`)) {
      return;
    }

    try {
      await api.delete(`/outfits/${outfit._id}`);

      if (editingId === outfit._id) {
        reset();
      }

      loadLooks();

      showToast("Look deleted.");
    } catch (error) {
      showToast(errMsg(error), "error");
    }
  };

  // #############
  // share look

  const shareLook = async () => {
    const shareUrl = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: name.trim() || "My MIXORA Look",
          text: "Check out my outfit on MIXORA!",
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Link copied to clipboard.");
      } else {
        showToast("Sharing is not supported in this browser.", "error");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        showToast("Could not share this look.", "error");
      }
    }
  };

  // #############
  // render

  return (
    <Container className="py-6 md:py-10">
      <PageHeader
        title="Build your look"
        subtitle="Discover pieces, combine your favorite styles and create your own outfit."
      />

      <GenderSelector
        gender={gender}
        changeGender={changeGender}
        reset={reset}
      />

      <FiltersBar
        section={section}
        setSection={setSection}
        selectedCategoryId={selectedCategoryId}
        setSelectedCategoryId={setSelectedCategoryId}
        setPage={setPage}
        topCategory={topCategory}
        subcategories={subcategories}
        search={search}
        setSearch={setSearch}
      />

      {/* main workspace */}

      <div
        className="
        grid grid-cols-1
        xl:grid-cols-[285px_minmax(0,1fr)_310px]
        2xl:grid-cols-[315px_minmax(0,1fr)_330px]
        gap-4 items-start
      "
      >
        <ProductsPanel
          items={items}
          selectedCategory={selectedCategory}
          setSelectedCategoryId={setSelectedCategoryId}
          products={products}
          loadingProducts={loadingProducts}
          addProduct={addProduct}
          page={page}
          totalPages={totalPages}
          setPage={setPage}
        />

        <OutfitStudio
          items={items}
          hasDress={hasDress}
          groupedItems={groupedItems}
          activeIndex={activeIndex}
          changeBoardIndex={changeBoardIndex}
          removeItem={removeItem}
          name={name}
          setName={setName}
          saveLook={saveLook}
          saving={saving}
          editingId={editingId}
          reset={reset}
        />

        <LookBreakdown
          items={items}
          updateItem={updateItem}
          removeItem={removeItem}
          subtotal={subtotal}
          total={total}
          addAllToBag={addAllToBag}
          saveLook={saveLook}
          saving={saving}
          shareLook={shareLook}
        />
      </div>

      <SavedLooks
        isAuthenticated={isAuthenticated}
        looks={looks}
        looksLoading={looksLoading}
        busyLook={busyLook}
        editLook={editLook}
        bagLook={bagLook}
        deleteLook={deleteLook}
      />
    </Container>
  );
}
