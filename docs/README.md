# EpiTunes — Musica da API

Web app su sette pagine, login compreso, ispirata a Spotify e pensata per essere facile a ogni età. Cerca brani, album e artisti con la [iTunes Search API](https://performance-partners.apple.com/search-api) e ne fa ascoltare le anteprime di 30 secondi dal player in basso. Preferiti, playlist, brani ascoltati di recente e ricerche recenti restano salvati nel browser, separati per ogni utente.

Build Week 2 del master EPICODE, Team 3: HTML, CSS con Bootstrap 5.3 e JavaScript vanilla, senza framework. La Build Week è conclusa: minimo, extra e restyling finale sono tutti su `main`.

---

## ▶️ Avvio

- Con Live Server di VS Code: tasto destro su `login.html` → «Open with Live Server» (anche `index.html` va bene: senza utente collegato rimanda al login).
- La prima volta si preme «Sono nuovo» e ci si registra con nome, cognome, email e password (scritta due volte). Dopo la registrazione la Home chiede i gusti musicali, che si possono anche saltare.
- Serve la connessione a internet: Bootstrap, Font Awesome e i font arrivano dalla CDN, i dati da iTunes, foto e biografie degli artisti da TheAudioDB.

Non c'è niente da installare né da compilare: sono sette pagine HTML, un foglio di stile e nove file JavaScript.

---

## 👥 Team

| Persona        | Ruolo                  | Parti principali                                                                                                                                                                                                                                                                          |
| -------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Luca           | Team Leader e JS       | Preferiti e cronologia, riga del brano, precedente e successivo nel player, preferiti nella sidebar, riordino del CSS, documenti di progetto, README e presentazione                                                                                                                      |
| Gabriel        | Git manager e HTML/CSS | Repo, branch e merge su `main`, struttura comune delle pagine, CSS comune e responsive con il menu a scomparsa, formattazione con Prettier, riordino di `app.css`, restyling finale con Libreria, Playlist, Impostazioni, gusti musicali e giradischi                                     |
| Giovanbattista | HTML/CSS e JS          | Home (`index.html`, il suo CSS e `home.js`), CSS della Cerca, foto degli artisti, album nella pagina Artista, login con Francesca, nuovo logo                                                                                                                                             |
| Francesca      | HTML/CSS e JS          | Album e Artista: HTML, CSS, `album.js` e `artist.js`; sidebar e player scritti nell'HTML, freccia indietro, shuffle e ripeti, barre da trascinare, login (`login.html`, `login.js`) con il nuovo logo e i colori dell'app, modale del profilo, ricerche recenti e X nel campo della Cerca |
| Alessandro     | JS                     | `Player`, card del brano, Cerca (`search.js`), preferiti di album e artisti, preferiti per categoria in Home, con la foto degli artisti preferiti                                                                                                                                         |

Chi ha fatto ogni singola voce, e quando, sta nel _Backlog_ di [Project management](Project%20management.md).

---

## 📋 Piano d'azione

Abbiamo lavorato con l'**Agile Project Management**, nelle sue cinque fasi: Envision, Speculate, Explore, Adapt e Close. Il lavoro era diviso in step: le righe dello stesso step si fanno in contemporanea, ognuno nel suo branch, e Gabriel le unisce su `main` almeno una volta al giorno. Il piano con tutte le decisioni sta in [Project management](Project%20management.md), il Gantt e i KPI in [Controllo e monitoraggio](Controllo%20e%20monitoraggio.md).

### Step 0 — Prova dell'API (lunedì 23/11)

1. Tutti insieme in Postman: ricerche di brani, album e artisti, lookup di un album e di un artista.
2. Tabella dei campi di iTunes e dei nomi che usiamo nel codice, da cui sono nati i modelli.

### Step 1-2 — Fondamenta (martedì 24/11, mattina)

3. Percorsi di CSS e JS spostati in `assets/`, CSS riordinato e annidato come l'HTML, già mobile-first.
4. Card e riga del brano scritte a coppie, con lo stesso markup in tutte le pagine (`data-track-id`, cuore `btn-fav`).
5. `fetchJSON` e i modelli `Track`, `Album`, `Artist` scritti insieme, uno alla tastiera e gli altri a seguire.

### Step 3 — CSS, player e preferiti (martedì 24/11, pomeriggio)

6. CSS di Home, Cerca, Album e Artista alle tre larghezze, con le classi di Bootstrap.
7. `Player` reale: play e pausa, avanzamento, volume, precedente e successivo nella coda.
8. Preferiti e cronologia in localStorage.

### Step 4-5 — Pagine e collegamenti (mercoledì 25/11)

9. Il JavaScript delle quattro pagine: Home, Cerca, Album e Artista.
10. Il player mostra l'ultimo brano ascoltato quando si cambia pagina.
11. Preferiti nella sidebar, aggiornati da qualunque pagina.
12. Correzioni dopo un controllo di tutte le pagine: titoli delle card leggibili sopra Bootstrap, cuori allineati tra le righe della Home, barra di navigazione su mobile.

### Step 6 — Prova (mercoledì sera e giovedì mattina)

13. Prettier su tutti i file, in un solo commit, dopo l'ultimo merge.
14. Prova delle pagine da `main` alle tre larghezze.

### Step 7 — Extra e README (giovedì 26/11)

15. Le migliorie della sezione «✅ Riepilogo requisiti → Extra», login compreso.
16. La presentazione per l'esposizione finale, in `docs/presentazione/`.

### Step 8 — Revisione (venerdì 27/11)

17. Piccole correzioni, rilettura ed esposizione finale.

### Dopo la revisione — Restyling finale (venerdì 27/11)

18. Grafica nuova e funzioni prese come spunto da un altro team, con il loro permesso (vedi «✅ Riepilogo requisiti → Restyling finale»).
19. Codice comune raccolto in `common.js`: cuori, card di album e artisti, «Riproduci» grande e click sui brani scritti una volta sola invece che in ogni pagina.

---

## 🗂️ Struttura dei file

| File                    | Scopo                                                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `login.html`            | Accesso e registrazione, in due schede: «Ho già un account» e «Sono nuovo»                                                             |
| `index.html`            | Home: saluto, «Come si usa EpiTunes», artista per te, preferiti per categoria, riprodotti di recente, suggerimenti di brani e di album |
| `search.html`           | Cerca: campo di ricerca con la X, ricerche recenti e risultati in Brani, Album e Artisti                                               |
| `album.html`            | Dettaglio dell'album: copertina, dati, «Salva album», «Aggiungi a playlist» e tracklist                                                |
| `artist.html`           | Dettaglio dell'artista: foto, «Segui», biografia, brani più popolari e album                                                           |
| `library.html`          | La mia libreria: playlist, brani preferiti, album salvati, artisti seguiti, ascoltati di recente                                       |
| `playlist.html`         | Una playlist: ascolto, rinomina, eliminazione, brani da togliere                                                                       |
| `assets/css/app.css`    | Tutto lo stile sopra Bootstrap, in CSS annidato, nell'ordine della pagina, con i temi scuro e chiaro                                   |
| `assets/js/theme.js`    | Tema e accessibilità applicati nell'`<head>`, prima che la pagina si disegni                                                           |
| `assets/js/common.js`   | Il codice comune a tutte le pagine: utente, API, modelli, player, preferiti, card, sidebar, impostazioni, finestre, playlist, gusti    |
| `assets/js/login.js`    | Registrazione e accesso                                                                                                                |
| `assets/js/home.js`     | La Home                                                                                                                                |
| `assets/js/search.js`   | La ricerca                                                                                                                             |
| `assets/js/album.js`    | Il dettaglio dell'album                                                                                                                |
| `assets/js/artist.js`   | Il dettaglio dell'artista                                                                                                              |
| `assets/js/library.js`  | La libreria                                                                                                                            |
| `assets/js/playlist.js` | Il dettaglio di una playlist                                                                                                           |
| `docs/`                 | Consegna, piano di progetto, monitoraggio, presentazione e questo README                                                               |

Ogni pagina carica `theme.js` nell'`<head>`, poi in fondo `common.js` e il suo file. Se nessuno è collegato, `common.js` rimanda subito a `login.html`. Altrimenti il file della pagina, come prima cosa, chiama `initPage()`, che collega sidebar, topbar e player e restituisce il player.

---

## 🌐 API — iTunes Search e TheAudioDB

Tutte le chiamate sono letture, senza chiavi private.

| Cosa                                           | Endpoint                                                | Dove                            |
| ---------------------------------------------- | ------------------------------------------------------- | ------------------------------- |
| Suggerimenti della Home, fino a 3 generi       | `search?term=<genere>&media=music&entity=song&limit=8`  | `home.js`                       |
| Album suggeriti in Home                        | `search?term=<genere>&media=music&entity=album&limit=8` | `home.js`                       |
| Artisti scelti nei gusti, per «Artista per te» | `search?term=<nome>&entity=musicArtist&limit=1`         | `home.js`                       |
| Brani dell'artista per te                      | `lookup?id=<artistId>&entity=song&limit=20`             | `home.js`                       |
| Brani cercati                                  | `search?term=…&entity=song&limit=12`                    | `search.js`                     |
| Album cercati                                  | `search?term=…&entity=album&limit=8`                    | `search.js`                     |
| Artisti cercati                                | `search?term=…&entity=musicArtist&limit=8`              | `search.js`                     |
| Un album e i suoi brani                        | `lookup?id=<collectionId>&entity=song`                  | `album.js`                      |
| Un artista e i suoi brani                      | `lookup?id=<artistId>&entity=song&limit=15`             | `artist.js`                     |
| Gli album di un artista                        | `lookup?id=<artistId>&entity=album&limit=12`            | `artist.js`                     |
| Foto e biografia di un artista, da TheAudioDB  | `theaudiodb.com/api/v1/json/123/search.php?s=<nome>`    | `common.js` (`fetchArtistInfo`) |
| Copertina di riserva di un artista             | `lookup?id=<artistId>&entity=album&limit=1`             | `common.js` (`getArtistPhoto`)  |

I generi dei suggerimenti vengono, in quest'ordine, dai brani ascoltati più spesso, dai gusti scelti e infine da pop, rock e musica italiana. Le tre ricerche della Cerca e le righe di suggerimenti partono insieme, con `Promise.all`. iTunes non dà le foto degli artisti: `getArtistPhoto` le chiede a TheAudioDB per nome (`123` è la chiave pubblica di prova) e, se mancano, usa la copertina di un brano o di un album dell'artista.

**`fetchJSON`** è la funzione del docente, con due differenze. Non manda l'header `Content-Type`, perché una GET non ha un corpo, e quell'header farebbe partire una richiesta CORS in più. E non lancia mai errori: li scrive in console e restituisce una risposta vuota, così una pagina mostra le righe vuote invece di bloccarsi.

```js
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
```

---

## 🧠 Modelli

I dati di iTunes passano sempre dai costruttori di tre classi: `Track`, `Album` e `Artist`. Solo i costruttori leggono i nomi dei campi di iTunes (`trackName`, `artworkUrl100`); le pagine usano i nostri (`title`, `cover`). Così, se un campo cambia, si corregge in un posto solo.

```js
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
    this.genre = raw.primaryGenreName ?? "";
    this.explicit = raw.trackExplicitness === "explicit";
  }
}
```

Gli id diventano stringhe, come quelli che arrivano da `dataset` e dalla query string: così si confrontano con `===` senza conversioni. `genre` serve ai suggerimenti, `explicit` a nascondere i brani espliciti dalle Impostazioni.

---

## ⚙️ JavaScript

### `common.js`

È diviso in 13 sezioni numerate, elencate in cima al file.

| Parte                                                                                                                        | Cosa fa                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Controllo dell'utente, `userKey`, `getCurrentUser`, `renderUserPill`                                                         | In cima al file: se nessuno è collegato si va a `login.html`. `userKey` aggiunge l'id dell'utente alle chiavi di localStorage, così ognuno ha i suoi dati. Nella topbar le iniziali aprono un menu con il nome (che apre la modale del profilo), Impostazioni, gusti musicali, «Invita un amico» ed «Esci»                                           |
| `fetchJSON`, `bigArt`, `formatTime`, `debounce`, `buildElement`, `buildButton`, `icon`, `iconButton`, `readList`, `saveList` | Strumenti comuni: chiamata all'API, copertina 600×600 al posto della 100×100, millisecondi in «m:ss», ricerca che parte 400 ms dopo l'ultimo tasto, elementi e bottoni con classe e testo, icone di Font Awesome, liste lette e salvate in localStorage                                                                                              |
| `Track`, `Album`, `Artist`                                                                                                   | I modelli                                                                                                                                                                                                                                                                                                                                            |
| `Player`                                                                                                                     | Suona le anteprime nell'`<audio>` della pagina e aggiorna il footer. `play(track, queue)` riceve anche la coda, cioè i brani della riga o della tracklist cliccata: precedente, successivo, shuffle e ripeti si muovono lì dentro, e a fine brano parte il successivo. Barra del brano e volume si regolano con un clic, trascinando o con le frecce |
| `saveState`, `restoreState`, `restoreLastTrack`                                                                              | Cambiando pagina l'audio si ferma, perché l'app non è una SPA: lo stato del player (brano, coda, secondo, shuffle e ripeti) resta salvato, e la pagina nuova riprende da lì. Se manca, mostra l'ultimo brano della cronologia                                                                                                                        |
| `getFavourites`, `toggleFavourite`, `toggleFavItem`, `getHistory`, `addToHistory`                                            | Preferiti (brani, album, artisti) e cronologia dell'utente in localStorage, salvati come oggetti interi: si possono suonare o aprire senza chiamare di nuovo l'API. Un cuore aggiorna tutti i cuori uguali nella pagina e la sidebar, e manda l'evento `favourites:changed`                                                                          |
| `createTrackCard`, `createTrackRow`, `createAlbumCard`, `createArtistCard`                                                   | Card e righe uguali in tutte le pagine, con ▶, ♡ e + sempre visibili. Le card di album e artisti si aprono con un clic o con Invio                                                                                                                                                                                                                  |
| `onTrackClick`, `createPlayAllButton`                                                                                        | Il click su card e righe dei brani (cuore, oppure play e pausa) e il «Riproduci» grande di album, artista e playlist, scritti una volta sola per tutte le pagine                                                                                                                                                                                     |
| `renderSidebar`, `renderAllSidebarFavs`, `renderSidebarPlaylists`                                                            | Link attivo della sidebar, preferiti divisi in Brani, Album e Artisti, e playlist con il numero di brani                                                                                                                                                                                                                                             |
| `openSettings`, `applySettings`                                                                                              | Impostazioni: tema, testo grande, alto contrasto, meno movimento, brani espliciti                                                                                                                                                                                                                                                                    |
| `createModal`, `showToast`, `confirmDialog`, `promptDialog`, `openShare`                                                     | Finestre di Bootstrap create con `createElement`, messaggi brevi in basso, conferme e richieste di un testo, «Invita un amico»                                                                                                                                                                                                                       |
| `getPlaylists`, `updatePlaylist`, `openPlaylistPicker`                                                                       | Playlist dell'utente: creazione, aggiunta, rinomina, eliminazione; la finestra «Aggiungi a una playlist» si apre col «+» di qualunque brano                                                                                                                                                                                                          |
| `openTastes`, `openTurntable`                                                                                                | La finestra dei gusti musicali e il giradischi a schermo intero                                                                                                                                                                                                                                                                                      |
| `initPage`                                                                                                                   | La chiama ogni pagina tranne il login: collega sidebar, topbar con le iniziali e player                                                                                                                                                                                                                                                              |

### Le pagine

| Pagina   | Come funziona                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login    | Due schede di Bootstrap, «Ho già un account» e «Sono nuovo». La registrazione controlla email, password di almeno 6 caratteri scritta due volte uguale, e rifiuta un'email già usata; l'accesso controlla email e password. Ogni errore spiega come correggerlo, e l'occhio mostra la password scritta. Chi entra resta collegato finché non chiude la scheda o preme «Esci». È un login simulato, tutto nel browser: le password non vanno a nessun server |
| Home     | Saluto col nome, i primi passi finché non si è ascoltato niente, poi «Artista per te» con la foto, «Ascolta» e «Vai all'artista». Sotto: i preferiti divisi in Brani, Album e Artisti, i riprodotti di recente, fino a tre righe di suggerimenti in base a ascolti e gusti, e gli album suggeriti. Le righe vuote restano nascoste                                                                                                                          |
| Cerca    | La ricerca parte 400 ms dopo l'ultimo tasto. Se intanto parte una ricerca nuova, i risultati di quella vecchia non si mostrano. Gli artisti hanno la foto. La X svuota il campo; a campo vuoto la pagina mostra le ricerche recenti, salvate premendo Invio (fino a 8: un clic ne ripete una, la × la toglie, «Cancella cronologia» le toglie tutte), e sotto i brani cercati di recente                                                                    |
| Album    | Legge l'id dalla query string (`album.html?id=…`): copertina grande, anno, numero di brani e durata totale, «Riproduci», «Salva album», «Aggiungi a playlist» (tutto l'album) e la tracklist. Il nome dell'artista porta alla sua pagina                                                                                                                                                                                                                    |
| Artista  | Legge l'id dalla query string: foto, nome, genere, «Riproduci» e «Segui»; la biografia da TheAudioDB, con «Leggi tutto» se è lunga; i brani più popolari e la griglia dei suoi album                                                                                                                                                                                                                                                                        |
| Libreria | Tutto quello che l'utente ha salvato: playlist, brani preferiti, album salvati, artisti seguiti e ascoltati di recente, con «Cancella cronologia». Ogni sezione vuota spiega come riempirla                                                                                                                                                                                                                                                                 |
| Playlist | Legge l'id dalla query string: copertina a mosaico, numero di brani e durata, «Riproduci», «Rinomina», «Elimina» (con conferma) e i brani, ognuno con la × per toglierlo                                                                                                                                                                                                                                                                                    |

