COMPOSE ?= docker compose

.DEFAULT_GOAL := help

.PHONY: up down logs rebuild help

up:
	$(COMPOSE) up --build

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs --follow

rebuild:
	$(COMPOSE) build --no-cache

help:
	@printf '%s\n' \
		'Usage: make [target]' \
		'' \
		'Targets:' \
		'  up       Build and start the complete application (default)' \
		'  down     Stop and remove the application containers' \
		'  logs     Follow application logs' \
		'  rebuild  Rebuild all images without cache' \
		'  help     Display this help message'
