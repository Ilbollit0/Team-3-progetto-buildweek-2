/*
  common.js — codice comune a tutte le pagine
  Ogni pagina chiama initPage(), che monta sidebar e player.

  Sezioni, in quest'ordine:
  1. Costanti: URL dell'API, chiavi di localStorage
  2. Helpers: fetchJSON, bigArt, formatTime, debounce, buildElement, barRatio, icon
  3. Modelli: Track, Album, Artist
  4. Player
  5. Cronologia e preferiti in localStorage
  6. Card e riga del brano
  7. Sidebar
  8. Impostazioni (tema e accessibilità)
  9. Finestre, avvisi e conferme
  10. Playlist
  11. Gusti musicali
  12. Giradischi
  13. Inizializzazione: initPage
*/

// 1. Costanti

const API_BASE = "https://itunes.apple.com";
//Seconda API per copertina artisti in search.
const AUDIODB_BASE = "https://www.theaudiodb.com/api/v1/json/123";
const STORAGE_KEY_HISTORY = "epitunes_history";
const STORAGE_KEY_FAVOURITES = "epitunes_favourites";
const MAX_HISTORY = 12;

//Francesca: chiavi per la lista utenti registrati (localStorage) e per l'utente attivo nella sessione (sessionStorage)
const STORAGE_KEY_USERS = "epitunes_users";
const STORAGE_KEY_CURRENT_USER = "epitunes_current_user";

// Gabriel: chiavi delle funzioni nuove (playlist, stato del player, gusti, impostazioni, volume)
const STORAGE_KEY_PLAYLISTS = "epitunes_playlists";
const STORAGE_KEY_PLAYER = "epitunes_player";
const STORAGE_KEY_TASTES = "epitunes_tastes";
const STORAGE_KEY_SETTINGS = "epitunes_settings";
const STORAGE_KEY_VOLUME = "epitunes_volume";
// [ALESSANDRO] Chiavi per i preferiti di album e artisti (prima in search.js e artist.js)
const STORAGE_KEY_ALBUMS = "epitunes_favourite_albums";
const STORAGE_KEY_ARTISTS = "epitunes_favourite_artists";

//Francesca: genera una chiave univoca legata all'id dell'utente loggato per separare preferiti, cronologia e ricerche
const userKey = (key) =>
  `${key}_${sessionStorage.getItem(STORAGE_KEY_CURRENT_USER)}`;

//Francesca: controlla subito se l'utente è loggato; se non siamo già su login.html rimanda al login
const isLoginPage = window.location.pathname.endsWith("login.html");
if (!isLoginPage && !sessionStorage.getItem(STORAGE_KEY_CURRENT_USER)) {
  window.location.replace("login.html");
}

// 2. Helpers

// Chiamata GET all'API: su un errore lo scrive in console e ritorna una risposta vuota.
// Niente header: una GET non manda dati, e un Content-Type farebbe partire una richiesta CORS in più
const fetchJSON = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Risposta HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Chiamata all'API non riuscita:", url, error);
    return { results: [], resultCount: 0 };
  }
};

// Copertina 600x600 al posto della 100x100 di artworkUrl100
const bigArt = (url) => {
  if (!url) return "";
  return url.replace("100x100", "600x600");
};

// Millisecondi in "m:ss": 65000 -> "1:05"
const formatTime = (ms) => {
  if (!ms) return "0:00";
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
};

// Chiama fn solo dopo ms millisecondi senza nuove chiamate: la ricerca mentre si scrive
const debounce = (fn, ms) => {
  let timerId = null;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), ms);
  };
};

// Elemento con classe e testo: il testo entra con textContent, così i dati dell'API non diventano HTML
const buildElement = (tag, className, text = "") => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
};

// Punto del puntatore su una barra (avanzamento, volume): 0 all'inizio, 1 alla fine
const barRatio = (bar, event) => {
  const rect = bar.getBoundingClientRect();
  return Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
};

// Gabriel: "1 brano", "5 brani"
const countTracks = (n) => (n === 1 ? "1 brano" : `${n} brani`);

// Gabriel: icona di Font Awesome, nascosta ai lettori di schermo (il testo lo dà il bottone)
const icon = (name) => {
  const element = document.createElement("i");
  element.className = `fa-solid fa-${name}`;
  element.setAttribute("aria-hidden", "true");
  return element;
};

// Gabriel: bottone type="button" con classe e testo
const buildButton = (className, text = "") => {
  const button = buildElement("button", className, text);
  button.type = "button";
  return button;
};

// Gabriel: bottone con icona e, se c'è, la scritta accanto: chi non conosce le icone legge cosa fa
const iconButton = (className, iconName, label, showLabel = false) => {
  const button = buildButton(className);
  button.title = label;
  button.append(icon(iconName));
  if (showLabel) {
    button.append(buildElement("span", "btn-text", label));
  } else {
    button.setAttribute("aria-label", label);
  }
  return button;
};

// Gabriel: legge un oggetto salvato; null se manca o se il valore è rovinato
const readObject = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

// Gabriel: salva una lista in localStorage, il contrario di readList
const saveList = (key, list) => localStorage.setItem(key, JSON.stringify(list));

// Gabriel: scheda dell'artista su TheAudioDB (foto, biografia), iTunes non la dà; null se non c'è
const fetchArtistInfo = async (name) => {
  const data = await fetchJSON(
    `${AUDIODB_BASE}/search.php?s=${encodeURIComponent(name)}`,
  );
  return data.artists?.[0] ?? null;
};

// iTunes non ha le foto degli artisti: prima TheAudioDB, poi la copertina data, poi quella di un suo album
const getArtistPhoto = async (artist, fallbackCover = "") => {
  const info = await fetchArtistInfo(artist.name);
  if (info?.strArtistThumb) return info.strArtistThumb;
  if (fallbackCover) return bigArt(fallbackCover);
  const data = await fetchJSON(
    `${API_BASE}/lookup?id=${encodeURIComponent(artist.id)}&entity=album&limit=1`,
  );
  const rawAlbum = data.results.find(
    (item) => item.wrapperType === "collection",
  );
  return rawAlbum ? bigArt(rawAlbum.artworkUrl100) : "";
};

//Francesca: svuota il contenitore e mostra un messaggio di caricamento o di errore
const renderMessage = (container, text) =>
  container?.replaceChildren(buildElement("p", "loader", text));

// 3. Modelli

// Solo i modelli leggono i nomi dei campi di iTunes; le pagine usano i nostri.
// Gli id diventano stringhe, come quelli di dataset e query string: così si confrontano con ===

// Brano (wrapperType "track"): cover è la 100x100, per una più grande c'è bigArt
class Track {
  constructor(raw) {
    this.id = String(raw.trackId);
    this.title = raw.trackName;
    this.artist = raw.artistName;
    this.album = raw.collectionName;
    this.albumId = String(raw.collectionId);
    this.artistId = String(raw.artistId);
    this.cover = raw.artworkUrl100;
    this.previewUrl = raw.previewUrl;
    this.durationMs = raw.trackTimeMillis;
    // Gabriel: genere (per i suggerimenti) e contenuto esplicito (si può nascondere dalle impostazioni)
    this.genre = raw.primaryGenreName ?? "";
    this.explicit = raw.trackExplicitness === "explicit";
  }
}

// Album (wrapperType "collection"): year è l'anno di releaseDate, "2000-07-10T07:00:00Z" -> "2000"
class Album {
  constructor(raw) {
    this.id = String(raw.collectionId);
    this.title = raw.collectionName;
    this.artist = raw.artistName;
    this.cover = raw.artworkUrl100;
    this.year = raw.releaseDate?.slice(0, 4) ?? "";
    this.trackCount = raw.trackCount;
  }
}

// Artista (wrapperType "artist"): iTunes non dà la sua foto, quindi niente cover
class Artist {
  constructor(raw) {
    this.id = String(raw.artistId);
    this.name = raw.artistName;
    this.genre = raw.primaryGenreName;
  }
}

// 4. Player