### Eventi

- Solo `addEventListener`, nessun `onclick` nell'HTML.
- **Event delegation:** un solo listener per contenitore, non uno per card. Card e righe portano l'id di quello che rappresentano (`data-track-id`, `data-album-id`, `data-artist-id`), e `onTrackClick` lo legge con `closest()`. Il cuore `.btn-fav` si controlla per primo: se è stato cliccato lui, cambia il preferito e il brano non parte.
- Il «+» di tutte le pagine lo gestisce un unico listener in fase di cattura su `document`, che apre la finestra delle playlist prima che il click arrivi alla card.
- Le pagine si aggiornano con eventi nostri: `favourites:changed`, `playlists:changed`, `tastes:changed`.
- Elementi selezionati solo con `querySelector` e `querySelectorAll`.
- I dati dell'API entrano nella pagina solo con `createElement` e `textContent`, mai come HTML: un titolo che contiene `<script>` resta testo.

### localStorage e sessionStorage

Le chiavi dei dati finiscono con l'id dell'utente (`_<id>`), aggiunto da `userKey`: due utenti sullo stesso browser non si vedono i preferiti a vicenda.

| Chiave                                                              | Dove           | Contenuto                                                                                                |
| ------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| `epitunes_users`                                                    | localStorage   | Gli utenti registrati: id, nome, cognome, email e password                                               |
| `epitunes_current_user`                                             | sessionStorage | L'id dell'utente collegato; si svuota chiudendo la scheda                                                |
| `epitunes_new_user`                                                 | sessionStorage | Segno lasciato dalla registrazione: la Home apre i gusti musicali e lo toglie                            |
| `epitunes_history_<id>`                                             | localStorage   | Gli ultimi 12 brani ascoltati, il più recente in testa, senza doppioni                                   |
| `epitunes_favourites_<id>`                                          | localStorage   | I brani preferiti, l'ultimo aggiunto in testa                                                            |
| `epitunes_favourite_albums_<id>`, `epitunes_favourite_artists_<id>` | localStorage   | Album salvati e artisti seguiti                                                                          |
| `epitunes_playlists_<id>`                                           | localStorage   | Le playlist: id, nome e brani                                                                            |
| `epitunes_player_<id>`                                              | localStorage   | Lo stato del player: brano, coda, secondo, in riproduzione o no, shuffle e ripeti                        |
| `epitunes_tastes_<id>`                                              | localStorage   | Generi e artisti scelti nei gusti musicali                                                               |
| `epitunes_recent_searches_<id>`                                     | localStorage   | Le ricerche fatte con Invio, fino a 8, la più recente in testa, senza doppioni                           |
| `epitunes_recent_tracks_<id>`                                       | localStorage   | I brani cercati di recente, fino a 6: i primi risultati dell'ultima ricerca con Invio e i brani cliccati |
| `epitunes_settings`, `epitunes_volume`                              | localStorage   | Impostazioni e volume, uguali per tutti gli utenti del browser (valgono anche nel login)                 |

