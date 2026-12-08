from copy import deepcopy

import pytest
from fastapi.testclient import TestClient

from main import app


def test_board_state_survives_backend_restart(fake_db) -> None:
    with TestClient(app) as client:
        created = client.post("/boards").json()
        board_id = created["boardId"]
        player_token = created["token"]

    with TestClient(app) as client:
        response = client.get(f"/boards/{board_id}")

    assert response.status_code == 200
    assert response.json()["id"] == board_id
    assert fake_db["boards"].documents[board_id]["tokens"] == [player_token]


@pytest.mark.contract("joinBoard", "createBoard")
def test_join_roles_and_capacity() -> None:
    with TestClient(app) as client:
        white = client.post("/boards").json()
        board_id = white["boardId"]
        black = client.post(f"/boards/{board_id}/join")
        assert black.status_code == 200
        assert black.json()["role"] == "black"
        assert (
            client.get(f"/boards/{board_id}").json()["gameState"]["status"]
            == "in_progress"
        )
        assert client.post(f"/boards/{board_id}/join").status_code == 409
        assert client.post("/boards/brd_missing/join").status_code == 404

        assert (
            client.post(
                f"/boards/{board_id}/join", json={"preferredRole": "jester"}
            ).status_code
            == 400
        )
        assert (
            client.post(
                f"/boards/{board_id}/join", json={"preferredRole": "invalid"}
            ).status_code
            == 400
        )
        assert client.post("/boards", json={"ruleSet": 123}).status_code == 400
        assert client.post("/boards", json={"includeJester": False}).status_code == 201
        assert (
            client.post(
                "/boards", content="null", headers={"Content-Type": "application/json"}
            ).status_code
            == 400
        )
        assert client.post("/boards", content="{").status_code == 400


@pytest.mark.contract("updateBoardState", "resetBoard", "joinBoard")
def test_update_and_reset_board() -> None:
    with TestClient(app) as client:
        white = client.post("/boards").json()
        board_id = white["boardId"]
        black = client.post(f"/boards/{board_id}/join").json()
        headers = {"X-Player-Token": black["token"]}
        board = deepcopy(white["board"])
        board[6][0] = ""
        board[4][0] = "wP"
        payload = {
            "gameState": {"status": "in_progress", "turn": "black"},
            "board": board,
        }
        assert client.patch(f"/boards/{board_id}", json=payload).status_code == 403
        assert (
            client.patch(
                f"/boards/{board_id}",
                json=payload,
                headers={"X-Player-Token": "invalid"},
            ).status_code
            == 403
        )
        assert (
            client.patch(
                f"/boards/{board_id}", json={**payload, "board": [[]]}, headers=headers
            ).status_code
            == 400
        )
        invalid_board = deepcopy(board)
        invalid_board[6][0] = None
        assert (
            client.patch(
                f"/boards/{board_id}",
                json={**payload, "board": invalid_board},
                headers=headers,
            ).status_code
            == 400
        )

        updated = client.patch(f"/boards/{board_id}", json=payload, headers=headers)
        assert updated.status_code == 200
        assert updated.json()["board"] == board
        assert updated.json()["gameState"]["turn"] == "black"
        assert len(updated.json()["gameState"]["players"]) == 2
        assert client.get(f"/boards/{board_id}").json() == updated.json()

        payload["gameState"] = {
            "status": "finished",
            "turn": "black",
            "outcome": {"winner": "white", "reason": "no_pieces_left"},
        }
        assert (
            client.patch(
                f"/boards/{board_id}", json=payload, headers=headers
            ).status_code
            == 200
        )
        assert (
            client.patch(
                f"/boards/{board_id}", json=payload, headers=headers
            ).status_code
            == 409
        )
        assert client.post(f"/boards/{board_id}/join").status_code == 409
        assert client.post(f"/boards/{board_id}/reset").status_code == 403
        reset = client.post(
            f"/boards/{board_id}/reset", json={"ruleSet": "custom"}, headers=headers
        )
        assert reset.status_code == 200
        assert reset.json()["board"] == white["board"]
        assert reset.json()["gameState"] == {
            "status": "in_progress",
            "turn": "white",
            "ruleSet": "custom",
            "players": [
                {"playerId": white["playerId"], "role": "white"},
                {"playerId": black["playerId"], "role": "black"},
            ],
            "outcome": None,
        }


