# AnarChess

A chess game where anarchy rules the game

## Structure du projet

| Dossier | Contenu | Outils |
|---------|---------|--------|
| [endpoints/](endpoints) | Backend : API FastAPI | Python 3.14+, [uv](https://docs.astral.sh/uv/), Make |
| [screens/](screens) | Frontend : application Nuxt | Node.js, [pnpm](https://pnpm.io/), Make |
| [docs/](docs) | Documentation et contrat d'API | |

Chaque partie possède son propre README avec les instructions d'installation et de lancement :

- [Backend](endpoints/README.md)
- [Frontend](screens/README.md)

## Démarrage rapide

Prérequis : [Docker](https://docs.docker.com/get-docker/) avec Docker Compose et GNU Make.

Depuis la racine du projet, une seule commande installe les dépendances, démarre MongoDB,
le backend et le frontend :

```bash
make
```

Une fois le démarrage terminé :

- application : <http://localhost:3000>
- API : <http://localhost:8000>
- documentation de l'API : <http://localhost:8000/docs>

`Ctrl+C` arrête les services. `make down` les arrête et supprime leurs conteneurs.
Les données MongoDB sont conservées dans un volume Docker.

Dans les dossiers `endpoints` et `screens`, `make check` lance les tests et `make help` liste les commandes de développement.
Côté backend, `make contract` vérifie que l'API respecte le contrat [docs/openapi.yaml](docs/openapi.yaml) avec Schemathesis (voir [endpoints/README.md](endpoints/README.md#tests-de-contrat-schemathesis)).

## Documentation

- User stories : [docs/user-stories.md](docs/user-stories.md)
- Contrat d'API : [docs/openapi.yaml](docs/openapi.yaml)
- Carte des dépendances : [docs/carte-dependances.md](docs/carte-dependances.md)
- Contribuer : [CONTRIBUTING.md](CONTRIBUTING.md)
