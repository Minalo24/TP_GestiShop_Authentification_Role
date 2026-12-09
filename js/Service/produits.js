import { KEYS, lire, ecrire } from "./storage.js";

// Récupérer tous les produits
export function obtenirProduits() {
    return lire(KEYS.PRODUITS);
}

// Ajouter un produit
export function ajouterProduit(produit) {
    const produits = obtenirProduits();

    produit.id = Date.now();

    produits.push(produit);

    ecrire(KEYS.PRODUITS, produits);
}

// Modifier un produit
export function modifierProduit(id, nouvellesDonnees) {
    const produits = obtenirProduits();

    const resultat = produits.map(produit => {
        if (produit.id === id) {
            return { ...produit, ...nouvellesDonnees };
        }

        return produit;
    });

    ecrire(KEYS.PRODUITS, resultat);
}

// Supprimer un produit
export function supprimerProduit(id) {
    const produits = obtenirProduits();

    const resultat = produits.filter(produit => produit.id !== id);

    ecrire(KEYS.PRODUITS, resultat);
}