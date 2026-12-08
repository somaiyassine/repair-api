# Repair API

**Réalisé par :** Yassine Somai & Ghaith Bejaoui
**Classe :** 1ère M-ISIDS · DS2 Mini-Projet, Dev. Backend 

API REST pour une société de réparation et de reconditionnement d'appareils électroniques.

- Les **managers (ADMIN)** gèrent le stock de pièces et les comptes utilisateurs.
- Les **techniciens (TECH)** enregistrent les appareils, effectuent les réparations et en mettent à jour le statut.

| Module | Développé par |
|---|---|
| 1. Authentification & Utilisateurs | Yassine Somai |
| 2. Gestion du stock (Parts) | Yassine Somai |
| 3. Gestion des appareils (Devices) | Ghaith Bejaoui |
| 4. L'atelier (Interventions) | Ghaith Bejaoui |

---

## Stack technique

- **NestJS 12** + TypeScript (ESM)
- **MySQL / MariaDB** + TypeORM
- **JWT** (Passport) pour l'authentification, **Bcrypt** pour le hachage des mots de passe
- **Guards** (`JwtAuthGuard`, `RolesGuard`) pour l'autorisation par rôle
- **DTOs** validés avec `class-validator` (`ValidationPipe` global)

---

## Installation

Pré-requis : Node.js 20+ et un serveur MySQL ou MariaDB (ex. XAMPP).

```bash
git clone https://github.com/somaiyassine/repair-api.git
cd repair-api
npm install
cp .env.example .env
```

Remplir `.env` :

| Variable | Rôle |
|---|---|
| `PORT` | Port de l'API (défaut `3000`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | Connexion MySQL |
| `JWT_SECRET` | Clé de signature des tokens (longue chaîne aléatoire) |
| `JWT_EXPIRES_IN` | Durée de validité du token (ex. `1d`) |
| `ADMIN_EMAIL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Premier compte administrateur créé par le seed |

Générer un `JWT_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Créer la base de données :

```sql
CREATE DATABASE repair_api;
```

Créer le premier administrateur, puis lancer l'API :

```bash
npm run seed         # crée l'ADMIN défini dans .env (admin@repair.com / admin123 par défaut)
npm run start:dev    # http://localhost:3000
```

Les tables sont créées automatiquement au démarrage (`synchronize: true`, mode développement).

> **Pourquoi un seed ?** Seul un ADMIN peut créer un autre ADMIN. Le premier administrateur est donc créé par le script `npm run seed`.

### Autres commandes

```bash
npm run build        # compilation
npm run lint         # analyse statique
npm test             # tests unitaires
npm run start:prod   # lancer la version compilée
```

---

## Modèle de données

```
User 1 ──── N Intervention N ──── 1 Device
                   │
                   N
                   │
                SparePart   (Many-to-Many, table intervention_spare_parts)
```

| Entité | Champs |
|---|---|
| **User** | `id`, `email` (unique), `password` (hash bcrypt, jamais renvoyé), `username`, `role` : `ADMIN` \| `TECH` (défaut `TECH`) |
| **SparePart** | `id`, `name`, `stock`, `price` |
| **Device** | `id`, `serialNumber` (unique), `brand`, `model`, `status` : `PENDING` \| `REPAIRING` \| `READY`, `grade` : `A` \| `B` \| `C` \| `NONE` (défaut) |
| **Intervention** | `id`, `date` (auto), `description`, `device`, `technician` (User), `spareParts` (SparePart[]) |

Grades : **A** = état comme neuf · **B** = très bon état · **C** = état correct · **NONE** = pas d'état.

---

## Authentification

1. `POST /auth/login` renvoie `{ "access_token": "..." }`.
2. Le token contient l'ID et le rôle de l'utilisateur : `{ "sub": 1, "role": "TECH" }`.
3. Envoyer le token sur chaque route protégée :

```
Authorization: Bearer <access_token>
```

Codes d'erreur : **401** si le token est absent ou invalide, **403** si le rôle n'est pas autorisé.

---

## Endpoints

Accès : 🌐 public · 🔑 tout utilisateur connecté · 👑 ADMIN · 🔧 TECH

### Module 1 : Auth & Users

