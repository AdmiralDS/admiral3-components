# Modal и browser top layer

Статус: архитектурное исследование top layer. Остальные требования и API `Modal` рассматриваются отдельно.

## Область исследования

Документ рассматривает только:

- устройство browser top layer;
- положение modal `<dialog>` относительно обычных stacking contexts;
- совместимость с portal-based и popover-компонентами;
- адаптацию floating-компонентов Admiral;
- самописные и сторонние popup;
- chat widgets, onboarding tours, toast и browser extensions, которым может понадобиться отображение поверх Modal.

Controlled API, scroll lock, размеры, layout, общая focus-management модель и прочие аспекты Modal намеренно не рассматриваются. `inert`, Escape и lifecycle упоминаются только в связи с взаимодействием слоёв.

## Краткий вывод

Top layer гарантирует положение элемента выше обычного документа, но создаёт отдельную систему слоёв:

- обычный `z-index` не может поднять overlay над modal dialog;
- portal в `document.body` физически не является потомком `<dialog>`;
- внешний popup может оказаться не только под Modal, но и внутри `inert`-части документа;
- порядок top-layer элементов определяется временем их добавления, а не числовыми уровнями;
- Admiral может адаптировать собственные компоненты, но не может автоматически исправить чужой `createPortal(..., document.body)`;
- требование «любой внешний overlay должен работать поверх Modal» требует явной интеграции всех участников либо отказа от top-layer Modal.

## Как устроен top layer

Top layer — управляемый браузером ordered set, который отображается выше корневого stacking context документа. В него могут попадать:

- `<dialog>`, открытый через `showModal()`;
- элементы, показанные через Popover API;
- fullscreen-элементы;
- другие элементы, для которых стандарт определяет такое поведение.

Top layer существует отдельно для каждого `Document`.

### Выше любого `z-index`

Даже максимальный практический `z-index` обычного элемента не позволяет ему конкурировать с top layer. `z-index` продолжает упорядочивать потомков одного top-layer элемента, но не переставляет сам элемент относительно соседей в top layer.

### Временной порядок

- новый элемент добавляется в конец ordered set;
- последний добавленный элемент отображается выше предыдущих;
- числового аналога `z-index` нет;
- CSS не позволяет напрямую переставить элементы;
- порядок меняется косвенно через `showModal()`, `close()`, `showPopover()` и `hidePopover()`.

Popover, показанный после Modal, может оказаться выше него. Modal, открытый после popover, окажется выше либо вызовет предусмотренное стандартом закрытие некоторых popover. Это временная последовательность, а не политика «toast всегда выше modal».

### DOM-положение не меняется

Top layer меняет отображение box, но не переносит DOM-узел. Сохраняются DOM-родитель и React context. Поэтому popover может визуально находиться в top layer и одновременно оставаться DOM-потомком `<dialog>`.

### `::backdrop`

Backdrop отображается непосредственно под связанным top-layer элементом и выше предыдущих слоёв. Несколько элементов могут создать несколько backdrop. Обычный `z-index` не может поместить элемент документа между top-layer элементом и его backdrop.

### Top layer не является доступным контейнером

У него нет DOM-узла, в который можно выполнить `appendChild()` или React Portal. Его нельзя выбрать селектором или отсортировать напрямую. Попадание в top layer возможно только через соответствующий платформенный API.

## Modal dialog и `inert`

`showModal()` добавляет dialog в top layer и блокирует документ: всё, кроме верхнего modal dialog и его flat-tree descendants, становится `inert`.

Поэтому интеграция popup имеет два независимых критерия:

1. находится ли popup визуально выше Modal;
2. является ли он частью активного dialog и доступен ли для взаимодействия и фокуса.

Одной видимости top-layer popup недостаточно для признания интеграции корректной.

## Почему portal в `document.body` конфликтует с Modal

```tsx
createPortal(<Dropdown />, document.body);
```

Dropdown может быть дочерним в React tree, но в DOM он находится вне `<dialog>`. Следствия:

- он остаётся в обычном stacking context;
- `z-index` не поднимает его над Modal;
- он может попасть в `inert`-часть документа;
- React event bubbling не исправляет native hit testing, stacking и фокус.

## Contextual portal host для Admiral

Каждый Modal может создать контейнер внутри своего `<dialog>`:

```text
dialog
├── surface и content
└── floating portal host
    ├── Hint
    ├── Dropdown
    └── DatePicker
```

Общий `FloatingPortal` выбирает явно переданный `container`, затем ближайший host из React context, а вне Modal — `targetElement.ownerDocument.body`. Вложенный Modal предоставляет собственный ближайший host.