---

## 🧩 CSS — `app.css`

Bootstrap 5.3 si carica prima di `app.css`, quindi a parità di selettore vincono le nostre regole. Bootstrap fa le finestre, il menu dell'utente, il menu a scomparsa su telefono, la griglia delle card della Home e le classi di spaziatura; `app.css` fa i temi e tutto il resto, in un solo file ordinato come la pagina: token, base, pattern condivisi, bottoni, logo, layout, sidebar, topbar, Home, Cerca, righe e griglia, card, hero, tracklist, Libreria, player, finestre, giradischi, login e, in fondo, le media query.

Le regole uguali in più punti stanno una volta sola, nei **pattern condivisi**: testo su una riga coi puntini, immagini che riempiono il riquadro, bottoni tondi, elementi in fila che vanno a capo. Le pillole del login prendono il verde ridefinendo le variabili `--bs-*` di Bootstrap.

### Temi e accessibilità

I colori sono variabili in `:root`. `theme.js` mette `data-theme="dark"` o `"light"` su `<html>` e, dalle Impostazioni, le classi `a11y-large-text` (tutto il testo al 118,75%, perché le misure sono in `rem`), `a11y-contrast`, `a11y-reduce-motion` e `hide-explicit`: il CSS cambia solo le variabili o nasconde quello che serve.

