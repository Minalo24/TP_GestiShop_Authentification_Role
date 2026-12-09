// Importation des fonctions d'initialisation et de stockage
import { initialiserDonnees } from "./services/seed.js";
import { KEYS, lire } from "./services/storage.js";

// Importation des fonctions d'affichage
import { renderNavbar } from "./ui/navbar.js";
import { afficherProduits } from "./ui/produitsView.js";
import { afficherCategories } from "./ui/categoriesView.js";

// Importation des fonctions d'authentification
import {
    afficherInscription,
    afficherConnexion
} from "./ui/authView.js";

// Importation de la gestion des utilisateurs
import { afficherUtilisateurs } from "./ui/usersView.js";


// Initialisation des données au démarrage de l'application
initialiserDonnees();

// Récupération du conteneur principal
const app = document.querySelector("#app");


// Fonction de navigation entre les différentes pages
const router = () => {

    // Récupération de la session de l'utilisateur connecté
    const session = lire(KEYS.SESSION, null);

    // Récupération de la route actuelle
    const route = location.hash || "#/produits";

    // Affichage de la barre de navigation
    renderNavbar(session);


    // Affichage de la page des produits
    if (route === "#/produits") {
        afficherProduits(app, session);
    }

    // Affichage de la page des catégories
    else if (route === "#/categories") {
        afficherCategories(app, session);
    }

    // Affichage du formulaire de connexion
    else if (route === "#/connexion") {
        afficherConnexion(app);
    }

    // Affichage du formulaire d'inscription
    else if (route === "#/inscription") {
        afficherInscription(app);
    }

    // Accès à la gestion des utilisateurs réservé à l'administrateur
    else if (route === "#/utilisateurs" && session?.role === "admin") {
        afficherUtilisateurs(app, session);
    }

    // Redirection si la route est inconnue ou non autorisée
    else {
        location.hash = "#/produits";
    }
};


// Détection des changements de page
window.addEventListener("hashchange", router);

// Lancement du routeur au chargement de l'application
router();