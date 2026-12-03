# Weather App — COMP3123 Lab Test 2

**Student:** Yigit Alkoc — **Student ID:** 101558073
**Course:** COMP3123 Full Stack Development I — Lab Test 2 (Week 13)

A React weather app that shows the current weather for any city, with live
data, condition-based icons/themes, a city search, an hourly + multi-day
forecast and a raw API response viewer.

**Live demo (GitHub Pages):** https://yigittww.github.io/101558073_comp3123_labtest2/

![Toronto — home screen](screenshots/01-toronto-home.png)

## Which API is used

The question paper's primary option is **OpenWeatherMap**; it needs a personal
API key. This app supports it (set `VITE_OWM_API_KEY` in `.env`, see
`.env.example`) and the file **`weather_api_output.json`** in this repo is the
sample OpenWeatherMap response from the test paper that the UI fields were
modelled on.

Because a key cannot be committed to a public repo, the app runs keyless by
default on two free public APIs (the paper allows another free public API when
stated — stated here and in the submission):

| Purpose | API | Endpoint |
|---|---|---|
| City search (geocoding) | Open-Meteo Geocoding | `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1` |
| Weather (primary) | Open-Meteo Forecast | `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=...&daily=...` |
| Weather (automatic fallback) | wttr.in | `https://wttr.in/<city>?format=j1` |

If Open-Meteo answers with an error (e.g. its daily quota), the app switches
to wttr.in automatically, so the page always shows live data. API calls are
made with **Axios**.

## Features (mapped to the rubric)

- **React app + GitHub** — Vite + React app named `101558073_comp3123_labtest2`, this repo.
- **Icons / images / theme / fonts for the weather condition (20)** — every
  condition (clear, clouds, rain, drizzle, thunderstorm, snow, fog; day and
  night) gets its own gradient theme and OpenWeatherMap icon
  (`openweathermap.org/img/wn/<icon>@4x.png`); font is Poppins.
- **Own UI/UX showing all the information (30)** — hero card (city, country,
  temperature, condition, feels-like, high/low, day/night), a detail grid
  (humidity, pressure, wind + compass direction, gusts, cloud cover,
  visibility, UV index, precipitation, sunrise, sunset, elevation,
  coordinates), forecast strips and a collapsible **raw API response** panel
  that shows the exact JSON the UI was built from.
- **Search / dynamic content (10)** — city search, plus a °C/°F unit toggle.
- **Required information displayed (20)** — temperature, condition +
  description, location, icon, and all fields listed above.
- **React concepts** — `useState`, `useEffect`, props between components,
  controlled form, and **RxJS**: search terms flow through a `Subject` with
  `debounceTime`, `distinctUntilChanged` and `switchMap`
  (`src/services/weatherService.js`).

## Screenshots

### 1. Home — Toronto loaded on start
![Toronto home](screenshots/01-toronto-home.png)
The app loads Toronto automatically. The hero card shows the temperature,
condition icon and description, feels-like and the day's high/low; the chips
show day/night and which API answered.

### 2. Search — London
![London search](screenshots/02-search-london.png)
Typing a city and pressing Search fetches that city's live weather through
the RxJS stream (previous requests are cancelled with `switchMap`).

### 3. Dynamic content — °F toggle
![Fahrenheit toggle](screenshots/03-unit-fahrenheit.png)
The switch converts every temperature on the page between °C and °F without
a new API call.

### 4. Error handling — unknown city
![Invalid city error](screenshots/04-error-invalid-city.png)
An unknown city name produces a clear error message instead of a crash, and
the previous data stays on screen.

### 5. Raw API response panel
![Raw response](screenshots/05-raw-response.png)
The collapsible panel at the bottom shows the full JSON response from the
API, exactly as received.

### 6. API endpoint — geocoding (Open-Meteo)
![Geocoding endpoint](screenshots/06-api-geocoding-endpoint.png)
Response of the Open-Meteo geocoding endpoint for "Toronto" (the same
response format a Postman request returns).

### 7. API endpoint — weather (wttr.in)
![Weather endpoint](screenshots/07-api-weather-endpoint.png)
Response of the wttr.in weather endpoint for Toronto in JSON format.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
```

Optional: copy `.env.example` to `.env` and add a free OpenWeatherMap key to
use OpenWeatherMap as the first data source.

## Project structure

```
src/
  App.jsx                      state, effects, layout, unit toggle
  components/
    SearchBar.jsx              controlled search form (props: onSearch, loading)
    CurrentWeather.jsx         hero card (props: data, unit, onToggleUnit)
    WeatherDetails.jsx         detail grid (props: data)
    ForecastStrip.jsx          hourly + daily forecast (props: data, unit)
    RawResponse.jsx            raw JSON panel (props: data)
  services/
    weatherService.js          Axios calls, provider fallback chain, RxJS search stream
  utils/
    weatherTheme.js            condition code -> theme + OpenWeatherMap icon mapping
    format.js                  temperature / time formatting helpers
weather_api_output.json        sample OpenWeatherMap response from the test paper
```

## Notes / assumptions

- Temperatures from the APIs are metric; the °F view is a display conversion.
- "Day/night" for wttr.in data is derived from the local hour because that
  API does not return an `is_day` flag; Open-Meteo data uses its `is_day`.
- Hosting: GitHub Pages (the paper allows Vercel / Railway / Render style
  hosting; Pages is used because it deploys straight from this repo).
