[![Демид Зырянов — Веб-разработчик. Go, TypeScript, PostgreSQL](https://raw.githubusercontent.com/zyryanovdio/zyryanovdio/main/docs/playfair-caps.webp)](https://zyryanovdio.github.io/zyryanovdio/)

**[Портфолио ↗](https://zyryanovdio.github.io/zyryanovdio/)**　 [Все работы](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/README.md)　 [Запустить Go в браузере](https://zyryanovdio.github.io/zyryanovdio/#lab)　 [Telegram](https://t.me/dionoctis)　 [English](https://github.com/zyryanovdio/zyryanovdio/blob/main/EN.md)

Разрабатываю веб-сервисы на **Go** и **TypeScript**, работаю с **PostgreSQL**. Учусь на программной инженерии в НИУ ВШЭ. Ищу работу на неполный день, удалённо или в гибридном формате в Москве.

## Открытый код

| Репозиторий | Что проверить |
| --- | --- |
| [University IDE](https://github.com/zyryanovdio/university-ide-core) · TypeScript | Как обновляются обратные ссылки между заметками |
| [Telegram](https://github.com/zyryanovdio/telegram-workflows) · Python | Что происходит с очередью, когда воркер теряет соединение |
| [Аудио](https://github.com/zyryanovdio/swift-audio-core) · Swift | Как восстановить аудиовыход после ошибки |
| [Пересядь](https://github.com/zyryanovdio/peresyad-engine) · TypeScript | Как воспроизвести игровой ввод без графики |

[Swift-приложения](https://github.com/zyryanovdio/swift-app-logic) · [Календарь HUB](https://github.com/zyryanovdio/booking-calendar) · [Планировщик](https://github.com/zyryanovdio/study-scheduler) · [C++](https://github.com/zyryanovdio/cpp-practice)

## Два запроса, одна заявка

В «Главлесе» я связал формы сайта с CRM. Один из сценариев разобрал отдельно в открытом коде. Сервер принял заявку, клиент потерял ответ и отправил форму повторно. Как вернуть прежний номер заявки и сохранить исходные данные?

- [**Go**](https://github.com/zyryanovdio/zyryanovdio/blob/main/go-example/inbox.go) · Защищаю запись мьютексом. В [тесте](https://github.com/zyryanovdio/zyryanovdio/blob/main/go-example/inbox_test.go) за один ключ конкурируют 64 горутины.
- [**TypeScript и SQLite**](https://github.com/zyryanovdio/zyryanovdio/blob/main/example/leads.ts) · База проверяет уникальность пары `(project, request_key)` при вставке. При конфликте сравниваю содержимое заявок.

[Сравнение ответов WebAssembly и SQLite](https://github.com/zyryanovdio/zyryanovdio/blob/main/example/contract.test.ts) · [Результаты CI](https://github.com/zyryanovdio/zyryanovdio/actions/workflows/checks.yml)

## Избранные проекты

<a href="https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/crm.md"><img src="https://raw.githubusercontent.com/zyryanovdio/zyryanovdio/main/docs/glavles.webp" width="49%" alt="Сайт Главлеса"></a><a href="https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/shop.md"><img src="https://raw.githubusercontent.com/zyryanovdio/zyryanovdio/main/docs/shop.webp" width="49%" alt="Магазин АвтоПромРесурс"></a>

[**Главлес**](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/crm.md) · Go, React, FastAPI, PostgreSQL<br>
Связал сайт с CRM, добавил импорт контактов и сохранил историю обращений при объединении карточек.

[**АвтоПромРесурс**](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/shop.md) · TypeScript, Express, Prisma, PostgreSQL<br>
Реализовал API авторизации и проверил одновременное обновление сессии в двух вкладках.

[**Buddy**](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/buddy.md) · Go, React, OpenAPI, Docker Compose<br>
Для командного прототипа на Avito Hack&amp;Change сделал поиск по материалам команды и заявки на доступ с подтверждением.

**[Все проекты и учебные работы ↗](https://github.com/zyryanovdio/zyryanovdio/blob/main/projects/README.md)** · Клиентские данные и полные исходники закрытых проектов не публикую.
