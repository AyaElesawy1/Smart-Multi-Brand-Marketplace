import React from "react";
import { inputCls } from "../../../components/ui";
import { SECTIONS } from "../constants";

// #############
// filters bar

export default function FiltersBar({
  section,
  setSection,
  selectedCategoryId,
  setSelectedCategoryId,
  setPage,
  topCategory,
  subcategories,
  search,
  setSearch,
}) {
  return (
    <section
      className="
      bg-white border border-outline-variant/60
      rounded-2xl p-3 sm:p-4 mb-5
    "
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        {/* category buttons */}

        <div className="flex flex-wrap items-center gap-2 flex-1">
          {SECTIONS.map((entry) => (
            <button
              key={entry.slug}
              type="button"
              onClick={() => setSection(entry.slug)}
              className={`
                inline-flex items-center gap-2
                px-4 py-2.5
                rounded-full border
                text-xs uppercase tracking-wider
                transition-all duration-300
                ${
                  section === entry.slug
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-white border-outline-variant text-primary hover:border-primary hover:bg-surface-container"
                }
              `}
            >
              <span className="material-symbols-outlined text-base">
                {entry.icon}
              </span>

              {entry.label}
            </button>
          ))}
        </div>

        {/* subcategory select */}

        <div className="relative w-full lg:w-[220px] shrink-0">
          <select
            value={selectedCategoryId}
            onChange={(event) => {
              setSelectedCategoryId(event.target.value);
              setPage(1);
            }}
            className={`
              ${inputCls}
              w-full rounded-full
              appearance-none
              !pr-9
              cursor-pointer
            `}
            disabled={!topCategory || subcategories.length === 0}
          >
            <option value="">
              All {SECTIONS.find((entry) => entry.slug === section)?.label}
            </option>

            {subcategories.map((category) => (
              <option key={category._id} value={category._id}>
                {"— ".repeat(category.depth)}
                {category.name}
              </option>
            ))}
          </select>

          {/* custom arrow */}

          <span className=" material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2  text-outline text-lg pointer-events-none ">
            keyboard_arrow_down
          </span>
        </div>

        {/* search */}

        <div className="relative w-full lg:w-[230px] shrink-0">
          <span
            className="  material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg "  >
            search
          </span>

          <input
            className={`
              ${inputCls}
              w-full pl-9 rounded-full
            `}
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
    </section>
  );
}
