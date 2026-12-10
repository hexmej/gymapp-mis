"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { EXERCISES, MUSCLES } from "../../data/exercises";

// Muscle group for each exercise, based on its first primary muscle.
const GROUP_OF = {
  quads: "Quads",
  glutes: "Glutes",
  hamstrings: "Hamstrings & lower back",
  lowerBack: "Hamstrings & lower back",
  chest: "Chest",
  frontDelts: "Shoulders",
  sideDelts: "Shoulders",
  rearDelts: "Shoulders",
  lats: "Back",
  upperBack: "Back",
  biceps: "Biceps",
  triceps: "Triceps",
  core: "Core",
};
const GROUP_ORDER = ["Quads", "Glutes", "Hamstrings & lower back", "Chest", "Shoulders", "Back", "Biceps", "Triceps", "Core"];

const ITEMS = EXERCISES.map((e) => ({
  ...e,
  group: GROUP_OF[e.primary[0]],
  search: [e.name, e.equipment, ...e.primary.map((m) => MUSCLES[m])].join(" ").toLowerCase(),
}));

export default function ExercisePicker({ id, value, onChange, invalid }) {
  const listId = useId();
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const selected = ITEMS.find((e) => e.id === value);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  // Filter by name, equipment or muscle, then group by muscle group.
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? ITEMS.filter((e) => q.split(/\s+/).every((w) => e.search.includes(w) || e.group.toLowerCase().includes(w))) : ITEMS;
    return GROUP_ORDER.map((g) => ({ name: g, items: list.filter((e) => e.group === g) })).filter((g) => g.items.length);
  }, [query]);
  const flat = groups.flatMap((g) => g.items);

  useEffect(() => {
    function onDown(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, listId]);

  function choose(item) {
    onChange(item.id);
    setQuery("");
    setOpen(false);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (flat[active]) choose(flat[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  }

  let index = -1;
  return (
    <div className={`picker ${invalid ? "picker-invalid" : ""}`} ref={wrapRef}>
      <div className="picker-field">
        <svg className="picker-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && flat[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          placeholder={selected ? selected.name : "Search exercises…"}
          value={open ? query : selected?.name ?? ""}
          onFocus={() => {
            setOpen(true);
            setActive(0);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {selected && (
          <button
            type="button"
            className="picker-clear"
            aria-label="Clear exercise"
            onClick={() => {
              onChange("");
              setQuery("");
              inputRef.current?.focus();
            }}
          >
            ×
          </button>
        )}
      </div>

      {open && (
        <ul className="picker-list" id={listId} role="listbox" aria-label="Exercises">
          {groups.length === 0 && <li className="picker-empty">No exercises match “{query}”.</li>}
          {groups.map((g) => (
            <li key={g.name} role="presentation">
              <div className="picker-group">{g.name}</div>
              <ul role="presentation">
                {g.items.map((item) => {
                  index += 1;
                  const i = index;
                  return (
                    <li
                      key={item.id}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={item.id === value}
                      className={`picker-option ${i === active ? "is-active" : ""} ${item.id === value ? "is-selected" : ""}`}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(item)}
                    >
                      <span>{item.name}</span>
                      <span className="picker-equip">{item.equipment}</span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
