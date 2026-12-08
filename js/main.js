
import { initialiserDonnees } from "./services/seed.js";
import { KEYS, lire } from "./services/storage.js";

import { afficherNavbar } from "./ui/navbar.js";
import { afficherProduits } from "./ui/produitsView.js";
import { afficherCategories } from "./ui/categoriesView.js";
import { afficherAuth } from "./ui/authView.js";
import { afficherUtilisateurs } from "./ui/usersView.js";

initialiserDonnees();

const app = document.querySelector("#app");

const router = () => {
    const session = lire(KEYS.SESSION, null);
    const route = location.hash || "#/produits";

    afficherNavbar(session);

    if (route === "#/produits") {
        afficherProduits(app, session);
    } 
    else if (route === "#/categories") {
        afficherCategories(app, session);
    } 
    else if (route === "#/connexion") {
        afficherAuth(app, "connexion");
    } 
    else if (route === "#/inscription") {
        afficherAuth(app, "inscription");
    } 
    else if (route === "#/utilisateurs" && session?.role === "admin") {
        afficherUtilisateurs(app, session);
    } 
    else {
        location.hash = "#/produits";
    }
};

window.addEventListener("hashchange", router);

router();
