# Chuvash Localisation (Чӑваш)

Сабмод чувашской локализации для Hearts of Iron IV.

## Как работает

- В лаунчере язык **Russian** — поверх него чувашский текст (`localisation/russian/replace/`, префикс `zzz_CV_`).
- Вместе с [World War III: 2000 Chechen War](https://github.com/pressfreedomcoalition-art/decolonizaciya): локализуются строки DEC и ваниль HOI4.
- Отдельно: локализует ванильный HOI4; ключи DEC остаются на будущее.

В `descriptor.mod` soft-dependency: лаунчер включает мод соло.

## Структура

```
localisation/russian/replace/
  zzz_CV_frontend_l_russian.yml   # меню / UI HOI4
  zzz_CV_dec_l_russian.yml        # оверлей строк DEC (с родительским модом)
  zzz_CV_countries_l_russian.yml  # страны / теги
```

Файлы UTF-8 **с BOM**. Новые ключи — в те же `zzz_CV_*.yml` или отдельные `zzz_CV_*_l_russian.yml`.

## Локальная установка

Скопируйте `decolonizaciya_chuvash.mod` в:

`Documents/Paradox Interactive/Hearts of Iron IV/mod/`

путь внутри файла уже указывает на `C:/git/decolonizaciya-chuvash`.

В лаунчере включите вместе с родительским модом (и Millennium Dawn для партии DEC).

## Репозиторий

Аккаунт тот же, что у родительского мода: `pressfreedomcoalition-art`.
