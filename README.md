# Mini-Blog Backend (NestJS + TypeORM + PostgreSQL)

## Установка и запуск

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Создайте файл `.env` на основе `.env.example` и укажите параметры подключения к PostgreSQL:
   ```bash
   cp .env.example .env
   ```

3. Создайте базу данных `mini_blog` в PostgreSQL и сгенерируйте/примените миграции:
   ```bash
   npx typeorm-ts-node-commonjs migration:generate src/database/migrations/InitSchema -d src/database/data-source.ts
   ```

4. Запустите приложение (миграции применятся автоматически при старте):
   ```bash
   npm run start:dev
   ```

## Swagger документация
После запуска документация доступна по адресу: `http://localhost:3000/api`

## Примечание по ролям
Первый зарегистрированный пользователь автоматически получает роль `ADMIN`, все последующие — `USER`.