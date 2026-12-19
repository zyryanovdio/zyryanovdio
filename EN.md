[![Demid Zyryanov — Go, TypeScript and PostgreSQL](docs/playfair-caps.webp)](https://zyryanovdio.github.io/zyryanovdio/)

# Demid Zyryanov

I build APIs and web apps and study software engineering at HSE University. I’m looking for a part-time remote role or a hybrid role in Moscow.

[Portfolio](https://zyryanovdio.github.io/zyryanovdio/) · [Telegram](https://t.me/dionoctis) · [Русский](README.md)

## Code samples

[Markdown indexing](https://github.com/zyryanovdio/university-ide-core) · [SQLite outbox](https://github.com/zyryanovdio/telegram-workflows) · [Audio processing](https://github.com/zyryanovdio/swift-audio-core) · [Game simulation](https://github.com/zyryanovdio/peresyad-engine)

[App logic](https://github.com/zyryanovdio/swift-app-logic) · [Booking calendar](https://github.com/zyryanovdio/booking-calendar) · [Study scheduler](https://github.com/zyryanovdio/study-scheduler) · [C++](https://github.com/zyryanovdio/cpp-practice)

[Full project index in Russian](projects/README.md)

## Handling a lost response

The CRM saved the lead but the client never received the confirmation. Should a retry create a second lead? [Try it in your browser](https://zyryanovdio.github.io/zyryanovdio/#lab).

The [Go implementation](go-example/inbox.go) serializes writes in memory. The [concurrency test](go-example/inbox_test.go) starts 64 goroutines competing for a single key with two different payloads. The [TypeScript implementation](example/leads.ts) uses a SQLite unique constraint. A [contract test](example/contract.test.ts) compares the browser WebAssembly build against SQLite.

Run `./check.sh` with Go 1.27, Node.js 24 and a C compiler for the race detector.

## Selected work

- [Glavles](projects/crm.md) — connected a lead form to a CRM, handled retries and preserved customer history when merging contacts.
- [AvtoPromResurs](projects/shop.md) — implemented an e-commerce authentication API and tested concurrent session refresh requests.
- [Buddy](projects/buddy.md) — built knowledge retrieval and access requests for a team onboarding prototype at Avito Hack&Change.

The project repositories are private. The public example is a standalone implementation with synthetic data.
