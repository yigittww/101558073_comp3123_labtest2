import { Box, Card, CardContent, Typography, Chip, Stack, Switch, FormControlLabel } from "@mui/material";
import WbSunnyIcon from "@mui/icons-material/WbSunny";
import NightlightIcon from "@mui/icons-material/Nightlight";
import { fmtTemp, fmtDateTime } from "../utils/format";

// Hero card: the main facts of the API response (location, temperature,
// condition + icon, feels-like, min/max) plus the °C/°F unit toggle.
export default function CurrentWeather({ data, unit, onToggleUnit }) {
  const { theme } = data;
  return (
    <Card elevation={6} sx={{ borderRadius: 4, background: "rgba(255,255,255,0.14)", backdropFilter: "blur(6px)", color: "#fff" }}>
      <CardContent sx={{ p: { xs: 3, md: 4 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {data.city}{data.region ? `, ${data.region}` : ""} — {data.country}
            </Typography>
            <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
              Observed {fmtDateTime(data.observedAt)} · {data.timezone}
            </Typography>
            <Stack direction="row" spacing={1} mt={1}>
              <Chip icon={data.isDay ? <WbSunnyIcon /> : <NightlightIcon />}
                label={data.isDay ? "Daytime" : "Night"} sx={{ background: "rgba(255,255,255,0.25)", color: "#fff" }} />
              <Chip label={`Source: ${data.provider}`} sx={{ background: "rgba(255,255,255,0.25)", color: "#fff" }} />
            </Stack>
          </Box>
          <FormControlLabel
            control={<Switch checked={unit === "F"} onChange={(e) => onToggleUnit(e.target.checked ? "F" : "C")} color="default" />}
            label={unit === "F" ? "°F" : "°C"}
          />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} alignItems="center" spacing={2} mt={2}>
          <Box component="img" src={theme.iconUrl} alt={theme.label}
            sx={{ width: 150, height: 150, filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.35))" }} />
          <Box>
            <Typography variant="h1" fontWeight={800} sx={{ lineHeight: 1, fontSize: { xs: "4rem", md: "5.5rem" } }}>
              {fmtTemp(data.tempC, unit)}
            </Typography>
            <Typography variant="h6" sx={{ textTransform: "capitalize" }}>{data.description}</Typography>
            <Typography variant="body1" sx={{ opacity: 0.92 }}>
              Feels like {fmtTemp(data.feelsLikeC, unit)} · H {fmtTemp(data.tempMaxC, unit)} / L {fmtTemp(data.tempMinC, unit)}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
