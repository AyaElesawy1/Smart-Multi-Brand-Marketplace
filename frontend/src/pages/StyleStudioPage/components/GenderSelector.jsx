import React from 'react';
import { btnOutline } from '../../../components/ui';
export default function GenderSelector({
  gender,
  changeGender,
  reset
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-5">

      {/* gender selector */}

      <div className=" relative inline-flex  rounded-full  border border-outline-variant  overflow-hidden bg-white p-1  w-[190px] ">

        {/* sliding active background */}

        <span
          className={` absolute top-1 bottom-1  left-1 w-[calc(50%-4px)]  rounded-full bg-primary  transition-transform duration-500 ease-in-out
            ${gender === 'men' ? 'translate-x-full' : 'translate-x-0'}
          `}
        />

        {['women', 'men'].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => changeGender(value)}
            className={`  relative z-10 flex-1  py-2.5 rounded-full  text-xs uppercase tracking-[0.18em]  transition-colors duration-300
              ${
                gender === value
                  ? 'text-on-primary'
                  : 'text-primary hover:text-primary'
              }
            `}
          >
            {value}
          </button>
        ))}

      </div>

      {/* reset button */}

      <button
        type="button"
        onClick={reset}
        className={`${btnOutline} rounded-full`}
      >
        <span className="material-symbols-outlined text-base mr-1 align-middle">
          restart_alt
        </span>

        Reset Studio
      </button>

    </div>
  );
}