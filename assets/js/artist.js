/* ============================================================
   artist.js — pagina dettaglio artista
   ============================================================
*/

const player = initPage("");

const artistHero = document.querySelector("#artist-hero");
const topTracks = document.querySelector("#top-tracks");
const artistaActions = document.querySelector("#artist-actions");
const albumsGrid = document.querySelector("#grid-albums");
let artistTracks = [];

//Francesca: sezione hero dell'artista
const renderArtistHero = (artist, tracks, fallbackCover) => {
  artistHero.replaceChildren();
  artistaActions.replaceChildren();

  const coverUrl = artist.cover || fallbackCover;
  if (coverUrl) {
    const coverWrap = createCover(coverUrl, "album-cover round");
    coverWrap.firstChild.alt = artist.name;
    artistHero.appendChild(coverWrap);
  }

  const listeners = (
    Math.floor(Math.random() * 5_000_000) + 500_000
  ).toLocaleString("it-IT");

  const meta = buildElement("div", "hero-meta");
  meta.append(
    buildElement("span", "hero-kicker", "ARTISTA"),
    buildElement("h1", "hero-title", artist.name),
    buildElement(
      "p",
      "hero-sub",
      `${artist.genre} · ${listeners} ascoltatori mensili`,
    ),
  );
  artistHero.appendChild(meta);

  if (tracks.length > 0)
    artistaActions.appendChild(createPlayAllButton(tracks));

  // Gabriel: "Segui" salva l'artista tra i preferiti (compare in Home, nella sidebar e in Libreria)
  const followBtn = buildButton("btn-epi btn-epi-ghost");
  const showFollow = (followed) => {
    followBtn.classList.toggle("is-fav", followed);
    followBtn.replaceChildren(
      icon(followed ? "check" : "user-plus"),
      buildElement("span", "btn-text", followed ? "Segui già" : "Segui"),
    );
  };
  showFollow(isFavItem(STORAGE_KEY_ARTISTS, artist.id));
  followBtn.addEventListener("click", () =>
    showFollow(toggleFavItem(STORAGE_KEY_ARTISTS, artist)),
  );
  artistaActions.appendChild(followBtn);
};

// Gabriel: foto e biografia da TheAudioDB; la biografia lunga si apre in una finestra
const loadArtistInfo = async (artist) => {
  const info = await fetchArtistInfo(artist.name);
  if (!info) return;

  const heroImg = artistHero.querySelector(".album-cover img");
  if (info.strArtistThumb && heroImg) heroImg.src = info.strArtistThumb;

  const bio = info.strBiographyIT || info.strBiographyEN;
  if (!bio) return;

  const isLong = bio.length > 300;
  document.querySelector("#artist-bio-text").textContent = isLong
    ? `${bio.slice(0, 300).trim()}…`
    : bio;
  const actions = document.querySelector("#artist-bio-actions");
  actions.replaceChildren();

  if (isLong) {
    const more = iconButton(
      "btn-epi btn-epi-ghost btn-epi-sm",
      "book-open",
      "Leggi tutto",
      true,
    );
    more.addEventListener("click", () => {
      document.querySelector("#bio-modal")?.remove();
      const { modal, body, footer } = createModal("bio-modal", artist.name, {
        size: "modal-lg",
      });
      bio
        .split(/\n+/)
        .forEach((paragraph) => body.append(buildElement("p", "", paragraph)));
      footer.remove();
      modal.addEventListener("hidden.bs.modal", () => modal.remove());
      bootstrap.Modal.getOrCreateInstance(modal).show();
    });
    actions.append(more);
  }

  if (info.strFacebook) {
    const facebook = buildElement("a", "btn-epi btn-epi-ghost btn-epi-sm");
    facebook.href = `https://${info.strFacebook.replace(/^https?:\/\//, "")}`;
    facebook.target = "_blank";
    facebook.rel = "noopener";
    facebook.append(
      icon("arrow-up-right-from-square"),
      buildElement("span", "btn-text", "Pagina Facebook"),
    );
    actions.append(facebook);
  }
  document.querySelector("#artist-bio").hidden = false;
};

//Francesca: renderizza l'intestazione "Popolari" e tutte le righe dei brani
const renderTopTracks = (tracks) => {
  topTracks.replaceChildren(
    buildElement("h2", "h4 fw-bold mb-3", "Popolari"),
    ...tracks.map((track, idx) => createTrackRow(track, idx)),
  );
  //Francesca: l'eventuale brano attualmente in riproduzione
  player.highlightPlayingRow();
  // Gabriel: il "Riproduci" grande mostra Pausa se sta suonando un brano di questa pagina
  player.syncPlayButtons();
};

//Francesca: event delegation sulla lista dei brani popolari
onTrackClick(topTracks, () => artistTracks);

//Francesca: carica i dati dell'artista dall'API
const loadArtist = async () => {
  const artistId = new URLSearchParams(window.location.search).get("id");
  if (!artistId) {
    renderMessage(artistHero, "Artista non trovato.");
    return;
  }
  renderMessage(artistHero, "Caricamento artista...");

  const data = await fetchJSON(
    `${API_BASE}/lookup?id=${encodeURIComponent(artistId)}&entity=song&limit=15`,
  );
  const rawArtist = data.results.find((item) => item.wrapperType === "artist");
  if (!rawArtist) {
    renderMessage(artistHero, "Artista non trovato.");
    return;
  }
  const artist = new Artist(rawArtist);
  artistTracks = data.results
    .filter((item) => item.wrapperType === "track")
    .map((raw) => new Track(raw));

  renderArtistHero(artist, artistTracks, bigArt(artistTracks[0]?.cover));
  renderTopTracks(artistTracks);
  // Gabriel: foto vera e biografia, mentre il resto della pagina è già visibile
  loadArtistInfo(artist);
  //aggiunto per card album
  loadAlbums(artistId);
};

// Giovanni: carica gli album dell'artista (la card e il cuore sono quelli di common.js)
const loadAlbums = async (artistId) => {
  const data = await fetchJSON(
    `${API_BASE}/lookup?id=${encodeURIComponent(artistId)}&entity=album&limit=12`,
  );
  // il primo risultato è l'artista: tengo solo gli album
  albumsGrid.replaceChildren(
    ...data.results
      .filter((item) => item.wrapperType === "collection")
      .map((raw) => createAlbumCard(new Album(raw))),
  );
};

loadArtist();
