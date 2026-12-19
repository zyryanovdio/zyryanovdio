[![Демид Зырянов — Backend / Full-stack developer. Go, TypeScript, PostgreSQL](https://raw.githubusercontent.com/zyryanovdio/zyryanovdio/main/assets/cover.jpg)](https://zyryanovdio.github.io/zyryanovdio/)

**[Портфолио ↗](https://zyryanovdio.github.io/zyryanovdio/)**　 [Запустить Go в браузере](https://zyryanovdio.github.io/zyryanovdio/#lab)　 [Telegram](https://t.me/dionoctis)　 [English](https://github.com/zyryanovdio/zyryanovdio/blob/main/EN.md)

Учусь на программной инженерии в НИУ ВШЭ. Разрабатываю API и веб-приложения. Ищу работу на неполный день, удалённо или в гибридном формате в Москве.

## Два запроса, одна заявка

В «Главлесе» я связал формы сайта с CRM. Один из сценариев разобрал отдельно в открытом коде. Сервер принял заявку, клиент потерял ответ и отправил форму повторно. Как вернуть прежний номер заявки и сохранить исходные данные?

- [**Go**](https://github.com/zyryanovdio/zyryanovdio/blob/main/go-example/inbox.go) · Защищаю запись мьютексом. В [тесте](https://github.com/zyryanovdio/zyryanovdio/blob/main/go-example/inbox_test.go) за один ключ конкурируют 64 горутины.
- [**TypeScript и SQLite**](https://github.com/zyryanovdio/zyryanovdio/blob/main/example/leads.ts) · База проверяет уникальность пары `(project, request_key)` при вставке. При конфликте сравниваю содержимое заявок.

[Сравнение ответов WebAssembly и SQLite](https://github.com/zyryanovdio/zyryanovdio/blob/main/example/contract.test.ts) · [Результаты CI](https://github.com/zyryanovdio/zyryanovdio/actions/workflows/checks.yml)

## Проекты

<a href="https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/crm.md"><img src="https://raw.githubusercontent.com/zyryanovdio/zyryanovdio/main/docs/glavles.webp" width="49%" alt="Сайт Главлеса"></a><a href="https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/shop.md"><img src="https://raw.githubusercontent.com/zyryanovdio/zyryanovdio/main/docs/shop.webp" width="49%" alt="Магазин АвтоПромРесурс"></a>

[**Главлес**](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/crm.md) · Go, React, FastAPI, PostgreSQL<br>
Связал сайт с CRM, добавил импорт контактов и сохранил историю обращений при объединении карточек.

[**АвтоПромРесурс**](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/shop.md) · TypeScript, Express, Prisma, PostgreSQL<br>
Реализовал API авторизации и проверил одновременное обновление сессии в двух вкладках.

[**Buddy**](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/buddy.md) · Go, React, OpenAPI, Docker Compose<br>
Для командного прототипа на Avito Hack&amp;Change сделал поиск по материалам команды и заявки на доступ с подтверждением.

Исходные репозитории закрыты. [Открытый пример](https://github.com/zyryanovdio/zyryanovdio/blob/main/example/README.md) работает на тестовых данных.
