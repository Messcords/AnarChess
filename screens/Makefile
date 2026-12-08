PNPM ?= pnpm
.DEFAULT_GOAL := help

.PHONY: help install serve build preview check typecheck lint fix audit

help:
	@printf '%s\n' \
		'Usage: make <target>' \
		'' \
		'Targets:' \
		'  help    Display this help message (default)' \
		'  install Install project dependencies' \
		'  serve   Start the development server with automatic reload' \
		'  build   Build the application for production' \
		'  preview Preview the production build' \
		'  check   Run lint and tests' \
		'  typecheck Check the code against docs/openapi.yaml types' \
		'  lint    Check code with ESLint' \
		'  fix     Apply ESLint fixes' \
		'  audit   Check dependencies for security vulnerabilities'

install:
	$(PNPM) install

serve:
	$(PNPM) dev

build:
	$(PNPM) build

preview:
	$(PNPM) preview

check:
	$(PNPM) test:run

typecheck:
	$(PNPM) contract:types
	git diff --exit-code app/types/api.gen.ts
	$(PNPM) exec nuxi typecheck

lint:
	$(PNPM) exec eslint .

fix:
	$(PNPM) exec eslint --fix .

audit:
	$(PNPM) audit
