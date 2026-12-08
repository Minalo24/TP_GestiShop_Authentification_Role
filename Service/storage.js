
// js/services/storage.js

export const KEYS = Object.freeze({
    USERS: "gs_users",
    SESSION: "gs_session",
    CATEGORIES: "gs_categories",
    PRODUITS: "gs_produits",
});

// Lire une donnée enregistrée
export const lire = (cle, valeurParDefaut = []) => {
    const brut = localStorage.getItem(cle);

    if (brut === null) return valeurParDefaut;

    try {
        return JSON.parse(brut);
    } catch {
        console.warn(`Donnée corrompue pour ${cle} : valeur par défaut utilisée.`);
        return valeurParDefaut;
    }
};

// Enregistrer une donnée
export const ecrire = (cle, valeur) =>
    localStorage.setItem(cle, JSON.stringify(valeur));

// Supprimer une donnée
export const supprimer = (cle) =>
    localStorage.removeItem(cle);