### Преимущества

- popup физически остаётся внутри нужного dialog;
- сохраняется текущая positioning-система;
- вне Modal сохраняется прежний portal в `body`;
- изменение можно внедрить централизованно;
- вложенность разрешается через ближайший context.

### Результат spike

Spike с интерактивным `Hint` в Chromium, Firefox и WebKit подтвердил:

- body portal остаётся вне dialog;
- локальный host делает Hint потомком нужного dialog;
- Hint принимает pointer interaction;
- вложенный Modal получает собственный Hint host;
- Escape может сначала закрыть Hint, не закрывая Modal.

Это подтверждает принцип только для контролируемых библиотекой компонентов.

### Риски и стоимость

- меняется инфраструктура всех floating-компонентов Admiral;
- каждый компонент и их комбинации нужно проверять отдельно;
- host нельзя помещать в обрезающий scroll-контейнер;
- `transform`, `filter` и `perspective` предков могут изменить containing block для `position: fixed`;
- outside click и Escape должны учитывать портальные дочерние слои;
- нужны проверки iframe, Shadow DOM, разных `Document` и размонтирования host;
- подход не исправляет компоненты, которые не используют совместимый portal.

### API для сторонних компонентов

Для настройки чужого popup может понадобиться публичный hook:

```tsx
const container = useModalPortalContainer();
return <ExternalDropdown portalContainer={container} />;
```

Это не `portalContainer` для самого Modal. Это доступ к host его floating-содержимого. Потребитель всё равно должен найти настройку внешней библиотеки, передать контейнер и проверить её поведение.

## Popover API как альтернатива portal

Popup можно оставить React-потомком Modal и показать через `showPopover()`:

```tsx
<dialog>
  <button>Открыть Hint</button>
  <div popover="manual">Hint</div>
</dialog>
```

DOM-узел остаётся внутри dialog, но отображается в top layer. React Portal может стать ненужным.

### Что даёт Popover API

- top layer без глобального `z-index`;
- `showPopover()`, `hidePopover()`, `togglePopover()`;
- `:popover-open`, `beforetoggle` и `toggle`;
- режимы `auto`, `manual`, `hint`;
- native light dismiss и Escape в соответствующих режимах;
- browser-managed отношения порядка.

### Чего он не даёт

Popover API не вычисляет placement, offset, flip, collision detection и реакцию на scroll/resize. Текущие `useFloating`, `getBoundingClientRect()`, `FakeTarget` и `flex-direction` остаются полезными. CSS Anchor Positioning — отдельная технология со своей матрицей поддержки.

### `manual`

Даёт top layer, но библиотека продолжает самостоятельно управлять Escape, outside click и отношениями popup. Это наиболее контролируемый вариант, но использует лишь часть возможностей API.

### `auto`

Даёт light dismiss и нативный stack, однако новый несвязанный `auto` popover закрывает предыдущий, а `showModal()` закрывает некоторые popover. Нативная модель может не совпасть с отношениями Hint и Dropdown. В Safari iOS 17–18.2 light dismiss был реализован не полностью.

### `hint`

Лучше разделяет подсказки и `auto` popover, но на 30 октября 2026 года не поддерживается стабильным Safari и Safari iOS. Поддержка есть только в Safari Technology Preview; согласованные реализации Chromium и Firefox также сравнительно новые. Режим требует fallback.

### Риски временного порядка

Поздно показанный popover может перекрыть Modal. Числовых приоритетов нет. Для изменения порядка приходится hide/show, что может затронуть события, фокус и анимацию. Переход на Popover API заменяет `z-index`-политику последовательностью платформенных вызовов.

### Стоимость миграции

- переработка lifecycle floating-компонентов;
- синхронизация React state с Popover API;
- сохранение positioning engine;
- fallback для новых режимов;
- тестирование комбинаций разных popover и нескольких Modal;
- поддержка двух путей во время миграции.

Popover API может убрать `createPortal`, но не обязательно уменьшит общий объём floating-инфраструктуры.

## Самописные и сторонние popup

### Без portal

Popup остаётся потомком dialog, но может обрезаться `overflow`. Для выхода из clipping нужен локальный host, Popover API или иная структура.

### Настраиваемый portal

Компонент с `container`, `portalContainer`, `appendTo`, `getPopupContainer` или `menuPortalTarget` можно направить в host Modal. Также подходит возможность отключить portal.

### Жёсткий portal в `body`

Такой компонент несовместим с top-layer Modal. Modal не может перехватить чужой `createPortal` или исправить его CSS. Возможные действия: доработать, заменить, отключить portal, перейти на Popover API или не использовать компонент внутри Modal.

