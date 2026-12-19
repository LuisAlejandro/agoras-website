#!/usr/bin/env make -f
# -*- makefile -*-

SHELL = bash -e
PROJECT_NAME ?= agoras-website
# Published host port for `make serve`. The dev server inside the container
# listens on 3200. Override with `HOST_PORT=3300 make serve`.
HOST_PORT ?= 3200
HOST_UID ?= $(shell id -u)
HOST_GID ?= $(shell id -g)
export HOST_PORT HOST_UID HOST_GID

COMPOSE = docker compose -p $(PROJECT_NAME) -f docker-compose.yml
exec_on_docker = $(COMPOSE) exec app

.PHONY: help image start stop down dependencies serve build lint format test console \
	release release-patch release-minor release-major release-preflight undo-release

help:
	@echo "Available commands:"
	@echo "  image         - Build the dev image"
	@echo "  start         - Start the container"
	@echo "  stop          - Stop the container"
	@echo "  down          - Stop and remove the container"
	@echo "  dependencies  - npm ci inside the container"
	@echo "  serve         - next dev at http://localhost:$(HOST_PORT) (HOST_PORT overrides the host port)"
	@echo "  build         - next build inside the container"
	@echo "  lint          - eslint inside the container"
	@echo "  format        - prettier inside the container"
	@echo "  test          - format check, type-check, docs check, blog check, markdown check, and i18n check inside the container"
	@echo "  console       - bash shell inside the container"
	@echo "  release       - cut a release (VERSION_TYPE=patch|minor|major)"
	@echo "  release-patch - cut a patch release"
	@echo "  release-minor - cut a minor release"
	@echo "  release-major - cut a major release"
	@echo "  release-preflight - install, format, lint and test without publishing"
	@echo "  undo-release  - roll back a release (VERSION=x.y.z)"

image:
	@$(COMPOSE) build

start:
	@$(COMPOSE) up --detach --wait

stop:
	@$(COMPOSE) stop

down:
	@$(COMPOSE) down --remove-orphans

dependencies: start
	@$(exec_on_docker) npm ci

serve: start
	@$(exec_on_docker) npm run dev -- -H 0.0.0.0

build: start
	@$(exec_on_docker) npm run build

lint: start
	@$(exec_on_docker) npm run lint

format: start
	@$(exec_on_docker) npm run format

test: start
	@$(exec_on_docker) npm run format:check
	@$(exec_on_docker) npm run type-check
	@$(exec_on_docker) npm run docs:check
	@$(exec_on_docker) npm run blog:check
	@$(exec_on_docker) npm run blog:edit-contract
	@$(exec_on_docker) npm run markdown:check
	@$(exec_on_docker) npm run i18n:check

console: start
	@$(exec_on_docker) bash

release:
	@./scripts/release.sh "$${VERSION_TYPE:-patch}" "$${APP_NAME}"

release-patch release-minor release-major:
	@./scripts/release.sh "$(@:release-%=%)" "$${APP_NAME}"

release-preflight:
	@$(MAKE) dependencies
	@$(MAKE) format
	@$(MAKE) lint
	@$(MAKE) test

undo-release:
	@./scripts/rollback.sh release
