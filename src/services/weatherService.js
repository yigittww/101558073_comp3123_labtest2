import axios from "axios";
import { Subject, from, EMPTY } from "rxjs";
import { debounceTime, distinctUntilChanged, switchMap, catchError } from "rxjs/operators";
import { themeForWmo, themeForWwo } from "../utils/weatherTheme";

// ---------------------------------------------------------------------------
// Weather data service (COMP3123 Lab Test 2)
//
// Primary API : Open-Meteo (free, no key) - geocoding + forecast endpoints.
// Fallback API: wttr.in (free, no key) - used automatically if Open-Meteo
//               answers with an error (e.g. daily quota), so the app always
//               shows live data.
// Optional    : OpenWeatherMap - if a key is provided in .env as
//               VITE_OWM_API_KEY the OWM current-weather endpoint is used
//               first (this is the API the sample file weather_api_output.json
//               in this repo came from).
// ---------------------------------------------------------------------------

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const WTTR_URL = "https://wttr.in";
const OWM_URL = "https://api.openweathermap.org/data/2.5/weather";
const OWM_KEY = import.meta.env.VITE_OWM_API_KEY;

const http = axios.create({ timeout: 12000 });

// --- OpenWeatherMap (only when a key is configured) -------------------------
async function fetchFromOwm(city) {
  const { data } = await http.get(OWM_URL, {
    params: { q: city, appid: OWM_KEY, units: "metric" },
  });
  const isDay = data.weather[0].icon.endsWith("d");
  const iconBase = data.weather[0].icon.slice(0, 2);
  const groupByIcon = { "01": "clear", "02": "clouds", "03": "clouds", "04": "clouds", "09": "rain", "10": "rain", "11": "thunder", "13": "snow", "50": "fog" };
  // Reuse the shared gradient themes by mapping the OWM icon to a WMO-like code.
  const wmoLike = { "01": 0, "02": 1, "03": 2, "04": 3, "09": 80, "10": 61, "11": 95, "13": 71, "50": 45 }[iconBase] ?? 2;
  const themed = themeForWmo(wmoLike, isDay);
  return normalize({
    provider: "OpenWeatherMap",
    city: data.name, region: "", country: data.sys.country,
    lat: data.coord.lat, lon: data.coord.lon, timezone: `UTC${data.timezone >= 0 ? "+" : ""}${data.timezone / 3600}`,
    elevation: null,
    tempC: data.main.temp, feelsLikeC: data.main.feels_like,
    tempMinC: data.main.temp_min, tempMaxC: data.main.temp_max,
    humidity: data.main.humidity, pressure: data.main.pressure,
    windSpeedKmh: data.wind.speed * 3.6, windDeg: data.wind.deg, windGustKmh: data.wind.gust ? data.wind.gust * 3.6 : null,
    cloudCover: data.clouds.all, visibilityKm: data.visibility / 1000, uvIndex: null, precipMm: data.rain?.["1h"] ?? data.snow?.["1h"] ?? 0,
    description: data.weather[0].description, isDay,
    sunrise: new Date(data.sys.sunrise * 1000), sunset: new Date(data.sys.sunset * 1000),
    observedAt: new Date(data.dt * 1000),
    daily: [], hourly: [],
    theme: { ...themed, icon: data.weather[0].icon, iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`, label: data.weather[0].main },
    raw: { openWeatherMap: data },
  });
}

// --- Open-Meteo (primary, no key) -------------------------------------------
async function fetchFromOpenMeteo(city) {
  const geo = await http.get(GEO_URL, {
    params: { name: city, count: 1, language: "en", format: "json" },
  });
  const place = geo.data?.results?.[0];
  if (!place) {
    const err = new Error(`City "${city}" was not found. Check the spelling and try again.`);
    err.code = "NOT_FOUND";
    throw err;
  }
  const { data } = await http.get(FORECAST_URL, {
    params: {
      latitude: place.latitude, longitude: place.longitude, timezone: "auto", forecast_days: 7,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
      hourly: "temperature_2m,weather_code",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
    },
  });
  if (data.error) throw new Error(data.reason || "Open-Meteo error");
  const c = data.current;
  const isDay = c.is_day === 1;
  const theme = themeForWmo(c.weather_code, isDay);
  const today = data.daily;
  const hours = (data.hourly?.time ?? []).slice(0, 24).map((t, i) => ({
    time: t, tempC: data.hourly.temperature_2m[i],
    theme: themeForWmo(data.hourly.weather_code[i], true),
  }));
  return normalize({
    provider: "Open-Meteo",
    city: place.name, region: place.admin1 ?? "", country: place.country ?? "",
    lat: place.latitude, lon: place.longitude, timezone: data.timezone, elevation: place.elevation ?? data.elevation ?? null,
    tempC: c.temperature_2m, feelsLikeC: c.apparent_temperature,
    tempMinC: today.temperature_2m_min[0], tempMaxC: today.temperature_2m_max[0],
    humidity: c.relative_humidity_2m, pressure: c.surface_pressure,
    windSpeedKmh: c.wind_speed_10m, windDeg: c.wind_direction_10m, windGustKmh: c.wind_gusts_10m,
    cloudCover: null, visibilityKm: null, uvIndex: null, precipMm: null,
    description: theme.label, isDay,
    sunrise: new Date(today.sunrise[0]), sunset: new Date(today.sunset[0]),
    observedAt: new Date(c.time),
    daily: today.time.map((d, i) => ({
      date: d, tempMinC: today.temperature_2m_min[i], tempMaxC: today.temperature_2m_max[i],
      theme: themeForWmo(today.weather_code[i], true),
    })),
    hourly: hours,
    theme,
    raw: { geocoding: geo.data, forecast: data },
  });
}

// --- wttr.in (fallback, no key) ----------------------------------------------
async function fetchFromWttr(city) {
  const { data } = await http.get(`${WTTR_URL}/${encodeURIComponent(city)}`, { params: { format: "j1" } });
  const cur = data?.current_condition?.[0];
  if (!cur) {
    const err = new Error(`City "${city}" was not found. Check the spelling and try again.`);
    err.code = "NOT_FOUND";
    throw err;
  }
  const area = data.nearest_area?.[0] ?? {};
  const today = data.weather?.[0] ?? {};
  const astro = today.astronomy?.[0] ?? {};
  const now = new Date();
  const isDay = now.getHours() >= 6 && now.getHours() < 19;
  const theme = themeForWwo(Number(cur.weatherCode), isDay);
  return normalize({
    provider: "wttr.in (World Weather Online)",
    city: area.areaName?.[0]?.value ?? city, region: area.region?.[0]?.value ?? "", country: area.country?.[0]?.value ?? "",
    lat: Number(area.latitude), lon: Number(area.longitude), timezone: data.time_zone?.[0]?.zone ?? "",
    elevation: null,
    tempC: Number(cur.temp_C), feelsLikeC: Number(cur.FeelsLikeC),
    tempMinC: Number(today.mintempC), tempMaxC: Number(today.maxtempC),
    humidity: Number(cur.humidity), pressure: Number(cur.pressure),
    windSpeedKmh: Number(cur.windspeedKmph), windDeg: Number(cur.winddirDegree), windGustKmh: null,
    cloudCover: Number(cur.cloudcover), visibilityKm: Number(cur.visibility), uvIndex: Number(cur.uvIndex), precipMm: Number(cur.precipMM),
    description: cur.weatherDesc?.[0]?.value?.trim() ?? theme.label, isDay,
    sunrise: astro.sunrise ?? "", sunset: astro.sunset ?? "",
    observedAt: cur.observation_time ?? "",
    daily: (data.weather ?? []).map((d) => ({
      date: d.date, tempMinC: Number(d.mintempC), tempMaxC: Number(d.maxtempC),
      theme: themeForWwo(Number(d.hourly?.[4]?.weatherCode ?? 113), true),
    })),
    hourly: (today.hourly ?? []).map((h) => ({
      time: `${String(h.time).padStart(4, "0").slice(0, -2) || "0"}:00`,
      tempC: Number(h.tempC), theme: themeForWwo(Number(h.weatherCode), true),
    })),
    theme: { ...theme, label: cur.weatherDesc?.[0]?.value?.trim() ?? theme.label },
    raw: { wttr: data },
  });
}

function normalize(model) {
  return { ...model, fetchedAt: new Date() };
}

// --- Public API ---------------------------------------------------------------
export async function fetchWeather(city) {
  const name = (city ?? "").trim();
  if (!name) throw new Error("Type a city name first.");
  if (OWM_KEY) {
    try { return await fetchFromOwm(name); } catch (e) { /* fall through to free providers */ }
  }
  try {
    return await fetchFromOpenMeteo(name);
  } catch (e) {
    if (e.code === "NOT_FOUND") throw e;
    return await fetchFromWttr(name); // quota / network fallback
  }
}

// --- RxJS search stream --------------------------------------------------------
// Search terms are pushed into a Subject; the stream debounces keystrokes,
// ignores repeats and cancels the previous request when a new term arrives
// (switchMap). App subscribes once (useEffect) and unsubscribes on unmount.
export const searchBus = new Subject();

export function searchResults$(onError) {
  return searchBus.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    switchMap((term) =>
      from(fetchWeather(term)).pipe(
        catchError((err) => { onError(err); return EMPTY; })
      )
    )
  );
}
