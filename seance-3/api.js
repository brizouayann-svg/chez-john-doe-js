// Séance 3 – Atelier 3 : appeler le serveur de Chez John Doe.

const API = "http://localhost:3000/api";

// Étape 3 : erreur HTTP
class ErreurHttp extends Error {
  constructor(statut, message, details = []) {
    super(message);
    this.name = "ErreurHttp";
    this.statut = statut;
    this.details = details;
  }
}

// Étape 2 : fetch + vérification de response.ok
async function obtenirJSON(url, options) {
  let reponse;

  try {
    reponse = await fetch(url, options);
  } catch (erreur) {
    throw new Error(
      "Impossible de contacter le serveur. Vérifiez votre connexion.",
    );
  }

  let donnees;

  try {
    donnees = await reponse.json();
  } catch {
    throw new Error(
      "Le serveur a renvoyé une réponse qui n'est pas au format JSON.",
    );
  }

  if (!reponse.ok) {
    throw new ErreurHttp(
      reponse.status,
      donnees.erreur || "Une erreur est survenue",
      donnees.details || [],
    );
  }

  return donnees;
}

// Étape 1 : lire la carte
async function lireCarte() {
  return await obtenirJSON(`${API}/plats`);
}

// Étape 3 : message clair pour chaque erreur
function messagePourUtilisateur(erreur) {
  if (erreur instanceof ErreurHttp) {
    if (erreur.statut === 404) {
      return "L'élément demandé n'existe pas.";
    }

    if (erreur.statut === 400) {
      return "Les informations envoyées sont incorrectes.";
    }

    if (erreur.statut >= 500) {
      return "Le serveur rencontre un problème. Réessayez plus tard.";
    }

    return "La demande n'a pas pu être traitée.";
  }

  return erreur.message || "Une erreur inattendue est survenue.";
}

// Étape 4 : envoyer une commande en POST
async function passerCommande(client, lignes) {
  return await obtenirJSON(`${API}/commandes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client,
      lignes,
    }),
  });
}

// Exécution : ne pas modifier
console.log("\nÉtape 1 – la carte");
try {
  const plats = await lireCarte();
  console.log(
    "  Plats disponibles :",
    plats
      ?.filter((p) => p.disponible)
      .map((p) => p.nom)
      .join(", "),
  );
} catch (erreur) {
  console.log("  ❌", erreur.message);
}

console.log("\nÉtapes 2 et 3 – les erreurs");
for (const url of [
  `${API}/plats/ZZZ`,
  `${API}/erreur`,
  `${API}/pas-du-json`,
  "http://localhost:3999/api/plats",
]) {
  try {
    const donnees = await obtenirJSON(url);
    console.log(`  ${url}\n     → pas d'erreur ?!`, donnees);
  } catch (erreur) {
    console.log(
      `  ${url}\n     → ${erreur.name} : ${erreur.message}\n     → pour l'utilisateur : ${messagePourUtilisateur(erreur)}`,
    );
  }
}

console.log("\nÉtape 4 – les commandes");
try {
  const commande = await passerCommande("Koffi", [
    { platId: "P01", quantite: 2 },
  ]);
  console.log("  ✅ Commande créée :", commande);
} catch (erreur) {
  console.log("  ❌", erreur.message, erreur.details ?? "");
}

try {
  await passerCommande("Koffi", [{ platId: "P04", quantite: 1 }]);
  console.log("  ?! La commande invalide a été acceptée");
} catch (erreur) {
  console.log(`  Commande refusée (statut ${erreur.statut}) :`, erreur.message);
  for (const detail of erreur.details ?? []) {
    console.log("     -", detail);
  }
}
