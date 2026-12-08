# Défi « break AnarChess » — rapport de sécurité

Revue offensive de l'API de coordination ([endpoints/](../../endpoints/)) et du front Nuxt
([screens/](../../screens/)). Trois failles, de la plus grave à la plus mineure, chacune
démontrée par un PoC reproductible. Rien de destructif n'a été laissé en base.

| # | Faille | Gravité | PoC |
|---|--------|---------|-----|
| 1 | Autorisation cassée : token non lié au rôle/tour, zéro règle serveur | Élevée | [`test_exploit_authz.py`](../../endpoints/test/test_exploit_authz.py) |
| 2 | DoS non authentifié : création illimitée + payload non borné | Élevée | [`dos_poc.sh`](dos_poc.sh) |
| 3 | Tokens en clair, pool partagé, non révocables | Moyenne | [`test_exploit_token.py`](../../endpoints/test/test_exploit_token.py) |

---

## #1 — Autorisation cassée

**Cause** — [`services/boards.py`](../../endpoints/src/services/boards.py) : `_authorize()` vérifie
seulement qu'un token appartient au plateau, jamais **quel joueur** il représente.
`update()` recopie ensuite `turn` / `board` / `status` / `outcome` envoyés par le client,
**sans aucune règle d'échecs ni contrôle de tour**. La logique de jeu est entièrement
côté client (`playMove`/`legalMoves` dans le front) ; le serveur n'est qu'un presse-papier.

**Impact** — avec un seul token, un joueur peut : jouer hors de son tour, enchaîner
plusieurs coups de la même couleur, imposer une position illégale (p. ex. 64 rois
blancs), et se déclarer vainqueur seul (`status: finished`, `outcome.winner`).

**Point clé** — déplacer une pièce dans l'UI = `PATCH /boards/{id}` avec le plateau
**entier** résultant. L'attaque est la *même* requête, avec le `board` que l'on veut :

```bash
curl -X PATCH http://localhost:8000/boards/<id> \
  -H 'Content-Type: application/json' -H 'X-Player-Token: <token>' \
  -d '{"gameState":{"status":"in_progress","turn":"white"},
       "board":[["wK","wK","wK","wK","wK","wK","wK","wK"], ... x8 ]}'
```

Repro visuelle dans le front : [`inject_64_rois.sh`](inject_64_rois.sh) puis « Rejoindre » sur
`http://localhost:3000`.

**Correctif** — stocker `{token: role}` au lieu d'une liste plate ; dans `update()`,
refuser si le rôle du token ≠ `turn` courant et faire tourner le tour côté serveur.
La légalité des coups (position absurde) nécessite en plus un moteur de règles serveur —
possiblement hors scope d'un « backend de coordination », à décider.

## #2 — DoS non authentifié

**Cause** — `POST /boards` ([`api/boards.py`](../../endpoints/src/api/boards.py)) n'a **ni auth
ni rate-limit**, et les champs texte n'ont **pas de `max_length`**
([`models/board.py`](../../endpoints/src/models/board.py)) : `ruleSet: StrictStr` et les cases
`StrictStr`. Seule la *forme* 8×8 est validée, pas la *taille* du contenu. Aucune limite
de taille de requête côté ASGI non plus.

**Impact mesuré** (voir [`dos_poc.sh`](dos_poc.sh)) :

- **A — création en masse** : 300 plateaux créés en 0,60 s → **~500 plateaux/s**, anonyme, sans limite.
- **B — payload non borné** : un `POST` avec `ruleSet` de 5 Mo → **HTTP 201**, document de
  **4,77 Mo** stocké, **sans token**. Plafond : 16 Mo/document (limite MongoDB).

Combinés (requêtes répétées de ~15 Mo), un attaquant sans compte écrit des centaines de
Mo/s dans la base. *Nuance* : le `storageSize` disque mesuré était faible car le payload
`"AAAA…"` se compresse (WiredTiger) ; des octets aléatoires ne se compressent pas.

**Correctif minimal** (le plus rentable, ~2 lignes) — borner les chaînes :

```python
Cell = Annotated[str, StringConstraints(strict=True, max_length=4)]
BoardRow = Annotated[list[Cell], Field(min_length=8, max_length=8)]
# et  ruleSet: Annotated[StrictStr, Field(max_length=32)]
```

Puis, en défense en profondeur : limite de taille de body (middleware) et rate-limit par
IP sur la création (reverse-proxy ou `slowapi`).

## #3 — Tokens en clair, pool partagé, non révocables

**Cause** — tous les tokens d'un plateau vivent dans une seule liste plate `tokens`, en
clair, jamais hashée ([`services/boards.py`](../../endpoints/src/services/boards.py)). Côté
front, le token est en clair dans `localStorage` (`anarchess.playerAccess`,
[`pages/index.vue`](../../screens/app/pages/index.vue)) — donc lisible par tout JS de la page
(exfiltrable via XSS, contrairement à un cookie `HttpOnly`). Aucun endpoint ne révoque ni
ne fait tourner les tokens ; un `reset` ne les change pas.

**Impact** — un seul token fuité = contrôle total et **permanent** du plateau. Le PoC
montre qu'un token reste valide après un `reset` et qu'un token quelconque du plateau
clôt la partie.

**Correctif** — hasher les tokens en base (comparer un hash) ; régénérer sur `reset` ou
offrir une révocation ; côté front, préférer un cookie `HttpOnly`/`SameSite` à
`localStorage` si le modèle d'auth le permet.

---

## Ce qui est bien fait (à ne pas casser)

- Comparaison de token en temps constant (`compare_digest`).
- Verrou optimiste sur Mongo (`update_one` conditionnel sur l'état précédent) → pas de
  race sur les coups concurrents.
- Le token n'est **pas** dans l'URL (pas de fuite via historique/referer).
- Validation de forme stricte (`StrictStr`, 8×8) — il « suffit » d'y ajouter les bornes.

## Reproduire

Stack : `docker compose up --build -d` (API :8000, front :3000, Mongo).

```bash
# Failles #1 et #3 (en mémoire, aucune base requise)
cd endpoints && uv run pytest test/test_exploit_authz.py test/test_exploit_token.py -s

# Faille #2 (contre la stack live, mesuré/non destructif)
bash docs/defi-break-anarchess/dos_poc.sh
```
