# Modal: нативное поведение `<dialog>` и необходимые доработки

Статус: technical spike. Документ рассматривает lifecycle и способы закрытия Modal на базе HTML `<dialog>`. Top layer, фокусировка и scroll lock подробно разобраны отдельно:

- [Modal и browser top layer](./TOP_LAYER_ANALYSIS.md);
- [Нативное управление фокусом dialog](./FOCUS_MANAGEMENT.md);
- [Modal и блокировка прокрутки страницы](./SCROLL_LOCK.md).

## Краткий вывод

`<dialog>` полезен как платформенный primitive: `showModal()` помещает окно в top layer, создаёт `::backdrop`, делает фон inert, выполняет начальную фокусировку и обрабатывает платформенный close request. Но нативная модель не совпадает с контрактом controlled React Modal.

Особенно тщательно придётся реализовать:

1. синхронизацию React-пропа `open` с `showModal()` и отложенным `close()`;
2. перехват `cancel`, чтобы Escape не закрывал dialog раньше React-callback и exit-анимации;
3. собственный outside-click механизм вместо зависимости от нового `closedby`;
4. enter/exit lifecycle, потому что обычный `close()` немедленно удаляет окно из top layer;
5. единый маршрут всех запросов закрытия и защиту от повторных callbacks;
6. несколько окон: только верхнее принимает Escape/outside click, родитель нельзя закрыть раньше дочернего;
7. защиту от нативных путей, обходящих controlled API: `form[method="dialog"]`, прямой `close()`, изменение атрибута `open`;
8. cleanup при unmount, React Strict Mode и быстрых изменениях `open`.

То есть значительная часть поведения всё равно остаётся библиотечной. Нативный dialog даёт семантику, top layer и browser primitives, но не заменяет state machine Modal.

## Два источника состояния

У controlled-компонента существуют два состояния:

- публичное React-состояние — проп `open`;
- нативное состояние — `dialog.open` и присутствие элемента в top layer.

Источником истины должен оставаться React-проп. Нативное состояние является исполняемым состоянием платформы, которое компонент синхронизирует с пропом.

