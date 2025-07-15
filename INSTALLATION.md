# Guide d'Installation - Module Bulletin PEV DHIS2

Ce guide vous accompagne pas à pas dans l'installation et la configuration du module Bulletin PEV pour DHIS2.

📋 Prérequis

 Système DHIS2
- Version DHIS2 : 2.41 ou supérieure
- Accès : Administrateur système ou App Manager
- Navigateur : Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

 Programmes PEV Configurés
Avant l'installation, assurez-vous que les programmes suivants sont configurés dans DHIS2 :

- Programme Poliomyélite (surveillance PFA)
- Programme Rougeole (cas suspects/confirmés)
- Programme Fièvre Jaune (surveillance active)
- Programme Tétanos Néonatal (TNN)

 Données Métier
- Unités organisationnelles configurées
- Indicateurs PEV définis
- Éléments de données des programmes
- Groupes d'utilisateurs et rôles

🚀 Installation Rapide

 Étape 1 : Téléchargement

1. Téléchargez le package depuis le repository
2. Ou clonez le projet :
```bash
git clone https://github.com/votre-org/pev-bulletin-dhis2.git
cd pev-bulletin-dhis2
```

 Étape 2 : Build du Module

```bash
# Installation des dépendances
npm install

# Configuration de l'environnement
cp .env.example .env.local
# Modifier .env.local avec vos paramètres

# Build pour DHIS2
npm run build
```

 Étape 3 : Packaging

```bash
# Créer le package d'installation
cd out/
zip -r bulletin-pev-v1.0.0.zip .
```

 Étape 4 : Installation dans DHIS2

1. Connectez-vous à DHIS2 en tant qu'administrateur
2. Allez dans Apps → App Management
3. Cliquez sur Installer une app
4. Sélectionnez le fichier `bulletin-pev-v1.0.0.zip`
5. Cliquez sur Installer

 Étape 5 : Vérification

1. L'application apparaît dans le menu Apps
2. Cliquez sur Bulletin PEV pour l'ouvrir
3. Vérifiez que l'interface se charge correctement

⚙️ Configuration Détaillée

 Configuration des Variables d'Environnement

Éditez le fichier `.env.local` :

```env
# Configuration DHIS2 de base
DHIS2_BASE_URL=https://votre-dhis2.org
DHIS2_API_VERSION=38

# IDs des programmes (à récupérer depuis DHIS2)
POLIO_PROGRAM_ID=ABC123DEF456
MEASLES_PROGRAM_ID=GHI789JKL012
YELLOW_FEVER_PROGRAM_ID=MNO345PQR678
TETANUS_PROGRAM_ID=STU901VWX234

# Configuration IA (optionnel)
OPENAI_API_KEY=sk-votre_cle_openai
```

 Récupération des IDs des Programmes

Pour obtenir les IDs des programmes dans DHIS2 :

1. Via l'interface :
   - Allez dans Maintenance → Programme
   - Cliquez sur un programme PEV
   - L'ID est visible dans l'URL : `/dhis-web-maintenance/#/edit/programSection/program/[ID]`

2. Via l'API :
```bash
curl "https://votre-dhis2.org/api/programs.json?fields=id,name&filter=name:ilike:polio"
```

3. Via la console développeur :
```javascript
// Dans la console du navigateur sur DHIS2
fetch('/api/programs.json?fields=id,name&paging=false')
  .then(r => r.json())
  .then(d => console.table(d.programs))
```

 Configuration des Éléments de Données

Identifiez et configurez les IDs des éléments de données :

```env
# Éléments communs
AGE_DATA_ELEMENT=AGE001
ONSET_DATE_DATA_ELEMENT=ONSET001
CASE_STATUS_DATA_ELEMENT=STATUS001

# Spécifiques à chaque maladie
# Voir .env.example pour la liste complète
```

🔧 Configuration Post-Installation

 1. Première Connexion

1. Ouvrez l'application Bulletin PEV
2. Allez dans Paramétrage
3. L'assistant de configuration se lance automatiquement

 2. Configuration de Base

Informations Générales :
- Nom du bulletin : `Bulletin Hebdomadaire PEV`
- Fréquence : `Hebdomadaire`
- Modèle : `Standard`

Sélection des Maladies :
- ✅ Poliomyélite
- ✅ Rougeole
- ✅ Fièvre Jaune
- ✅ Tétanos Néonatal

Unités Organisationnelles :
- Sélectionnez les régions/districts à inclure
- Recommandé : Niveau national + régions

 3. Configuration des Indicateurs

Indicateurs Recommandés :

Pour la Poliomyélite :
- Taux de notification PFA
- Pourcentage de cas avec 2 échantillons
- Délai notification-investigation

Pour la Rougeole :
- Couverture vaccinale RR1
- Couverture vaccinale RR2
- Taux d'incidence

Pour la Fièvre Jaune :
- Couverture vaccinale préventive
- Taux de notification
- Délai investigation

Pour le Tétanos Néonatal :
- Couverture VAT2+
- Taux pour 1000 naissances
- Pourcentage accouchements assistés

 4. Configuration des Favoris

Sélectionnez les graphiques et tableaux existants :
- Graphiques d'évolution temporelle
- Cartes de distribution géographique
- Tableaux de synthèse par région