// Player: suona le anteprime nell'<audio> della pagina e disegna il footer.
// Per le pagine: play(track, queue), togglePlay(), setVolume(0-1), seek(0-1), highlightPlayingRow()
class Player {
  constructor() {
    this.audio = document.querySelector("#audio-element");
    this.currentTrack = null;
    this.queue = [];
    this.isPlaying = false;

    //Francesca: stati attivi per riproduzione casuale (shuffle) e ripetizione brano (repeat), drag della barra canzoni
    this.isShuffle = false;
    this.isRepeat = false;
    this.isSeeking = false;

    // Eventi audio: scrivono negli elementi del footer, che mount() salva prima del primo play.
    // La durata arriva da loadedmetadata perché l'anteprima dura 30 secondi, non quanto il brano;
    // "pause" arriva anche a fine brano, quindi l'icona torna ▶ da sola; poi "ended" passa al successivo
    this.audio.addEventListener("timeupdate", () => {
      //Francesca: mentre si trascina la barra manualmente, non sovrascrive la posizione del pallino
      if (this.isSeeking) return;
      const ratio = this.audio.currentTime / this.audio.duration || 0;
      this.progressFill.style.width = `${ratio * 100}%`;
      this.timeCurrent.textContent = formatTime(this.audio.currentTime * 1000);
      // Gabriel: salva dove si è arrivati, così cambiando pagina il brano riparte da lì
      this.saveState();
    });
    this.audio.addEventListener("loadedmetadata", () => {
      this.timeTotal.textContent = formatTime(this.audio.duration * 1000);
    });
    this.audio.addEventListener("play", () => {
      this.isPlaying = true;
      this.syncPlayButtons();
    });
    this.audio.addEventListener("pause", () => {
      this.isPlaying = false;
      this.syncPlayButtons();
      this.saveState();
    });

    //Francesca: a fine brano, se repeat è attivo riparte da 0:00 in loop, altrimenti passa al successivo
    this.audio.addEventListener("ended", () => {
      if (this.isRepeat && this.currentTrack) {
        this.audio.currentTime = 0;
        this.start();
      } else {
        this.skip(1);
      }
    });

    // Gabriel: anche chiudendo o cambiando pagina lo stato resta salvato
    window.addEventListener("pagehide", () => this.saveState());
  }