Даже при наличии container необходимо проверить DOM-положение, pointer interaction, keyboard navigation, Escape, outside click, scroll/repositioning, вложенность и удаление host.

## Глобальные overlays

### Chat widgets

Чат часто использует внешний script, iframe, Shadow DOM или body portal. Если vendor не позволяет выбрать container, обычный widget останется под Modal. Top-layer widget, открытый позже, может оказаться выше, но его DOM-принадлежность и `inert` всё равно требуют проверки.

Возможные политики:

1. скрывать чат при Modal;
2. закрывать Modal перед чатом;
3. направлять widget в host;
4. использовать совместимый top-layer механизм;
5. отказаться от top-layer Modal, если чат обязан быть выше любого окна.

### Onboarding tours

Обычный глобальный tour overlay окажется под Modal. Можно приостанавливать tour, ограничивать шаг содержимым Modal, закрывать Modal, интегрировать tour с host либо переводить tour в top layer. Последний вариант требует согласовать временной порядок tour, backdrop и Modal без числовых уровней.

### Toast

Toast-container с высоким `z-index` останется под Modal. Возможные политики: рендерить toast в host верхнего Modal, откладывать уведомления, использовать Popover API либо строить общую top-layer инфраструктуру. Если toast всегда должен быть выше, его временной порядок придётся поддерживать явно.

### Browser extensions

Browser chrome и нативный UI могут находиться вне document top layer. Внедрённый DOM, iframe или Shadow DOM может остаться под Modal. Приложение не контролирует их container и не может гарантировать совместимость со всеми password managers и accessibility extensions.

## Сравнение стратегий

| Стратегия | Что решает | Ограничения |
| --- | --- | --- |
| `<dialog>` + contextual host | Адаптирует существующие Admiral portals | Не исправляет чужие body portals; нужен integration API |
| `<dialog>` + `popover="manual"` | Даёт popup top layer | Поведение и позиционирование остаются на библиотеке |
| `<dialog>` + `popover="auto"` | Добавляет light dismiss и stack | Взаимное закрытие может не совпасть с требованиями |
| `<dialog>` + `popover="hint"` | Разделяет hint и auto stacks | Нет стабильной поддержки Safari |
| Гибрид context + Popover API | Позволяет миграцию по компонентам | Две инфраструктуры и больше тестов |
| Modal вне top layer | Сохраняет единую `z-index`-систему | Нет top-layer гарантии |

## Критерий применимости top-layer Modal

Подход совместим с приложением, если оно контролирует большую часть overlays, сторонние библиотеки принимают container, а chat/tour/toast имеют modal-aware политику.

Top layer становится системным ограничением, если неконтролируемые overlays должны гарантированно быть выше Modal, используются жёсткие body portals, chat обязан оставаться интерактивным поверх любого окна или потребителям нельзя предъявить требования по интеграции.

В этих случаях отказ от top-layer Modal может быть более предсказуемым решением общей layer architecture.

## Вопросы до выбора архитектуры

1. Какие overlays уже используются потребителями Admiral?
2. Какие из них жёстко портируются в `body`?
3. Какие позволяют передать container?
4. Должны ли chat widgets быть интерактивными поверх Modal?
5. Может ли onboarding tour работать одновременно с Modal?
6. Должны ли toast всегда быть выше Modal?
7. Готовы ли мы предоставить `useModalPortalContainer()`?
8. Готовы ли потребители настраивать сторонние popup?
9. Нужна ли общая top-layer инфраструктура для Modal, popup, tour и toast?

## Предварительная рекомендация

Admiral-компоненты технически можно адаптировать через contextual portal host, а подходящие компоненты постепенно переводить на Popover API с сохранением positioning engine.

Это решает только контролируемую часть экосистемы. Если произвольные body portals должны гарантированно работать поверх Modal, это аргумент против top-layer реализации, а не задача для дополнительного `z-index`.

## Источники

- [CSS Positioned Layout Module Level 4: Top Layer](https://www.w3.org/TR/css-position-4/#top-layer)
- [HTML Standard: dialog](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element)
- [HTML Standard: Popover](https://html.spec.whatwg.org/multipage/popover.html)
- [MDN: Top layer](https://developer.mozilla.org/en-US/docs/Glossary/Top_layer)
- [MDN: Using the Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using)
- [WebKit Technology Preview: `popover=hint`](https://webkit.org/blog/18194/release-notes-for-safari-technology-preview-251/)
- [Firefox 125: Popover API](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/125)
