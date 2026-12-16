# DualSun

Suivez vos panneaux solaires hybrides DualSun (électricité et eau chaude) via le cloud DualSun.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **DualSun** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**, saisissez l'e-mail et le mot de passe de votre compte DualSun, puis utilisez **Tester la connexion**. L'intervalle de rafraîchissement est de 5 minutes par défaut (1 minute minimum). Transport : cloud uniquement, pas d'accès local.

## Appareils

Chaque installation de votre compte devient un appareil dans l'onglet **Découverte**, avec quatre capteurs en lecture seule : puissance électrique (W), énergie électrique du jour (kWh), puissance thermique (W) et température de l'eau (°C). Un capteur que le cloud ne remonte pas reste vide.

## Scènes et tableaux de bord

**Déclencheur** _Connexion de l'installation modifiée_ : se déclenche quand une installation passe en ligne ou hors ligne (filtres : installation et état ; variables : nom de l'installation, nouvel état). **Action** _Actualiser les données DualSun_ : lit le cloud immédiatement (sorties : nombre d'installations, puissance électrique totale). **Widget** _Production solaire_ : puissance et énergie en direct de la première installation, installations en ligne et bouton d'actualisation.

## Limites

DualSun ne publie pas d'API publique documentée : les points d'accès cloud utilisés ici sont une hypothèse à ajuster si besoin (ils sont dans `src/dualsun.js`). Votre mot de passe est stocké par Gladys et jamais journalisé.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-dualsun/issues).
