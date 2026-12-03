import { useState } from "react";
import { Paper, TextField, Button, InputAdornment, CircularProgress } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";

// Controlled search form. The term is handed to the parent through the
// onSearch prop; the parent pushes it into the RxJS search stream.
export default function SearchBar({ onSearch, loading }) {
  const [term, setTerm] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (term.trim()) onSearch(term.trim());
  };

  return (
    <Paper component="form" onSubmit={submit} elevation={4}
      sx={{ p: 1, display: "flex", gap: 1, borderRadius: 3, maxWidth: 560, mx: "auto", width: "100%" }}>
      <TextField
        fullWidth variant="outlined" placeholder="Search a city… e.g. Toronto, London, Istanbul"
        value={term} onChange={(e) => setTerm(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start"><LocationOnIcon color="action" /></InputAdornment>
            ),
          },
        }}
      />
      <Button type="submit" variant="contained" size="large" disabled={loading}
        startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
        sx={{ px: 3, borderRadius: 2, textTransform: "none", fontWeight: 600 }}>
        Search
      </Button>
    </Paper>
  );
}
