// Personne 2 : barre de navigation selon le rôle

import { escapeHtml } from "../utils/helpers.js";
import { deconnecter } from "../services/auth.js";

// Liens accessibles selon le rôle
const LIENS = [
    { href: "#/produits", label: "Produits", roles: ["visiteur", "user", "admin"] },
    { href: "#/categories", label: "Catégories", roles: ["visiteur", "user", "admin"] },
    { href: "#/utilisateurs", label: "Utilisateurs", roles: ["admin"] },
];

// Afficher la barre de navigation
export const renderNavbar = (session) => {

    const role = session?.role ?? "visiteur";
    const courant = location.hash || "#/produits";

    // Afficher les liens autorisés
    document.querySelector("#nav-liens").innerHTML = LIENS
        .filter(({ roles }) => roles.includes(role))
        .map(({ href, label }) =>
            `<a class="nav__lien ${courant === href ? "nav__lien--actif" : ""}" href="${href}">${label}</a>`
        )
        .join("");

    // Afficher le compte utilisateur ou les boutons de connexion
    document.querySelector("#nav-compte").innerHTML = session
        ? `
            <span class="avatar">
                ${escapeHtml(session.prenom[0] + session.nom[0]).toUpperCase()}
            </span>

            <span class="nav__identite">
                ${escapeHtml(`${session.prenom} ${session.nom}`)}
                <small>${role === "admin" ? "Administrateur" : "Utilisateur"}</small>
            </span>

            <button class="btn btn--ghost" id="btn-deconnexion">
                Déconnexion
            </button>
        `
        : `
            <a class="btn btn--ghost" href="#/connexion">Se connecter</a>
            <a class="btn btn--primary" href="#/inscription">Créer un compte</a>
        `;

    // Gérer le clic sur le bouton de déconnexion
    const boutonDeconnexion = document.querySelector("#btn-deconnexion");

    if (boutonDeconnexion) {
        boutonDeconnexion.addEventListener("click", () => {

            // Supprimer la session
            deconnecter();

            // Revenir à la page des produits
            location.hash = "#/produits";

            // Actualiser immédiatement la navigation
            renderNavbar(null);
        });
    }
};