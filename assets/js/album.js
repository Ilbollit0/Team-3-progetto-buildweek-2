/* ============================================================
   album.js — pagina dettaglio album
   ============================================================

   COSA DEVI FARE
   1) initPage("home")
   2) Leggi l'id dell'album dalla query string:
        const id = new URLSearchParams(window.location.search).get("id");
   3) Se manca l'id -> messaggio "Album non trovato" e stop.
   4) fetch /lookup?id=ID&entity=song
      - results[0] è la collection (album)
      - results[1..] sono le track
   5) Costruisci #album-hero con:
      - cover grande (bigArt)
      - kicker "ALBUM"
      - titolo album
      - sotto-riga: artista · anno · numero brani · durata totale
      - button "Play" che chiama player.play sulla prima track
      - button "Cuore" (favourite) sulla prima track
   6) Costruisci #tracklist:
      - una riga per track: numero, titolo, durata, cuore
      - click sulla riga -> player.play(track)
      - click sul cuore -> toggleFavourite(track)
*/

const player = initPage("");

const albumHero = document.querySelector("#album-hero");
const tracklist = document.querySelector("#tracklist");
const albumActions = document.querySelector("#album-actions");

let albumTracks = [];

//Francesca: costruisce la sezione hero dell'album
const renderAlbumHero = (album, tracks, artistId) => {
  const coverWrap = createCover(bigArt(album.cover), "album-cover");
  coverWrap.firstChild.alt = album.title;

  const artistLink = buildElement("a", "hero-artist-link", album.artist);
  artistLink.href = `artist.html?id=${encodeURIComponent(artistId)}`;

  const totalMs = tracks.reduce((acc, t) => acc + (t.durationMs || 0), 0);
  const sub = buildElement("p", "hero-sub");
  sub.append(
    artistLink,
    buildElement(
      "span",
      "",
      `· ${album.year} · ${countTracks(tracks.length)} · ${formatTime(totalMs)}`,
    ),
  );

  const meta = buildElement("div", "hero-meta");
  meta.append(
    buildElement("span", "hero-kicker", "ALBUM"),
    buildElement("h1", "hero-title", album.title),
    sub,
  );
  albumHero.replaceChildren(coverWrap, meta);
  albumActions.replaceChildren();
  if (tracks.length === 0) return;

  // Gabriel: salva l'album nei preferiti e lo aggiunge tutto a una playlist, con la scritta accanto all'icona
  const favBtn = iconButton(
    "btn-epi btn-epi-ghost",
    "heart",
    "Salva album",
    true,
  );
  const showFav = (isFav) => {
    favBtn.classList.toggle("is-fav", isFav);
    favBtn.querySelector(".btn-text").textContent = isFav
      ? "Album salvato"
      : "Salva album";
  };
  showFav(isFavItem(STORAGE_KEY_ALBUMS, album.id));
  favBtn.addEventListener("click", () =>
    showFav(toggleFavItem(STORAGE_KEY_ALBUMS, album)),
  );

  const addBtn = iconButton(
    "btn-epi btn-epi-ghost",
    "plus",
    "Aggiungi a playlist",
    true,
  );
  addBtn.addEventListener("click", () =>
    openPlaylistPicker(
      tracks,
      `Tutto l'album «${album.title}» (${countTracks(tracks.length)})`,
    ),
  );
  albumActions.append(createPlayAllButton(tracks), favBtn, addBtn);
};

//Francesca: renderizza tutte le righe della tracklist dell'album
const renderAlbumTracklist = (tracks) => {
  tracklist.replaceChildren(
    ...tracks.map((track, idx) => createTrackRow(track, idx)),
  );
  //Francesca: l'eventuale brano attualmente in riproduzione
  player.highlightPlayingRow();
  // Gabriel: il "Riproduci" grande mostra Pausa se sta suonando un brano di questo album
  player.syncPlayButtons();
};

//Francesca: event delegation sulla tracklist
onTrackClick(tracklist, () => albumTracks);

//Francesca: carica i dati dell'album dall'API
const loadAlbum = async () => {
  const albumId = new URLSearchParams(window.location.search).get("id");
  if (!albumId) {
    renderMessage(albumHero, "Album non trovato.");
    return;
  }
  renderMessage(albumHero, "Caricamento album...");

  const data = await fetchJSON(
    `${API_BASE}/lookup?id=${encodeURIComponent(albumId)}&entity=song`,
  );
  const rawCollection = data.results.find(
    (item) => item.wrapperType === "collection",
  );
  if (!rawCollection) {
    renderMessage(albumHero, "Album non trovato.");
    return;
  }
  const album = new Album(rawCollection);

  //Luca: Track è una classe, quindi serve new
  albumTracks = data.results
    .filter((item) => item.wrapperType === "track")
    .map((raw) => new Track(raw));
  const artistId = rawCollection.artistId || albumTracks[0]?.artistId || "";

  renderAlbumHero(album, albumTracks, artistId);
  renderAlbumTracklist(albumTracks);
};

loadAlbum();
