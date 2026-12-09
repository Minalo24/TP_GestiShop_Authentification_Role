// Barre de navigation selon le rôle
import { escapeHtml, toast } from "../utils/helpers.js";
import { deconnecter, supprimerMonCompte } from "../services/auth.js";

const LIENS = [
    { href: "#/produits", label: "Produits", roles: ["visiteur", "user", "admin"] },
    { href: "#/categories", label: "Catégories", roles: ["visiteur", "user", "admin"] },
    { href: "#/utilisateurs", label: "Utilisateurs", roles: ["admin"] },
];

export const renderNavbar = (session) => {
    const role = session?.role ?? "visiteur";
    const courant = location.hash || "#/produits";

    document.querySelector("#nav-liens").innerHTML = LIENS
        .filter(({ roles }) => roles.includes(role))
        .map(({ href, label }) =>
            `<a class="nav__lien ${courant === href ? "nav__lien--actif" : ""}" href="${href}">${label}</a>`
        )
        .join("");

    document.querySelector("#nav-compte").innerHTML = session
        ? `
            <span class="avatar">
                ${escapeHtml(session.prenom[0] + session.nom[0]).toUpperCase()}
            </span>

            <span class="nav__identite">
                ${escapeHtml(`${session.prenom} ${session.nom}`)}
                <small>${role === "admin" ? "Administrateur" : "Utilisateur"}</small>
            </span>

            <button class="btn btn--ghost" id="btn-mon-compte">
                Supprimer mon compte
            </button>

            <button class="btn btn--ghost" id="btn-deconnexion">
                Déconnexion
            </button>
        `
        : `
            <a class="btn btn--ghost" href="#/connexion">Se connecter</a>
            <a class="btn btn--primary" href="#/inscription">Créer un compte</a>
        `;

    // Déconnexion
    document.querySelector("#btn-deconnexion")?.addEventListener("click", () => {
        deconnecter();
        location.hash = "#/connexion";
        renderNavbar(null);
    });

    // Suppression du compte personnel
    document.querySelector("#btn-mon-compte")?.addEventListener("click", () => {
        const confirmation = confirm(
            "Attention ! Cette action supprimera définitivement votre compte. Voulez-vous continuer ?"
        );

        if (!confirmation) return;

        const motDePasse = prompt("Entrez votre mot de passe pour confirmer :");

        if (motDePasse === null) return;

        try {
            supprimerMonCompte(motDePasse);
            toast("Votre compte a été supprimé.");
            location.hash = "#/connexion";
            renderNavbar(null);
        } catch (erreur) {
            alert(erreur.message);
        }
    });
};