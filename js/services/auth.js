// Personne 2 : inscription, connexion, session et gestion des rôles

import { KEYS, lire, ecrire, supprimer } from "./storage.js";
import { nextId } from "../utils/helpers.js";


// Récupérer la session actuelle
export const getSession = () => lire(KEYS.SESSION, null);


// Vérifier si un utilisateur est connecté
export const estConnecte = () => getSession() !== null;


// Vérifier si l'utilisateur connecté est administrateur
export const estAdmin = () => getSession()?.role === "admin";


// Vérifier que l'utilisateur est connecté
export const exigerConnexion = () => {
    if (!estConnecte()) {
        throw new Error("Action réservée aux utilisateurs connectés.");
    }
};


// Inscrire un nouvel utilisateur
export const inscrire = ({
    prenom,
    nom,
    email,
    motDePasse,
    role = "user"
}) => {

    const users = lire(KEYS.USERS);

    // Normaliser l'adresse email
    const emailNormalise = email.trim().toLowerCase();

    // Vérifier si l'adresse email existe déjà
    if (users.some((u) => u.email === emailNormalise)) {
        throw new Error("Un compte existe déjà avec cet email.");
    }

    // Déterminer le rôle autorisé
    const roleFinal = role === "admin" && estAdmin()
        ? "admin"
        : "user";

    // Créer le nouvel utilisateur
    const utilisateur = {
        id: nextId(users),
        prenom: prenom.trim(),
        nom: nom.trim(),
        email: emailNormalise,
        motDePasse,
        role: roleFinal,
        creeLe: new Date().toISOString()
    };

    // Enregistrer le nouvel utilisateur
    ecrire(KEYS.USERS, [...users, utilisateur]);

    return utilisateur;
};


// Connecter un utilisateur
export const connecter = (email, motDePasse) => {

    const emailNormalise = email.trim().toLowerCase();

    // Rechercher l'utilisateur correspondant
    const utilisateur = lire(KEYS.USERS).find(
        (u) =>
            u.email === emailNormalise &&
            u.motDePasse === motDePasse
    );

    // Vérifier les identifiants
    if (!utilisateur) {
        throw new Error("Email ou mot de passe incorrect.");
    }

    // Retirer le mot de passe des données de session
    const { motDePasse: _mdp, ...session } = utilisateur;

    // Enregistrer la session
    ecrire(KEYS.SESSION, session);

    return session;
};


// Déconnecter l'utilisateur
export const deconnecter = () => {
    supprimer(KEYS.SESSION);
};


// Lister les utilisateurs (administrateur uniquement)
export const listerUtilisateurs = () => {

    if (!estAdmin()) {
        throw new Error("Action réservée aux administrateurs.");
    }

    // Ne jamais retourner les mots de passe
    return lire(KEYS.USERS).map(({ motDePasse, ...user }) => user);
};


// Supprimer un utilisateur (administrateur uniquement)
export const supprimerUtilisateur = (id) => {

    // Vérifier les droits de l'administrateur
    if (!estAdmin()) {
        throw new Error("Action réservée aux administrateurs.");
    }

    const users = lire(KEYS.USERS);
    const session = getSession();

    // Empêcher la suppression de son propre compte
    if (session.id === id) {
        throw new Error("Vous ne pouvez pas supprimer votre propre compte.");
    }

    // Rechercher l'utilisateur
    const utilisateur = users.find((user) => user.id === id);

    if (!utilisateur) {
        throw new Error("Utilisateur introuvable.");
    }

    // Empêcher la suppression du dernier administrateur
    if (utilisateur.role === "admin") {

        const nombreAdmins = users.filter(
            (user) => user.role === "admin"
        ).length;

        if (nombreAdmins <= 1) {
            throw new Error("Impossible de supprimer le dernier administrateur.");
        }
    }

    // Supprimer l'utilisateur
    const nouveauxUsers = users.filter(
        (user) => user.id !== id
    );

    // Enregistrer la nouvelle liste
    ecrire(KEYS.USERS, nouveauxUsers);
};

// Permet à un utilisateur de supprimer son propre compte
export const supprimerMonCompte = (motDePasse) => {

    const session = getSession();

    // Vérifier que l'utilisateur est connecté
    if (!session) {
        throw new Error("Vous devez être connecté.");
    }

    const users = lire(KEYS.USERS);

    // Retrouver le compte de l'utilisateur connecté
    const utilisateur = users.find(
        (user) => user.id === session.id
    );

    if (!utilisateur) {
        throw new Error("Compte utilisateur introuvable.");
    }

    // Vérifier le mot de passe avant la suppression
    if (utilisateur.motDePasse !== motDePasse) {
        throw new Error("Mot de passe incorrect.");
    }

    // Empêcher la suppression du dernier administrateur
    if (utilisateur.role === "admin") {

        const nombreAdmins = users.filter(
            (user) => user.role === "admin"
        ).length;

        if (nombreAdmins <= 1) {
            throw new Error("Impossible de supprimer le dernier administrateur.");
        }
    }

    // Supprimer uniquement le compte connecté
    const nouveauxUsers = users.filter(
        (user) => user.id !== session.id
    );

    ecrire(KEYS.USERS, nouveauxUsers);

    // Supprimer également sa session
    supprimer(KEYS.SESSION);
};