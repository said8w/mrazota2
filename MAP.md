# Карта проекта Hardcore Мразота (читать перед правкой)

## Как устроено
- Обычный HTML + JS без фреймворков и без сборки. Файлы из `www/js` подключаются по порядку номеров и делят общие переменные.
- Все данные — объект `S`, лежит в localStorage (ключ `irontoon2`), пишется через `save()`.
- Экран рисует `render()`: `vFood / vGym / vBody / vMore` возвращают HTML-строку.
- Кнопки: `btn(действие, подпись, значение)` → `data-a` / `data-v`, клики разбирает `js/25-events.js`.
- Стили и темы (Железо, Чисто, Красный, Старый): `www/css/styles.css`, поздние доработки (сетка еды, полный экран упражнения) — `www/css/extra.css`.
- APK: Capacitor. Всё для Android в `android-files/` и `.github/workflows/apk.yml`.

## Правила для правок
1. Менять только нужные файлы, возвращать только их (целиком или точные замены).
2. Код, который выполняется сразу при загрузке, не должен использовать то, что объявлено в файле с большим номером (из-за этого был чёрный экран).
3. Новый файл — добавить `<script>` в `www/index.html`.
4. Старые данные не ломать: новые поля в `S` делать необязательными.
5. Не менять `appId`, ключ `irontoon2` и ключ подписи внутри `apk.yml`.

## Файлы
| Файл | Что внутри | Размер | Функции |
|---|---|---|---|
| `js/00-errors.js` | Экран ошибки вместо чёрного экрана | 2 КБ |  |
| `js/01-state.js` | Ключ хранения, стартовые данные, загрузка S из localStorage, программа по умолчанию | 5 КБ | checkNewDay, fromOld, valid, iso, sndCfg, timerPool, isGrpSelected, grpSelectionTitle, goals |
| `js/02-utils.js` | Переход на новый день, этапы, цели, форматирование, save(), чистка старых данных | 5 КБ | cleanShakes, fixOldTags, face, state, num, dm, dmy, r1, save, BM, btn, normSet, dates, prev, isStat, fmtT, stat, repsTxt, fmtSet, fmt, today, dayMeta, setDayMeta, work |
| `js/03-sound-timer.js` | Таймер, секундомер, свои звуки (IndexedDB) | 9 КБ | saveClockState, loadClockState, openSoundDb, loadSoundsFromDb, saveSoundToDb, deleteSoundFromDb, playRandomAlarmSound, playPreviewSound, playEvent, buttonSound, soundsCard, fallbackBeepAndSpeak, checkTimerFinished, timerLabel, clockText, timerCard |
| `js/04-workout-history.js` | Карточка таймера, график упражнения, прошлая тренировка | 5 КБ | barsChart, dayBar, detectGroup, sessionSummary, findPreviousWorkout, prevWorkoutBlock |
| `js/05-exercises.js` | Распознавание упражнений и схемы движений, выбор темы (skin) | 6 КБ | exInfo, exDemo, gymSummary, applySkin, musOf, musByText, two |
| `js/06-images.js` | ТОЛЬКО картинки (base64) и координаты мышц. 150 КБ — НЕ присылать в чат | 147 КБ |  |
| `js/07-muscles.js` | Мышцы, силуэты, миниатюры, список групп; здесь применяется тема | 7 КБ | exThumb, picture, body, newGroupBox, musClick, gymList, gymListOld, view, exMus, exBig, newPreview |
| `js/08-coach.js` | ИИ-тренер во время тренировки | 3 КБ | coachDraw, coachRun, coachTick, coachCard, coachClick, coachSave, coachLog |
| `js/09-gym.js` | Экран тренировки: внутри группы, запись подходов | 9 КБ | gymInside, vGymLog |
| `js/10-gym-stats.js` | Статистика тренировок и экспорт | 12 КБ | periodKey, periodLabel, spanCutoff, getAvailableExercisesForGroups, getAvailableGroupExercises, getFilteredWorkoutRecords, vGymStatsFreq, vGymStatsVol, vGymStats, buildExportText, vGymExport |
| `js/11-gym-side.js` | Отдых между подходами, подсобка | 4 КБ | restGap, sideCard, sideClick, restFor, restTxt, side, restRow |
| `js/12-ai.js` | ИИ: ключи, запросы, фото еды, разбор данных | 14 КБ | aiPost, aiCall, aiApi, aiDo, aiRun, aiFood, aiSettings, aiData, aiAsk, dynData, aiSend, vAiFull, aiClick, aiList, aiDraw, aiLoad, inp, aiMini |
| `js/13-back-voice.js` | Кнопка «назад», голосовой ввод, vGym() | 7 КБ | appBack, vShow, vHide, vStop, vListen, toWav, vEl |
| `js/14-food.js` | Еда: коктейли, приёмы пищи, разбор КБЖУ, график | 13 КБ | vGym, vGymBase, parseWords, parseKbju, pasteInfo, totals, mealCard, chartCard, blank, day |
| `js/15-plan.js` | Расчёт плана похудения | 13 КБ | cunBae, pBmr, pSim, planCalc, planNow, planCard, calcCard, planClick, cl, pAdapt, pTdee, r10, dwords |
| `js/16-food-extras.js` | Добавки в коктейли | 3 КБ | xBlock, xClick, xPool |
| `js/17-training-reminder.js` | Напоминание о тренировках на главном экране | 5 КБ | trCfg, trAuto, trStrip, trPanel, trClick, trDone |
| `js/18-measure-goal.js` | Замеры на фигуре, подсобные «по кругу», цель этапа, карточка дизайна | 14 КБ | measFigure, circCard, circClick, migSide, lastVal, navyBF, pgEst, pgScale, pgRate, pgForm, goalCard, goalClick, circToday, pgNum, pgProg |
| `js/19-food-view.js` | Сборка экрана «Еда», средние по неделям | 4 КБ | designCard, designClick, vFood, vFoodBase, weekKeyOf, computeWeeklyAverages |
| `js/20-body.js` | Экран «Тело», анализы | 17 КБ | vBody, labsText, imgB64, labScan, labsCard, labClick, vBodyBase, labNum, labFlag, labDraw |
| `js/21-export.js` | Выгрузка данных на вкладке «Ещё» | 6 КБ | buildMoreExport |
| `js/22-ui-settings.js` | Настройки внешнего вида (шрифты, цвета, тени) | 9 КБ | hexLum, themeCSS, applyUI, setUI, cssHex, uiCards |
| `js/23-reminders-more.js` | Уведомления о замерах, экран «Ещё», резервная копия | 9 КБ | measDates, remCfg, remindCards, scheduleReminders, vMore, vMoreBase, lastMeasDate |
| `js/24-render.js` | Шапка, добавление еды, render(), обработчики ввода | 7 КБ | head, preview, addBox, render, four |
| `js/25-events.js` | Главный обработчик нажатий (data-a) и изменений | 19 КБ |  |
| `js/26-boot.js` | Запуск: первый render() | 1 КБ |  |

## Тема «Красный» v3 (добавлено)
- `www/css/theme-v3.css` — подключается последним, переопределяет вид: фон, карточки (8 вариантов фона), три карточки с лицами, шапка тренировок, кнопки. Картинки — в `www/img/`.
- Шапка тренировок: фон `img/header-bg.webp` (макет без текста), надписи и даты живые поверх; в `js/17-training-reminder.js` добавлены число дня (`data-n`) и `.pl` для плюса.