@pytest.mark.contract("resetBoard")
def test_reset_waiting_board_and_missing_board_errors() -> None:
    with TestClient(app) as client:
        white = client.post("/boards", json={"ruleSet": "custom"}).json()
        board_id = white["boardId"]
        headers = {"X-Player-Token": white["token"]}
        reset = client.post(f"/boards/{board_id}/reset", headers=headers)
        assert reset.status_code == 200
        assert reset.json()["gameState"]["status"] == "waiting"
        assert reset.json()["gameState"]["ruleSet"] == "custom"
        missing = client.post("/boards/brd_missing/reset", headers=headers)
        assert missing.status_code == 404
        assert set(missing.json()) == {"code", "message"}


@pytest.mark.contract("getBoardState", "updateBoardState", "joinBoard", "resetBoard")
def test_generated_openapi_describes_board_matrix() -> None:
    with TestClient(app) as client:
        schema = client.get("/openapi.json").json()

    assert set(schema["paths"]["/boards/{id}"]) == {"get", "patch"}
    assert "post" in schema["paths"]["/boards/{id}/join"]
    assert "post" in schema["paths"]["/boards/{id}/reset"]
    board = schema["components"]["schemas"]["BoardState"]["properties"]["board"]
    assert board["type"] == "array"
    assert board["minItems"] == board["maxItems"] == 8
    assert board["items"]["minItems"] == board["items"]["maxItems"] == 8
    assert board["items"]["items"]["type"] == "string"
    access = schema["components"]["schemas"]["CreatedPlayerAccess"]
    assert "board" in access["required"]
    create_request = schema["components"]["schemas"]["CreateBoardRequest"]
    assert set(create_request["properties"]) == {"ruleSet"}
    preferred_role = schema["components"]["schemas"]["JoinBoardRequest"]["properties"][
        "preferredRole"
    ]
    assert preferred_role["anyOf"][0]["enum"] == ["white", "black"]


@pytest.mark.contract("joinBoard", "updateBoardState", "resetBoard")
def test_unknown_fields_are_ignored_and_null_bodies_rejected() -> None:
    with TestClient(app) as client:
        white = client.post("/boards").json()
        board_id = white["boardId"]
        null_body = {"content": "null", "headers": {"Content-Type": "application/json"}}
        assert client.post(f"/boards/{board_id}/join", **null_body).status_code == 400

        joined = client.post(f"/boards/{board_id}/join", json={"extra": 1})
        assert joined.status_code == 200
        headers = {"X-Player-Token": white["token"]}
        payload = {
            "gameState": {"status": "in_progress", "turn": "black", "extra": 1},
            "board": white["board"],
            "extra": [],
        }
        assert (
            client.patch(f"/boards/{board_id}", json=payload, headers=headers)
        ).status_code == 200

        reset = f"/boards/{board_id}/reset"
        assert client.post(reset, headers=headers, json={"extra": 1}).status_code == 200
        null_reset = client.post(
            reset, headers=headers | null_body["headers"], content="null"
        )
        assert null_reset.status_code == 400
        assert null_reset.json()["code"] == "invalid_request"


@pytest.mark.contract("joinBoard", "updateBoardState", "resetBoard")
def test_optional_fields_reject_null() -> None:
    with TestClient(app) as client:
        white = client.post("/boards").json()
        board_id = white["boardId"]
        headers = {"X-Player-Token": white["token"]}
        join = f"/boards/{board_id}/join"
        assert client.post(join, json={"preferredRole": None}).status_code == 400
        payload = {
            "gameState": {"status": "waiting", "turn": "white", "ruleSet": None},
            "board": white["board"],
        }
        assert (
            client.patch(f"/boards/{board_id}", json=payload, headers=headers)
        ).status_code == 400
        reset = f"/boards/{board_id}/reset"
        assert client.post(reset, json={"ruleSet": None}, headers=headers).status_code == 400
        # Absent stays allowed, and outcome may be null (nullable in the contract).
        payload["gameState"] = {"status": "waiting", "turn": "white", "outcome": None}
        assert (
            client.patch(f"/boards/{board_id}", json=payload, headers=headers)
        ).status_code == 200
        assert client.post(reset, headers=headers).status_code == 200
