/* ============================================================
   home.js — costruzione della Home
   ============================================================

   COSA DEVI FARE
   1) initPage("home")  // monta sidebar + player
   2) Costruisci queste righe (sezioni) nella .home:
        - "Riprodotti di recente" (da getHistory())  -- mostra solo se non vuota
        - "I tuoi preferiti"       (da getFavourites()) -- mostra solo se non vuota
        - "Suggerimenti pop"       (fetch search term=pop entity=song limit=12)
        - "Suggerimenti rock"      (fetch search term=rock entity=song limit=12)
        - "Suggerimenti hits"   (fetch search term=hits pop entity=song limit=12)
   3) Le tre fetch dei suggerimenti vanno in PARALLELO con Promise.all
   4) Ogni card è una Track: cover, titolo, artista, button play, button cuore (favourite)
   5) Click card -> window.player.play(track)
   6) Click cover senza play -> link a album.html?id=albumId (opzionale)
*/

const player = initPage("home");

const home = document.querySelector(".home");
const preferiti = document.querySelector("#preferiti");

// [ALESSANDRO] Contenitori dei preferiti
const preferitiBrani = document.querySelector("#preferiti-brani");
const preferitiAlbum = document.querySelector("#preferiti-album");
const preferitiArtisti = document.querySelector("#preferiti-artisti");

const recenti = document.querySelector("#recenti");
// Gabriel: contenitore delle righe dei suggerimenti, create in base ai gusti e agli ascolti
const suggerimenti = document.querySelector("#suggerimenti");

const rowTracks = new Map();

// Gabriel: griglia di Bootstrap con le card, al posto di quella vecchia; la sezione vuota si nasconde
const renderGrid = (container, cards) => {
  //toglie se ce gia
  container.querySelector(".row")?.remove();
  const grid = document.createElement("div");
  grid.classList.add("row", "g-3");
  grid.append(...cards);
  container.appendChild(grid);
  container.hidden = cards.length === 0;
};

//griglia dove vanno le card
const renderRow = (container, tracks) => {
  renderGrid(container, tracks.map(creaCard));
  rowTracks.set(container, tracks);
  player.syncPlayButtons();
};

//NUOVA CREA CARD GIA ESTENTE IN COMMON.JS
// Gabriel: ogni card (brano, album, artista) dentro una colonna della griglia di Bootstrap
const creaCol = (card) => {
  const col = document.createElement("div");
  col.classList.add("col-6", "col-md-4", "col-lg-3");
  col.appendChild(card);
  return col;
};
const creaCard = (track) => creaCol(createTrackCard(track));

// [ALESSANDRO] Crea le card degli album preferiti
const creaCardAlbum = (album) => creaCol(createAlbumCard(album));

// [ALESSANDRO] Crea le card degli artisti preferiti
const creaCardArtista = (artista) => creaCol(createArtistCard(artista));

const loadSong = async (ricerca) => {
  const data = await fetchJSON(
    `${API_BASE}/search?term=${encodeURIComponent(ricerca)}&media=music&entity=song&limit=8`,
  );
  return data.results.map((raw) => new Track(raw));
};

// [ALESSANDRO] Mostra brani, album e artisti preferiti
const renderPreferiti = () => {
  const brani = getFavourites();
  const album = getFavAlbums();
  const artisti = getFavArtists();

  // Mostra i brani, gli album e gli artisti preferiti
  renderRow(preferitiBrani, brani);
  renderGrid(preferitiAlbum, album.map(creaCardAlbum));
  renderGrid(preferitiArtisti, artisti.map(creaCardArtista));

  // [ALESSANDRO] Nasconde i preferiti se tutte le liste sono vuote
  preferiti.hidden =
    brani.length === 0 && album.length === 0 && artisti.length === 0;
};

