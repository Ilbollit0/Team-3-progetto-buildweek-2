/* ============================================================
   search.js — ricerca con debounce
   [ALESSANDRO]
   ============================================================

   COSA DEVI FARE
   1) initPage("search")
   2) Recupera l'ultima query da localStorage.
   3) Aggancia l'evento input con debounce 400ms.
   4) Cerca brani, album e artisti con Promise.all.
   5) Mostra le card dei risultati.
   6) Gestisci Play/Pausa e preferiti.
*/

// [ALESSANDRO] Inizializza la pagina Cerca e il Player
const player = initPage("search");

// [ALESSANDRO] Recupera gli elementi HTML
const input = document.querySelector("#search-input");

//Francesca: recupera il pulsante X e gli elementi delle ricerche recenti
const clearBtn = document.querySelector("#search-clear");
const recentSection = document.querySelector("#recent-searches-section");
const recentList = document.querySelector("#recent-searches-list");
const clearRecentBtn = document.querySelector("#clear-recent-searches");

//Francesca: contenitore e chiave per i brani dell'ultima ricerca salvata
const recentTracksBox = document.querySelector("#recent-tracks-box");
const gridRecentTracks = document.querySelector("#grid-recent-tracks");
const STORAGE_KEY_RECENT_TRACKS = "epitunes_recent_tracks";
let recentTracks = [];

//Francesca: aggiunge il brano ascoltato in cima ai brani recenti (senza doppioni, max 6)
const addRecentTrack = (track) => {
  const saved = readList(userKey(STORAGE_KEY_RECENT_TRACKS));
  saveList(
    userKey(STORAGE_KEY_RECENT_TRACKS),
    [track, ...saved.filter((item) => item.id !== track.id)].slice(0, 6),
  );
};

const rowTracks = document.querySelector("#row-tracks");
const rowAlbums = document.querySelector("#row-albums");
const rowArtists = document.querySelector("#row-artists");

const gridTracks = document.querySelector("#grid-tracks");
const gridAlbums = document.querySelector("#grid-albums");
const gridArtists = document.querySelector("#grid-artists");

// Salva i risultati della ricerca
let tracks = [];
let searchId = 0;

//Francesca: chiave e limite per la lista delle ricerche recenti per utente
const STORAGE_KEY_RECENT_SEARCHES = "epitunes_recent_searches";
const MAX_RECENT_SEARCHES = 8;

//Francesca: recupera la lista delle ricerche recenti dell'utente collegato
const getRecentSearches = () => readList(userKey(STORAGE_KEY_RECENT_SEARCHES));

//Francesca: salva un termine cercato in testa alle ricerche recenti (senza doppioni)
const addRecentSearch = (term) => {
  const others = getRecentSearches().filter(
    (item) => item.toLowerCase() !== term.toLowerCase(),
  );
  saveList(
    userKey(STORAGE_KEY_RECENT_SEARCHES),
    [term, ...others].slice(0, MAX_RECENT_SEARCHES),
  );
};

//Francesca: disegna le ricerche recenti e le mostra SOLO se l'input di ricerca è vuoto
const renderRecentSearches = () => {
  const items = getRecentSearches();
  recentTracks = readList(userKey(STORAGE_KEY_RECENT_TRACKS));

  recentSection.hidden =
    input.value.trim() !== "" ||
    (items.length === 0 && recentTracks.length === 0);
  recentTracksBox.hidden = recentSection.hidden || recentTracks.length === 0;
  if (recentSection.hidden) return;

  const chips = items.map((term) => {
    const chip = buildElement("div", "recent-search-chip");
    const label = buildElement("span", "", term);
    const remove = buildElement("span", "chip-remove", "×");
    remove.title = "Rimuovi";

    label.addEventListener("click", () => {
      input.value = term;
      clearBtn.hidden = false;
      doSearch(term);
    });

    //Francesca: cliccando sulla × rimuove solo quella singola ricerca recente
    remove.addEventListener("click", (event) => {
      event.stopPropagation();
      saveList(
        userKey(STORAGE_KEY_RECENT_SEARCHES),
        getRecentSearches().filter((item) => item !== term),
      );
      renderRecentSearches();
    });

    chip.append(label, remove);
    return chip;
  });

  recentList.replaceChildren(...chips);
  //Francesca: mostra anche le card dei brani dell'ultima ricerca salvata
  gridRecentTracks.replaceChildren(...recentTracks.map(createTrackCard));
  player.syncPlayButtons();
};

