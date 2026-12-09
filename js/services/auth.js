// Personne 2 : inscription, connexion, session et rôles

import { KEYS, lire, ecrire, supprimer } from "./storage.js";
import { nextId } from "../utils/helpers.js";

// Récupérer la session actuelle
export const getSession = () => lire(KEYS.SESSION, null);

// Vérifier si un utilisateur est connecté
export const estConnecte = () => getSession() !== null;

// Vérifier si l'utilisateur est administrateur
export const estAdmin = () => getSession()?.role === "admin";

// Vérifier que l'utilisateur est connecté
export const exigerConnexion = () => {
    if (!estConnecte()) {
        throw new Error("Action réservée aux utilisateurs connectés.");
    }
};

// Inscrire un nouvel utilisateur
export const inscrire = ({ prenom, nom, email, motDePasse, role = "user" }) => {

    const users = lire(KEYS.USERS);

    // Normaliser l'adresse email
    const emailNormalise = email.trim().toLowerCase();

    // Vérifier si cet email existe déjà
    if (users.some((u) => u.email === emailNormalise)) {
        throw new Error("Un compte existe déjà avec cet email.");
    }

    // Déterminer le rôle autorisé
    const roleFinal = role === "admin" && estAdmin() ? "admin" : "user";

    // Créer le nouvel utilisateur
    const utilisateur = {
        id: nextId(users),
        prenom: prenom.trim(),
        nom: nom.trim(),
        email: emailNormalise,
        motDePasse,
        role: roleFinal,
        creeLe: new Date().toISOString(),
    };

    // Enregistrer le nouvel utilisateur
    ecrire(KEYS.USERS, [...users, utilisateur]);

    return utilisateur;
};

// Connecter un utilisateur
export const connecter = (email, motDePasse) => {

    const emailNormalise = email.trim().toLowerCase();

    // Rechercher le compte correspondant
    const utilisateur = lire(KEYS.USERS).find(
        (u) => u.email === emailNormalise && u.motDePasse === motDePasse
    );

    if (!utilisateur) {
        throw new Error("Email ou mot de passe incorrect.");
    }

    // Ne pas conserver le mot de passe dans la session
    const { motDePasse: _mdp, ...session } = utilisateur;

    // Enregistrer la session
    ecrire(KEYS.SESSION, session);

    return session;
};

// Déconnecter l'utilisateur
export const deconnecter = () => supprimer(KEYS.SESSION);

// Lister les utilisateurs (administrateur uniquement)
export const listerUtilisateurs = () => {

    if (!estAdmin()) {
        throw new Error("Action réservée aux administrateurs.");
    }

    return lire(KEYS.USERS).map(({ motDePasse, ...user }) => user);
};