### CSS annidato

L'indentazione ricalca l'HTML. Le **media query stanno tutte in fondo**, prima `md` (768px) e poi `lg` (992px), coi selettori completi:

```css
.sidebar {
  display: flex;

  .sidebar-nav {
    a {
      &.active {
        color: var(--text);
      }
    }
  }
}

/* in fondo al file */
@media (min-width: 992px) {
  .sidebar {
    display: block;
  }
}
```

### Responsive (mobile-first)

| Larghezza                         | Layout                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Telefono e tablet, sotto i 992 px | Barra in alto con il logo e il bottone «Menu» (Home, Cerca, La mia libreria, playlist e preferiti, con il collapse di Bootstrap); player in basso |
| Desktop, `lg` da 992 px           | Sidebar completa a sinistra, con i testi, le playlist e i preferiti                                                                               |

La consegna vuole la sidebar assente su mobile e solo icone su tablet. Noi la chiudiamo in un menu a scomparsa, perché senza non si passava dalla Home alla Cerca dal telefono.

---

## 🎨 Palette

I colori sono variabili CSS in `:root` di `app.css`: il tema chiaro e l'alto contrasto (dalle Impostazioni) cambiano solo le variabili.

| Uso                                          | Tema scuro                                           | Tema chiaro                       |
| -------------------------------------------- | ---------------------------------------------------- | --------------------------------- |
| Sfondo della pagina                          | `#0f1218`                                            | `#f3f5f9`                         |
| Card, sidebar e player                       | `#171c26`                                            | `#ffffff`                         |
| Card al passaggio del mouse                  | `#202735`                                            | `#edf0f5`                         |
| Bordi                                        | `#2f3849`                                            | `#cfd6e2`                         |
| Testo                                        | `#f3f5fa`                                            | `#121620`                         |
| Testo secondario                             | `#b9c1cf`                                            | `#445064`                         |
| Accento: play, logo, bottoni, pillola attiva | `#1ed760`, il verde                                  | `#1ed760` (testo verde `#0a7a39`) |
| Testo sopra il verde                         | `#052610`                                            | `#052610`                         |
| Cuore dei preferiti                          | `#ff5c7a`                                            | `#d6244a`                         |
| Contorno di focus (tastiera)                 | `#8ab4ff`                                            | `#1d5fd1`                         |
| Fondo del logo                               | `#f5efe6`, con la «E» verde e il font Science Gothic | uguale                            |