🔐 Configuration des Droits d'Accès

 Création des Rôles Utilisateur

1. Allez dans Utilisateurs → Rôle utilisateur
2. Créez les rôles suivants :

Administrateur PEV :
```
Autorités :
- M_dhis-web-bulletin-pev
- F_BULLETIN_CONFIG
- F_BULLETIN_GENERATE
- F_BULLETIN_VIEW
- F_BULLETIN_DELETE
```

Gestionnaire PEV :
```
Autorités :
- M_dhis-web-bulletin-pev
- F_BULLETIN_GENERATE
- F_BULLETIN_VIEW
```

Consultant PEV :
```
Autorités :
- M_dhis-web-bulletin-pev
- F_BULLETIN_VIEW
```

 Attribution des Rôles

1. Allez dans Utilisateurs → Utilisateur
2. Éditez les utilisateurs concernés
3. Ajoutez les rôles appropriés dans Rôles utilisateur

🧪 Tests de Validation

 Test 1 : Configuration

1. Ouvrez Paramétrage
2. Configurez un bulletin test
3. Sauvegardez la configuration
4. ✅ Vérifiez que la sauvegarde s'effectue sans erreur

 Test 2 : Génération

1. Allez dans Générer Bulletin
2. Sélectionnez la semaine courante
3. Cliquez sur Générer Bulletin
4. ✅ Vérifiez que les données s'affichent

 Test 3 : Export

1. Dans l'aperçu du bulletin
2. Testez l'export PDF
3. Testez l'export Word
4. ✅ Vérifiez que les fichiers se téléchargent

 Test 4 : Assistant IA

1. Ouvrez l'Assistant IA
2. Posez une question : "Analyser tendances polio"
3. ✅ Vérifiez que l'assistant répond

 Test 5 : Historique

1. Générez plusieurs bulletins
2. Allez dans Historique
3. ✅ Vérifiez que la liste s'affiche
4. Testez la consultation d'un bulletin

🚨 Dépannage

 Problème : L'application ne se charge pas

Symptômes : Page blanche ou erreur 404

Solutions :
1. Vérifiez que l'installation s'est bien déroulée
2. Contrôlez les permissions utilisateur
3. Vérifiez la console navigateur (F12)

```bash
# Vérification des logs DHIS2
tail -f dhis2/logs/dhis.log | grep bulletin-pev
```

 Problème : Erreur de connexion API

Symptômes : "Erreur de connexion réseau"

Solutions :
1. Vérifiez `DHIS2_BASE_URL` dans la configuration
2. Contrôlez la connectivité réseau
3. Vérifiez les permissions API

```javascript
// Test API depuis la console navigateur
fetch('/api/me')
  .then(r => r.json())
  .then(d => console.log('User:', d))
```

 Problème : Données manquantes

Symptômes : Graphiques vides, "Aucune donnée"

Solutions :
1. Vérifiez que les programmes PEV contiennent des données
2. Contrôlez les IDs des programmes dans `.env`
3. Vérifiez les permissions sur les unités organisationnelles

```sql
-- Vérification des données en base (PostgreSQL)
SELECT COUNT(*) FROM trackedentityinstance 
WHERE programid IN ('POLIO_ID', 'MEASLES_ID');
```

 Problème : Export qui échoue

Symptômes : Erreur lors du téléchargement

Solutions :
1. Vérifiez les permissions de téléchargement du navigateur
2. Contrôlez l'espace disque disponible
3. Testez avec un bulletin plus petit

 Problème : Assistant IA non fonctionnel

Symptômes : Pas de réponse de l'IA

Solutions :
1. Vérifiez `OPENAI_API_KEY` (optionnel)
2. L'assistant fonctionne avec des réponses prédéfinies
3. Contrôlez la connexion internet

📊 Monitoring et Maintenance

 Logs de l'Application

Les logs sont disponibles via la console navigateur :

```javascript
// Activer les logs détaillés
localStorage.setItem('bulletin-pev-debug', 'true')
```

 Sauvegarde des Configurations

```bash
# Export de la configuration
curl "https://votre-dhis2.org/api/dataStore/bulletinPEV/config" \
  -H "Authorization: Basic $(echo -n 'user:pass' | base64)" \
  > config-backup.json
```

 Mise à Jour du Module

1. Téléchargez la nouvelle version
2. Sauvegardez la configuration actuelle
3. Désinstallez l'ancienne version
4. Installez la nouvelle version
5. Restaurez la configuration

📞 Support

 Documentation

- README.md : Vue d'ensemble du projet
- API.md : Documentation API
- CHANGELOG.md : Historique des versions

 Contact

- Email : support@votre-org.org
- Issues : https://github.com/votre-org/pev-bulletin-dhis2/issues
- Wiki : https://github.com/votre-org/pev-bulletin-dhis2/wiki

 Formation

Des sessions de formation sont disponibles :
- Formation administrateurs (2h)
- Formation utilisateurs (1h)
- Support technique avancé (4h)

---

✅ Installation terminée avec succès !

Votre module Bulletin PEV est maintenant opérationnel. Consultez le README.md pour les instructions d'utilisation détaillées.