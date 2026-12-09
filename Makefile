.PHONY: install dev build clean help lint format

help:
	@echo "Liwa Farms Closed-Loop Salinity Solution"
	@echo ""
	@echo "Available commands:"
	@echo "  make install    - Install dependencies"
	@echo "  make dev        - Start development server (http://localhost:5173)"
	@echo "  make build      - Build for production"
	@echo "  make clean      - Remove node_modules and dist"
	@echo "  make format     - Format code with Prettier (if installed)"
	@echo "  make help       - Show this help message"

install:
	npm install

dev:
	npm run dev

build:
	npm run build

preview:
	npm run preview

clean:
	rm -rf node_modules dist package-lock.json

format:
	npx prettier --write "src/**/*.{js,jsx,css}"

audit:
	npm audit

audit-fix:
	npm audit fix
