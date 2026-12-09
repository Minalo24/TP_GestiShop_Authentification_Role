 import {
    obtenirCategories,
    ajouterCategorie,
    modifierCategorie,
    supprimerCategorie
} from "../services/categories.js";

export function afficherCategories(app, session) {

    // Seuls les utilisateurs connectés peuvent modifier
    const autorise = session &&
        ["admin", "user"].includes(session.role);

    const categories = obtenirCategories();

    // Afficher le titre et le formulaire
    app.innerHTML = `
        <h1>Gestion des catégories</h1>

        ${autorise ? `
            <form id="formCategorie">
                <input name="code" placeholder="Code (ex: sport)" required>

                <input name="libelle" placeholder="Nom de la catégorie" required>

                <input name="description" placeholder="Description">

                <button type="submit">Ajouter</button>
            </form>
        ` : "<p>Connectez-vous pour gérer les catégories.</p>"}

        <h2>Liste des catégories</h2>

        <div class="liste-categories">
            ${categories.map(categorie => `
                <div class="categorie">
                    <h3>${categorie.libelle}</h3>
                    <p>${categorie.description || "Aucune description"}</p>

                    ${autorise ? `
                        <button data-action="modifier"
                            data-id="${categorie.id}">
                            Modifier
                        </button>

                        <button data-action="supprimer"
                            data-id="${categorie.id}">
                            Supprimer
                        </button>
                    ` : ""}
                </div>
            `).join("")}
        </div>
    `;

    // Ajouter une catégorie
    const formulaire = app.querySelector("#formCategorie");

    if (formulaire) {
        formulaire.addEventListener("submit", function(e) {
            e.preventDefault();

            const donnees = new FormData(formulaire);

            ajouterCategorie({
                code: donnees.get("code").trim(),
                libelle: donnees.get("libelle").trim(),
                description: donnees.get("description").trim()
            });

            afficherCategories(app, session);
        });
    }

    // Modifier ou supprimer une catégorie
    app.querySelectorAll("button[data-action]").forEach(bouton => {

        bouton.addEventListener("click", function() {

            const id = Number(this.dataset.id);
            const action = this.dataset.action;

            if (action === "supprimer") {
                if (confirm("Supprimer cette catégorie ?")) {
                    supprimerCategorie(id);
                    afficherCategories(app, session);
                }
            }

            if (action === "modifier") {
                const nom = prompt("Nouveau nom de la catégorie :");

                if (nom && nom.trim() !== "") {
                    modifierCategorie(id, {
                        libelle: nom.trim()
                    });

                    afficherCategories(app, session);
                }
            }

        });

    });
}