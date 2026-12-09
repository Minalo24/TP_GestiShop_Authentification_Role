// Personne 2 : écrans Inscription et Connexion
import { inscrire, connecter } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { toast } from "../utils/helpers.js";

export const champ = (name, label, type = "text", aide = "") => `
  <div class="champ">
    <label for="${name}">${label} *</label>
    <input id="${name}" name="${name}" type="${type}" required>
    ${aide ? `<p class="aide">${aide}</p>` : ""}
    <p data-erreur="${name}"></p>
  </div>`;

export const afficherErreurs = (form, erreurs) => {
  form.querySelectorAll("[data-erreur]").forEach((p) => (p.textContent = ""));
  Object.entries(erreurs).forEach(([nom, message]) => {
    form.querySelector(`[data-erreur="${nom}"]`).textContent = message;
  });
};

export const afficherInscription = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte carte--centree">
      <h1>Créer un compte</h1>
      <form novalidate>
        <div class="grille-2">${champ("prenom", "Prénom")}${champ("nom", "Nom")}</div>
        ${champ("email", "Adresse email", "email")}
        ${champ("motDePasse", "Mot de passe", "password", "8 caractères minimum, dont 1 majuscule et 1 chiffre.")}
        ${champ("confirmation", "Confirmer le mot de passe", "password")}
        <button class="btn btn--primary btn--bloc">Créer mon compte</button>
      </form>
      <p>Déjà inscrit ? <a href="#/connexion">Se connecter</a></p>
    </section>`;

  const form = conteneur.querySelector("form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const donnees = Object.fromEntries(new FormData(form));
    const erreurs = validerInscription(donnees);
    afficherErreurs(form, erreurs);
    if (Object.keys(erreurs).length > 0) return;

    const { confirmation, role, ...compte } = donnees; // aucun rôle accepté ici (RG04)
    try {
      const { prenom } = inscrire(compte);
      connecter(compte.email, compte.motDePasse);
      toast(`Bienvenue ${prenom} !`);
      location.hash = "#/produits";
    } catch ({ message }) {
      afficherErreurs(form, { email: message });
    }
  });
};

export const afficherConnexion = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte carte--centree">
      <h1>Connexion</h1>
      <form novalidate>
        <p data-erreur="global" role="alert"></p>
        ${champ("email", "Adresse email", "email")}
        ${champ("motDePasse", "Mot de passe", "password")}
        <button class="btn btn--primary btn--bloc">Se connecter</button>
      </form>
      <p>Pas encore de compte ? <a href="#/inscription">Créer un compte</a></p>
    </section>`;

  const form = conteneur.querySelector("form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { email, motDePasse } = Object.fromEntries(new FormData(form));
    try {
      const { prenom } = connecter(email, motDePasse);
      toast(`Bienvenue ${prenom} !`);
      location.hash = "#/produits";
    } catch ({ message }) {
      afficherErreurs(form, { global: message });
    }
  });
};