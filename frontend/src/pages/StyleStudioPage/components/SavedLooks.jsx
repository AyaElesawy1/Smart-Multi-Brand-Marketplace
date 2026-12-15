import React from "react";
import { Link } from "react-router-dom";

import { Spinner } from "../../../components/ui";
import { getPrimaryImage } from "../../../utils/format";

export default function SavedLooks({
  isAuthenticated,
  looks,
  looksLoading,
  busyLook,
  editLook,
  bagLook,
  deleteLook,
}) {
  return (
    <section className="mt-14">
      {/* header */}

      <div className="flex items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-secondary">
            Your archive
          </p>
          <h2 className="text-82xl font-medium text-primary">My Saved Looks</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Revisit your favorite combinations.
          </p>
        </div>

        <span className="text-xs text-on-surface-variant">
          {looks.length} saved
        </span>
      </div>

      {!isAuthenticated ? (
        <div className="border border-outline-variant/50 rounded-2xl p-8 text-center bg-white">
          <p className="text-sm text-on-surface-variant">
            Sign in to save and revisit your looks.
          </p>
          <Link
            to="/signin"
            state={{ from: "/style-studio" }}
            className="inline-flex items-center justify-center mt-4 px-6 py-2 rounded-full border border-primary text-xs uppercase tracking-wider text-primary hover:bg-primary hover:text-on-primary transition-colors duration-300"
          >
            Sign in
          </Link>
        </div>
      ) : looksLoading ? (
        <div className="py-10 flex justify-center">
          <Spinner label="Loading saved looks" />
        </div>
      ) : looks.length === 0 ? (
        <div className="border border-outline-variant/50 rounded-2xl p-10 text-center bg-white">
          <span className="material-symbols-outlined text-3xl text-outline">
            bookmark_border
          </span>

          <p className="text-sm text-on-surface-variant mt-3">
            You have not saved any looks yet.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {looks.map((look) => (
            <article
              key={look._id}
              className={`
                bg-white border border-outline-variant/50 rounded-2xl p-4
                transition-all duration-300 hover:shadow-sm
                ${busyLook === look._id ? "opacity-60 pointer-events-none" : ""}
              `}
            >
              {/* product images */}

              <div className="flex gap-1.5 mb-4">
                {look.items.slice(0, 4).map((entry, index) => (
                  <div
                    key={index}
                    className="w-14 aspect-[3/4] rounded-lg bg-surface-container overflow-hidden"
                  >
                    {entry.product && (
                      <img
                        src={getPrimaryImage(entry.product)}
                        alt=""
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    )}
                  </div>
                ))}

                {look.items.length > 4 && (
                  <div className="w-14 aspect-[3/4] rounded-lg bg-surface-container-high flex items-center justify-center text-xs text-primary">
                    +{look.items.length - 4}
                  </div>
                )}
              </div>

              {/* look details */}

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-widest text-secondary">
                    Saved look
                  </p>
                  <h3 className="text-sm font-medium text-primary truncate mt-1">
                    {look.name}
                  </h3>
                </div>
                <span className="text-[10px] text-on-surface-variant shrink-0 mt-1">
                  {look.items.length} pieces
                </span>
              </div>

              {/* actions */}

              <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-outline-variant/50">
                <button
                  type="button"
                  onClick={() => editLook(look)}
                  className="px-3 py-1.5 rounded-full text-[10px] uppercase tracking-wider text-primary hover:bg-surface-container transition-colors duration-300"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => bagLook(look)}
                  className="px-3 py-1.5 rounded-full text-[10px] uppercase tracking-wider text-primary hover:bg-surface-container transition-colors duration-300"
                >
                  Add to Bag
                </button>
                <button
                  type="button"
                  onClick={() => deleteLook(look)}
                  className="px-3 py-1.5 rounded-full text-[10px] uppercase tracking-wider text-on-surface-variant hover:bg-red-50 hover:text-error transition-colors duration-300"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
