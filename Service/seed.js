import { produits } from "../data.js";
import { KEYS, lire, ecrire } from "./storage.js";

const LIBELLES = {
    informatique: "Informatique",
    telephonie: "Téléphonie",
    bureautique: "Bureautique"
};

export const initialiserDonnees = () => {

    if (lire(KEYS.CATEGORIES, null) === null) {

        // Récupérer les catégories sans doublons à partir de data.js
        const codes = [...new Set(produits.map(({ categorie }) => categorie))];

        const categories = codes.map((code, index) => ({
            id: index + 1,
            code,
            libelle: LIBELLES[code] ?? code,
            description: ""
        }));

        ecrire(KEYS.CATEGORIES, categories);
    }

    if (lire(KEYS.PRODUITS, null) === null) {
        ecrire(KEYS.PRODUITS, produits.map((produit) => ({ ...produit })));
    }

    if (lire(KEYS.USERS, null) === null) {
        ecrire(KEYS.USERS, [{
            id: 1,
            prenom: "Admin",
            nom: "GestiShop",
            email: "admin@gestishop.sn",
            motDePasse: "Admin@2026",
            role: "admin",
            creeLe: new Date().toISOString()
        }]);
    }
};