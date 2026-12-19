(() => {
  "use strict";

  const STATS_URL = `stats.json?cacheBust=${Date.now()}`;

  const STAT_ELEMENTS = {
    "followers": "followers",
    "followers-compact": "followers",
    "followers-value": "followers",

    "following": "following",
    "following-compact": "following",
    "following-value": "following",

    "posts": "posts",
    "posts-compact": "posts",
    "posts-value": "posts"
  };

  const numberFormatter = new Intl.NumberFormat("en-IN");

  function formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return "--";
    }

    return numberFormatter.format(number);
  }

  function updateStatistics(data) {
    for (const [elementKey, dataKey] of Object.entries(STAT_ELEMENTS)) {
      const value = data[dataKey];

      document
        .querySelectorAll(`[data-stat="${elementKey}"]`)
        .forEach((element) => {
          element.textContent = formatNumber(value);
        });
    }
  }

  function updateLastChecked(timestamp) {
    const element = document.getElementById("stats-updated");

    if (!element) {
      return;
    }

    const date = new Date(timestamp);

    if (!timestamp || Number.isNaN(date.getTime())) {
      element.textContent = "Statistics last checked: unavailable";
      return;
    }

    const formattedDate = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(date);

    element.textContent = `Statistics last checked: ${formattedDate} IST`;
  }

  async function loadInstagramStatistics() {
    try {
      const response = await fetch(STATS_URL, {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        throw new Error(`Could not load stats.json (HTTP ${response.status})`);
      }

      const result = await response.json();

      if (
        !result ||
        typeof result.data !== "object" ||
        result.data === null
      ) {
        throw new Error("Invalid statistics JSON structure.");
      }

      updateStatistics(result.data);
      updateLastChecked(result.lastUpdated);

      console.info("Instagram statistics loaded successfully.");
    } catch (error) {
      console.error("Instagram statistics could not be loaded:", error);

      const timestampElement = document.getElementById("stats-updated");

      if (timestampElement) {
        timestampElement.textContent = "Statistics are temporarily unavailable";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", loadInstagramStatistics);
})();
