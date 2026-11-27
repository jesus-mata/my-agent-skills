.PHONY: lint test up

up:
	docker compose up -d postgres redis

lint:
	ruff check api tests

test: up
	pytest -q