Нельзя рендерить `<dialog open={open}>`. Установка атрибута `open` показывает dialog немодально и не выполняет алгоритм `showModal()`. Ручное удаление `open` особенно опасно: [HTML Standard предупреждает](https://html.spec.whatwg.org/dev/interactive-elements.html#the-dialog-element), что при этом не срабатывает `close`, close requests перестают работать, а документ может остаться заблокированным modal dialog.

Базовые правила:

- переход `open: false → true` вызывает `showModal()` ровно один раз;
- повторный effect проверяет `dialog.open`, чтобы не вызвать метод повторно;
- переход `open: true → false` начинает exit-анимацию, но не вызывает `close()` немедленно;
- `close()` вызывается после завершения exit-анимации или safety timeout;
- после `close()` React-компонент может остаться смонтированным и ждать следующего открытия;
- прямое управление `open`-атрибутом запрещено.

## Рекомендуемая state machine

Минимальные внутренние состояния:

| Состояние | React `open` | `dialog.open` | Top layer | Интерактивность                     |
| --------- | ------------ | ------------- | --------- | ----------------------------------- |
| `closed`  | `false`      | `false`       | нет       | нет                                 |
| `opening` | `true`       | `true`        | да        | да                                  |
| `open`    | `true`       | `true`        | да        | да                                  |
| `closing` | `false`      | `true`        | да        | остаётся барьером до конца анимации |

Дополнительно нужен флаг уже отправленного запроса закрытия. Он не даёт Escape, pointer sequence и кнопке закрытия вызвать callback несколько раз до обновления controlled-пропа.

### Быстрые смены состояния

Нужно определить поведение для последовательностей:

- `false → true → false` до завершения enter;
- `true → false → true` во время exit;
- повторный запрос закрытия во время `closing`;
- размонтирование во время `opening` или `closing`.

При повторном открытии во время exit компонент отменяет таймер/ожидание закрытия, не вызывает `close()` и возвращается к `opening`/`open`. При unmount открытый нативный dialog должен быть корректно закрыт и удалён из общего реестра; cleanup не должен отправлять пользовательский callback.

## Нативные события dialog

### `cancel`

`cancel` возникает при platform close request: обычно Escape на desktop, системная кнопка Back на некоторых mobile-платформах или `requestClose()`. Событие cancelable и не всплывает. Если не вызвать `preventDefault()`, браузер сразу закрывает dialog, после чего отправляет `close`. [Описание события `cancel`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/cancel_event).

Для controlled Modal обработчик должен **всегда** вызывать `preventDefault()`, независимо от `closeOnEscapeKeyDown`:

- при `true` — отправить один React-запрос закрытия;
- при `false` — ничего больше не делать;
- в обоих случаях нативный dialog остаётся открытым до решения controlled lifecycle.

Если вызывать `preventDefault()` только при `false`, то при `true` браузер закроет dialog немедленно: exit-анимация исчезнет, scroll lock и стек снимутся раньше обновления пропа, а React некоторое время будет считать Modal открытым.

Название `closeOnEscapeKeyDown` уже платформенного понятия close request. Нужно решить, распространяется ли проп на mobile Back. Предпочтительно документировать его как управление Escape и эквивалентным platform dismiss; иначе потребуется отдельный `keydown`-обработчик, а часть нативного close-watcher поведения потеряется.

### `close`

`close` отправляется после фактического закрытия и не является cancelable. Это подтверждение нативного результата, а не пользовательский запрос закрытия.

В штатном controlled lifecycle `close` ожидается после внутреннего `dialog.close()`. Если он пришёл при `open=true`, значит dialog закрыли в обход API. Компонент должен как минимум обнаружить рассинхронизацию. Возможные политики:

- development warning и повторное открытие;
- callback об ошибочном внешнем закрытии;
- запрет выдачи публичного DOM ref, позволяющего вызвать `close()`.

Автоматически трактовать любой `close` как нормальный `onOpenChange(false)` рискованно: это легализует обход анимации, стека и проверки дочерних окон.

### `beforetoggle` и `toggle`

Эти события отражают изменение `open`-состояния dialog. `beforetoggle` при открытии cancelable, при закрытии — нет; `toggle` не cancelable и может coalesce несколько быстрых изменений в одно событие. [`beforetoggle` получил Baseline 2024](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/beforetoggle_event), а MDN всё ещё предупреждает о расхождениях поддержки событий именно на dialog.

Поэтому они полезны для диагностики и progressive enhancement, но не должны быть единственным источником lifecycle:

- `toggle` не является сигналом окончания CSS-анимации;
- coalescing не позволяет считать каждое событие отдельным переходом;
- `beforetoggle` закрытия нельзя использовать для отмены закрытия;
- component state надёжнее строить от React-пропа и собственных фаз.

## `closeOnEscapeKeyDown`

### Требуемый алгоритм

1. Слушать `cancel` непосредственно на dialog.
2. Сразу вызвать `event.preventDefault()`.
3. Проверить в Modal manager, что окно является верхним активным.
4. Если над Modal открыт принадлежащий ему popup, сначала дать popup обработать dismiss по своей политике.
5. Если `closeOnEscapeKeyDown=false`, завершить обработку без передачи попытки родителю.
6. Если запрос уже отправлен или Modal находится в `closing`, ничего не повторять.
7. Вызвать публичный callback с причиной `escapeKeyDown`, если reason войдёт в API.
8. Дождаться `open=false`, проиграть exit и только затем вызвать `dialog.close()`.

Нативный close watcher уже направляет Escape верхнему modal dialog. Spike подтвердил в Chromium, Firefox и WebKit, что один Escape вызывает `cancel` только у верхнего вложенного dialog. Тем не менее проверка верхнего элемента в собственном реестре нужна для согласования с exit-фазой, popup и ошибочными комбинациями controlled-пропов.

### Почему не только `keydown`

Глобальный `document.keydown` потребовал бы вручную определять верхний слой и конкурировать с popup. Он также не покрывает platform Back. `cancel` лучше соответствует нативной модели; `keydown` может понадобиться лишь как дополнительная координация с библиотечным стеком floating-компонентов.

## `closeOnOutsideClick`

### Нативный `closedby` пока не подходит как основа

`closedby="any"` добавляет light dismiss, а `closerequest`/`none` ограничивают виды нативного закрытия. Но [свойство `closedBy` пока не является Baseline](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/closedBy): стабильный Safari его не поддерживает. Возможность слишком новая для принятой двухлетней browser matrix.

Кроме поддержки есть архитектурная проблема: нативный light dismiss сам вызывает close request и при отсутствии отмены закрывает dialog. Controlled-компоненту всё равно пришлось бы перехватывать `cancel`, сопоставлять причину и откладывать фактическое закрытие ради анимации.

На первой версии разумно не зависеть от `closedby` и реализовать outside click самостоятельно. Позже его можно использовать как progressive enhancement только после проверки совместимости с reason, анимацией и вложенными окнами.

### Особенность `::backdrop`

`::backdrop` — псевдоэлемент, его нельзя получить как DOM-узел и повесить на него отдельный React handler. Pointer event над backdrop обычно ретаргетится в `<dialog>`. Но `event.target === event.currentTarget` недостаточно: target также будет dialog при нажатии на его собственный padding или пустую область.

Нужно одновременно проверить:

- событие относится к верхнему активному dialog;
- target/composed path не относится к содержимому поверхности;
- координаты находятся за геометрическими границами поверхности;
- pointerdown и pointerup начались и закончились снаружи одного и того же Modal;
- pointer не был отменён и последовательность не стала drag/scroll gesture.

Лучше иметь явный внутренний `surface` и считать outside относительно него, а не относительно browser box самого dialog. Это также отделяет кликабельную подложку от padding и теней.

### Почему нельзя закрывать на одном `pointerdown`

Закрытие только по `pointerdown` ошибочно для сценариев:

- пользователь начал drag внутри и отпустил снаружи;
- начал на backdrop и отпустил внутри;
- touch-жест использовался для прокрутки;
- произошло `pointercancel`;
- popup визуально находится за пределами surface, но логически принадлежит Modal.

Нативный алгоритм light dismiss сравнивает ближайший dialog для `pointerdown` и `pointerup` и закрывает только при совпадении. Собственная реализация должна сохранить аналогичную защиту.

### Вложенные окна

Outside sequence относится только к верхнему Modal. Прозрачный `::backdrop` вложенного окна остаётся pointer-барьером. При `closeOnOutsideClick=false` событие поглощается: попытка не должна переходить к родителю. Родитель начинает принимать новые pointer sequences только после фактического закрытия дочернего dialog.

### Popup внутри Modal

Клик по Hint/Dropdown не должен считаться внешним, даже если popup портирован в отдельный host. Для contextual host внутри dialog composed path остаётся внутри активного Modal. Если API допускает иные контейнеры, outside-click manager должен уметь регистрировать логически принадлежащие области, иначе popup будет закрывать Modal.

## Единый маршрут запросов закрытия

Все пользовательские источники должны сходиться в одну внутреннюю функцию `requestClose(reason)`:

- Escape/platform close request;
- outside click;
- кнопка-крестик;
- action «Отмена»;
- action «Подтвердить», если продукт закрывает окно после действия.

Функция должна:

1. проверить верхний Modal и отсутствие открытых дочерних окон;
2. проверить соответствующий проп разрешения;
3. дедуплицировать запрос;
4. вызвать callback ровно один раз;
5. не вызывать `dialog.close()` и не менять React-проп самостоятельно.

Настройки `closeOnEscapeKeyDown` и `closeOnOutsideClick` относятся только к своим причинам. Они не должны отключать явную кнопку закрытия или действия, если API не определит отдельное правило.

## Анимация

### Почему `close()` нельзя вызывать сразу

Обычный `dialog.close()` немедленно снимает `open`, удаляет dialog и `::backdrop` из top layer, разблокирует фон и инициирует восстановление фокуса. После этого exit-анимацию поверхности и backdrop уже невозможно надёжно показать.

Нужен управляемый exit:

1. React получает `open=false`.
2. Внутренняя фаза становится `closing`, но нативный dialog остаётся открытым.
3. CSS анимирует opacity/transform поверхности и фон backdrop.
4. Modal остаётся верхним интерактивным барьером.
5. После завершения всех требуемых переходов вызывается `dialog.close()`.
6. Только затем освобождаются top-layer registration, focus restoration и scroll lock.

### CSS `overlay` и discrete transitions

Современный платформенный путь использует `@starting-style`, transition для `display` и `overlay`, а также `transition-behavior: allow-discrete`. [MDN описывает этот механизм для dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#animating_dialogs).

Он не должен быть единственной реализацией первой версии:

- поддержка составляющих появилась в браузерах в разное время;
- целевая политика включает версии за последние два года;
- controlled lifecycle всё равно должен знать, когда завершить стек, scroll lock и callbacks;
- сложнее обработать interruption и разные длительности поверхности/backdrop.

Надёжнее держать dialog открытым собственной фазой `closing` и вызвать `close()` по `transitionend`/`animationend` с safety timeout. `overlay` можно добавить позднее как enhancement, но нельзя допустить двойного завершения.

### Детали завершения анимации

- Не считать первый попавшийся `transitionend` окончанием всей композиции.
- Фильтровать target и свойства либо считать максимальную длительность поверхности и backdrop.
- Обрабатывать `transitioncancel`.
- Иметь timeout чуть больше вычисленной длительности на случай отсутствия события.
- При `prefers-reduced-motion: reduce` завершать синхронно или через минимальный технический тик, сохраняя порядок lifecycle.
- При повторном открытии отменять exit cleanup и не вызывать запланированный `close()`.
- Не привязывать JS к захардкоженному времени, если duration задаётся токеном и может измениться.

### Enter-анимация

`showModal()` вызывается до enter-анимации, иначе поверхность анимируется в обычном stacking context. После вызова нужно надёжно установить начальное состояние до конечного: через CSS animation, `@starting-style` при допустимой поддержке либо принудительное разделение кадров. Реализация должна быть проверена при повторном открытии того же DOM-узла.

## Нативные формы и `returnValue`

`<form method="dialog">` и кнопка с `formmethod="dialog"` автоматически закрывают dialog и записывают `returnValue`. Это удобно для автономного HTML, но обходит controlled lifecycle и exit-анимацию. Внутри библиотечного Modal произвольный пользовательский контент может случайно содержать такой form.

Варианты политики:

- объявить `method="dialog"` неподдерживаемым и документировать обычный React submit;
- перехватывать `submit`, отменять нативное закрытие и переводить его в библиотечный request close;
- поддержать отдельный контролируемый integration API с reason/result.

Глобальный перехват любого submit нежелателен: обычная форма внутри Modal может не предполагать закрытие. Если поддерживать native dialog forms, нужно распознавать именно effective method `dialog`, учитывать submitter, validation и `formnovalidate`.

`returnValue` не должен становиться параллельным публичным состоянием без отдельного решения API. При повторном использовании DOM-узла старое значение сохраняется, поэтому его придётся сбрасывать при открытии, если библиотека начнёт на него опираться.

## `requestClose()` и imperative API

[`requestClose()` получил Baseline только в мае 2025 года](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/requestClose), поэтому он не подходит как обязательная основа для всего двухлетнего browser window без fallback.

У него есть полезная семантика: он отправляет `cancel`, и запрос можно запретить. Но публичный вызов всё равно обходит React-проп, reason policy и проверку дочерних окон, если не обёрнут библиотекой.

Для выбранного controlled API:

- внутренние кнопки могут напрямую вызывать общую React-функцию `requestClose(reason)`;
- нативный `requestClose()` можно использовать только как внутренний enhancement;
- наружу не следует обещать поддержку прямых `showModal()`, `close()` и `requestClose()` через DOM ref;
- если imperative handle появится позже, он должен вызывать библиотечный controlled маршрут, а не нативные методы напрямую.

## Несколько Modal

Нативный top layer правильно располагает позднее показанный dialog выше предыдущих, а Escape адресуется верхнему окну. Этого недостаточно для полного контракта.

Modal manager всё равно нужен для:

- определения активного экземпляра во время opening/closing;
- родительско-дочерних связей;
- запрета закрытия родителя при открытом ребёнке;
- прозрачного backdrop вложенного окна;
- общего scroll lock;
- portal host верхнего Modal;
- восстановления фокуса на opener родителя;
- дедупликации Escape/outside click;
- корректного cleanup при размонтировании части React-дерева.

Важно: дочерний Modal остаётся верхним до фактического `close()` после exit-анимации. Родитель не должен начать принимать Escape или pointer events сразу после изменения дочернего React-пропа на `false`.

## Ошибочные и граничные состояния

### Повторный `showModal()`

Вызов должен быть idempotent на уровне React-effect: перед ним проверяется `dialog.open`. Вызов `showModal()` для уже открытого немодального dialog может бросить `InvalidStateError`. Реализация должна различать ожидаемое своё состояние и внешнее вмешательство.

### React Strict Mode

Effects в development могут выполнять setup/cleanup повторно. Нельзя в cleanup каждого effect безусловно закрывать dialog, снимать общий scroll lock или удалять запись другого lifecycle. Регистрация должна иметь стабильный instance id и идемпотентный release.

### Unmount открытого Modal

Хотя controlled-контракт должен рекомендовать сначала `open=false`, React-поддерево может исчезнуть целиком. Cleanup обязан:

- удалить экземпляр из manager;
- не оставить страницу заблокированной;
- активировать корректный нижний Modal, если он существует;
- безопасно восстановить фокус;
- отменить animation timers и observers;
- не вызывать пользовательский close callback как побочный эффект unmount.

### DOM relocation и разные documents

Если dialog перемещён между documents, iframe или portal target размонтирован, его top-layer и manager-контекст меняются. Первая версия может объявить relocation открытого Modal неподдерживаемым, но cleanup должен ориентироваться на `ownerDocument`, а не на глобальный `document`.

## Стили браузера, которые нужно нормализовать

UA-стили dialog нельзя считать дизайн-системой. Компоненту потребуется явно определить:

- border, padding, background и color;
- width/max-width/max-height;
- `margin` и центрирование;
- overflow поверхности и content area;
- `::backdrop`;
- box shadow и border radius;
- mobile layout и safe-area insets;
- печать и forced-colors/high-contrast поведение.

Не следует задавать `tabindex` самому `<dialog>`: стандарт это запрещает. Стратегия initial focus описана в отдельном focus-документе.

## Результаты spike

В Chromium, Firefox и WebKit подтверждено:

- один Escape закрывает только верхний вложенный dialog;
- `cancel.preventDefault()` оставляет dialog открытым при `closeOnEscapeKeyDown=false`;
- разрешённый Escape можно преобразовать в React-запрос закрытия;
- собственный backdrop handler закрывает окно при `closeOnOutsideClick=true`;
- backdrop click не закрывает окно при `closeOnOutsideClick=false`;
- Hint может поглотить первый Escape, оставив Modal открытым;
- contextual portal host сохраняет интерактивный popup внутри top-layer subtree.

Текущий spike закрывает outside click на `pointerdown` для демонстрации. Это **не production-алгоритм**: production-версия должна сопоставлять pointerdown/pointerup и обрабатывать `pointercancel`, drag и touch.

## Приоритеты реализации

### Критические

1. Controlled state machine и идемпотентная синхронизация с `showModal()`/`close()`.
2. Безусловный `preventDefault()` в `cancel` и единый request-close pipeline.
3. Управляемая exit-анимация до фактического `close()`.
4. Надёжный outside pointer sequence без зависимости от `closedby`.
5. Modal manager для верхнего окна, вложенности и cleanup.
6. Защита от native close paths, обходящих controlled API.

### Высокие

7. Interruption анимаций и быстрые изменения `open`.
8. Popup-aware Escape и outside click.
9. Strict Mode, unmount и восстановление после рассинхронизации.
10. Mobile Back, touch и real-device Safari iOS/Chrome Android.

### Progressive enhancement

11. `requestClose()` как внутреннее улучшение после проверки поддержки.
12. `closedby` после появления стабильной Safari-поддержки.
13. `@starting-style`, `overlay` и discrete transitions как CSS-enhancement, но не единственный lifecycle.

## Рекомендуемая целевая архитектура

`<dialog>` можно выбрать основой, если принять, что он является platform primitive, а не готовым Modal:

```text
React open prop
      │
      ▼
Modal state machine ───── animation controller
      │                         │
      ├──── Modal manager ──────┤
      │     stack / nesting     │
      │     scroll lock         │
      │     portal host         │
      ▼                         ▼
showModal()              delayed close()
      ▲
      │
cancel / pointer sequence / close button
      │
      └──── requestClose(reason) ──── React callback
```

Основной компромисс: `<dialog>` уменьшает объём работ по семантике, top layer и части focus management, но наиболее продуктово значимые части — controlled lifecycle, настройки закрытия, анимация, стек и интеграция overlays — остаются ответственностью Admiral.
