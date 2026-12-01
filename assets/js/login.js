/* ============================================================
   login.js — gestione registrazione e accesso utenti
   ============================================================ */

//Francesca: se l'utente è già loggato in questa sessione, porta subito alla Home
if (sessionStorage.getItem(STORAGE_KEY_CURRENT_USER)) {
  window.location.replace("index.html");
}

//Francesca: riferimenti ai form e al box degli alert di errore
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const authAlert = document.querySelector("#auth-alert");

//Francesca: mostra un messaggio di errore nel riquadro Bootstrap #auth-alert
const showAlert = (message) => {
  authAlert.textContent = message;
  authAlert.classList.remove("d-none");
};

//Francesca: nasconde l'alert quando si cambia scheda o si invia un nuovo form
const hideAlert = () => {
  authAlert.textContent = "";
  authAlert.classList.add("d-none");
};

document.querySelectorAll("#auth-tabs button").forEach((tabBtn) => {
  tabBtn.addEventListener("shown.bs.tab", hideAlert);
});

// Gabriel: l'occhio mostra e nasconde la password, per controllare cosa si è scritto
document.querySelectorAll(".show-password").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(`#${button.dataset.target}`);
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    button.replaceChildren(icon(isHidden ? "eye-slash" : "eye"));
    button.setAttribute(
      "aria-label",
      isHidden ? "Nascondi la password" : "Mostra la password",
    );
  });
});

// Gabriel: email scritta in modo plausibile (qualcosa@qualcosa.qualcosa)
const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

//Francesca: REGISTRAZIONE — salva nome, cognome, email e password in localStorage
registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  hideAlert();

  const firstName = document.querySelector("#reg-first-name").value.trim();
  const lastName = document.querySelector("#reg-last-name").value.trim();
  const email = document.querySelector("#reg-email").value.trim().toLowerCase();
  const password = document.querySelector("#reg-password").value;

  if (!firstName || !lastName || !email || !password) {
    showAlert("Compila tutti i campi per registrarti.");
    return;
  }

  // Gabriel: un messaggio per ogni errore, che dice come correggerlo
  const repeat = document.querySelector("#reg-password-repeat").value;
  if (!isEmail(email)) {
    showAlert(
      "L'email non sembra giusta: controlla che ci siano la @ e il punto (es. nome@esempio.it).",
    );
    return;
  }
  if (password.length < 6) {
    showAlert("La password è troppo corta: servono almeno 6 caratteri.");
    return;
  }
  if (password !== repeat) {
    showAlert("Le due password non sono uguali: riscrivile con attenzione.");
    return;
  }

  const users = readList(STORAGE_KEY_USERS);

  //Francesca: controlla se l'email è già presente tra gli utenti registrati
  const emailExists = users.some((item) => item.email?.toLowerCase() === email);
  if (emailExists) {
    showAlert(
      "Questa email ha già un account. Premi «Ho già un account» per entrare.",
    );
    return;
  }

  //Francesca: crea il nuovo utente mantenendo anche "name" completo per la topbar di common.js
  const newUser = {
    id: crypto.randomUUID(),
    firstName,
    lastName,
    name: `${firstName} ${lastName}`,
    email,
    password,
  };

  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify([...users, newUser]));

  //Francesca: effettua subito l'accesso con il nuovo account e apre la Home
  sessionStorage.setItem(STORAGE_KEY_CURRENT_USER, newUser.id);
  // Gabriel: la Home, vedendo questo segno, chiede subito cosa piace ascoltare
  sessionStorage.setItem("epitunes_new_user", "1");
  window.location.replace("index.html");
});

//Francesca: ACCESSO — verifica che l'utente sia registrato e che la password corrisponda
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  hideAlert();

  const email = document
    .querySelector("#login-email")
    .value.trim()
    .toLowerCase();
  const password = document.querySelector("#login-password").value;

  // Gabriel: campi vuoti, prima di cercare l'utente
  if (!email || !password) {
    showAlert("Scrivi email e password per entrare.");
    return;
  }

  const users = readList(STORAGE_KEY_USERS);

  //Francesca: cerca l'utente tramite email
  const foundUser = users.find((item) => item.email?.toLowerCase() === email);

  //Francesca: se non esiste nessun utente con quell'email, mostra errore e blocca l'accesso
  if (!foundUser) {
    showAlert(
      "Non troviamo questa email. Se è la prima volta, premi «Sono nuovo» per creare l'account.",
    );
    return;
  }

  //Francesca: se l'email esiste ma la password è sbagliata, mostra errore
  if (foundUser.password !== password) {
    showAlert(
      "La password non è giusta. Riprova: puoi premere l'occhio per vedere cosa hai scritto.",
    );
    return;
  }

  //Francesca: credenziali corrette -> salva la sessione e porta alla Home
  sessionStorage.setItem(STORAGE_KEY_CURRENT_USER, foundUser.id);
  window.location.replace("index.html");
});
