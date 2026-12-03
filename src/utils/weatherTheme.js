// This file turns the weather codes from the APIs into a group
// (clear, rain, snow...) + an OpenWeatherMap icon + background colours.
// Icon images come from https://openweathermap.org/img/wn/{icon}@2x.png

const GROUPS = {
  clear:   { label: "Clear Sky",    day: ["#f7b733", "#fc4a1a"], night: ["#0f2027", "#2c5364"], accent: "#ffcf56" },
  clouds:  { label: "Cloudy",       day: ["#757f9a", "#d7dde8"], night: ["#232526", "#414345"], accent: "#cfd8dc" },
  rain:    { label: "Rain",         day: ["#4e54c8", "#8f94fb"], night: ["#141e30", "#35577d"], accent: "#82b1ff" },
  drizzle: { label: "Drizzle",      day: ["#5f7adb", "#a3bffa"], night: ["#1f2a44", "#3d5a80"], accent: "#a3c8ff" },
  thunder: { label: "Thunderstorm", day: ["#373b44", "#4286f4"], night: ["#0f0c29", "#302b63"], accent: "#b388ff" },
  snow:    { label: "Snow",         day: ["#83a4d4", "#b6fbff"], night: ["#334d70", "#6d8eae"], accent: "#e1f5fe" },
  fog:     { label: "Fog / Mist",   day: ["#606c88", "#aab2c0"], night: ["#2b2f36", "#4b5261"], accent: "#b0bec5" },
};

// WMO weather codes (Open-Meteo) -> [group, OWM icon base]
const WMO = {
  0: ["clear", "01"], 1: ["clouds", "02"], 2: ["clouds", "03"], 3: ["clouds", "04"],
  45: ["fog", "50"], 48: ["fog", "50"],
  51: ["drizzle", "09"], 53: ["drizzle", "09"], 55: ["drizzle", "09"],
  56: ["drizzle", "09"], 57: ["drizzle", "09"],
  61: ["rain", "10"], 63: ["rain", "10"], 65: ["rain", "10"],
  66: ["rain", "09"], 67: ["rain", "09"],
  71: ["snow", "13"], 73: ["snow", "13"], 75: ["snow", "13"], 77: ["snow", "13"],
  80: ["rain", "09"], 81: ["rain", "09"], 82: ["rain", "09"],
  85: ["snow", "13"], 86: ["snow", "13"],
  95: ["thunder", "11"], 96: ["thunder", "11"], 99: ["thunder", "11"],
};

// WWO weather codes (wttr.in) -> [group, OWM icon base]
const WWO = {
  113: ["clear", "01"], 116: ["clouds", "02"], 119: ["clouds", "03"], 122: ["clouds", "04"],
  143: ["fog", "50"], 248: ["fog", "50"], 260: ["fog", "50"],
  200: ["thunder", "11"], 386: ["thunder", "11"], 389: ["thunder", "11"], 392: ["thunder", "11"], 395: ["thunder", "11"],
  263: ["drizzle", "09"], 266: ["drizzle", "09"], 281: ["drizzle", "09"], 284: ["drizzle", "09"], 353: ["drizzle", "09"],
  176: ["rain", "10"], 293: ["rain", "10"], 296: ["rain", "10"], 299: ["rain", "10"],
  302: ["rain", "10"], 305: ["rain", "10"], 308: ["rain", "10"], 311: ["rain", "09"],
  314: ["rain", "09"], 317: ["rain", "10"], 320: ["rain", "10"], 356: ["rain", "09"], 359: ["rain", "09"],
  179: ["snow", "13"], 182: ["snow", "13"], 185: ["snow", "13"], 227: ["snow", "13"], 230: ["snow", "13"],
  323: ["snow", "13"], 326: ["snow", "13"], 329: ["snow", "13"], 332: ["snow", "13"], 335: ["snow", "13"],
  338: ["snow", "13"], 350: ["snow", "13"], 362: ["snow", "13"], 365: ["snow", "13"], 368: ["snow", "13"],
  371: ["snow", "13"], 374: ["snow", "13"], 377: ["snow", "13"],
};

export function themeForWmo(code, isDay) {
  const [group, iconBase] = WMO[code] ?? ["clouds", "03"];
  return buildTheme(group, iconBase, isDay);
}

export function themeForWwo(code, isDay) {
  const [group, iconBase] = WWO[code] ?? ["clouds", "03"];
  return buildTheme(group, iconBase, isDay);
}

function buildTheme(group, iconBase, isDay) {
  const g = GROUPS[group] ?? GROUPS.clouds;
  const icon = `${iconBase}${isDay ? "d" : "n"}`;
  return {
    group,
    label: g.label,
    icon,
    iconUrl: `https://openweathermap.org/img/wn/${icon}@4x.png`,
    gradient: `linear-gradient(135deg, ${isDay ? g.day[0] : g.night[0]} 0%, ${isDay ? g.day[1] : g.night[1]} 100%)`,
    accent: g.accent,
  };
}

export function windDirectionLabel(deg) {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(((deg % 360) / 22.5)) % 16];
}