  // Footer del player: markup, elementi da aggiornare, click, volume iniziale
  mount() {
    const footer = document.querySelector(".player");
    if (!footer) return;

    this.coverImg = footer.querySelector("#player-cover-img");
    this.titleText = footer.querySelector("#player-title");
    this.artistText = footer.querySelector("#player-artist");
    this.toggleButton = footer.querySelector("#btn-toggle");
    this.shuffleButton = footer.querySelector("#btn-shuffle");
    this.repeatButton = footer.querySelector("#btn-repeat");
    this.progressFill = footer.querySelector("#progress-fill");
    this.timeCurrent = footer.querySelector("#time-current");
    this.timeTotal = footer.querySelector("#time-total");
    this.volumeFill = footer.querySelector("#volume-fill");

    this.toggleButton.addEventListener("click", () => this.togglePlay());
    footer
      .querySelector("#btn-prev")
      .addEventListener("click", () => this.skip(-1));
    footer
      .querySelector("#btn-next")
      .addEventListener("click", () => this.skip(1));

    //Francesca: attiva/disattiva la riproduzione casuale
    this.shuffleButton.addEventListener("click", () => {
      this.isShuffle = !this.isShuffle;
      this.syncModeButtons();
      showToast(
        this.isShuffle ? "Ordine casuale attivo" : "Ordine casuale spento",
      );
      this.saveState();
    });

    //Francesca: attiva/disattiva il loop del brano corrente
    this.repeatButton.addEventListener("click", () => {
      this.isRepeat = !this.isRepeat;
      this.syncModeButtons();
      showToast(this.isRepeat ? "Il brano si ripete" : "Ripetizione spenta");
      this.saveState();
    });

    // Gabriel: copertina e bottone "Giradischi" aprono il giradischi a schermo intero
    footer.querySelectorAll(".open-turntable").forEach((button) => {
      button.addEventListener("click", () => openTurntable());
    });

    //Francesca: gestione barra avanzamento brano sia al click singolo sia trascinando il pallino
    const progressBar = footer.querySelector("#progress-bar");

    //Francesca: calcola la percentuale (tra 0 e 1) del cursore sulla barra del brano
    const getProgressRatio = (event) => barRatio(progressBar, event);

    //Francesca: aggiorna subito la grafica della barra e il tempo visualizzato durante il trascinamento
    const previewProgress = (ratio) => {
      this.progressFill.style.width = `${ratio * 100}%`;
      if (this.audio.duration) {
        this.timeCurrent.textContent = formatTime(
          this.audio.duration * ratio * 1000,
        );
      }
    };

    //Francesca: inizio trascinamento sulla barra del brano
    progressBar.addEventListener("pointerdown", (event) => {
      if (!this.audio.duration) return;
      this.isSeeking = true;
      progressBar.setPointerCapture(event.pointerId);
      previewProgress(getProgressRatio(event));
    });

    //Francesca: sposta il pallino e aggiorna i secondi mentre si trascina
    progressBar.addEventListener("pointermove", (event) => {
      if (!this.isSeeking) return;
      previewProgress(getProgressRatio(event));
    });

    //Francesca: al rilascio del mouse applica il nuovo punto di riproduzione all'audio
    const finishSeek = (event) => {
      if (!this.isSeeking) return;
      const ratio = getProgressRatio(event);
      this.isSeeking = false;
      this.seek(ratio);
    };

    progressBar.addEventListener("pointerup", finishSeek);
    progressBar.addEventListener("pointercancel", finishSeek);

    // Gabriel: le barre si usano anche da tastiera, con le frecce
    progressBar.addEventListener("keydown", (event) => {
      if (!this.audio.duration) return;
      if (event.key === "ArrowRight") this.audio.currentTime += 5;
      if (event.key === "ArrowLeft") this.audio.currentTime -= 5;
    });

    //Francesca: gestione barra volume sia al click singolo sia trascinando il cursore
    const volumeBar = footer.querySelector("#volume-bar");
    let isDraggingVolume = false;

    //Francesca: calcola la percentuale orizzontale del cursore sulla barra del volume
    const updateVolumeFromEvent = (event) =>
      this.setVolume(barRatio(volumeBar, event));

    //Francesca: inizio trascinamento volume (aggancia il puntatore anche se esce leggermente dalla barra)
    volumeBar.addEventListener("pointerdown", (event) => {
      isDraggingVolume = true;
      volumeBar.setPointerCapture(event.pointerId);
      updateVolumeFromEvent(event);
    });

    //Francesca: aggiorna il volume in tempo reale mentre si trascina
    volumeBar.addEventListener("pointermove", (event) => {
      if (!isDraggingVolume) return;
      updateVolumeFromEvent(event);
    });

    //Francesca: fine trascinamento al rilascio del tasto o interruzione del puntatore
    const stopVolumeDrag = () => {
      isDraggingVolume = false;
    };

    volumeBar.addEventListener("pointerup", stopVolumeDrag);
    volumeBar.addEventListener("pointercancel", stopVolumeDrag);

    volumeBar.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") this.setVolume(this.audio.volume + 0.1);
      if (event.key === "ArrowLeft") this.setVolume(this.audio.volume - 0.1);
    });

    // Gabriel: il volume scelto resta anche cambiando pagina
    this.setVolume(Number(localStorage.getItem(STORAGE_KEY_VOLUME) ?? 0.8));
    this.syncPlayButtons();
    // Alessandro: mostra l’ultimo brano ascoltato
    this.restoreLastTrack();
  }

  // Alessandro: recupera l’ultimo brano senza riprodurlo
  restoreLastTrack() {
    // Gabriel: se c'è lo stato salvato riparte da lì: stesso brano, stessa coda, stesso secondo
    if (this.restoreState()) return;

    const history = getHistory();
    const lastTrack = history[0];
    if (!lastTrack?.previewUrl) return;

    //Francesca: tolto innerHTML che era presente nello start

    this.currentTrack = lastTrack;
    this.queue = history.filter((item) => item.previewUrl);
    this.audio.preload = "metadata";
    this.audio.src = lastTrack.previewUrl;

    this.showTrackInfo(lastTrack);
    this.timeCurrent.textContent = "0:00";
    this.timeTotal.textContent = "0:00";
    this.progressFill.style.width = "0%";
    this.isPlaying = false;
    this.syncPlayButtons();

    this.highlightPlayingRow();
  }

  // Gabriel: salva brano, coda, secondo e modalità, per riprendere sulla pagina successiva
  saveState() {
    if (!this.currentTrack) return;
    saveList(userKey(STORAGE_KEY_PLAYER), {
      track: this.currentTrack,
      queue: this.queue,
      time: this.audio.currentTime || 0,
      playing: !this.audio.paused,
      shuffle: this.isShuffle,
      repeat: this.isRepeat,
    });
  }

  // Gabriel: rimette il brano salvato; se stava suonando prova a ripartire (il browser può bloccarlo)
  restoreState() {
    const state = readObject(userKey(STORAGE_KEY_PLAYER));
    if (!state?.track?.previewUrl) return false;

    this.currentTrack = state.track;
    this.queue = (state.queue ?? [state.track]).filter(
      (item) => item.previewUrl,
    );
    this.isShuffle = Boolean(state.shuffle);
    this.isRepeat = Boolean(state.repeat);
    this.syncModeButtons();

    this.audio.preload = "metadata";
    this.audio.src = state.track.previewUrl;
    this.audio.addEventListener(
      "loadedmetadata",
      () => {
        this.audio.currentTime = state.time || 0;
      },
      { once: true },
    );
    this.showTrackInfo(state.track);
    this.highlightPlayingRow();

    if (state.playing) {
      this.audio.play().catch(() => {
        // Il browser blocca l'audio finché non si tocca la pagina: resta in pausa al punto giusto
      });
    }
    return true;
  }

  // Gabriel: shuffle e ripeti accesi o spenti, anche per i lettori di schermo
  syncModeButtons() {
    this.shuffleButton.classList.toggle("is-active", this.isShuffle);
    this.shuffleButton.setAttribute("aria-pressed", String(this.isShuffle));
    this.repeatButton.classList.toggle("is-active", this.isRepeat);
    this.repeatButton.setAttribute("aria-pressed", String(this.isRepeat));
  }

  // Gabriel: copertina, titolo e artista nel player e nel giradischi
  showTrackInfo(track) {
    this.coverImg.src = track.cover || "";
    this.coverImg.alt = track.album ? `Copertina di ${track.album}` : "";
    this.titleText.textContent = track.title || "Brano sconosciuto";
    this.artistText.textContent = track.artist || "Artista sconosciuto";
    if (track.artistId && track.artistId !== "undefined") {
      this.artistText.href = `artist.html?id=${encodeURIComponent(track.artistId)}`;
    } else {
      this.artistText.removeAttribute("href");
    }
    updateTurntable(this);
  }

  // Brano nuovo: audio, footer, cronologia, riga in riproduzione.
  // queue sono i brani della stessa riga o tracklist, nell'ordine in cui si vedono; se manca, il solo track
  play(track, queue = [track]) {
    // Alcuni brani di iTunes non hanno l'anteprima: non c'è niente da suonare, e in coda si saltano
    if (!track?.previewUrl) {
      showToast("Questo brano non ha un'anteprima da ascoltare");
      return;
    }
    // Gabriel: con i contenuti espliciti nascosti, in coda non entrano
    const hideExplicit = !getSettings().explicit;
    this.currentTrack = track;
    this.queue = queue.filter(
      (item) => item.previewUrl && !(hideExplicit && item.explicit),
    );
    if (!this.queue.some((item) => item.id === track.id))
      this.queue.unshift(track);
    this.audio.src = track.previewUrl;
    this.start();

    // La durata resta a zero finché non arriva loadedmetadata
    this.showTrackInfo(track);
    this.timeTotal.textContent = "0:00";

    addToHistory(track);
    this.highlightPlayingRow();
    this.saveState();
  }

  // Avvio dell'audio: AbortError vuol dire che è partito un altro brano prima di questo, non è un errore
  start() {
    this.audio.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Riproduzione non riuscita:", error);
      }
    });
  }

  // Brano precedente (-1) o successivo (+1) nella coda: ai due capi non fa niente
  skip(step) {
    // Se la coda ha 1 solo brano, prova a riempirla con la cronologia
    if (this.queue.length <= 1) {
      const fallback = getHistory().filter((item) => item.previewUrl);
      if (fallback.length > 1) this.queue = fallback;
    }

    if (this.queue.length === 0) return;

    //Francesca: riproduzione casuale dalla coda evitando di ripetere subito lo stesso brano
    if (this.isShuffle && this.queue.length > 1) {
      const currentIndex = this.queue.findIndex(
        (item) => item.id === this.currentTrack?.id,
      );
      let randomIndex = currentIndex;
      while (randomIndex === currentIndex) {
        randomIndex = Math.floor(Math.random() * this.queue.length);
      }
      this.play(this.queue[randomIndex], this.queue);
      return;
    }

    const index = this.queue.findIndex(
      (item) => item.id === this.currentTrack?.id,
    );
    const track = this.queue[index + step];
    if (track) this.play(track, this.queue);
  }

  // Play/pausa sul brano corrente
  togglePlay() {
    if (!this.currentTrack) {
      showToast("Scegli prima un brano: premi Riproduci su una copertina");
      return;
    }
    if (this.audio.paused) this.start();
    else this.audio.pause();
  }

  // Volume tra 0 e 1, anche se il valore esce dalla scala
  setVolume(v) {
    const volume = Math.min(Math.max(v, 0), 1);
    this.audio.volume = volume;
    this.volumeFill.style.width = `${volume * 100}%`;
    localStorage.setItem(STORAGE_KEY_VOLUME, String(volume));
    document
      .querySelector("#volume-bar")
      ?.setAttribute("aria-valuenow", String(Math.round(volume * 100)));
  }

  // Salto nel brano: ratio tra 0 (inizio) e 1 (fine)
  seek(ratio) {
    if (!this.audio.duration) return;
    this.audio.currentTime = this.audio.duration * ratio;
  }

  // .is-playing sulla riga del brano corrente: le pagine la richiamano quando ridisegnano le righe
  highlightPlayingRow() {
    document.querySelectorAll(".track-row").forEach((row) => {
      row.classList.toggle(
        "is-playing",
        row.dataset.trackId === this.currentTrack?.id,
      );
    });
  }

  //Francesca: bottone nelle canzoni (cerca)
  syncPlayButtons() {
    // Gabriel: icone di Font Awesome al posto dei simboli ▶ e ⏸, con la scritta per i lettori di schermo
    setPlayIcon(this.toggleButton, this.isPlaying, "brano");

    // Il "Riproduci" grande di album, artista e playlist mostra Pausa solo se suona un brano di quella pagina
    const bigBtn = document.querySelector(".btn-play-big");
    if (bigBtn) {
      const isOnPage = Boolean(
        this.currentTrack &&
          document.querySelector(
            `.track-row[data-track-id="${this.currentTrack.id}"]`,
          ),
      );
      setPlayIcon(bigBtn, this.isPlaying && isOnPage, "", true);
    }

    document.querySelectorAll(".card").forEach((card) => {
      const playBtn = card.querySelector(".card-play");
      if (!playBtn) return;
      const isCurrentCard = card.dataset.trackId === this.currentTrack?.id;
      const showPause = isCurrentCard && this.isPlaying;
      setPlayIcon(
        playBtn,
        showPause,
        card.querySelector(".card-title")?.textContent,
      );
      card.classList.toggle("is-playing", showPause);
    });

    updateTurntable(this);
  }
}

// Gabriel: mette ▶ o ⏸ in un bottone; withText aggiunge la scritta "Riproduci"/"Pausa" accanto
const setPlayIcon = (button, playing, name = "", withText = false) => {
  if (!button) return;
  const label = playing ? "Pausa" : "Riproduci";
  button.replaceChildren(icon(playing ? "pause" : "play"));
  if (withText) button.append(buildElement("span", "btn-text", label));
  button.setAttribute("aria-label", name ? `${label} ${name}` : label);
  button.title = label;
};

// 5. Cronologia e preferiti

// Lista di Track salvata in localStorage: vuota se manca o se il valore è rovinato (modificato a mano)
const readList = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? [];
  } catch {
    return [];
  }
};

// Cronologia: l'ultimo brano in testa, senza doppioni, al più MAX_HISTORY
const getHistory = () => readList(userKey(STORAGE_KEY_HISTORY));

