# Ameren Power Smart Pricing

Prix horaires de l'électricité en temps réel d'Ameren Illinois (Power Smart Pricing).

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Ameren Power Smart Pricing** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**. Aucun compte ni clé d'API : l'intégration lit les prix publics d'Ameren Illinois (États-Unis uniquement).

- **Seuil de prix bas / élevé** ($/kWh) : sous le seuil bas le niveau est _bas_, à partir du seuil élevé il est _élevé_, entre les deux _normal_ (0,04 et 0,12 par défaut).
- **Intervalle de rafraîchissement** : fréquence de lecture des prix (300 s par défaut).
- Bouton **Tester la connexion** : lit les prix tout de suite.

## Utilisation

Ajoutez l'appareil **Ameren Power Smart Pricing** depuis l'onglet Découverte. Il a quatre capteurs en $/kWh : prix actuel, prix de l'heure suivante, moyenne et maximum du jour. Les prix sont horaires, en heure du Centre, et ce sont les prix de l'énergie **sans les frais de livraison**. Ameren publie les prix du lendemain dans l'après-midi : vers 23 h le prix de l'heure suivante peut manquer, et une heure sans prix est ignorée (jamais publiée à 0).

## Scènes et tableaux de bord

- **Déclencheur « Niveau de prix modifié »** : se déclenche quand le niveau passe entre bas, normal et élevé (pas à la première lecture). Filtre sur le nouveau niveau ; variables : `level`, `price`, `next_price`.
- **Action « Actualiser les prix »** : lit les prix tout de suite ; sorties : `current_price`, `next_price`, `level`.
- **Widget « Prix de l'électricité »** : prix actuel et de l'heure suivante, niveau, moyenne et maximum du jour, avec un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-ameren-power-smart-pricing/issues).
