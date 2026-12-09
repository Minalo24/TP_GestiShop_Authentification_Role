// Personne 2 : inscription, connexion, session, rôles
import { KEYS, lire, ecrire, supprimer } from "./storage.js";
import { nextId } from "../utils/helpers.js";

export const getSession = () => lire(KEYS.SESSION, null);
export const estConnecte = () => getSession() !== null;
export const estAdmin = () => getSession()?.role === "admin";

export const exigerConnexion = () => {
  if (!estConnecte()) throw new Error("Action réservée aux utilisateurs connectés.");
};

export const inscrire = ({ prenom, nom, email, motDePasse, role = "user" }) => {
  const users = lire(KEYS.USERS);
  const emailNormalise = email.trim().toLowerCase();
  if (users.some((u) => u.email === emailNormalise)) {
    throw new Error("Un compte existe déjà avec cet email."); // RG02
  }
  // RG04 + RG05 : rôle admin accordé seulement si un admin est connecté
  const roleFinal = role === "admin" && estAdmin() ? "admin" : "user";
  const utilisateur = {
    id: nextId(users),
    prenom: prenom.trim(),
    nom: nom.trim(),
    email: emailNormalise,
    motDePasse, // en clair : simulation pédagogique uniquement
    role: roleFinal,
    creeLe: new Date().toISOString(),
  };
  ecrire(KEYS.USERS, [...users, utilisateur]);
  return utilisateur;
};

export const connecter = (email, motDePasse) => {
  const emailNormalise = email.trim().toLowerCase();
  const utilisateur = lire(KEYS.USERS).find(
    (u) => u.email === emailNormalise && u.motDePasse === motDePasse
  );
  if (!utilisateur) throw new Error("Email ou mot de passe incorrect.");
  const { motDePasse: _mdp, ...session } = utilisateur; // REST (RG15)
  ecrire(KEYS.SESSION, session);
  return session;
};

export const deconnecter = () => supprimer(KEYS.SESSION);

// Réservé à l'admin ; les mots de passe ne sortent pas du service
export const listerUtilisateurs = () => {
  if (!estAdmin()) throw new Error("Action réservée aux administrateurs.");
  return lire(KEYS.USERS).map(({ motDePasse, ...user }) => user);
};