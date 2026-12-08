import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException
from starlette.routing import Match

import mongodb
from api.boards import router as boards_router
from services.boards import BoardError


@asynccontextmanager
async def lifespan(app: FastAPI):
    await mongodb.connect(app)
    try:
        yield
    finally:
        await mongodb.close(app)


app = FastAPI(
    title="My Backend API",
    version="0.1.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ],
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type", "X-Player-Token"],
)
app.include_router(boards_router)

@app.exception_handler(BoardError)
async def board_error_handler(request: Request, exc: BoardError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code, content={"code": exc.code, "message": exc.message}
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    return JSONResponse(
        status_code=400,
        content={"code": "invalid_request", "message": "Invalid request parameters"},
    )


HTTP_ERROR_CODES = {
    400: "invalid_request",
    404: "not_found",
    405: "method_not_allowed",
}


@app.exception_handler(HTTPException)
async def http_error_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """Framework errors (unreadable body, unknown route, wrong method) use the
    contract Error body too, instead of FastAPI's {"detail": ...}."""
    headers = dict(exc.headers or {})
    if exc.status_code == 405:
        # Starlette lists only the first route matching the path; list them all.
        methods = {
            method
            for route in (*app.router.routes, *boards_router.routes)
            if getattr(route, "methods", None)
            and route.matches(request.scope)[0] != Match.NONE
            for method in route.methods
        }
        headers["Allow"] = ", ".join(sorted(methods))
    message = (
        "Invalid request parameters" if exc.status_code == 400 else str(exc.detail)
    )
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "code": HTTP_ERROR_CODES.get(exc.status_code, "http_error"),
            "message": message,
        },
        headers=headers,
    )


@app.get("/health")
async def health_check():
    return {"status": "ok"}
