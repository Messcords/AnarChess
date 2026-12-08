from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, StrictStr

PlayerRole = Literal["white", "black"]
BoardStatus = Literal["waiting", "in_progress", "finished"]
BoardRow = Annotated[list[StrictStr], Field(min_length=8, max_length=8)]
Board = Annotated[list[BoardRow], Field(min_length=8, max_length=8)]


def _reject_null(value: object) -> object:
    if value is None:
        raise ValueError("must not be null")
    return value


# An optional request field the contract does not mark nullable: it may be
# absent (the default is not validated) but an explicit null is rejected.
NotNull = BeforeValidator(_reject_null)


class RequestModel(BaseModel):
    # The contract does not set additionalProperties: false, so unknown
    # fields are allowed: ignore them instead of rejecting the request.
    model_config = ConfigDict(extra="ignore")


class CreateBoardRequest(RequestModel):
    ruleSet: StrictStr = "standard"


class JoinBoardRequest(RequestModel):
    preferredRole: Annotated[PlayerRole | None, NotNull] = None


class ResetBoardRequest(RequestModel):
    ruleSet: Annotated[StrictStr | None, NotNull] = None


class Player(BaseModel):
    playerId: str
    role: PlayerRole


class PlayerAccess(Player):
    boardId: str
    token: str


class CreatedPlayerAccess(PlayerAccess):
    board: Board


class GameOutcome(BaseModel):
    winner: PlayerRole | None
    reason: Literal["no_pieces_left", "specific_rule"]


class GameState(BaseModel):
    status: BoardStatus
    turn: PlayerRole
    ruleSet: str = "standard"
    players: list[Player]
    outcome: GameOutcome | None = None


class GameStateUpdate(RequestModel):
    status: BoardStatus
    turn: PlayerRole
    ruleSet: Annotated[StrictStr | None, NotNull] = None
    outcome: GameOutcome | None = None


class BoardState(BaseModel):
    id: str
    gameState: GameState
    board: Board


class BoardStateUpdate(RequestModel):
    gameState: GameStateUpdate
    board: Board


class Error(BaseModel):
    code: str
    message: str
