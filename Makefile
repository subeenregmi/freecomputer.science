.PHONY: build up down deploy deploy-down

build:
	@docker compose build

up:
	@docker compose up -d --build

down:
	@docker compose down

deploy:
	git fetch origin main
	git reset --hard origin/main
	@docker compose -f compose.prod.yaml up -d --build

deploy-down:
	@docker compose -f compose.prod.yaml down
