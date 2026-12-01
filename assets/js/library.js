/* ============================================================
   library.js — Gabriel: la libreria dell'utente
   ============================================================
   Tutto quello che l'utente ha salvato, in un posto solo:
   playlist, brani preferiti, album salvati, artisti seguiti, ascoltati di recente.
   Ogni sezione vuota spiega come riempirla.
*/

const player = initPage("library");

const libPlaylists = document.querySelector("#lib-playlists");
const libTracks = document.querySelector("#lib-tracks");
const libAlbums = document.querySelector("#lib-albums");
const libArtists = document.querySelector("#lib-artists");
const libHistory = document.querySelector("#lib-history");

// Messaggio al posto di una sezione vuota
const emptyMessage = (text) => buildElement("p", "empty-state", text);

// Card di una playlist: copertina, nome, numero di brani; la × la elimina (dopo conferma)
const createPlaylistCard = (playlist) => {
  // div e non <a>: dentro c'è il bottone per eliminarla, e un bottone non può stare in un link
  const card = buildElement("div", "card card-playlist");
  makeCardLink(
    card,
    `playlist.html?id=${encodeURIComponent(playlist.id)}`,
    `Apri la playlist ${playlist.title}`,
  );
  const remove = iconButton(
    "card-fav card-remove",
    "trash-can",
    `Elimina la playlist ${playlist.title}`,
  );
  remove.addEventListener("click", async (event) => {
    event.stopPropagation();
    const ok = await confirmDialog(
      "Eliminare la playlist?",
      `La playlist «${playlist.title}» verrà cancellata. I brani restano su EpiTunes.`,
      "Elimina",
    );
    if (ok) {
      deletePlaylist(playlist.id);
      showToast(`Playlist «${playlist.title}» eliminata`);
    }
  });

  card.append(
    createPlaylistCover(playlist, "card-image-wrap playlist-cover"),
    buildElement("p", "card-title", playlist.title),
    buildElement("p", "card-sub", countTracks(playlist.tracks.length)),
    remove,
  );
  return card;
};

// Una sezione: le card o le righe, oppure il messaggio che spiega come riempirla
const fillSection = (container, items, emptyText) => {
  container.replaceChildren(
    ...(items.length ? items : [emptyMessage(emptyText)]),
  );
};

// Righe di brani (preferiti o cronologia), con l'artista sotto il titolo
const trackRows = (tracks) =>
  tracks.map((track, index) =>
    createTrackRow(track, index, { showArtist: true }),
  );

const renderLibrary = () => {
  const playlists = getPlaylists();
  const favourites = getFavourites();
  const albums = getFavAlbums();
  const artists = getFavArtists();
  const history = getHistory();

  document.querySelector("#library-summary").textContent =
    `${playlists.length} playlist · ${countTracks(favourites.length)} preferiti · ` +
    `${albums.length} album · ${artists.length} ${artists.length === 1 ? "artista" : "artisti"}`;

  fillSection(
    libPlaylists,
    playlists.map(createPlaylistCard),
    "Non hai ancora playlist. Premi «Nuova playlist» per crearne una.",
  );
  fillSection(
    libTracks,
    trackRows(favourites),
    "Nessun brano preferito. Premi ♡ su un brano per salvarlo qui.",
  );
  fillSection(
    libAlbums,
    albums.map(createAlbumCard),
    "Nessun album salvato. Apri un album e premi «Salva album».",
  );
  fillSection(
    libArtists,
    artists.map((artist) => createArtistCard(artist)),
    "Non segui ancora nessuno. Apri un artista e premi «Segui».",
  );
  fillSection(
    libHistory,
    trackRows(history),
    "Qui compaiono i brani che ascolti.",
  );
  document.querySelector("#lib-clear-history").hidden = history.length === 0;
  player.highlightPlayingRow();
};

// Click su una riga: cuore o ascolto (il "+" lo gestisce common.js)
onTrackClick(libTracks, getFavourites);
onTrackClick(libHistory, getHistory);

document
  .querySelector("#lib-new-playlist")
  .addEventListener("click", async () => {
    const playlist = await askNewPlaylist();
    if (playlist)
      window.location.href = `playlist.html?id=${encodeURIComponent(playlist.id)}`;
  });

document
  .querySelector("#lib-clear-history")
  .addEventListener("click", async () => {
    const ok = await confirmDialog(
      "Cancellare la cronologia?",
      "La lista dei brani ascoltati di recente verrà svuotata.",
      "Cancella",
    );
    if (!ok) return;
    localStorage.removeItem(userKey(STORAGE_KEY_HISTORY));
    renderLibrary();
    showToast("Cronologia cancellata");
  });

document.addEventListener("playlists:changed", renderLibrary);
document.addEventListener("favourites:changed", renderLibrary);

renderLibrary();