//Francesca: salva il brano ascoltato nella cronologia personale dell'utente corrente
const addToHistory = (track) => {
  const history = getHistory().filter((item) => item.id !== track.id);
  saveList(
    userKey(STORAGE_KEY_HISTORY),
    [track, ...history].slice(0, MAX_HISTORY),
  );
};

// Preferiti: l'ultimo aggiunto in testa
const getFavourites = () => readList(userKey(STORAGE_KEY_FAVOURITES));

const isFavourite = (trackId) =>
  getFavourites().some((track) => track.id === trackId);

// Gabriel: cuore pieno o vuoto, con la scritta per i lettori di schermo
const setFavHeart = (button, isFav) => {
  const label = isFav ? "Togli dai preferiti" : "Aggiungi ai preferiti";
  button.textContent = isFav ? "♥" : "♡";
  button.classList.toggle("is-fav", isFav);
  button.setAttribute("aria-label", label);
  button.title = label;
};

// Gabriel: dopo un cuore si aggiornano tutti i cuori uguali nella pagina, la sidebar
// e chi ascolta "favourites:changed" (Home, Libreria); un messaggio conferma cosa è successo
const favouritesChanged = (selector, isFav) => {
  document
    .querySelectorAll(selector)
    .forEach((heart) => setFavHeart(heart, isFav));
  //Luca: aggiorna subito la sidebar, da qualunque pagina arrivi il cuore
  renderAllSidebarFavs();
  showToast(isFav ? "Aggiunto ai preferiti ♥" : "Tolto dai preferiti");
  document.dispatchEvent(new Event("favourites:changed"));
};

// Aggiunge o toglie il brano; ritorna true se adesso è tra i preferiti
const toggleFavourite = (track) => {
  const isFav = !isFavourite(track.id);
  const others = getFavourites().filter((item) => item.id !== track.id);
  saveList(
    userKey(STORAGE_KEY_FAVOURITES),
    isFav ? [track, ...others] : others,
  );
  favouritesChanged(`[data-track-id="${track.id}"] .btn-fav`, isFav);
  return isFav;
};

// Gabriel: album e artisti preferiti, con le stesse chiavi in tutte le pagine
const getFavAlbums = () => readList(userKey(STORAGE_KEY_ALBUMS));
const getFavArtists = () => readList(userKey(STORAGE_KEY_ARTISTS));

const isFavItem = (key, id) =>
  readList(userKey(key)).some((item) => String(item.id) === String(id));

// Gabriel: aggiunge o toglie un album o un artista; ritorna true se adesso è tra i preferiti
const toggleFavItem = (key, item) => {
  const isFav = !isFavItem(key, item.id);
  const others = readList(userKey(key)).filter(
    (fav) => String(fav.id) !== String(item.id),
  );
  saveList(userKey(key), isFav ? [...others, item] : others);
  const type = key === STORAGE_KEY_ALBUMS ? "album" : "artist";
  favouritesChanged(`[data-${type}-id="${item.id}"] > .card-fav`, isFav);
  return isFav;
};

// 6. Card e riga del brano

// Card e righe portano data-track-id e il cuore .btn-fav, uguali in tutte le pagine (event delegation, opzione A)

// Gabriel: ogni brano disegnato si segna qui, così il "+" della playlist sa quale brano aggiungere
const trackRegistry = new Map();

// Cuore dei preferiti, lo stesso in card e riga: pieno e con .is-fav se il brano è già tra i preferiti
const createFavButton = (track, className) => {
  const button = buildButton(`${className} btn-fav`);
  setFavHeart(button, isFavourite(track.id));
  return button;
};

// Gabriel: cuore di un album o di un artista: si gestisce da solo, e il click non apre la card
const createItemHeart = (key, item) => {
  const heart = buildButton("card-fav");
  setFavHeart(heart, isFavItem(key, item.id));
  heart.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleFavItem(key, item);
  });
  return heart;
};

// Gabriel: riquadro della copertina, con l'immagine (src può arrivare dopo)
const createCover = (src, className = "card-image-wrap") => {
  const wrap = buildElement("div", className);
  const img = document.createElement("img");
  if (src) img.src = src;
  img.alt = "";
  img.loading = "lazy";
  wrap.appendChild(img);
  return wrap;
};

// Gabriel: card che si apre con un click o con Invio, come un link, ma che può contenere bottoni
const makeCardLink = (card, href, label) => {
  card.tabIndex = 0;
  card.setAttribute("role", "link");
  card.setAttribute("aria-label", label);
  const open = () => {
    window.location.href = href;
  };
  card.addEventListener("click", open);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target === card) open();
  });
};

// Gabriel: "+" per aggiungere il brano a una playlist (lo gestisce il listener in fondo a questo file)
const createAddButton = (className) =>
  iconButton(`${className} btn-add`, "plus", "Aggiungi a una playlist");

// Gabriel: bollino "E" sui brani espliciti
const explicitBadge = () => {
  const badge = buildElement("span", "explicit-badge", "E");
  badge.title = "Contenuto esplicito";
  return badge;
};

// Card del brano per le griglie; copertina 600x600 perché la card è più larga dei 100px di artworkUrl100
const createTrackCard = (track) => {
  trackRegistry.set(track.id, track);
  const card = buildElement("div", "card");
  card.dataset.trackId = track.id;
  if (track.explicit) card.dataset.explicit = "true";

  const imageWrap = createCover(bigArt(track.cover));

  // Gabriel: il "Riproduci" sta sulla copertina, così resta al suo posto anche con il testo grande
  const playButton = buildButton("card-play");
  setPlayIcon(playButton, false, track.title);
  imageWrap.appendChild(playButton);

  const title = buildElement("p", "card-title", track.title);
  if (track.explicit) title.prepend(explicitBadge());

  card.append(
    imageWrap,
    title,
    buildElement("p", "card-sub", track.artist),
    createFavButton(track, "card-fav"),
    createAddButton("card-add"),
  );
  return card;
};

// Riga del brano per tracklist e brani popolari: index parte da 0, quindi il numero è index + 1.
// .is-playing non la mette la riga ma player.highlightPlayingRow()
// Gabriel: options.showArtist mostra l'artista sotto il titolo; options.removable mette il bottone "togli"
const createTrackRow = (track, index, options = {}) => {
  trackRegistry.set(track.id, track);
  const row = buildElement("div", "track-row");
  row.dataset.trackId = track.id;
  if (track.explicit) row.dataset.explicit = "true";

  const main = buildElement("span", "track-main");
  const title = buildElement("span", "track-title", track.title);
  if (track.explicit) title.prepend(explicitBadge());
  main.append(title);
  if (options.showArtist)
    main.append(buildElement("span", "track-artist", track.artist));

  const lastButton = options.removable
    ? iconButton("track-remove btn-remove", "xmark", "Togli dalla playlist")
    : createAddButton("track-add");

  row.append(
    buildElement("span", "track-num", index + 1),
    main,
    buildElement("span", "track-time", formatTime(track.durationMs)),
    createFavButton(track, "track-fav"),
    lastButton,
  );
  return row;
};

// Gabriel: card di un album (Home, Cerca, Artista, Libreria): cuore per salvarlo, click per aprirlo
const createAlbumCard = (album) => {
  const card = buildElement("div", "card");
  card.dataset.albumId = album.id;
  makeCardLink(
    card,
    `album.html?id=${encodeURIComponent(album.id)}`,
    `Apri l'album ${album.title}`,
  );
  card.append(
    createCover(bigArt(album.cover)),
    buildElement("p", "card-title", album.title),
    buildElement(
      "p",
      "card-sub",
      album.year ? `${album.artist} · ${album.year}` : album.artist,
    ),
    createItemHeart(STORAGE_KEY_ALBUMS, album),
  );
  return card;
};

// Gabriel: card di un artista (Home, Cerca, Libreria): foto tonda, cuore, click per aprirlo
const createArtistCard = (artist, fallbackCover = "") => {
  const card = buildElement("div", "card");
  card.dataset.artistId = artist.id;
  makeCardLink(
    card,
    `artist.html?id=${encodeURIComponent(artist.id)}`,
    `Apri l'artista ${artist.name}`,
  );
  const imageWrap = createCover("", "card-image-wrap round");
  getArtistPhoto(artist, fallbackCover).then((photo) => {
    if (photo) imageWrap.firstChild.src = photo;
  });
  card.append(
    imageWrap,
    buildElement("p", "card-title", artist.name),
    buildElement("p", "card-sub", artist.genre || "Artista"),
    createItemHeart(STORAGE_KEY_ARTISTS, artist),
  );
  return card;
};

