import { useEffect, useState } from "react";
import { Box, Container, Typography, Stack, Alert, LinearProgress } from "@mui/material";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import WeatherDetails from "./components/WeatherDetails";
import ForecastStrip from "./components/ForecastStrip";
import RawResponse from "./components/RawResponse";
import { searchBus, searchResults$ } from "./services/weatherService";

// COMP3123 - Lab Test 2 (Week 13)
// Yigit Alkoc - 101558073
//
// React weather app: state with useState, side effects with useEffect,
// props between components, and an RxJS observable stream for searches.
export default function App() {
  const [data, setData] = useState(null);      // latest weather model
  const [unit, setUnit] = useState("C");       // °C / °F toggle (dynamic content)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Subscribe once to the RxJS search stream; the initial term loads Toronto.
  useEffect(() => {
    const sub = searchResults$((err) => {
      setError(err.message || "Something went wrong while fetching the weather.");
      setLoading(false);
    }).subscribe((model) => {
      setData(model);
      setError(null);
      setLoading(false);
    });
    searchBus.next("Toronto");
    return () => sub.unsubscribe();
  }, []);

  const handleSearch = (term) => {
    setLoading(true);
    setError(null);
    searchBus.next(term);
  };

  const background = data?.theme?.gradient
    ?? "linear-gradient(135deg, #4e54c8 0%, #8f94fb 100%)";

  return (
    <Box sx={{ minHeight: "100vh", background, transition: "background 0.8s ease", py: 4 }}>
      <Container maxWidth="md">
        <Stack spacing={3}>
          <Box textAlign="center" sx={{ color: "#fff" }}>
            <Typography variant="h3" fontWeight={800}>Weather App</Typography>
            <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
              COMP3123 Lab Test 2 · Yigit Alkoc · 101558073
            </Typography>
          </Box>

          <SearchBar onSearch={handleSearch} loading={loading} />

          {loading && <LinearProgress sx={{ borderRadius: 2 }} />}
          {error && <Alert severity="error" variant="filled" sx={{ borderRadius: 3 }}>{error}</Alert>}

          {data && (
            <>
              <CurrentWeather data={data} unit={unit} onToggleUnit={setUnit} />
              <WeatherDetails data={data} />
              <ForecastStrip data={data} unit={unit} />
              <RawResponse data={data} />
            </>
          )}

          <Typography variant="caption" sx={{ textAlign: "center", color: "rgba(255,255,255,0.85)" }}>
            Live data: Open-Meteo (primary) · wttr.in (fallback) · OpenWeatherMap when a key is set in .env ·
            Icons: OpenWeatherMap · Theme changes with the weather condition
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
