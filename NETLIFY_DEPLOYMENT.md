# 🚀 Guide de Déploiement Netlify

## Pré-requis

- Compte Netlify connecté au repository GitHub/GitLab
- Variables d'environnement configurées dans Netlify
- Base de données Neon configurée

## 1. Configuration des Variables d'Environnement

Dans le dashboard Netlify, accédez à **Site settings → Build & deploy → Environment** et ajoutez les variables suivantes :

### Variables Requises

```
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
VITE_STACK_PROJECT_ID=your_project_id
VITE_STACK_PUBLISHABLE_CLIENT_KEY=your_public_key
STACK_SECRET_SERVER_KEY=your_secret_key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE=your_service_role_key
SUPABASE_ANON_KEY=your_anon_key
```

### Variables Optionnelles (si vous utilisez Twilio)

```
TWILIO_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_FROM=+1234567890
TWILIO_TO=+0987654321
```

### Variables de Configuration

```
PORT=3000
NODE_ENV=production
PING_MESSAGE=pong
```

## 2. Configuration Build

Le fichier `netlify.toml` est déjà configuré avec :

- **Build command**: `npm run build`
- **Functions directory**: `netlify/functions`
- **Publish directory**: `dist/spa`

L'application effectuera les opérations suivantes pendant le build :
1. Build du client React (Vite) → `dist/spa`
2. Build du serveur Express → `dist/server`
3. Compilation de la fonction API Netlify

## 3. Vérifications Avant Déploiement

### Checklist de Production

- [ ] Toutes les variables d'environnement sont définies dans Netlify
- [ ] Base de données Neon est accessible
- [ ] Supabase est accessible (ou remplacé par Neon)
- [ ] Les secrets ne sont pas hardcodés dans le code
- [ ] Le fichier `.env` contient uniquement des données locales
- [ ] Le fichier `.env.example` est à jour
- [ ] `npm run build` fonctionne localement
- [ ] `npm test` passe tous les tests
- [ ] Pas de console.log() ou debugger en production

### Validation Locale

```bash
# Build pour production
npm run build

# Tester les fonctions Netlify localement
netlify dev

# Accédez à http://localhost:8888 pour tester l'app complète
```

## 4. Structure de Déploiement

```
netlify/
  functions/
    api.ts          ← Fonction Netlify qui wrapper Express
    
dist/
  spa/              ← Application client React (fichiers statiques)
  server/           ← Serveur Express compilé (utilisé par api.ts)
```

## 5. Routes et API

### Routes Frontend
- `/` - Page d'accueil
- `/categories` - Sélection des catégories
- `/se-connecter` - Connexion
- `/inscription` - Création de compte
- Autres routes gérées par React Router

### Routes API (via Netlify Functions)
- `GET /api/ping` - Test de connexion
- `POST /api/register` - Enregistrement utilisateur
- `POST /api/login` - Connexion utilisateur
- `GET /api/user` - Récupérer infos utilisateur
- `PATCH /api/user` - Mettre à jour profil
- `POST /api/idees` - Soumettre une idée (Twilio)
- `GET /api/score` - Récupérer score
- `GET /api/debug/supabase` - Debug Supabase

## 6. Redirection API

Le fichier `netlify.toml` configure une redirection :
```
/api/* → /.netlify/functions/api/*
```

Toutes les requêtes API sont automatiquement redirigées vers la fonction Netlify.

## 7. Cache et Performance

Les en-têtes de cache sont configurés pour :
- **Assets (JS/CSS)**: Cache immuable pendant 1 an
- **HTML (index.html)**: Pas de cache (refresh à chaque visite)
- **API**: Pas de cache (évalué au runtime)

## 8. En-têtes de Sécurité

Les en-têtes suivants sont automatiquement ajoutés :
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`

## 9. Dépannage

### Erreur: "Body has already been read"
- ✅ **Fixé** dans les routes API (server/routes/*.ts)
- Les réponses sont maintenant buffées avant réutilisation

### Erreur: "Environment variable not found"
- Vérifiez que les variables sont définies dans Netlify Dashboard
- Les variables VITE_* doivent être préfixées pour le client
- Relancez le build après ajout de variables

### Erreur: "Function timed out"
- Vérifiez la connexion à la base de données
- Augmentez le timeout dans Netlify (par défaut 10s pour les fonctions gratuits)
- Considérez un plan payant pour les timeouts plus longs

### Logs de la Fonction
- Accédez à **Netlify Dashboard → Functions** pour voir les logs en temps réel
- Utilisez `console.log()` pour déboguer les fonctions

## 10. Déploiement

### Déploiement Manuel
```bash
# Installer Netlify CLI
npm install -g netlify-cli

# Se connecter à Netlify
netlify login

# Déployer
netlify deploy --prod
```

### Déploiement Automatique
- Poussez votre code sur la branche main
- Netlify détectera automatiquement les changements
- Le build et le déploiement se feront automatiquement

## 11. Monitoring et Analytique

- **Netlify Analytics**: Activez dans Netlify Dashboard pour voir les stats
- **Sentry** (recommandé): Intégrez pour le monitoring des erreurs en production
- **Logs**: Consultez les logs via Netlify Dashboard → Functions

## 12. Problèmes Communs

| Problème | Solution |
|----------|----------|
| Build échoue | Vérifiez les logs, assurez-vous que `npm run build` fonctionne localement |
| API 404 | Vérifiez que les routes commencent par `/api/` |
| CORS erreur | Assurez-vous que CORS est activé dans server/index.ts |
| BD inaccessible | Vérifiez DATABASE_URL et la whitelist IP de Neon |
| Variables undefined | Redeployez après avoir ajouté les variables d'environnement |

---

**Après le déploiement:**
1. Testez toutes les routes API
2. Vérifiez que l'authentification fonctionne
3. Testez les soumissions de formulaire
4. Consultez les logs pour les erreurs
5. Surveillez les performances