// Gabriel: click su card e righe dei brani (event delegation): il cuore salva, il resto suona o mette in pausa.
// getTracks ritorna la coda della card cliccata; onPlay, se c'è, si chiama quando parte un brano nuovo
const onTrackClick = (container, getTracks, onPlay) => {
  container?.addEventListener("click", (event) => {
    const item = event.target.closest("[data-track-id]");
    if (!item || event.target.closest(".btn-remove")) return;
    const tracks = getTracks(item) ?? [];
    const track = tracks.find((t) => t.id === item.dataset.trackId);
    if (!track) return;
    if (event.target.closest(".btn-fav")) toggleFavourite(track);
    else if (window.player.currentTrack?.id === track.id)
      window.player.togglePlay();
    else {
      window.player.play(track, tracks);
      onPlay?.(track);
    }
  });
};

// Gabriel: il "Riproduci" grande di album, artista e playlist: parte dal primo brano o mette in pausa
const createPlayAllButton = (tracks) => {
  const button = buildButton("btn-play-big");
  button.addEventListener("click", () => {
    if (tracks.some((track) => track.id === window.player.currentTrack?.id))
      window.player.togglePlay();
    else window.player.play(tracks[0], tracks);
  });
  return button;
};

// 7. Sidebar

// Sidebar: logo, link (activePage "home" o "search" evidenzia il suo) e preferiti
const renderSidebar = (activePage) => {
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return;

  //Francesca: tolto innerHTML che era presente nello start

  //Francesca: aggiunge la classe .active solo al link corrispondente alla pagina corrente
  sidebar.querySelectorAll(".sidebar-nav a").forEach((link) => {
    const isActive = link.dataset.page === activePage;
    link.classList.toggle("active", isActive);
    // Gabriel: anche i lettori di schermo sanno in che pagina si è
    if (isActive) link.setAttribute("aria-current", "page");
  });
  //Luca: riempie la lista dei preferiti appena creata
  renderAllSidebarFavs();
  renderSidebarPlaylists();
};

// [ALESSANDRO] Mostra brani, album e artisti nella sidebar
const renderAllSidebarFavs = () => {
  const list = document.querySelector("#sidebar-favs");
  if (!list) return;

  const brani = getFavourites();
  const album = getFavAlbums();
  const artisti = getFavArtists();

  list.replaceChildren();

  // Gabriel: se non c'è niente, una frase spiega come aggiungere i preferiti
  if (brani.length + album.length + artisti.length === 0) {
    list.appendChild(
      buildElement(
        "li",
        "sidebar-empty",
        "Premi ♡ su un brano per salvarlo qui.",
      ),
    );
    return;
  }

  // [ALESSANDRO] Crea il titolo di una categoria
  const aggiungiTitolo = (testo) => {
    const li = document.createElement("li");
    li.textContent = testo;
    li.className = "sidebar-group";
    list.appendChild(li);
  };

  // Gabriel: ogni voce è un bottone o un link, così si usa anche da tastiera
  const aggiungiVoce = (testo, iconName, azione) => {
    const li = document.createElement("li");
    const button = buildButton("sidebar-item");
    button.append(icon(iconName), buildElement("span", "", testo));
    button.addEventListener("click", azione);
    li.appendChild(button);
    list.appendChild(li);
  };

  // [ALESSANDRO] Mostra i brani preferiti
  if (brani.length > 0) {
    aggiungiTitolo("Brani");

    brani.forEach((track) => {
      // [ALESSANDRO] Riproduce il brano cliccato nella sidebar
      aggiungiVoce(track.title, "music", () => {
        if (window.player.currentTrack?.id === track.id) {
          window.player.togglePlay();
        } else {
          window.player.play(track, brani);
        }
      });
    });
  }

  // [ALESSANDRO] Mostra gli album preferiti
  if (album.length > 0) {
    aggiungiTitolo("Album");

    album.forEach((item) => {
      aggiungiVoce(item.title, "compact-disc", () => {
        window.location.href = "album.html?id=" + item.id;
      });
    });
  }

  // [ALESSANDRO] Mostra gli artisti preferiti
  if (artisti.length > 0) {
    aggiungiTitolo("Artisti");

    artisti.forEach((item) => {
      aggiungiVoce(item.name, "user", () => {
        window.location.href = "artist.html?id=" + item.id;
      });
    });
  }
};

// Gabriel: playlist nella sidebar, con il numero di brani; il bottone "Nuova" ne crea una
const renderSidebarPlaylists = () => {
  const list = document.querySelector("#sidebar-playlists");
  if (!list) return;
  const playlists = getPlaylists();

  if (playlists.length === 0) {
    list.replaceChildren(
      buildElement(
        "li",
        "sidebar-empty",
        "Nessuna playlist. Premi «Nuova» per crearne una.",
      ),
    );
    return;
  }

  const items = playlists.map((playlist) => {
    const li = document.createElement("li");
    const link = buildElement("a", "sidebar-item");
    link.href = `playlist.html?id=${encodeURIComponent(playlist.id)}`;
    link.append(
      icon("list-ul"),
      buildElement("span", "", playlist.title),
      buildElement("span", "sidebar-count", playlist.tracks.length),
    );
    if (new URLSearchParams(window.location.search).get("id") === playlist.id) {
      link.classList.add("active");
    }
    li.appendChild(link);
    return li;
  });
  list.replaceChildren(...items);
};

//Francesca: recupera l'oggetto completo (id e nome) dell'utente attualmente collegato
const getCurrentUser = () => {
  const currentId = sessionStorage.getItem(STORAGE_KEY_CURRENT_USER);
  if (!currentId) return null;
  return readList(STORAGE_KEY_USERS).find((u) => u.id === currentId) || null;
};

//Francesca: trasforma la pillola utente della topbar in un dropdown Bootstrap con iniziali, nome intero e tasto Esci
const renderUserPill = (user) => {
  const pill = document.querySelector(".user-pill");
  if (!pill || !user) return;

  //Francesca: ricava le iniziali dal nome completo dell'utente (es. "Francesca Alesi" -> "FA")
  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((word) => word[0].toUpperCase())
    .join("");

  //Francesca: contenitore dropdown Bootstrap allineato a destra nella topbar
  const dropdown = document.createElement("div");
  dropdown.className = "dropdown ms-auto";

  //Francesca: bottone circolare con le iniziali e il nome intero al passaggio del mouse (title)
  const btn = buildButton("user-pill", initials);
  btn.title = user.name;
  btn.setAttribute("data-bs-toggle", "dropdown");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", `Menu di ${user.name}`);

  //Francesca: voce cliccabile bianca nel dropdown utente che apre la modale profilo
  const menu = document.createElement("ul");
  menu.className = "dropdown-menu dropdown-menu-end shadow";

  const headerLi = document.createElement("li");
  const profileBtn = buildButton("dropdown-item fw-semibold", user.name);
  profileBtn.setAttribute("data-bs-toggle", "modal");
  profileBtn.setAttribute("data-bs-target", "#user-profile-modal");
  headerLi.appendChild(profileBtn);

  //Francesca: crea la modale profilo utente tramite DOM (senza innerHTML) se non esiste ancora
  if (!document.querySelector("#user-profile-modal")) {
    const { body, footer } = createModal(
      "user-profile-modal",
      "Profilo utente",
    );
    body.classList.add("text-center", "py-4");
    const avatar = buildElement("div", "profile-avatar mb-3", initials);

    const fullName = buildElement("h4", "fw-bold mb-1", user.name);
    const subtitle = buildElement(
      "p",
      "text-secondary small mb-0",
      user.email || "Account EpiTunes",
    );
    body.append(avatar, fullName, subtitle);
    footer.append(closeButton("Chiudi"));
  }

  // Gabriel: voci in più nel menu utente, ognuna con icona e scritta
  const menuItem = (iconName, label, action) => {
    const li = document.createElement("li");
    const button = buildButton("dropdown-item");
    button.append(icon(iconName), buildElement("span", "ms-2", label));
    button.addEventListener("click", action);
    li.appendChild(button);
    return li;
  };

  const dividerLi = document.createElement("li");
  const hr = document.createElement("hr");
  hr.className = "dropdown-divider";
  dividerLi.appendChild(hr);

  //Francesca: pulsante Esci che chiude la sessione corrente e riporta alla pagina di login
  const logoutLi = document.createElement("li");
  const logoutBtn = buildButton("dropdown-item text-danger", "Esci");
  logoutBtn.addEventListener("click", () => {
    window.player?.audio.pause();
    sessionStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    window.location.replace("login.html");
  });
  logoutLi.appendChild(logoutBtn);

  menu.append(
    headerLi,
    menuItem("sliders", "Impostazioni", openSettings),
    menuItem("heart-pulse", "I miei gusti musicali", () => openTastes()),
    menuItem("share-nodes", "Invita un amico", openShare),
    dividerLi,
    logoutLi,
  );
  dropdown.append(btn, menu);
  pill.replaceWith(dropdown);
};

