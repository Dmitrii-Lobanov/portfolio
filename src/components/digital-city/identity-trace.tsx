"use client";
import { useState } from "react";

export function IdentityTrace({ russian }: { russian: boolean }) {
  const [allowed, setAllowed] = useState(true);
  return (
    <>
      <p className="arrival-label">
        {russian ? "02 / Сервер · Симуляция" : "02 / Backend · Simulation"}
      </p>
      <h2>{russian ? "Решение за сервером" : "The server decides"}</h2>
      <p>
        {russian
          ? "Вкладка A запрашивает статистику партнёра 1842. Сервер проверяет подлинность запроса и права."
          : "Tab A requests statistics for partner 1842. The server authenticates the request and checks permissions."}
      </p>
      <p>
        {russian
          ? "Для аудита сервер учитывает, кто действует и от чьего имени."
          : "The audit context identifies both the manager making the request and the partner they represent."}
      </p>
      <div className="authority-control">
        <button
          type="button"
          aria-pressed={allowed}
          onClick={() => setAllowed(!allowed)}
        >
          {russian ? "Просмотр" : "View permission"}
          <span aria-hidden="true" />
        </button>
        <output aria-live="polite">
          {allowed
            ? russian
              ? "Разрешён"
              : "Access granted"
            : russian
              ? "Запрещён"
              : "Access denied"}
        </output>
      </div>
    </>
  );
}