---

## ✅ Riepilogo requisiti

**Struttura e layout**

- ✅ Quattro pagine HTML richieste (più Libreria, Playlist e il login); nessuna SPA.
- ✅ Layout a tre zone: sidebar, contenuti, player.
- ✅ Bootstrap 5.3 in tutte le pagine, mobile-first con `md` e `lg`.
- ✅ Tema scuro ispirato a Spotify, e in più un tema chiaro.

**Dati**

- ✅ iTunes Search API, con le copertine.
- ✅ `fetchJSON` per tutte le chiamate.
- ✅ Modelli `Track`, `Album`, `Artist`.
- ✅ localStorage per recenti, preferiti, playlist e ricerche recenti.

**Pagine**

- ✅ Home con righe di suggerimenti, riprodotti di recente e preferiti.
- ✅ Cerca con debounce di 400 ms, `Promise.all` e risultati divisi in Brani, Album e Artisti.
- ✅ Dettaglio album con i pulsanti per aggiungere e togliere i preferiti.
- ✅ Quarta pagina a scelta: dettaglio artista.

**Player**

- ✅ Riproduce davvero l'audio, con play e pausa.
- ✅ Volume che si regola al click sulla barra.

**Vincoli sul codice**

- ✅ Solo `querySelector` e `querySelectorAll`, nessun `getElementById`.
- ✅ Solo `addEventListener`, nessun `onclick`.
- ✅ Event delegation su griglie e tracklist.
- ✅ Dati dell'API inseriti con `createElement`, mai con `innerHTML`.
- ✅ Codice diviso in file: uno comune e uno per pagina.