// 8. Impostazioni

// Gabriel: tema e accessibilità, uguali per tutti gli utenti di questo browser (valgono anche nel login).
// applySettings le traduce in attributi e classi su <html>: tutto il resto lo fa il CSS
const DEFAULT_SETTINGS = {
  theme: "dark",
  largeText: false,
  contrast: false,
  reduceMotion: false,
  explicit: true,
};

const getSettings = () => ({
  ...DEFAULT_SETTINGS,
  ...(readObject(STORAGE_KEY_SETTINGS) ?? {}),
});

const saveSettings = (settings) => {
  saveList(STORAGE_KEY_SETTINGS, settings);
  applySettings(settings);
};

const applySettings = (settings) => {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  // Bootstrap (modali, menu a tendina) segue lo stesso tema
  root.dataset.bsTheme = settings.theme === "light" ? "light" : "dark";
  root.classList.toggle("a11y-large-text", settings.largeText);
  root.classList.toggle("a11y-contrast", settings.contrast);
  root.classList.toggle("a11y-reduce-motion", settings.reduceMotion);
  root.classList.toggle("hide-explicit", !settings.explicit);
};

// Finestra delle impostazioni: si crea la prima volta che si apre
const openSettings = () => {
  let modal = document.querySelector("#settings-modal");
  if (!modal) {
    const {
      modal: created,
      body,
      footer,
    } = createModal("settings-modal", "Impostazioni");
    modal = created;
    // le scelte si salvano da sole: niente bottoni in fondo
    footer.remove();
    const settings = getSettings();

    // Tema: due bottoni grandi, Scuro e Chiaro
    body.append(buildElement("h3", "settings-heading", "Aspetto"));
    const themeGroup = buildElement("div", "theme-choice");
    themeGroup.setAttribute("role", "radiogroup");
    themeGroup.setAttribute("aria-label", "Tema");
    [
      { value: "dark", label: "Scuro", iconName: "moon" },
      { value: "light", label: "Chiaro", iconName: "sun" },
    ].forEach((option) => {
      const button = buildButton("theme-option");
      button.setAttribute("role", "radio");
      button.append(
        icon(option.iconName),
        buildElement("span", "", option.label),
      );
      const select = () => {
        settings.theme = option.value;
        saveSettings(settings);
        themeGroup.querySelectorAll(".theme-option").forEach((item) => {
          item.setAttribute("aria-checked", String(item === button));
        });
      };
      button.setAttribute(
        "aria-checked",
        String(settings.theme === option.value),
      );
      button.addEventListener("click", select);
      themeGroup.appendChild(button);
    });
    body.append(themeGroup);

    // Interruttori: ognuno con una frase che spiega cosa cambia
    body.append(
      buildElement("h3", "settings-heading", "Per vedere e sentire meglio"),
    );
    [
      {
        key: "largeText",
        label: "Testo più grande",
        help: "Ingrandisce scritte e bottoni in tutta l'app.",
      },
      {
        key: "contrast",
        label: "Colori ad alto contrasto",
        help: "Bianco e nero più netti, bordi più visibili.",
      },
      {
        key: "reduceMotion",
        label: "Meno movimento",
        help: "Ferma animazioni e dischi che girano.",
      },
      {
        key: "explicit",
        label: "Mostra i brani espliciti",
        help: "Se spento, i brani con la «E» non compaiono.",
      },
    ].forEach((option) => {
      const id = `setting-${option.key}`;
      const row = buildElement("div", "settings-row form-check form-switch");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.className = "form-check-input";
      input.id = id;
      input.setAttribute("role", "switch");
      input.checked = settings[option.key];
      input.addEventListener("change", () => {
        settings[option.key] = input.checked;
        saveSettings(settings);
      });
      const label = buildElement("label", "form-check-label", option.label);
      label.htmlFor = id;
      row.append(input, label, buildElement("p", "settings-help", option.help));
      body.append(row);
    });
  }
  bootstrap.Modal.getOrCreateInstance(modal).show();
};

// 9. Finestre, avvisi e conferme

// Gabriel: finestra Bootstrap creata con createElement; ritorna i pezzi da riempire
const createModal = (id, titleText, { size = "", fullscreen = false } = {}) => {
  const modal = buildElement("div", "modal fade epi-modal");
  modal.id = id;
  modal.tabIndex = -1;
  modal.setAttribute("aria-labelledby", `${id}-title`);
  modal.setAttribute("aria-hidden", "true");

  const dialog = buildElement(
    "div",
    `modal-dialog modal-dialog-centered modal-dialog-scrollable ${size} ${fullscreen ? "modal-fullscreen" : ""}`,
  );
  const content = buildElement("div", "modal-content");
  const header = buildElement("div", "modal-header");
  const title = buildElement("h2", "modal-title", titleText);
  title.id = `${id}-title`;
  const close = buildButton("btn-close");
  close.setAttribute("data-bs-dismiss", "modal");
  close.setAttribute("aria-label", "Chiudi");
  header.append(title, close);

  const body = buildElement("div", "modal-body");
  const footer = buildElement("div", "modal-footer");
  content.append(header, body, footer);
  dialog.appendChild(content);
  modal.appendChild(dialog);
  document.body.appendChild(modal);
  return { modal, title, body, footer };
};

// Gabriel: bottone che chiude la finestra (Annulla, Chiudi, Salta)
const closeButton = (text) => {
  const button = buildButton("btn-epi btn-epi-ghost", text);
  button.setAttribute("data-bs-dismiss", "modal");
  return button;
};

