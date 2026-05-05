.PHONY: dev-up dev-down dev-logs db-migrate db-seed

dev-up:
	docker-compose up -d

dev-down:
	docker-compose down

dev-logs:
	docker-compose logs -f

db-migrate:
	@echo "Running database migrations..."
	pnpm prisma migrate dev --name init

db-seed:
	@echo "Seeding database..."
	pnpm prisma db seed