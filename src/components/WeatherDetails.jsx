import { Grid, Card, CardContent, Typography, Box } from "@mui/material";
import OpacityIcon from "@mui/icons-material/Opacity";
import CompressIcon from "@mui/icons-material/Compress";
import AirIcon from "@mui/icons-material/Air";
import TornadoIcon from "@mui/icons-material/Tornado";
import CloudIcon from "@mui/icons-material/Cloud";
import VisibilityIcon from "@mui/icons-material/Visibility";
import WbSunnyIcon from "@mui/icons-material/WbSunny";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import TerrainIcon from "@mui/icons-material/Terrain";
import ExploreIcon from "@mui/icons-material/Explore";
import { windDirectionLabel } from "../utils/weatherTheme";
import { fmtTime } from "../utils/format";

function Detail({ icon, label, value }) {
  return (
    <Grid item xs={6} sm={4} md={3}>
      <Card elevation={3} sx={{ borderRadius: 3, height: "100%", background: "rgba(255,255,255,0.92)" }}>
        <CardContent sx={{ textAlign: "center", py: 2.5 }}>
          <Box sx={{ color: "primary.main", mb: 0.5 }}>{icon}</Box>
          <Typography variant="h6" fontWeight={700}>{value}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

// Detail grid: every remaining field of the API response.
export default function WeatherDetails({ data }) {
  const show = (v) => v !== null && v !== undefined && v !== "";
  return (
    <Grid container spacing={2}>
      <Detail icon={<OpacityIcon />} label="Humidity" value={`${data.humidity}%`} />
      <Detail icon={<CompressIcon />} label="Pressure" value={`${Math.round(data.pressure)} hPa`} />
      <Detail icon={<AirIcon />} label="Wind" value={`${Math.round(data.windSpeedKmh)} km/h ${windDirectionLabel(data.windDeg)}`} />
      {show(data.windGustKmh) && <Detail icon={<TornadoIcon />} label="Wind gusts" value={`${Math.round(data.windGustKmh)} km/h`} />}
      {show(data.cloudCover) && <Detail icon={<CloudIcon />} label="Cloud cover" value={`${data.cloudCover}%`} />}
      {show(data.visibilityKm) && <Detail icon={<VisibilityIcon />} label="Visibility" value={`${data.visibilityKm} km`} />}
      {show(data.uvIndex) && <Detail icon={<WbSunnyIcon />} label="UV index" value={`${data.uvIndex}`} />}
      {show(data.precipMm) && <Detail icon={<WaterDropIcon />} label="Precipitation" value={`${data.precipMm} mm`} />}
      <Detail icon={<LightModeIcon />} label="Sunrise" value={fmtTime(data.sunrise)} />
      <Detail icon={<DarkModeIcon />} label="Sunset" value={fmtTime(data.sunset)} />
      {show(data.elevation) && <Detail icon={<TerrainIcon />} label="Elevation" value={`${Math.round(data.elevation)} m`} />}
      <Detail icon={<ExploreIcon />} label="Coordinates" value={`${Number(data.lat).toFixed(2)}, ${Number(data.lon).toFixed(2)}`} />
    </Grid>
  );
}
