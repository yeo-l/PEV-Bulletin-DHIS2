Changelog - Module Bulletin PEV DHIS2

Toutes les modifications notables de ce projet seront documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère au [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

[Non publié]

Prévu
- Notifications automatiques par email/SMS
- Intégration WhatsApp Business API
- Analyses prédictives avec Machine Learning
- Support multi-langues (EN, ES, PT)
- Application mobile companion

[1.0.0] - 2024-07-15

Ajouté
- 🎉 Version initiale du module Bulletin PEV
- ⚙️ Configuration des bulletins avec interface intuitive
- 📊 Génération automatique de bulletins hebdomadaires/mensuels
- 📈 Visualisations avancées (graphiques, cartes, tableaux)
- 📄 Export multi-format (PDF, Word, PowerPoint)
- 🤖 Assistant IA pour l'aide contextuelle
- 📚 Historique complet des bulletins générés
- 🔧 Intégration DHIS2 native avec l'interface utilisateur

Surveillance des Maladies
- Poliomyélite - Surveillance PFA (Paralysie Flasque Aiguë)
- Rougeole - Cas suspects et confirmés
- Fièvre Jaune - Surveillance active et passive
- Tétanos Néonatal - Cas maternels et néonatals

Fonctionnalités Techniques
- Interface responsive avec Tailwind CSS
- Hooks React personnalisés pour la gestion d'état
- Service DHIS2 avec cache intelligent
- Validation robuste des données
- Gestion centralisée des erreurs
- Tests unitaires complets

Sécurité et Permissions
- Authentification DHIS2 intégrée
- Système de rôles granulaire
- Autorités spécifiques au module
- Logs d'audit automatiques

Documentation
- Guide d'installation détaillé
- Documentation API complète
- Exemples d'utilisation
- Scripts de déploiement automatisés

Détails Techniques

Architecture
```
src/
├── components/          Composants React
│   ├── MainApp.jsx     Application principale
│   ├── BulletinConfig/ Configuration
│   ├── BulletinGenerator/ Génération
│   ├── AIAssistant/    Assistant IA
│   └── common/         Composants réutilisables
├── services/           Services API
├── hooks/              Hooks personnalisés
├── utils/              Utilitaires
└── styles/            Styles globaux
```

Indicateurs Surveillés
- Poliomyélite
  - Taux de notification PFA (≥1/100 000 enfants <15 ans)
  - Pourcentage de cas avec 2 échantillons de selles
  - Délai entre paralysie et notification (<24h)

- Rougeole
  - Taux d'incidence par 100 000 habitants
  - Couverture vaccinale RR1/RR2 (≥95%)
  - Délai d'investigation des cas (<24h)

- Fièvre Jaune
  - Cas suspects par région
  - Taux de confirmation biologique
  - Couverture vaccinale préventive (≥80%)

- Tétanos Néonatal
  - Taux pour 1000 naissances vivantes (<1)
  - Couverture VAT2+ femmes enceintes (≥80%)
  - Proportion d'accouchements assistés (≥90%)

Seuils d'Alerte Configurés
| Maladie | Seuil d'Alerte | Action Recommandée |
|---------|----------------|-------------------|
| Polio | 1 cas PFA + virus sauvage | Notification immédiate POLIO |
| Rougeole | 1 cas confirmé | Investigation 24h |
| Fièvre Jaune | 1 cas suspect | Investigation 48h |
| TNN | >1 cas/1000 naissances | Riposte district |

Technologies Utilisées
- Frontend: Next.js 14, React 18, TypeScript
- UI Framework: DHIS2 UI Library, Tailwind CSS
- Graphiques: Recharts, D3.js
- Cartes: Leaflet, React-Leaflet
- Export: jsPDF, docx.js, PptxGenJS
- IA: OpenAI API (optionnel)
- Tests: Jest, React Testing Library

Performance
- Temps de génération bulletin: <30 secondes
- Export PDF: <15 secondes
- Interface responsive: <2 secondes de chargement
- Support jusqu'à 1000 cas par bulletin

Compatibilité
- DHIS2: Version 2.38 ou supérieure
- Navigateurs: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- Résolution: Support mobile et desktop
- Langues: Français (par défaut)

Correctifs de Sécurité
- Validation stricte des entrées utilisateur
- Échappement des données dans les exports
- Protection contre l'injection de code
- Gestion sécurisée des tokens d'API

Améliorations
- Interface utilisateur intuitive et moderne
- Temps de réponse optimisés
- Messages d'erreur informatifs
- Tooltips et aide contextuelle

[0.9.0-beta] - 2024-07-01

Ajouté
- Version bêta pour tests internes
- Configuration de base des bulletins
- Export PDF simple
- Interface de démonstration

Modifié
- Architecture des composants React
- Structure des services API

Corrigé
- Problèmes de performance lors du chargement
- Erreurs de validation des données

[0.8.0-alpha] - 2024-06-15

Ajouté
- Prototype initial du module
- Intégration DHIS2 de base
- Configuration des programmes PEV

Note de développement
Les versions alpha et bêta étaient destinées aux tests internes uniquement.

---

🔄 Types de Modifications

Ce changelog utilise les catégories suivantes :

- Ajouté : pour les nouvelles fonctionnalités
- Modifié : pour les changements dans les fonctionnalités existantes
- Déprécié : pour les fonctionnalités qui seront supprimées
- Supprimé : pour les fonctionnalités supprimées
- Corrigé : pour les corrections de bugs
- Sécurité : pour les correctifs de sécurité

📋 Conventions de Versioning

Le projet suit le [Semantic Versioning](https://semver.org/) :

- MAJOR (X.0.0) : Modifications incompatibles avec l'API
- MINOR (x.Y.0) : Nouvelles fonctionnalités rétrocompatibles
- PATCH (x.y.Z) : Corrections de bugs rétrocompatibles

Exemples
- `1.0.0` → `1.0.1` : Correction de bug
- `1.0.0` → `1.1.0` : Nouvelle fonctionnalité
- `1.0.0` → `2.0.0` : Changement majeur

🚀 Roadmap

Version 1.1.0 (Q4 2024)
- [ ] Tableaux de bord interactifs avancés
- [ ] Notifications automatiques email/SMS
- [ ] API REST externe pour intégrations
- [ ] Support multilingue (EN, ES)
- [ ] Amélioration de l'assistant IA

Version 1.2.0 (Q1 2025)
- [ ] Analyses prédictives avec ML
- [ ] Application mobile native
- [ ] Intégration WhatsApp Business
- [ ] Rapports personnalisables
- [ ] Mode hors-ligne complet

Version 2.0.0 (Q2 2025)
- [ ] Architecture microservices
- [ ] Support multi-tenant
- [ ] API GraphQL
- [ ] Interface redesignée
- [ ] Intégration IoT pour données temps réel

🐛 Problèmes Connus

Version 1.0.0
- Export PowerPoint peut être lent avec beaucoup de graphiques
- Assistant IA nécessite une connexion internet
- Cartes nécessitent des coordonnées GPS configurées

Solutions de Contournement
- Utilisez l'export PDF pour de gros bulletins
- Pré-configurez les coordonnées des unités organisationnelles
- L'assistant IA fonctionne avec des réponses prédéfinies sans OpenAI

📞 Support et Feedback

Pour signaler un bug ou demander une fonctionnalité :

1. Issues GitHub : [Créer une issue](https://github.com/org/pev-bulletin-dhis2/issues)
2. Email Support : support@ministere-sante.org
3. Documentation : Consultez le [README.md](./README.md)

Templates d'Issues

Bug Report :
```
Description : Description claire du problème
Étapes pour reproduire : 1. ... 2. ... 3. ...
Comportement attendu : Ce qui devrait se passer
Comportement actuel : Ce qui se passe actuellement
Environnement : 
- DHIS2 version: 
- Navigateur: 
- OS: 
```

Feature Request :
```
Fonctionnalité demandée : Description claire
Problème résolu : Quel problème cela résoudrait
Solution proposée : Comment vous l'imaginez
Alternatives : Autres solutions envisagées
```

🎯 Métriques de Qualité

Version 1.0.0
- Couverture de tests : 85%
- Performance Lighthouse : 90+
- Accessibilité : WCAG 2.1 AA
- Documentation : 100% des APIs documentées

Objectifs
- Maintenir >80% de couverture de tests
- Score Lighthouse >85
- Temps de chargement <3 secondes
- 0 vulnérabilité de sécurité critique

---

Note : Ce changelog est maintenu manuellement. Pour les détails techniques complets, consultez les [commits Git](https://github.com/org/pev-bulletin-dhis2/commits/main).