**Extra**

- ✅ Precedente e successivo nella coda; a fine brano parte il successivo.
- ✅ Cuore dei preferiti anche in Home, Cerca e Artista, non solo in Album.
- ✅ Preferiti nella sidebar, divisi per categoria e cliccabili.
- ✅ Shuffle e ripeti.
- ✅ Volume e avanzamento del brano che si regolano anche trascinando.
- ✅ Foto degli artisti nella Cerca, da TheAudioDB.
- ✅ Album dell'artista nella sua pagina.
- ✅ Login con registrazione e dati separati per ogni utente.
- ✅ Preferiti divisi per categoria in Home: brani, album, artisti; un clic fa partire il brano o apre l'album o l'artista.
- ✅ Ricerche recenti e brani cercati di recente nella Cerca, con la X per svuotare il campo.
- ✅ Artisti preferiti in Home con la foto, non più solo col nome.
- ✅ Modale del profilo dal menu dell'utente, con iniziali, nome ed email.
- ✅ Nuovo logo (cerchio con la «E», «EpiTunes» col font Science Gothic e la E e la T verdi) e colori dell'app: l'accento è passato dal giallo Epicode al verde.

**Restyling finale (Gabriel, dopo la revisione)**

- ✅ Grafica nuova, pensata per essere facile a ogni età: testo più grande, bottoni con la scritta accanto all'icona, aree da toccare grandi, messaggi che confermano ogni azione, liste vuote che spiegano cosa fare, «Come si usa EpiTunes» in Home.
- ✅ **Playlist** per utente: si creano dalla sidebar o con il «+» su un brano, si rinominano, si eliminano; si aggiunge anche un album intero.
- ✅ Pagina **La mia libreria** (`library.html`) e pagina **Playlist** (`playlist.html`).
- ✅ **Impostazioni**: tema scuro o chiaro, testo più grande, alto contrasto, meno movimento, brani espliciti nascosti.
- ✅ **Gusti musicali** scelti dopo la registrazione: la Home propone righe e un «Artista per te» in base a gusti e ascolti.
- ✅ **Giradischi** a schermo intero, dalla copertina nel player.
- ✅ Il player riprende il brano dal punto in cui era, cambiando pagina.
- ✅ Pagina Artista con la foto vera, «Segui» e la biografia (TheAudioDB).
- ✅ «Invita un amico»: condivisione del telefono o link copiato.
- ✅ Login più chiaro: schede «Ho già un account» e «Sono nuovo», password da ripetere, occhio per vederla, errori che spiegano come correggerli.
- ✅ Codice ripetuto tolto: cuori, card di album e artisti, «Riproduci» grande e click sui brani stanno una volta sola in `common.js`.