// Gabriel: messaggio breve in basso, che sparisce da solo (letto anche dai lettori di schermo)
const showToast = (message) => {
  let toast = document.querySelector(".app-toast");
  if (!toast) {
    toast = buildElement("div", "app-toast");
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(
    () => toast.classList.remove("is-visible"),
    2600,
  );
};

// Gabriel: domanda con due bottoni; ritorna una Promise con true se si conferma
const confirmDialog = (titleText, message, confirmLabel = "Conferma") =>
  new Promise((resolve) => {
    const { modal, body, footer } = createModal("confirm-modal", titleText);
    body.append(buildElement("p", "modal-message", message));
    const ok = buildButton("btn-epi btn-epi-danger", confirmLabel);
    footer.append(closeButton("Annulla"), ok);

    let answer = false;
    ok.addEventListener("click", () => {
      answer = true;
      bootstrap.Modal.getInstance(modal).hide();
    });
    modal.addEventListener("hidden.bs.modal", () => {
      modal.remove();
      resolve(answer);
    });
    bootstrap.Modal.getOrCreateInstance(modal).show();
  });

// Gabriel: chiede un testo (nome di una playlist); ritorna una Promise con il testo o null
const promptDialog = (titleText, label, value = "", confirmLabel = "Salva") =>
  new Promise((resolve) => {
    const { modal, body, footer } = createModal("prompt-modal", titleText);
    const form = document.createElement("form");
    const inputId = "prompt-modal-input";
    const labelEl = buildElement("label", "form-label", label);
    labelEl.htmlFor = inputId;
    const input = document.createElement("input");
    input.id = inputId;
    input.className = "form-control form-control-lg";
    input.value = value;
    input.maxLength = 60;
    input.required = true;
    form.append(labelEl, input);
    body.append(form);

    const ok = buildButton("btn-epi", confirmLabel);
    footer.append(closeButton("Annulla"), ok);

    let answer = null;
    const submit = (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      answer = text;
      bootstrap.Modal.getInstance(modal).hide();
    };
    form.addEventListener("submit", submit);
    ok.addEventListener("click", submit);
    modal.addEventListener("shown.bs.modal", () => input.focus());
    modal.addEventListener("hidden.bs.modal", () => {
      modal.remove();
      resolve(answer);
    });
    bootstrap.Modal.getOrCreateInstance(modal).show();
  });

// Gabriel: "Invita un amico": condivisione del telefono o, se manca, link copiato
const openShare = () => {
  let modal = document.querySelector("#share-modal");
  if (!modal) {
    const created = createModal("share-modal", "Invita un amico");
    modal = created.modal;
    created.body.append(
      buildElement(
        "p",
        "share-lead",
        "Ti piace EpiTunes? Fallo provare a chi vuoi tu.",
      ),
      buildElement(
        "p",
        "settings-help",
        "Il link porta alla pagina per entrare o registrarsi.",
      ),
    );
    const shareBtn = iconButton(
      "btn-epi",
      "share-nodes",
      "Invia il link",
      true,
    );
    shareBtn.addEventListener("click", async () => {
      const url = new URL("login.html", window.location.href).href;
      const data = {
        title: "EpiTunes",
        text: "Ascolta musica con me su EpiTunes",
        url,
      };
      try {
        if (navigator.share) {
          await navigator.share(data);
        } else {
          await navigator.clipboard.writeText(url);
          showToast("Link copiato: incollalo dove vuoi");
        }
      } catch (error) {
        if (error.name !== "AbortError")
          showToast("Non è stato possibile condividere");
      }
    });
    created.footer.append(shareBtn);
  }
  bootstrap.Modal.getOrCreateInstance(modal).show();
};

// 10. Playlist

// Gabriel: playlist dell'utente collegato: { id, title, tracks: [Track] }.
// Ogni modifica avvisa la pagina con l'evento "playlists:changed"
const getPlaylists = () => readList(userKey(STORAGE_KEY_PLAYLISTS));

const getPlaylist = (id) =>
  getPlaylists().find((playlist) => playlist.id === id) ?? null;

const savePlaylists = (playlists) => {
  saveList(userKey(STORAGE_KEY_PLAYLISTS), playlists);
  renderSidebarPlaylists();
  document.dispatchEvent(new Event("playlists:changed"));
};

const createPlaylist = (title) => {
  const playlist = { id: crypto.randomUUID(), title, tracks: [] };
  savePlaylists([...getPlaylists(), playlist]);
  return playlist;
};

// Cambia una playlist con change(playlist) e salva; ritorna quello che ritorna change
const updatePlaylist = (playlistId, change) => {
  const playlists = getPlaylists();
  const playlist = playlists.find((item) => item.id === playlistId);
  if (!playlist) return undefined;
  const result = change(playlist);
  savePlaylists(playlists);
  return result;
};

// Aggiunge i brani che non ci sono già; ritorna quanti ne ha aggiunti
const addTracksToPlaylist = (playlistId, tracks) =>
  updatePlaylist(playlistId, (playlist) => {
    const fresh = tracks.filter(
      (track) => !playlist.tracks.some((item) => item.id === track.id),
    );
    playlist.tracks.push(...fresh);
    return fresh.length;
  }) ?? 0;

const removeTrackFromPlaylist = (playlistId, trackId) =>
  updatePlaylist(playlistId, (playlist) => {
    playlist.tracks = playlist.tracks.filter((track) => track.id !== trackId);
  });

const renamePlaylist = (playlistId, title) =>
  updatePlaylist(playlistId, (playlist) => {
    playlist.title = title;
  });

const deletePlaylist = (playlistId) => {
  savePlaylists(getPlaylists().filter((item) => item.id !== playlistId));
};

// Crea una playlist chiedendo il nome; ritorna la playlist o null
const askNewPlaylist = async () => {
  const title = await promptDialog(
    "Nuova playlist",
    "Come vuoi chiamarla?",
    "",
    "Crea",
  );
  if (!title) return null;
  const playlist = createPlaylist(title);
  showToast(`Playlist «${title}» creata`);
  return playlist;
};

// Copertina di una playlist: le prime 4 copertine, o un'icona se è vuota
const createPlaylistCover = (playlist, className = "playlist-cover") => {
  const cover = buildElement("div", className);
  const covers = [
    ...new Set(playlist.tracks.map((track) => track.cover)),
  ].slice(0, 4);
  if (covers.length === 0) {
    cover.classList.add("is-empty");
    cover.append(icon("music"));
  } else if (covers.length < 4) {
    const img = document.createElement("img");
    img.src = bigArt(covers[0]);
    img.alt = "";
    cover.append(img);
  } else {
    cover.classList.add("is-mosaic");
    covers.forEach((url) => {
      const img = document.createElement("img");
      img.src = url.replace("100x100", "300x300");
      img.alt = "";
      cover.append(img);
    });
  }
  return cover;
};

// Finestra "Aggiungi a una playlist": elenco delle playlist e, in fondo, "crea una nuova"
const openPlaylistPicker = (tracks, label) => {
  document.querySelector("#playlist-picker")?.remove();
  const { modal, body, footer } = createModal(
    "playlist-picker",
    "Aggiungi a una playlist",
  );
  footer.remove();
  body.append(buildElement("p", "picker-what", label));

  const list = buildElement("ul", "picker-list");
  const close = () => bootstrap.Modal.getInstance(modal).hide();

  const addTo = (playlist) => {
    const added = addTracksToPlaylist(playlist.id, tracks);
    if (added === 0) {
      showToast(`Già presente in «${playlist.title}»`);
    } else {
      showToast(
        added === 1
          ? `Aggiunto a «${playlist.title}»`
          : `${added} brani aggiunti a «${playlist.title}»`,
      );
    }
    close();
  };

  getPlaylists().forEach((playlist) => {
    const li = document.createElement("li");
    const button = buildButton("picker-item");
    const info = buildElement("span", "picker-info");
    info.append(
      buildElement("span", "picker-name", playlist.title),
      buildElement("span", "picker-count", countTracks(playlist.tracks.length)),
    );
    button.append(
      createPlaylistCover(playlist, "picker-cover"),
      info,
      icon("plus"),
    );
    button.addEventListener("click", () => addTo(playlist));
    li.appendChild(button);
    list.appendChild(li);
  });

  if (list.children.length === 0) {
    body.append(
      buildElement(
        "p",
        "settings-help",
        "Non hai ancora nessuna playlist: creane una qui sotto.",
      ),
    );
  } else {
    body.append(list);
  }

  const newButton = iconButton(
    "btn-epi btn-epi-ghost w-100",
    "plus",
    "Crea una nuova playlist",
    true,
  );
  newButton.addEventListener("click", async () => {
    close();
    const playlist = await askNewPlaylist();
    if (playlist) addTo(playlist);
  });
  body.append(newButton);

  modal.addEventListener("hidden.bs.modal", () => modal.remove());
  bootstrap.Modal.getOrCreateInstance(modal).show();
};

// Click su un "+" in qualunque pagina: si ferma qui (fase di cattura), prima dei listener della pagina,
// così il click non fa anche partire il brano
document.addEventListener(
  "click",
  (event) => {
    const addButton = event.target.closest(".btn-add");
    if (!addButton) return;
    event.stopPropagation();
    const owner = addButton.closest("[data-track-id]");
    const track = trackRegistry.get(owner?.dataset.trackId);
    if (track)
      openPlaylistPicker([track], `«${track.title}» di ${track.artist}`);
  },
  true,
);

// 11. Gusti musicali

// Gabriel: generi e artisti scelti dall'utente, usati dalla Home per i suggerimenti.
// term è la parola cercata su iTunes, label quella che si legge
const TASTE_GENRES = [
  { label: "Pop", term: "pop" },
  { label: "Rock", term: "rock" },
  { label: "Musica italiana", term: "musica italiana" },
  { label: "Rap e Hip hop", term: "hip hop" },
  { label: "Dance", term: "dance" },
  { label: "Elettronica", term: "electronic" },
  { label: "R&B e Soul", term: "soul" },
  { label: "Jazz", term: "jazz" },
  { label: "Classica", term: "classical" },
  { label: "Metal", term: "metal" },
  { label: "Indie", term: "indie" },
  { label: "Reggaeton", term: "reggaeton" },
  { label: "Cantautori", term: "cantautori" },
  { label: "Anni '80", term: "80s hits" },
  { label: "Colonne sonore", term: "soundtrack" },
];

const TASTE_ARTISTS = [
  "Måneskin",
  "Vasco Rossi",
  "Laura Pausini",
  "Ultimo",
  "Annalisa",
  "Lucio Battisti",
  "Taylor Swift",
  "The Weeknd",
  "Dua Lipa",
  "Ed Sheeran",
  "Coldplay",
  "Queen",
  "Michael Jackson",
  "Eminem",
  "Billie Eilish",
  "Sfera Ebbasta",
];

const getTastes = () => ({
  genres: [],
  artists: [],
  ...(readObject(userKey(STORAGE_KEY_TASTES)) ?? {}),
});

const hasTastes = () => readObject(userKey(STORAGE_KEY_TASTES)) !== null;

// Finestra "Cosa ti piace ascoltare?": bottoni da premere, con il conto di quelli scelti
const openTastes = (firstTime = false) => {
  document.querySelector("#tastes-modal")?.remove();
  const tastes = getTastes();
  const { modal, body, footer } = createModal(
    "tastes-modal",
    firstTime ? "Benvenuto! Cosa ti piace ascoltare?" : "I miei gusti musicali",
    { size: "modal-lg" },
  );
  body.append(
    buildElement(
      "p",
      "settings-help",
      "Premi i generi e gli artisti che ti piacciono: la Home ti proporrà musica simile. Puoi cambiarli quando vuoi dal menu con le tue iniziali.",
    ),
  );

  const count = buildElement("p", "tastes-count");
  const updateCount = () => {
    const total = tastes.genres.length + tastes.artists.length;
    count.textContent = total === 1 ? "1 scelta" : `${total} scelte`;
  };

  const chipGroup = (titleText, options, list, getLabel) => {
    body.append(buildElement("h3", "settings-heading", titleText));
    const group = buildElement("div", "chip-group");
    options.forEach((option) => {
      const value = getLabel(option);
      const chip = buildButton("taste-chip");
      chip.append(icon("check"), buildElement("span", "", value));
      chip.setAttribute("aria-pressed", String(list.includes(value)));
      chip.addEventListener("click", () => {
        const index = list.indexOf(value);
        if (index === -1) list.push(value);
        else list.splice(index, 1);
        chip.setAttribute("aria-pressed", String(index === -1));
        updateCount();
      });
      group.appendChild(chip);
    });
    body.append(group);
  };

  chipGroup("Generi", TASTE_GENRES, tastes.genres, (genre) => genre.label);
  chipGroup("Artisti", TASTE_ARTISTS, tastes.artists, (artist) => artist);
  updateCount();

  const save = buildButton("btn-epi", "Salva");
  save.addEventListener("click", () => {
    saveList(userKey(STORAGE_KEY_TASTES), tastes);
    bootstrap.Modal.getInstance(modal).hide();
    showToast("Gusti salvati: la Home si aggiorna");
    document.dispatchEvent(new Event("tastes:changed"));
  });
  footer.append(count, closeButton(firstTime ? "Salta" : "Annulla"), save);

  modal.addEventListener("hidden.bs.modal", () => {
    // Saltare conta come scelta: non si richiede a ogni accesso
    if (firstTime && !hasTastes()) {
      saveList(userKey(STORAGE_KEY_TASTES), { genres: [], artists: [] });
    }
    modal.remove();
  });
  bootstrap.Modal.getOrCreateInstance(modal).show();
};

// 12. Giradischi

// Gabriel: il brano in ascolto a schermo intero, su un vinile che gira mentre suona
const openTurntable = () => {
  const player = window.player;
  if (!player?.currentTrack) {
    showToast("Scegli prima un brano da ascoltare");
    return;
  }
  let modal = document.querySelector("#turntable-modal");
  if (!modal) {
    const created = createModal("turntable-modal", "In ascolto", {
      fullscreen: true,
    });
    modal = created.modal;
    modal.classList.add("turntable-modal");
    created.footer.remove();

    const stage = buildElement("div", "turntable");
    const deck = buildElement("div", "turntable-deck");
    const vinyl = buildElement("div", "vinyl");
    const label = document.createElement("img");
    label.className = "vinyl-label";
    label.id = "turntable-cover";
    label.alt = "";
    vinyl.append(label);
    deck.append(vinyl, buildElement("div", "tonearm"));

    const info = buildElement("div", "turntable-info");
    const title = buildElement("p", "turntable-title");
    title.id = "turntable-title";
    const artist = buildElement("p", "turntable-artist");
    artist.id = "turntable-artist";

    const controls = buildElement("div", "turntable-controls");
    const prev = iconButton(
      "turntable-btn",
      "backward-step",
      "Brano precedente",
    );
    const toggle = buildButton("turntable-btn turntable-play");
    toggle.id = "turntable-toggle";
    const next = iconButton(
      "turntable-btn",
      "forward-step",
      "Brano successivo",
    );
    prev.addEventListener("click", () => window.player.skip(-1));
    toggle.addEventListener("click", () => window.player.togglePlay());
    next.addEventListener("click", () => window.player.skip(1));
    controls.append(prev, toggle, next);

    info.append(title, artist, controls);
    stage.append(deck, info);
    created.body.append(stage);
  }
  updateTurntable(player);
  bootstrap.Modal.getOrCreateInstance(modal).show();
};

// Aggiorna copertina, titolo e stato del giradischi (se è stato aperto almeno una volta)
const updateTurntable = (player) => {
  const modal = document.querySelector("#turntable-modal");
  if (!modal || !player.currentTrack) return;
  const track = player.currentTrack;
  modal.querySelector("#turntable-cover").src = bigArt(track.cover);
  modal.querySelector("#turntable-title").textContent = track.title;
  modal.querySelector("#turntable-artist").textContent = track.artist;
  modal.classList.toggle("is-playing", player.isPlaying);
  setPlayIcon(
    modal.querySelector("#turntable-toggle"),
    player.isPlaying,
    track.title,
  );
};

// 13. Inizializzazione

//Francesca: mostra la freccia Indietro su album.html e artist.html e torna alla pagina precedente
const initTopbarNav = () => {
  const backBtn = document.querySelector(".topbar-nav .nav-btn");
  const path = window.location.pathname;
  // Gabriel: anche la pagina della playlist ha la freccia
  const isDetailPage =
    path.includes("album") ||
    path.includes("artist") ||
    path.includes("playlist");

  if (backBtn) {
    backBtn.hidden = !isDetailPage;
    backBtn.addEventListener("click", () => {
      if (window.history.length > 1 && document.referrer) {
        window.history.back();
      } else {
        window.location.href = "index.html";
      }
    });
  }
};

// Gabriel: bottoni della sidebar (Impostazioni, Invita un amico, Nuova playlist)
const initSidebarButtons = () => {
  document
    .querySelector("#btn-settings")
    ?.addEventListener("click", openSettings);
  document.querySelector("#btn-share")?.addEventListener("click", openShare);
  document
    .querySelector("#btn-new-playlist")
    ?.addEventListener("click", async () => {
      const playlist = await askNewPlaylist();
      if (playlist)
        window.location.href = `playlist.html?id=${encodeURIComponent(playlist.id)}`;
    });
  // Su telefono, scelto un link il menu si chiude da solo
  document.querySelectorAll("#sidebar-menu a").forEach((link) => {
    link.addEventListener("click", () => {
      const menu = document.querySelector("#sidebar-menu");
      if (menu?.classList.contains("show"))
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });
};

// La chiama ogni pagina: monta sidebar e player e ritorna il player, che resta anche in window.player
const initPage = (activePage) => {
  //Francesca: blocca il caricamento della pagina se non esiste un utente loggato
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.replace("login.html");
    return null;
  }

  //Francesca: inizializza il menu utente nella topbar con i dati dell'utente collegato
  renderUserPill(currentUser);
  renderSidebar(activePage);
  initSidebarButtons();
  initTopbarNav();
  const player = new Player();
  window.player = player;
  player.mount();
  return player;
};
