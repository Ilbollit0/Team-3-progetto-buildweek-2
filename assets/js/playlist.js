/* ============================================================
   playlist.js — Gabriel: pagina di una playlist
   ============================================================
   Legge l'id dalla query string (playlist.html?id=...), poi:
   - hero con copertina, nome, numero di brani e durata
   - Riproduci, Rinomina, Elimina (con conferma)
   - una riga per brano, con il bottone per toglierlo dalla playlist
*/

const player = initPage("");

const playlistHero = document.querySelector("#playlist-hero");
const playlistActions = document.querySelector("#playlist-actions");
const playlistTracks = document.querySelector("#playlist-tracks");
const playlistId = new URLSearchParams(window.location.search).get("id");

const renderPlaylist = () => {
  const playlist = getPlaylist(playlistId);
  playlistActions.replaceChildren();

  if (!playlist) {
    playlistHero.replaceChildren(
      buildElement("h1", "page-title", "Playlist non trovata"),
      buildElement(
        "p",
        "page-lead",
        "Forse è stata eliminata. Torna alla tua libreria per vedere le altre.",
      ),
    );
    const back = buildElement("a", "btn-epi", "Vai alla libreria");
    back.href = "library.html";
    playlistActions.append(back);
    playlistTracks.replaceChildren();
    return;
  }

  document.title = `EpiTunes — ${playlist.title}`;
  const tracks = playlist.tracks;
  const totalMs = tracks.reduce(
    (sum, track) => sum + (track.durationMs || 0),
    0,
  );

  // Hero: copertina a mosaico, tipo, nome, conteggio
  const meta = buildElement("div", "hero-meta");
  meta.append(
    buildElement("span", "hero-kicker", "Playlist"),
    buildElement("h1", "hero-title", playlist.title),
    buildElement(
      "p",
      "hero-sub",
      tracks.length === 0
        ? "Ancora vuota"
        : `${countTracks(tracks.length)} · ${formatTime(totalMs)}`,
    ),
  );
  playlistHero.replaceChildren(
    createPlaylistCover(playlist, "album-cover playlist-cover"),
    meta,
  );

  // Azioni con la scritta accanto all'icona
  if (tracks.length > 0) playlistActions.append(createPlayAllButton(tracks));

  const renameBtn = iconButton(
    "btn-epi btn-epi-ghost",
    "pen",
    "Rinomina",
    true,
  );
  renameBtn.addEventListener("click", async () => {
    const title = await promptDialog(
      "Rinomina la playlist",
      "Nuovo nome",
      playlist.title,
    );
    if (title) {
      renamePlaylist(playlist.id, title);
      showToast("Nome cambiato");
    }
  });

  const deleteBtn = iconButton(
    "btn-epi btn-epi-ghost btn-epi-danger-text",
    "trash-can",
    "Elimina",
    true,
  );
  deleteBtn.addEventListener("click", async () => {
    const ok = await confirmDialog(
      "Eliminare la playlist?",
      `La playlist «${playlist.title}» verrà cancellata. I brani restano su EpiTunes.`,
      "Elimina",
    );
    if (!ok) return;
    deletePlaylist(playlist.id);
    showToast(`Playlist «${playlist.title}» eliminata`);
    window.location.href = "library.html";
  });
  playlistActions.append(renameBtn, deleteBtn);

  // Brani, oppure come aggiungerne
  if (tracks.length === 0) {
    const empty = buildElement("div", "empty-state");
    empty.append(
      buildElement("p", "", "Questa playlist è vuota."),
      buildElement("p", "", "Cerca un brano e premi + per aggiungerlo qui."),
    );
    const searchLink = buildElement("a", "btn-epi", "Cerca un brano");
    searchLink.href = "search.html";
    empty.append(searchLink);
    playlistTracks.replaceChildren(empty);
  } else {
    playlistTracks.replaceChildren(
      ...tracks.map((track, index) =>
        createTrackRow(track, index, { showArtist: true, removable: true }),
      ),
    );
  }
  player.highlightPlayingRow();
  player.syncPlayButtons();
};

// Click su una riga: cuore o ascolto; la × toglie il brano dalla playlist
onTrackClick(playlistTracks, () => getPlaylist(playlistId)?.tracks);
playlistTracks.addEventListener("click", (event) => {
  const row = event.target.closest(".btn-remove")?.closest("[data-track-id]");
  const track = getPlaylist(playlistId)?.tracks.find(
    (item) => item.id === row?.dataset.trackId,
  );
  if (!track) return;
  removeTrackFromPlaylist(playlistId, track.id);
  showToast(`«${track.title}» tolto dalla playlist`);
});

document.addEventListener("playlists:changed", renderPlaylist);

renderPlaylist();