### Da dove viene l'idea

Le idee di libreria, playlist, giradischi, impostazioni di accessibilità, gusti musicali, artista per te e biografia vengono dal progetto [Build-Week-2](https://github.com/Kledjan00/Build-Week-2) di un altro team del corso, che dopo la revisione ci ha dato il permesso di usarlo (le repo delle due squadre sono libere a vicenda). Abbiamo preso lo spunto, non il codice: tutto è stato riscritto nella nostra struttura, con i modelli `Track`, `Album`, `Artist`, i dati separati per utente con `userKey` e il login senza server, e con una grafica diversa dalla loro.

---

## ✔️ Verifica

Le pagine di `main` sono state provate in Chrome headless, pilotato con il DevTools Protocol. Giovedì mattina con risposte di iTunes simulate, con la stessa forma di quelle vere; giovedì pomeriggio, dopo il merge #45, con le risposte vere di iTunes e TheAudioDB registrate, a 390, 768 e 1024 px di larghezza. Il restyling finale è stato provato in Edge headless con le API vere, su tutte e sette le pagine, a 390, 420, 820, 1280 e 1366 px, nei temi scuro e chiaro.

- **Console:** nessun errore all'apertura di nessuna pagina, login compreso (KPI K4).
- **Scorrimento orizzontale:** nessuno, a tutte le larghezze (KPI K5).
- **Vincoli:** 0 occorrenze di `onclick`, `getElementById` e `var` nei file (KPI K6); `innerHTML` non si usa mai, compare solo in tre commenti che dicono dove è stato tolto.
- **Login:** senza utente ogni pagina rimanda al login; dopo la registrazione si scelgono i gusti e si entra nella Home con le iniziali nella topbar; «Esci» ferma l'audio, riporta al login e chiude la sessione.
- **Cerca:** «q» e poi «queen» scritti di seguito fanno partire una sola ricerca, con tre chiamate insieme; per «queen» 8 artisti su 8 hanno la foto. Con Invio la ricerca entra tra le recenti; riaprendo la pagina, ricerche e brani cercati ci sono ancora, e un clic sulla pillola ripete la ricerca.
- **Home:** un cuore tolto nella riga dei preferiti si svuota anche nelle altre righe; la sezione dei preferiti si nasconde quando è vuota. Con un brano, un album e un artista tra i preferiti compaiono le tre categorie.
- **Album e Artista:** il cuore salva il brano senza farlo partire; il click sulla riga lo fa partire con la coda della tracklist. Un album salvato dalla pagina Artista compare in Home e in Libreria.
- **Playlist:** il «+» su un brano apre la finestra delle playlist; una playlist creata lì compare nella sidebar, in Libreria e nella sua pagina, dove si rinomina e si elimina.
- **Prova del team da `main` (step 6):** fatta, alle tre larghezze.

---

## 📁 Materiale

| Documento                                                   | Contenuto                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| [Istruzioni progetto](Istruzioni%20progetto.md)             | La consegna, dagli appunti del meeting EPICODE                |
| [Project management](Project%20management.md)               | Visione, ruoli, regole di lavoro, backlog, rischi             |
| [Controllo e monitoraggio](Controllo%20e%20monitoraggio.md) | Gantt e KPI                                                   |
| [Presentazione](presentazione/index.html)                   | Le slide dell'esposizione finale: il prodotto e come funziona |
