 import {
    obtenirProduits,
    ajouterProduit,
    modifierProduit,
    supprimerProduit
} from "../services/produits.js";

import { obtenirCategories } from "../services/categories.js";

export function afficherProduits(app, session) {

    // Vérifier si la personne peut modifier les produits
    const autorise = session &&
        ["admin", "user"].includes(session.role);

    const produits = obtenirProduits();
    const categories = obtenirCategories();

    // Afficher le formulaire et le catalogue
    app.innerHTML = `
        <h1>Catalogue des produits</h1>

        ${autorise ? `
            <form id="formProduit">

                <input name="nom" placeholder="Nom du produit" required>

                <select name="categorie" required>
                    <option value="">Choisir une catégorie</option>

                    ${categories.map(c => `
                        <option value="${c.code}">
                            ${c.libelle}
                        </option>
                    `).join("")}
                </select>

                <input name="prix" type="number"
                    placeholder="Prix en FCFA" min="0" required>

                <input name="stock" type="number"
                    placeholder="Stock" min="0" required>

                <button class="btnajouter" type="submit">Ajouter le produit</button>

            </form>
        ` : "<p>Connectez-vous pour gérer les produits.</p>"}

        <h2>Liste des produits</h2>

        <table border="1" cellpadding="10">
            <thead>
                <tr>
                    <th>Nom</th>
                    <th>Catégorie</th>
                    <th>Prix</th>
                    <th>Stock</th>
                    ${autorise ? "<th>Actions</th>" : ""}
                </tr>
            </thead>

            <tbody>
                ${produits.map(produit => {

                    const categorie = categories.find(
                        c => c.code === produit.categorie
                    );

                    return `
                        <tr>
                            <td>${produit.nom}</td>
                            <td>${categorie ? categorie.libelle : produit.categorie}</td>
                            <td>${produit.prix.toLocaleString("fr-FR")} FCFA</td>
                            <td>
                            ${
                                produit.stock === 0
                                    ? `
                                        <span class="stock stock--rupture"
                                            title="Attention : ce produit est actuellement indisponible.">
                                            0 — Rupture de stock
                                        </span>
                                    `
                                    : produit.stock <= 3
                                        ? `
                                            <span class="stock stock--faible"
                                                title="Attention : le stock est presque épuisé.">
                                                ${produit.stock} — Stock faible
                                            </span>
                                        `
                                        : `
                                            <span class="stock stock--disponible"
                                                title="Produit disponible en stock.">
                                                ${produit.stock} — Disponible
                                            </span>
                                        `
                            }
                        </td>

                            ${autorise ? `
                                <td>
                                    <button data-action="modifier"
                                        data-id="${produit.id}">
                                        Modifier
                                    </button>

                                    <button data-action="supprimer"
                                        data-id="${produit.id}">
                                        Supprimer
                                    </button>
                                </td>
                            ` : ""}
                        </tr>
                    `;

                }).join("")}
            </tbody>
        </table>
    `;

    // Ajouter un produit
    const formulaire = app.querySelector("#formProduit");

    if (formulaire) {

        formulaire.addEventListener("submit", function(e) {

            e.preventDefault();

            const donnees = new FormData(formulaire);

            ajouterProduit({
                nom: donnees.get("nom").trim(),
                categorie: donnees.get("categorie"),
                prix: Number(donnees.get("prix")),
                stock: Number(donnees.get("stock")),
                note: 0
            });

            afficherProduits(app, session);
        });

    }

    // Modifier ou supprimer un produit
    app.querySelectorAll("button[data-action]").forEach(bouton => {

        bouton.addEventListener("click", function() {

            const id = Number(this.dataset.id);
            const action = this.dataset.action;

            if (action === "supprimer") {

                if (confirm("Supprimer ce produit ?")) {
                    supprimerProduit(id);
                    afficherProduits(app, session);
                }

            }

            if (action === "modifier") {

                const produit = produits.find(p => p.id === id);

                const nom = prompt("Nouveau nom :", produit.nom);
                if (nom === null || nom.trim() === "") return;

                const prix = prompt("Nouveau prix :", produit.prix);
                if (prix === null || prix.trim() === "") return;

                const stock = prompt("Nouveau stock :", produit.stock);
                if (stock === null || stock.trim() === "") return;

                if (Number(prix) < 0 || Number(stock) < 0 ||
                    !Number.isFinite(Number(prix)) ||
                    !Number.isFinite(Number(stock))) {
                    alert("Prix ou stock invalide.");
                    return;
                }

                modifierProduit(id, {
                    nom: nom.trim(),
                    prix: Number(prix),
                    stock: Number(stock)
                });

                afficherProduits(app, session);
            }

        });

    });
}