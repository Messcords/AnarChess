[![CI](https://github.com/Messcords/AnarChess/actions/workflows/ci.yml/badge.svg)](https://github.com/Messcords/AnarChess/actions/workflows/ci.yml)

# AnarChess

AnarChess est un jeu d'échecs en ligne où l'anarchie s'invite sur le plateau.
Le projet réunit une interface Nuxt, une API FastAPI et une base MongoDB.

## Fonctionnalités

- création d'une partie et partage de son identifiant ;
- partie à deux joueurs, avec attribution des blancs et des noirs ;
- synchronisation de l'état du plateau entre les joueurs ;
- déplacements et prises pour toutes les pièces, tour par tour ;
- roque, promotion des pions et réinitialisation de la partie ;
- conservation des parties dans MongoDB.

La mise en échec, l'échec et mat et la prise en passant ne sont pas encore pris
en charge.

## Structure du projet

| Dossier | Contenu | Outils |
|---------|---------|--------|
| [endpoints/](endpoints/) | API REST et accès à MongoDB | Python 3.14+, FastAPI, PyMongo, [uv](https://docs.astral.sh/uv/) |
| [screens/](screens/) | Interface web | Nuxt 4, Vue 3, TypeScript, [pnpm](https://pnpm.io/) |
| [docs/](docs/) | Contrat OpenAPI, besoins et documentation technique | OpenAPI, Redocly |

Les instructions de développement propres à chaque application se trouvent dans
les README du [backend](endpoints/README.md) et du
[frontend](screens/README.md).

## Démarrage avec Docker

Prérequis : [Docker](https://docs.docker.com/get-docker/) avec Docker Compose et
GNU Make.

Depuis la racine du projet, construisez les images et démarrez MongoDB, l'API et
le frontend en arrière-plan :

```bash
make up
```

Les services sont ensuite disponibles aux adresses suivantes :

| Service | Adresse |
|---------|---------|
| Application | <http://localhost:3000> |
| API | <http://localhost:8000> |
| Documentation interactive de l'API | <http://localhost:8000/docs> |

Suivez les journaux avec `make logs`. La commande `make down` arrête et supprime
les conteneurs ; les parties restent conservées dans le volume Docker
`mongo-data`.

### Commandes disponibles

| Commande | Description |
|----------|-------------|
| `make` ou `make help` | Affiche l'aide |
| `make up` | Construit et démarre tous les services |
| `make logs` | Suit les journaux des services |
| `make down` | Arrête et supprime les conteneurs |
| `make rebuild` | Reconstruit les images sans utiliser le cache |

## Développement local

Le backend et le frontend peuvent être exécutés séparément sans Docker pour le
développement. Consultez leurs guides pour installer les dépendances et lancer
les serveurs avec rechargement automatique :

- [développer le backend](endpoints/README.md) ;
- [développer le frontend](screens/README.md).

Dans chacun de ces dossiers, `make help` liste les commandes disponibles et
`make check` lance les tests. Le backend fournit également `make contract` pour
vérifier l'API avec Schemathesis et `make load` pour exécuter les tests de
charge.

### Configuration

| Variable | Service | Valeur par défaut |
|----------|---------|-------------------|
| `MONGO_URI` | Backend | `mongodb://localhost:27017` |
| `MONGO_DB_NAME` | Backend | `AnarChessDB` |
| `CORS_ORIGINS` | Backend | `http://localhost:3000,http://127.0.0.1:3000` |
| `NUXT_PUBLIC_API_BASE` | Frontend | `http://127.0.0.1:8000` |

## Images Docker (ghcr.io)

À chaque push sur `main` (PR fusionnée), le workflow [CD](.github/workflows/cd.yml) publie
les images du backend et du frontend, avec les tags `latest` et le SHA du commit :

- backend : [ghcr.io/messcords/anarchess-back](https://github.com/Messcords/AnarChess/pkgs/container/anarchess-back)
- frontend : [ghcr.io/messcords/anarchess-front](https://github.com/Messcords/AnarChess/pkgs/container/anarchess-front)

```bash
docker pull ghcr.io/messcords/anarchess-back:latest
docker pull ghcr.io/messcords/anarchess-front:latest
```

## Preuve : la CI bloque une rupture de contrat

La PR [#51](https://github.com/Messcords/AnarChess/pull/51) renomme `boardId` en
`gameId` côté back (et dans ses tests) sans modifier le contrat
[docs/openapi.yaml](docs/openapi.yaml). `lint`, `test-back` et `test-front` restent
verts, mais le job `contract` (Schemathesis) échoue : la réponse de `POST /boards`
ne contient plus le champ obligatoire `boardId`. Comme `contract` est un check
obligatoire de la protection de `main`, la fusion reste bloquée, même avec une
approbation. La PR a été fermée sans être fusionnée.

![PR #51 : le job contract échoue et la fusion est bloquée](docs/preuve-ci.png)

## Documentation

- [User stories](docs/user-stories.md)
- [Contrat OpenAPI](docs/openapi.yaml)
- [Carte de traçabilité](docs/carte-dependances.md)
- [Guide de contribution](CONTRIBUTING.md)