// Gabriel: saluto con il nome e l'ora del giorno
const renderGreeting = () => {
  const user = getCurrentUser();
  const hour = new Date().getHours();
  let saluto = "Buonasera";
  if (hour < 13) saluto = "Buongiorno";
  else if (hour < 18) saluto = "Buon pomeriggio";
  const firstName = user?.firstName || user?.name?.split(" ")[0] || "";
  document.querySelector("#greeting").textContent = firstName
    ? `${saluto}, ${firstName}!`
    : `${saluto}!`;
};

// Gabriel: i generi dei suggerimenti, al più 3: prima quelli più ascoltati, poi quelli scelti
// nei gusti, poi pop, rock e musica italiana. Ognuno ha il titolo della sua riga
const pickGenres = () => {
  const counts = new Map();
  getHistory().forEach((track) => {
    if (track.genre)
      counts.set(track.genre, (counts.get(track.genre) ?? 0) + 1);
  });
  const fromHistory = [...counts]
    .sort((a, b) => b[1] - a[1])
    .map(([genre]) => ({ term: genre, title: `Perché ascolti ${genre}` }));

  const tastes = getTastes();
  const fromTastes = TASTE_GENRES.filter((genre) =>
    tastes.genres.includes(genre.label),
  ).map((genre) => ({ term: genre.term, title: `${genre.label} per te` }));

  const defaults = [
    { term: "pop", title: "Suggerimenti pop" },
    { term: "rock", title: "Suggerimenti rock" },
    { term: "musica italiana", title: "Musica italiana" },
  ];

  const unique = new Map();
  [...fromHistory, ...fromTastes, ...defaults].forEach((genre) => {
    const key = genre.term.toLowerCase();
    if (!unique.has(key)) unique.set(key, genre);
  });
  return [...unique.values()].slice(0, 3);
};

// Gabriel: una riga di suggerimenti per genere, senza i brani già ascoltati
const loadSuggestions = async () => {
  const genres = pickGenres();
  const results = await Promise.all(
    genres.map((genre) => loadSong(genre.term)),
  );
  const played = new Set(getHistory().map((track) => track.id));

  // via le righe vecchie (dopo un cambio dei gusti)
  [...rowTracks.keys()].forEach((container) => {
    if (suggerimenti.contains(container)) rowTracks.delete(container);
  });
  suggerimenti.replaceChildren();

  genres.forEach((genre, i) => {
    const section = buildElement("section", "home-row");
    section.append(buildElement("h2", "", genre.title));
    suggerimenti.appendChild(section);
    renderRow(
      section,
      results[i].filter((track) => !played.has(track.id)),
    );
  });

  loadAlbumSuggestions(genres[0]);
  loadHero(results.flat());
};

// Gabriel: album del primo genere, con il cuore per salvarli
const loadAlbumSuggestions = async (genre) => {
  const section = document.querySelector("#album-suggeriti");
  const grid = document.querySelector("#grid-album-suggeriti");
  if (!genre) return;
  const data = await fetchJSON(
    `${API_BASE}/search?term=${encodeURIComponent(genre.term)}&media=music&entity=album&limit=8`,
  );
  grid.replaceChildren(
    ...data.results.map((raw) => createAlbumCard(new Album(raw))),
  );
  section.hidden = data.results.length === 0;
};

// Gabriel: artisti per l'hero: quelli scelti nei gusti oppure quelli dei suggerimenti non ancora ascoltati
const pickHeroArtists = async (tracks) => {
  const tastes = getTastes();
  if (tastes.artists.length > 0) {
    const found = await Promise.all(
      tastes.artists.slice(0, 6).map(async (name) => {
        const data = await fetchJSON(
          `${API_BASE}/search?term=${encodeURIComponent(name)}&entity=musicArtist&limit=1`,
        );
        return data.results[0] ? new Artist(data.results[0]) : null;
      }),
    );
    const artists = found.filter(Boolean);
    if (artists.length > 0) return artists;
  }

  const listened = new Set(getHistory().map((track) => track.artistId));
  const unique = new Map();
  tracks.forEach((track) => {
    if (!unique.has(track.artistId)) {
      unique.set(track.artistId, {
        id: track.artistId,
        name: track.artist,
        genre: track.genre,
      });
    }
  });
  const all = [...unique.values()];
  const fresh = all.filter((artist) => !listened.has(artist.id));
  return (fresh.length >= 3 ? fresh : all).slice(0, 6);
};

