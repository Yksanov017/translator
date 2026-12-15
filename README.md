# Translator

Приложение со входом по логину и паролю. После входа появляется надпись **«Добро Пожаловать»** и кнопка **«Выход»** вверху страницы. Spring Security хранит сеанс на сервере, PostgreSQL хранит логины и хеши паролей.

## Запуск через Docker Compose

В PowerShell выполните из папки `D:\translator`:

```powershell
docker compose up --build -d
```

Откройте [http://localhost:8080](http://localhost:8080). Данные для входа:

- Логин — `admin`
- Пароль — `Translator123!`

Чтобы остановить приложение, выполните `docker compose down`. Данные PostgreSQL сохраняются в томе `postgres-data`.

## Запуск без Docker

Потребуются JDK 21, Maven 3.6.3 или новее, Node.js 22.12 или новее и запущенный PostgreSQL. В PowerShell выполните команды с учётной записью администратора PostgreSQL, чтобы создать роль и базу данных:

```powershell
psql -U postgres -c "CREATE ROLE translator LOGIN PASSWORD 'translator_local_db';"
psql -U postgres -c "CREATE DATABASE translator OWNER translator;"
```

В папке проекта соберите интерфейс и сервер, затем запустите приложение:

```powershell
npm.cmd ci
npm.cmd run build
mvn clean package
$env:DB_PASSWORD = 'translator_local_db'
$env:APP_DEMO_PASSWORD = 'Translator123!'
java -jar target/translator-1.0.0.jar
```

После запуска откройте [http://localhost:8080](http://localhost:8080) и войдите с теми же данными. Spring Boot создаст таблицу и добавит пользователя при первом запуске. `APP_DEMO_USERNAME` и `APP_DEMO_PASSWORD` задают данные при создании учётной записи. При повторном запуске пароль существующего пользователя сохраняется.

Если PostgreSQL использует другой адрес или имя пользователя, задайте `DB_URL` и `DB_USER`. Для разработки интерфейса выполните `npm.cmd run dev` в отдельном терминале. Vite перенаправит запросы к API на Spring Boot на порту 8080.
