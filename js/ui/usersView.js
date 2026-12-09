// Personne 2 : écran Utilisateurs (administrateur)

import {
    inscrire,
    listerUtilisateurs,
    supprimerUtilisateur,
    getSession
} from "../services/auth.js";

import { validerInscription } from "../utils/validators.js";
import { escapeHtml, toast } from "../utils/helpers.js";
import { champ, afficherErreurs } from "./authView.js";

// Générer une ligne du tableau pour chaque utilisateur
const ligne = ({ id, prenom, nom, email, role, creeLe }, session) => `

    <tr>
        <td>${escapeHtml(`${prenom} ${nom}`)}</td>

        <td>${escapeHtml(email)}</td>

        <td>
            <span class="badge ${role === "admin" ? "badge--admin" : ""}">
                ${escapeHtml(role)}
            </span>
        </td>

        <td>${new Date(creeLe).toLocaleDateString("fr-FR")}</td>

        <td>
            ${
                session.id === id
                    ? `<span class="aide">Compte actuel</span>`
                    : `<button
                        type="button"
                        class="btn btn--ghost btn-supprimer"
                        data-id="${id}">
                        Supprimer
                       </button>`
            }
        </td>
    </tr>
`;


// Afficher la page de gestion des utilisateurs
export const afficherUtilisateurs = (conteneur) => {

    // Récupérer les utilisateurs et la session actuelle
    const users = listerUtilisateurs();
    const session = getSession();

    // Compter les administrateurs
    const nbAdmins = users.filter(
        ({ role }) => role === "admin"
    ).length;

    // Construire l'interface
    conteneur.innerHTML = `

        <div class="entete">
            <div>
                <h1>Utilisateurs</h1>

                <p class="aide">
                    ${users.length} compte(s), dont
                    ${nbAdmins} administrateur(s)
                </p>
            </div>
        </div>

        <div class="disposition">

            <!-- Tableau des utilisateurs -->
            <div class="table-wrap">

                <table>
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Email</th>
                            <th>Rôle</th>
                            <th>Créé le</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${users.map((user) => ligne(user, session)).join("")}
                    </tbody>
                </table>

            </div>


            <!-- Formulaire de création d'un utilisateur -->
            <form class="carte" novalidate autocomplete="off">

                <h2>Nouveau compte</h2>

                ${champ("prenom", "Prénom")}
                ${champ("nom", "Nom")}
                ${champ("email", "Email", "email")}

                ${champ(
                    "motDePasse",
                    "Mot de passe provisoire",
                    "password",
                    "8 caractères minimum, 1 majuscule, 1 chiffre."
                )}

                <div class="champ">
                    <label for="role">Rôle *</label>

                    <select id="role" name="role">
                        <option value="user">Utilisateur</option>
                        <option value="admin">Administrateur</option>
                    </select>
                </div>

                <button class="btn btn--primary btn--bloc">
                    Créer le compte
                </button>

            </form>

        </div>
    `;


    // Gérer la suppression des utilisateurs
    const boutonsSuppression = conteneur.querySelectorAll(".btn-supprimer");

    boutonsSuppression.forEach((bouton) => {

        bouton.addEventListener("click", () => {

            const id = Number(bouton.dataset.id);

            // Demander confirmation avant la suppression
            const confirmation = confirm(
                "Voulez-vous vraiment supprimer cet utilisateur ?"
            );

            if (!confirmation) return;

            try {

                // Supprimer l'utilisateur
                supprimerUtilisateur(id);

                // Afficher un message de réussite
                toast("Utilisateur supprimé.");

                // Actualiser le tableau
                afficherUtilisateurs(conteneur);

            } catch (erreur) {

                // Afficher le message d'erreur
                toast(erreur.message, "erreur");

            }
        });
    });


    // Gérer la création d'un nouvel utilisateur
    const form = conteneur.querySelector("form");

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const donnees = Object.fromEntries(new FormData(form));

        // Validation des informations
        const erreurs = validerInscription({
            ...donnees,
            confirmation: donnees.motDePasse
        });

        afficherErreurs(form, erreurs);

        if (Object.keys(erreurs).length > 0) return;

        try {

            // Créer le compte
            inscrire(donnees);

            toast("Compte créé.");

            // Actualiser la page
            afficherUtilisateurs(conteneur);

        } catch (erreur) {

            afficherErreurs(form, { email: erreur.message });

        }
    });
};