// Gabriel: hero con la foto dell'artista, "Ascolta" e "Vai all'artista"; sotto gli altri artisti
let heroSongs = [];
let heroRequest = 0;

const loadHero = async (tracks) => {
  const request = ++heroRequest;
  const artists = await pickHeroArtists(tracks);
  if (request !== heroRequest || artists.length === 0) return;

  const infos = await Promise.all(
    artists.map((artist) => fetchArtistInfo(artist.name)),
  );
  if (request !== heroRequest) return;
  const withPhotos = artists
    .map((artist, i) => ({ ...artist, photo: infos[i]?.strArtistThumb ?? "" }))
    .sort((a, b) => Boolean(b.photo) - Boolean(a.photo));

  const track = document.querySelector("#hero-artists");
  const cards = withPhotos.map((artist) => {
    const button = buildButton("hero-artist");
    button.dataset.artistId = artist.id;
    const img = document.createElement("img");
    img.alt = "";
    if (artist.photo) img.src = artist.photo;
    button.append(img, buildElement("span", "", artist.name));
    button.addEventListener("click", () => showHeroArtist(artist));
    return button;
  });
  track.replaceChildren(...cards);

  await showHeroArtist(withPhotos[0]);
  document.querySelector("#home-hero").hidden = false;
};

const showHeroArtist = async (artist) => {
  const request = heroRequest;
  document.querySelector("#home-hero-bg").style.backgroundImage = artist.photo
    ? `url("${artist.photo}")`
    : "";
  document.querySelector("#hero-name").textContent = artist.name;
  document.querySelector("#hero-sub").textContent = artist.genre || "Musica";
  document.querySelector("#hero-open").href =
    `artist.html?id=${encodeURIComponent(artist.id)}`;
  document.querySelectorAll(".hero-artist").forEach((button) => {
    const active = button.dataset.artistId === String(artist.id);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  const playButton = document.querySelector("#hero-play");
  playButton.disabled = true;
  const data = await fetchJSON(
    `${API_BASE}/lookup?id=${encodeURIComponent(artist.id)}&entity=song&limit=20`,
  );
  if (request !== heroRequest) return;
  heroSongs = data.results
    .filter((item) => item.wrapperType === "track" && item.previewUrl)
    .map((raw) => new Track(raw));
  playButton.disabled = heroSongs.length === 0;
};

document.querySelector("#hero-play").addEventListener("click", () => {
  if (heroSongs.length === 0) return;
  player.play(heroSongs[0], heroSongs);
  renderRow(recenti, getHistory());
});

const loadHome = async () => {
  renderGreeting();
  // Gabriel: i primi passi si vedono finché non si è ascoltato niente
  document.querySelector("#tips").hidden = getHistory().length > 0;
  renderRow(recenti, getHistory());
  renderPreferiti();
  await loadSuggestions();
};

loadHome();

// Gabriel: appena registrato, si chiede cosa piace ascoltare; cambiati i gusti, la Home si ridisegna
if (sessionStorage.getItem("epitunes_new_user")) {
  sessionStorage.removeItem("epitunes_new_user");
  openTastes(true);
}
document.addEventListener("tastes:changed", loadSuggestions);
// [ALESSANDRO] Un cuore, da qualunque riga, aggiorna tutti i preferiti
document.addEventListener("favourites:changed", renderPreferiti);

//creo eventi al click: la coda sono tutti i brani caricati nelle varie sezioni della Home (senza doppioni)
onTrackClick(
  home,
  () => [
    ...new Map(
      [...rowTracks.values()].flat().map((track) => [track.id, track]),
    ).values(),
  ],
  () => renderRow(recenti, getHistory()),
);
