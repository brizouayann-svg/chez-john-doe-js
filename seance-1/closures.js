// Séance 1 – Atelier 3 : closures. Complétez les fonctions, puis lancez :
//   node seance-1/closures.js

import { plats } from "../donnees/menu.js";
import { verifier, bilan } from "../outils/verifier.js";

// Étape 1 : Le générateur de numéros
function creerGenerateurDeNumeros(depart) {
  let numero = depart;
  return () => {
    numero += 1;
    return numero;
  };
}
// Réponse question 1 : Non, le premier générateur n'est pas modifié quand on appelle le second (qui part de 500), car chaque appel à creerGenerateurDeNumeros crée sa propre closure indépendante avec sa propre variable "numero".

// Étape 2 : La fabrique de remises
function creerRemise(pourcentage) {
  return (prix) => Math.round(prix - (prix * pourcentage) / 100);
}
// Réponse question 2 :
// const remise15 = creerRemise(15);
// const prixRemises = plats.map((p) => remise15(p.prix));

// Étape 3 : Le panier aux données privées
function creerPanier() {
  const lignes = [];

  return {
    ajouter(platId, quantite) {
      const existant = lignes.find((l) => l.platId === platId);
      if (existant) {
        existant.quantite += quantite;
      } else {
        lignes.push({ platId, quantite });
      }
    },
    retirer(platId) {
      const index = lignes.findIndex((l) => l.platId === platId);
      if (index !== -1) {
        lignes.splice(index, 1);
      }
    },
    total(carte) {
      return lignes.reduce((somme, ligne) => {
        const plat = carte.find((p) => p.id === ligne.platId);
        return plat ? somme + plat.prix * ligne.quantite : somme;
      }, 0);
    },
    contenu() {
      return lignes.map((l) => ({ ...l }));
    },
  };
}
// Réponse question 3 : Le vrai panier n'a pas changé car contenu() renvoie une copie du tableau (et de ses objets), donc .push(...) modifie uniquement la copie et laisse la variable privée "lignes" intacte.

// Étape 4 : Pour aller plus loin - une seule fois
function uneSeuleFois(fonction) {
  let dejaAppelee = false;
  let resultat;

  return (...args) => {
    if (!dejaAppelee) {
      dejaAppelee = true;
      resultat = fonction(...args);
    }
    return resultat;
  };
}

// ---------- Vérifications : ne pas modifier ----------
const essayer = (fn) => {
  try {
    return fn();
  } catch (e) {
    return `Erreur : ${e.message}`;
  }
};

console.log("\nÉtape 1 – générateur");
const numeros = essayer(() => {
  const g1 = creerGenerateurDeNumeros(100);
  const g2 = creerGenerateurDeNumeros(500);
  return [g1(), g1(), g2(), g1()];
});
verifier("deux générateurs indépendants", numeros, [101, 102, 501, 103]);

console.log("\nÉtape 2 – remises");
verifier(
  "remise de 10 % sur 3000",
  essayer(() => creerRemise(10)(3000)),
  2700,
);
verifier(
  "remise de 15 % sur 2500, arrondie",
  essayer(() => creerRemise(15)(2500)),
  2125,
);
verifier(
  "remise de 15 % sur 700, arrondie",
  essayer(() => creerRemise(15)(700)),
  595,
);

console.log("\nÉtape 3 – panier");
const resultatPanier = essayer(() => {
  const panier = creerPanier();
  panier.ajouter("P01", 2);
  panier.ajouter("B01", 1);
  panier.ajouter("P01", 1);
  const apresAjouts = panier.contenu();
  const totalAvant = panier.total(plats);
  panier.contenu().push({ platId: "P03", quantite: 10 }); // tentative de triche
  panier.retirer("B01");
  return {
    apresAjouts,
    totalAvant,
    final: panier.contenu(),
    totalFinal: panier.total(plats),
    prive: panier.lignes,
  };
});
verifier("ajouter regroupe les quantités", resultatPanier.apresAjouts, [
  { platId: "P01", quantite: 3 },
  { platId: "B01", quantite: 1 },
]);
verifier("total : 3 Garba + 1 Bissap", resultatPanier.totalAvant, 3500);
verifier("retirer et protection de la liste", resultatPanier.final, [
  { platId: "P01", quantite: 3 },
]);
verifier("total final", resultatPanier.totalFinal, 3000);
verifier(
  "la liste n'est pas accessible de l'extérieur",
  resultatPanier.prive,
  undefined,
);
verifier(
  "deux paniers indépendants",
  essayer(() => {
    const a = creerPanier();
    const b = creerPanier();
    a.ajouter("P01", 1);
    return b.contenu();
  }),
  [],
);

console.log("\nÉtape 4 – une seule fois");
verifier(
  "la fonction n'est appelée qu'une fois",
  essayer(() => {
    let appels = 0;
    const envoyer = uneSeuleFois((id) => {
      appels++;
      return `commande ${id} envoyée`;
    });
    return [envoyer(7), envoyer(8), appels];
  }),
  ["commande 7 envoyée", "commande 7 envoyée", 1],
);

bilan();