| Méthode | Route | Accès | Body | Réponses |
|---|---|---|---|---|
| POST | `/auth/register` | 🌐 | `{ email, username, password, role? }` | 201 · 400 · 409 (email déjà utilisé) |
| POST | `/auth/login` | 🌐 | `{ email, password }` | 200 `{ access_token }` · 401 |
| GET | `/users/profile` | 👑 | — | 200 utilisateur connecté · 401 · 403 |
| GET | `/users` | 👑 | — | 200 liste des comptes |

Pour `/auth/register`, le rôle par défaut est `TECH`. Créer un compte avec `"role": "ADMIN"` exige un token ADMIN, sinon **403**.

### Module 2 : Parts (stock)

| Méthode | Route | Accès | Body | Réponses |
|---|---|---|---|---|
| GET | `/parts` | 🔑 | — | 200 |
| GET | `/parts/:id` | 🔑 | — | 200 · 404 |
| POST | `/parts` | 👑 | `{ name, stock, price }` | 201 · 400 · 403 · 409 (nom existant) |
| PATCH | `/parts/:id` | 👑 | `{ name?, stock?, price? }` | 200 · 403 · 404 |
| DELETE | `/parts/:id` | 👑 | — | 200 · 403 · 404 |

### Module 3 : Devices

| Méthode | Route | Accès | Body | Réponses |
|---|---|---|---|---|
| POST | `/devices` | 🔑 | `{ serialNumber, brand, model, grade? }` | 201 (status `PENDING`) · 409 (serialNumber existant) |
| GET | `/devices` | 🔑 | filtre optionnel `?status=REPAIRING` | 200 |
| GET | `/devices/:id` | 🔑 | — | 200 · 404 |
| PATCH | `/devices/:id` | 🔑 | `{ status?, grade?, brand?, model? }` | 200 · 404 |
| DELETE | `/devices/:id` | 👑 | — | 200 · 403 · 404 |

### Module 4 : Interventions

| Méthode | Route | Accès | Body | Réponses |
|---|---|---|---|---|
| POST | `/interventions` | 🔧 | `{ deviceId, description, parts: [{ partId, quantity }] }` | 201 · 400 · 403 (ADMIN) · 404 |
| GET | `/interventions` | 🔑 | — | 200 (avec device, technicien, pièces) |
| GET | `/interventions/:id` | 🔑 | — | 200 · 404 |

`POST /interventions` effectue, **dans une seule transaction** :
1. le technicien connecté (lu dans le JWT) est assigné comme auteur ;
2. le stock de chaque pièce est vérifié puis décrémenté. En cas de stock insuffisant, l'API renvoie **400** et rien n'est modifié (rollback) ;
3. le statut de l'appareil passe à `REPAIRING`.

Chaque `partId` ne doit apparaître qu'une fois dans `parts` : utiliser `quantity` pour en prendre plusieurs.

---

## Scénario de validation

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Créer un compte technicien (`POST /auth/register`) | 201, rôle `TECH` |
| 2 | Se connecter en technicien | token TECH |
| 3 | Créer la pièce « Écran OLED » avec le token TECH | **403 Forbidden** |
| 4 | Se connecter en ADMIN | token ADMIN |
| 5 | Créer « Écran OLED », stock 10 | 201 |
| 6 | Le technicien enregistre un iPhone cassé | 201, statut `PENDING` |
| 7 | Le technicien crée une intervention sur l'iPhone avec 1 « Écran OLED » | 201, signée par le technicien |
| 8 | Consulter l'iPhone | statut **`REPAIRING`** |
| 9 | L'admin consulte le stock | Écran OLED : **9** |

### Test automatique du scénario

Ce scénario est automatisé dans [test/scenario.e2e-spec.ts](test/scenario.e2e-spec.ts). Le test vérifie aussi deux règles de `POST /interventions` :
- un stock insuffisant renvoie **400**, et le stock reste inchangé (rollback) ;
- un manager ne peut pas créer d'intervention (**403**).

Le test s'exécute contre la vraie base MySQL : la base doit être démarrée et `.env` rempli.

```bash
npm run test:e2e
```

Le test crée ses propres comptes et données (préfixés `scenario-` / `SCENARIO`) et les supprime à la fin. Les autres données de la base ne sont pas modifiées.
