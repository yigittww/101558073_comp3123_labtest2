import { Box, Card, CardContent, Typography, Stack } from "@mui/material";
import { fmtTemp } from "../utils/format";

// Dynamic extra content: today's hours + the coming days, each with its
// own condition icon (data comes from the same API response).
export default function ForecastStrip({ data, unit }) {
  return (
    <Stack spacing={2}>
      {data.hourly?.length > 0 && (
        <Card elevation={4} sx={{ borderRadius: 4, background: "rgba(255,255,255,0.92)" }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700} gutterBottom>Today, hour by hour</Typography>
            <Stack direction="row" spacing={1} sx={{ overflowX: "auto", pb: 1 }}>
              {data.hourly.filter((_, i) => i % 2 === 0).slice(0, 12).map((h, i) => (
                <Box key={i} sx={{ minWidth: 76, textAlign: "center", p: 1, borderRadius: 2, background: "#f2f5fa" }}>
                  <Typography variant="caption" color="text.secondary">{typeof h.time === "string" && h.time.includes("T") ? h.time.slice(11, 16) : h.time}</Typography>
                  <Box component="img" src={h.theme.iconUrl} alt={h.theme.label} sx={{ width: 44, height: 44 }} />
                  <Typography fontWeight={700}>{fmtTemp(h.tempC, unit)}</Typography>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}
      {data.daily?.length > 0 && (
        <Card elevation={4} sx={{ borderRadius: 4, background: "rgba(255,255,255,0.92)" }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700} gutterBottom>Coming days</Typography>
            <Stack direction="row" spacing={1} sx={{ overflowX: "auto", pb: 1 }}>
              {data.daily.map((d, i) => (
                <Box key={i} sx={{ minWidth: 96, textAlign: "center", p: 1.5, borderRadius: 2, background: i === 0 ? "#e3ecff" : "#f2f5fa" }}>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(`${d.date}T12:00:00`).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
                  </Typography>
                  <Box component="img" src={d.theme.iconUrl} alt={d.theme.label} sx={{ width: 50, height: 50 }} />
                  <Typography fontWeight={700}>{fmtTemp(d.tempMaxC, unit)}</Typography>
                  <Typography variant="body2" color="text.secondary">{fmtTemp(d.tempMinC, unit)}</Typography>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
