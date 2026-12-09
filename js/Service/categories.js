 import { KEYS, lire, ecrire } from "./storage.js";

// Récupérer toutes les catégories
export function obtenirCategories() {
    return lire(KEYS.CATEGORIES);
}

// Ajouter une catégorie
export function ajouterCategorie(categorie) {
    const categories = obtenirCategories();

    const nouvelleCategorie = {
        id: Date.now(),
        code: categorie.code,
        libelle: categorie.libelle,
        description: categorie.description
    };

    categories.push(nouvelleCategorie);

    ecrire(KEYS.CATEGORIES, categories);
}

// Modifier une catégorie
export function modifierCategorie(id, nouvellesDonnees) {
    const categories = obtenirCategories();

    const resultat = categories.map(categorie => {
        if (categorie.id === id) {
            return { ...categorie, ...nouvellesDonnees };
        }

        return categorie;
    });

    ecrire(KEYS.CATEGORIES, resultat);
}

// Supprimer une catégorie
export function supprimerCategorie(id) {
    const categories = obtenirCategories();

    const resultat = categories.filter(categorie => categorie.id !== id);

    ecrire(KEYS.CATEGORIES, resultat);
}