// [ALESSANDRO] Gestisce Play e Pausa e il cuore sulle card dei brani
onTrackClick(gridTracks, () => tracks, addRecentTrack);

//Francesca: gestisce click su Play/Pausa e preferiti nei brani cercati di recente
onTrackClick(
  gridRecentTracks,
  () => recentTracks,
  (track) => {
    addRecentTrack(track);
    renderRecentSearches();
  },
);

// [ALESSANDRO] Esegue la ricerca musicale
const doSearch = async (term) => {
  // Identifica la ricerca più recente
  const currentSearchId = ++searchId;

  // [ALESSANDRO] Svuota i risultati precedenti e nasconde le sezioni
  tracks = [];
  [gridTracks, gridAlbums, gridArtists].forEach((grid) =>
    grid.replaceChildren(),
  );
  [rowTracks, rowAlbums, rowArtists].forEach((row) => (row.hidden = true));

  //Francesca: se la ricerca è vuota, mostra le ricerche recenti dell'utente e si ferma;
  // altrimenti le nasconde mentre si visualizzano i risultati
  renderRecentSearches();
  if (!term) return;

  // Esegue le tre richieste in parallelo
  const query = encodeURIComponent(term);
  const [tracksData, albumsData, artistsData] = await Promise.all([
    fetchJSON(`${API_BASE}/search?term=${query}&entity=song&limit=12`),
    fetchJSON(`${API_BASE}/search?term=${query}&entity=album&limit=8`),
    fetchJSON(`${API_BASE}/search?term=${query}&entity=musicArtist&limit=8`),
  ]);

  //Francesca: ignora la risposta se nel frattempo l'utente ha svuotato l'input o cercato altro
  if (currentSearchId !== searchId || !input.value.trim()) return;

  // Converte i dati nei modelli
  tracks = tracksData.results.map((raw) => new Track(raw));
  const albums = albumsData.results.map((raw) => new Album(raw));
  const artists = artistsData.results.map((raw) => new Artist(raw));

  // Mostra le sezioni che hanno risultati
  rowTracks.hidden = tracks.length === 0;
  rowAlbums.hidden = albums.length === 0;
  rowArtists.hidden = artists.length === 0;

  // Crea le card dei risultati; per un artista senza foto si usa la copertina di un suo brano
  gridTracks.replaceChildren(...tracks.map(createTrackCard));
  gridAlbums.replaceChildren(...albums.map(createAlbumCard));
  gridArtists.replaceChildren(
    ...artists.map((artist) =>
      createArtistCard(
        artist,
        tracks.find((track) => track.artistId === artist.id)?.cover,
      ),
    ),
  );
  player.syncPlayButtons();
};

// [ALESSANDRO] Aspetta 400ms prima di avviare la ricerca
const debouncedSearch = debounce(doSearch, 400);

input.addEventListener("input", () => {
  // Annulla gli effetti delle ricerche precedenti
  searchId++;
  const term = input.value.trim();

  //Francesca: mostra la X solo se c'è testo nell'input
  clearBtn.hidden = input.value.length === 0;

  //Francesca: se la barra è vuota pulisce i risultati e mostra le ricerche recenti
  if (term) debouncedSearch(term);
  else doSearch("");
});

//Francesca: salva in localStorage SOLO ciò che l'utente cerca premendo Invio (termine + brani)
input.addEventListener("keydown", async (event) => {
  const term = input.value.trim();
  if (event.key !== "Enter" || !term) return;

  addRecentSearch(term);
  await doSearch(term);
  if (tracks.length > 0)
    saveList(userKey(STORAGE_KEY_RECENT_TRACKS), tracks.slice(0, 6));
});

//Francesca: svuota tutta la cronologia delle ricerche recenti dell'utente
clearRecentBtn.addEventListener("click", () => {
  localStorage.removeItem(userKey(STORAGE_KEY_RECENT_SEARCHES));
  localStorage.removeItem(userKey(STORAGE_KEY_RECENT_TRACKS));
  renderRecentSearches();
});

//Francesca: al click sulla X svuota la barra e mostra di nuovo le ricerche recenti
clearBtn.addEventListener("click", () => {
  input.value = "";
  clearBtn.hidden = true;
  doSearch("");
  input.focus();
});

//Francesca: all'avvio con barra vuota mostra subito le ultime ricerche dell'utente collegato
input.value = "";
clearBtn.hidden = true;
renderRecentSearches();
