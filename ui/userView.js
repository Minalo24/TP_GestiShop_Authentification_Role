// Personne 2 : écran Utilisateurs (administrateur)
import { inscrire, listerUtilisateurs } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { escapeHtml, toast } from "../utils/helpers.js";
import { champ, afficherErreurs } from "./authView.js";

const ligne = ({ prenom, nom, email, role, creeLe }) => `
  <tr>
    <td>${escapeHtml(`${prenom} ${nom}`)}</td>
    <td>${escapeHtml(email)}</td>
    <td><span class="badge ${role === "admin" ? "badge--admin" : ""}">${escapeHtml(role)}</span></td>
    <td>${new Date(creeLe).toLocaleDateString("fr-FR")}</td>
  </tr>`;

export const afficherUtilisateurs = (conteneur) => {
  const users = listerUtilisateurs();
  const nbAdmins = users.filter(({ role }) => role === "admin").length;

  conteneur.innerHTML = `
    <div class="entete"><div>
      <h1>Utilisateurs</h1>
      <p class="aide">${users.length} compte(s), dont ${nbAdmins} administrateur(s)</p>
    </div></div>
    <div class="disposition">
      <div class="table-wrap"><table>
        <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Créé le</th></tr></thead>
        <tbody>${users.map(ligne).join("")}</tbody>
      </table></div>
      <form class="carte" novalidate autocomplete="off">
        <h2>Nouveau compte</h2>
        ${champ("prenom", "Prénom")}
        ${champ("nom", "Nom")}
        ${champ("email", "Email", "email")}
        ${champ("motDePasse", "Mot de passe provisoire", "password", "8 caractères minimum, 1 majuscule, 1 chiffre.")}
        <div class="champ">
          <label for="role">Rôle *</label>
          <select id="role" name="role">
            <option value="user">Utilisateur</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>
        <button class="btn btn--primary btn--bloc">Créer le compte</button>
      </form>
    </div>`;

  const form = conteneur.querySelector("form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const donnees = Object.fromEntries(new FormData(form));
    // pas de champ confirmation sur cet écran (maquette M8)
    const erreurs = validerInscription({ ...donnees, confirmation: donnees.motDePasse });
    afficherErreurs(form, erreurs);
    if (Object.keys(erreurs).length > 0) return;
    try {
      inscrire(donnees); // l'admin reste connecté sous son compte
      toast("Compte créé.");
      afficherUtilisateurs(conteneur);
    } catch ({ message }) {
      afficherErreurs(form, { email: message });
    }
  });
};