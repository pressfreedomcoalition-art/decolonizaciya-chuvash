# Chuvash Localisation (Чӑваш)

Сабмод чувашской локализации для Hearts of Iron IV.

## Статус перевода

| Блок | Ключи | Статус |
|------|------:|--------|
| DEC (весь мод) | ~5560 | готов |
| HOI4 frontend | 227 | готов |
| HOI4 diplomacy | 1731 | готов |
| HOI4 core / UI panels | ~тысячи | в работе |
| HOI4 DLC focus/events (~140k) | | очередь (следующие прогоны / API) |

Язык в лаунчере: **Russian** — поверх него чувашский (`zzz_CV_*`).

## Как работает

- Вместе с [World War III: 2000 Chechen War](https://github.com/pressfreedomcoalition-art/decolonizaciya): локализуются строки DEC и ваниль HOI4.
- Отдельно: локализует ванильный HOI4; ключи DEC ждут родительский мод.

Soft-dependency в `descriptor.mod`: лаунчер включает мод соло.

## Локальная установка

Скопируйте `decolonizaciya_chuvash.mod` в `Documents/Paradox Interactive/Hearts of Iron IV/mod/` (путь уже на `C:/git/decolonizaciya-chuvash`).

## Инструменты

- `tools/translate_to_cv.mjs` — MyMemory ru→cv (дневная квота)
- `tools/merge_cv_parts.mjs` — сборка чанков в `localisation/russian/replace/`
