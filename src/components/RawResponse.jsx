import { useState } from "react";
import { Accordion, AccordionSummary, AccordionDetails, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// Collapsible viewer for the raw API response JSON - the exact payload the
// UI above was built from.
export default function RawResponse({ data }) {
  const [open, setOpen] = useState(false);
  return (
    <Accordion expanded={open} onChange={() => setOpen(!open)} sx={{ borderRadius: 3, background: "rgba(255,255,255,0.92)" }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography fontWeight={700}>Raw API response ({data.provider})</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <pre style={{ margin: 0, maxHeight: 420, overflow: "auto", fontSize: 12, background: "#0d1117", color: "#c9d1d9", padding: 16, borderRadius: 8 }}>
          {JSON.stringify(data.raw, null, 2)}
        </pre>
      </AccordionDetails>
    </Accordion>
  );
}
