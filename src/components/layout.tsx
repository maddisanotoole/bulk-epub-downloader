import { useState, useEffect } from "react";
import {
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  Toolbar,
  AppBar,
  Typography,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Checkbox,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DownloadIcon from "@mui/icons-material/Download";
import AddIcon from "@mui/icons-material/Add";
import FormatListNumbered from "@mui/icons-material/FormatListNumbered";
import { AuthorList } from "./authorList";
import { BookList } from "./bookList";
import { AddAuthor } from "./addAuthor";
import { QueueView } from "./queueView";
import { Notification } from "./notification";
import {
  useDownload,
  useDeleteAuthor,
  useAuthors,
  useCleanupAuthors,
  useDeleteAllAuthors,
} from "../hooks/useApi";
import { SearchBar } from "./searchBar";

const drawerWidth = 260;

export function Layout() {
  const [showAuthorDrawer, setShowAuthorDrawer] = useState(false);
  const [currentView, setCurrentView] = useState<
    "books" | "addAuthor" | "queue"
  >("books");

  const getInitialAuthorFilter = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get("author") || undefined;
  };

  const getInitialSearchQuery = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get("search") || "";
  };

  const [filterByAuthor, setFilterByAuthor] = useState<string | undefined>(
    getInitialAuthorFilter(),
  );
  const [checked, setChecked] = useState<string[]>([]);
  const [hideDownloaded, setHideDownloaded] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cleanupDialogOpen, setCleanupDialogOpen] = useState(false);
  const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false);
  const [refreshAuthors, setRefreshAuthors] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [bookTitles, setBookTitles] = useState<Map<string, string>>(new Map());
  const { download, downloading, progress, failures } = useDownload();
  const { deleteAuthor, deleting } = useDeleteAuthor();
  const { cleanupAuthors, cleaning } = useCleanupAuthors();
  const { deleteAllAuthors, deleting: deletingAll } = useDeleteAllAuthors();
  const { authors } = useAuthors(refreshAuthors > 0);
  const [searchQuery, setSearchQuery] = useState(getInitialSearchQuery());
  const [filteredBookCount, setFilteredBookCount] = useState(0);
  const [allVisibleBookUrls, setAllVisibleBookUrls] = useState<string[]>([]);
  const [allBooksSelected, setAllBooksSelected] = useState(false);
  const [downloadingUrls, setDownloadingUrls] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (searchQuery) {
      params.set("search", searchQuery);
    } else {
      params.delete("search");
    }

    if (filterByAuthor) {
      params.set("author", filterByAuthor);
    } else {
      params.delete("author");
    }

    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;

    window.history.replaceState({}, "", newUrl);
  }, [searchQuery, filterByAuthor]);

  const handleDownload = async () => {
    if (checked.length > 0) {
      const toDownload = checked;
      setDownloadingUrls(toDownload);
      setChecked([]);
      await download(toDownload, bookTitles);
      if (failures.length > 0) {
        setNotificationOpen(true);
      }
    }
  };

  const handleSelectAll = (allBookUrls: string[]) => {
    setChecked(allBookUrls);
  };

  const handleUnselectAll = () => {
    setChecked([]);
  };

  const handleDeleteAuthorClick = () => {
    if (filterByAuthor) {
      setDeleteDialogOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (filterByAuthor) {
      try {
        await deleteAuthor(filterByAuthor);
        setDeleteDialogOpen(false);
        setFilterByAuthor(undefined);
        setChecked([]);
        setRefreshAuthors((prev) => prev + 1);
      } catch (err) {
        console.error("Failed to delete author", err);
      }
    }
  };

  const handleCleanupClick = () => {
    setCleanupDialogOpen(true);
  };

  const handleConfirmCleanup = async () => {
    try {
      const result = await cleanupAuthors();
      setCleanupDialogOpen(false);
      setFilterByAuthor(undefined);
      setChecked([]);
      setRefreshAuthors((prev) => prev + 1);
      console.log(
        `Cleanup complete: ${result.authors_deleted} author(s) deleted`,
      );
      window.location.reload();
    } catch (err) {
      console.error("Failed to cleanup authors", err);
    }
  };

  const handleDeleteAllClick = () => {
    setDeleteAllDialogOpen(true);
  };

  const handleConfirmDeleteAll = async () => {
    try {
      const result = await deleteAllAuthors();
      setDeleteAllDialogOpen(false);
      setFilterByAuthor(undefined);
      setChecked([]);
      console.log(
        `Deleted all: ${result.authors_deleted} author(s), ${result.books_deleted} book(s)`,
      );
      window.location.reload();
    } catch (err) {
      console.error("Failed to delete all authors", err);
    }
  };

  const handleAuthorAdded = () => {
    setRefreshAuthors((prev) => prev + 1);
  };

  const handleAuthorClick = (author: string) => {
    setFilterByAuthor(author);
    setCurrentView("books");
  };

  const handleBookTitlesUpdate = (titles: Map<string, string>) => {
    setBookTitles(titles);
  };

  const handleFilteredCountUpdate = (
    count: number,
    allUrls: string[],
    allSelected: boolean,
  ) => {
    setFilteredBookCount(count);
    setAllVisibleBookUrls(allUrls);
    setAllBooksSelected(allSelected);
  };

  const handleAvailableLanguagesUpdate = (languages: string[]) => {
    setAvailableLanguages(languages);
  };

  useEffect(() => {
    if (
      availableLanguages.length > 0 &&
      selectedLanguage !== "All" &&
      !availableLanguages.includes(selectedLanguage)
    ) {
      setSelectedLanguage("All");
    }
  }, [availableLanguages, selectedLanguage]);

  const handleCloseNotification = () => {
    setNotificationOpen(false);
  };

  const drawer = (
    <Box sx={{ width: drawerWidth, p: 2, mt: 8 }}>
      <Typography variant="h6" gutterBottom>
        Authors
      </Typography>
      <AuthorList setFilterByAuthor={setFilterByAuthor} />
      <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1 }}>
        <Button
          variant="outlined"
          color="warning"
          size="small"
          fullWidth
          onClick={handleCleanupClick}
          disabled={cleaning}
        >
          {cleaning ? "Cleaning..." : "Cleanup Downloaded"}
        </Button>
        <Button
          variant="outlined"
          color="error"
          size="small"
          fullWidth
          onClick={handleDeleteAllClick}
          disabled={deletingAll}
        >
          {deletingAll ? "Deleting..." : "Delete All"}
        </Button>
      </Box>
    </Box>
  );

  const toolbar = (
    <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
      <Toolbar>
        <IconButton
          color="inherit"
          edge="start"
          onClick={() => {
            setShowAuthorDrawer(!showAuthorDrawer);

            if (!showAuthorDrawer) {
              setCurrentView("books");
            }
          }}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
          Book Downloader
        </Typography>
        <Button
          color="inherit"
          startIcon={<AddIcon />}
          onClick={() => {
            setCurrentView(currentView === "addAuthor" ? "books" : "addAuthor");
          }}
          sx={{ mr: 2 }}
        >
          {currentView === "addAuthor" ? "View Books" : "Add Author/s"}
        </Button>
        <Button
          color="inherit"
          startIcon={<FormatListNumbered />}
          onClick={() => {
            setCurrentView(currentView === "queue" ? "books" : "queue");
          }}
          sx={{ mr: 2 }}
        >
          {currentView === "queue" ? "View Books" : "View Queue"}
        </Button>

        <Button
          color="inherit"
          startIcon={
            downloading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <DownloadIcon />
            )
          }
          onClick={handleDownload}
          disabled={checked.length === 0 || downloading}
        >
          Download Selected ({checked.length})
          {downloading &&
            ` - ${progress.completed}/${progress.total}${progress.failed > 0 ? ` (${progress.failed} failed)` : ""}`}
        </Button>
      </Toolbar>
    </AppBar>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      {toolbar}
      <Drawer
        variant="temporary"
        open={showAuthorDrawer}
        onClose={() => setShowAuthorDrawer(false)}
        sx={{
          display: { xs: "none", sm: "block" },
          "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
        }}
      >
        {drawer}
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 5 }}>
        {currentView === "addAuthor" ? (
          <AddAuthor
            onAuthorAdded={handleAuthorAdded}
            onAuthorClick={handleAuthorClick}
          />
        ) : currentView === "queue" ? (
          <QueueView />
        ) : (
          <>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                position: "fixed",
                gap: 3,
                alignItems: "center",
                backgroundColor: "white",
                zIndex: 8,
                width: "100%",
                pt: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  gap: 2,
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <SearchBar
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                ></SearchBar>
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel id="language-select-label">Language</InputLabel>
                  <Select
                    labelId="language-select-label"
                    value={selectedLanguage}
                    label="Language"
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                  >
                    <MenuItem value="All">All Languages</MenuItem>
                    {availableLanguages.map((lang) => (
                      <MenuItem key={lang} value={lang}>
                        {lang}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={hideDownloaded}
                      onChange={(e) => setHideDownloaded(e.target.checked)}
                    />
                  }
                  label="Hide downloaded books"
                  slotProps={{
                    typography: {
                      variant: "body2",
                      color: "text.secondary",
                    },
                  }}
                />
              </Box>
              <Box
                sx={{
                  mb: 2,
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  flexDirection: "row",
                  width: "100%",
                }}
              >
                <Button
                  variant="outlined"
                  onClick={() =>
                    allBooksSelected
                      ? handleUnselectAll()
                      : handleSelectAll(allVisibleBookUrls)
                  }
                  size="small"
                >
                  {allBooksSelected ? "Unselect All" : "Select All"}
                </Button>
                <Typography variant="body2" color="text.secondary">
                  Showing {filteredBookCount} book
                  {filteredBookCount !== 1 ? "s" : ""}
                </Typography>{" "}
                {filterByAuthor && (
                  <Box sx={{ mr: 2 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      component="span"
                      sx={{ mr: 2 }}
                    >
                      Viewing: {authors[filterByAuthor] || filterByAuthor}
                    </Typography>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={handleDeleteAuthorClick}
                      disabled={deleting}
                      sx={{ mr: 2 }}
                    >
                      {deleting ? "Deleting..." : "Delete Author"}
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setFilterByAuthor(undefined)}
                    >
                      Clear Filter
                    </Button>
                  </Box>
                )}
              </Box>
            </Box>

            <Box marginTop={"140px"} zIndex={-10}>
              <BookList
                filterByAuthor={filterByAuthor}
                checked={checked}
                setChecked={setChecked}
                hideDownloaded={hideDownloaded}
                selectedLanguage={selectedLanguage}
                onSelectAll={handleSelectAll}
                onUnselectAll={handleUnselectAll}
                onBookTitlesUpdate={handleBookTitlesUpdate}
                searchQuery={searchQuery}
                onFilteredCountUpdate={handleFilteredCountUpdate}
                onAvailableLanguagesUpdate={handleAvailableLanguagesUpdate}
                downloadingUrls={downloadingUrls}
              />
            </Box>
          </>
        )}
      </Box>
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Author</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            {filterByAuthor && authors[filterByAuthor]
              ? authors[filterByAuthor]
              : filterByAuthor}{" "}
            and all their books? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={cleanupDialogOpen}
        onClose={() => setCleanupDialogOpen(false)}
      >
        <DialogTitle>Cleanup Downloaded Authors</DialogTitle>
        <DialogContent>
          <Typography>
            This will delete all authors who have no undownloaded books (all
            their books have been downloaded). This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCleanupDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmCleanup}
            variant="contained"
            color="warning"
            disabled={cleaning}
          >
            {cleaning ? "Cleaning..." : "Cleanup"}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={deleteAllDialogOpen}
        onClose={() => setDeleteAllDialogOpen(false)}
      >
        <DialogTitle>Delete All Authors and Books</DialogTitle>
        <DialogContent>
          <Typography>
            <strong>WARNING:</strong> This will permanently delete ALL authors
            and ALL books from the database, regardless of download status. This
            action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteAllDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmDeleteAll}
            variant="contained"
            color="error"
            disabled={deletingAll}
          >
            {deletingAll ? "Deleting..." : "Delete All"}
          </Button>
        </DialogActions>
      </Dialog>
      <Notification
        open={notificationOpen}
        onClose={handleCloseNotification}
        failures={failures}
      />
    </Box>
  );
}
