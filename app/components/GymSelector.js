"use client";

import { GEAR, GYM_PRESETS } from "../../data/exercises";

const ICONS = {
  full: (
    <path d="M3 9v6M6 7v10M6 12h12M18 7v10M21 9v6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  ),
  home: (
    <path d="M4 11 12 4l8 7M6 10v9h12v-9M10 19v-5h4v5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
  ),
  bodyweight: (
    <>
      <circle cx="12" cy="4.5" r="2.2" fill="currentColor" />
      <path d="M5 9.5h14M12 9.5v5.5m0 0-4 6m4-6 4 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  custom: (
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  ),
};

// "Where are you training?" – preset cards plus custom gear checkboxes.
export default function GymSelector({ preset, customGear, onPreset, onToggleGear }) {
  return (
    <div className="gym">
      <div className="gym-presets" role="radiogroup" aria-label="Where are you training?">
        {GYM_PRESETS.map((p) => {
          const on = preset === p.id;
          return (
            <label key={p.id} className={`gym-card ${on ? "is-on" : ""}`}>
              <input type="radio" name="gym-preset" value={p.id} aria-label={`${p.label}: ${p.note}`} checked={on} onChange={() => onPreset(p.id)} onClick={() => onPreset(p.id)} />
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {ICONS[p.id]}
              </svg>
              <span className="gym-name">{p.label}</span>
              <span className="gym-note">{p.note}</span>
            </label>
          );
        })}
      </div>

      {preset === "custom" && (
        <fieldset className="gear">
          <legend className="sr-only">Equipment you have</legend>
          <ul className="gear-list">
            {GEAR.map((g) => {
              const on = customGear.includes(g.id);
              return (
                <li key={g.id}>
                  <label className={`issue-option ${on ? "is-on" : ""}`}>
                    <input type="checkbox" checked={on} onChange={() => onToggleGear(g.id)} />
                    <span>{g.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}
    </div>
  );
}
