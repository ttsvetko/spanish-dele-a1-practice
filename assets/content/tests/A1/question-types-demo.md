# A1 — пример за всички типове въпроси

Този файл е техническа демонстрация на схемата, а не публикуван учебен тест. Примерите са кратки и служат за проверка на визуализацията и оценяването.

```json
{
  "schemaVersion": 1,
  "id": "a1-question-types-demo",
  "level": "A1",
  "unitId": "unidad-1",
  "title": "Демонстрация на типовете въпроси",
  "description": "Примерни задачи за разработка и тестове на интерфейса.",
  "questions": [
    {
      "id": "q-single",
      "type": "single-choice",
      "prompt": "Избери правилната форма: Yo ___ de Bulgaria.",
      "points": 1,
      "options": [
        {
          "id": "a",
          "text": "soy"
        },
        {
          "id": "b",
          "text": "eres"
        },
        {
          "id": "c",
          "text": "es"
        }
      ],
      "correctOptionId": "a",
      "feedback": "С yo използваме формата soy.",
      "hint": "Провери спрежението на ser."
    },
    {
      "id": "q-multiple",
      "type": "multiple-choice",
      "prompt": "Избери всички правилни форми на ser.",
      "points": 1,
      "options": [
        {
          "id": "a",
          "text": "soy"
        },
        {
          "id": "b",
          "text": "eres"
        },
        {
          "id": "c",
          "text": "somos"
        },
        {
          "id": "d",
          "text": "tenéis"
        }
      ],
      "correctOptionIds": [
        "a",
        "b",
        "c"
      ],
      "feedback": "Soy, eres и somos са форми на ser; tenéis е форма на tener."
    },
    {
      "id": "q-short",
      "type": "short-answer",
      "prompt": "Напиши на испански: Казвам се Ana.",
      "points": 1,
      "acceptedAnswers": [
        "Me llamo Ana."
      ],
      "feedback": "Използваме me llamo, за да кажем името си.",
      "hint": "Започни с местоимението me."
    },
    {
      "id": "q-blanks",
      "type": "fill-in-the-blanks",
      "prompt": "Попълни липсващите думи.",
      "points": 2,
      "text": "Yo {{b1}} de Bulgaria y {{b2}} 25 años.",
      "blanks": [
        {
          "id": "b1",
          "acceptedAnswers": [
            "soy"
          ]
        },
        {
          "id": "b2",
          "acceptedAnswers": [
            "tengo"
          ]
        }
      ],
      "feedback": "За произход използваме ser; за възраст — tener."
    },
    {
      "id": "q-matching",
      "type": "matching",
      "prompt": "Свържи испанските думи с преводите.",
      "points": 2,
      "pairs": [
        {
          "id": "p1",
          "left": "la casa",
          "right": "къщата"
        },
        {
          "id": "p2",
          "left": "el libro",
          "right": "книгата"
        }
      ],
      "feedback": "Съществителните се учат заедно с определителния член."
    },
    {
      "id": "q-ordering",
      "type": "ordering",
      "prompt": "Подреди думите в правилно изречение.",
      "points": 1,
      "items": [
        {
          "id": "i1",
          "text": "Me"
        },
        {
          "id": "i2",
          "text": "llamo"
        },
        {
          "id": "i3",
          "text": "Ana."
        }
      ],
      "correctOrder": [
        "i1",
        "i2",
        "i3"
      ],
      "feedback": "Местоимението me стои пред спрегнатия глагол."
    },
    {
      "id": "q-true-false",
      "type": "true-false",
      "prompt": "В испанския възрастта се изразява с tener.",
      "points": 1,
      "correctValue": true,
      "feedback": "Казваме Tengo 25 años."
    },
    {
      "id": "q-dropdown",
      "type": "dropdown",
      "prompt": "Избери правилната форма: Tú {{blank}} estudiante.",
      "points": 1,
      "options": [
        {
          "id": "a",
          "text": "soy"
        },
        {
          "id": "b",
          "text": "eres"
        },
        {
          "id": "c",
          "text": "es"
        }
      ],
      "correctOptionId": "b",
      "feedback": "При tú формата на ser е eres."
    },
    {
      "id": "q-categorization",
      "type": "categorization",
      "prompt": "Разпредели формите според глагола.",
      "points": 2,
      "categories": [
        {
          "id": "ser",
          "label": "ser"
        },
        {
          "id": "tener",
          "label": "tener"
        }
      ],
      "items": [
        {
          "id": "c1",
          "text": "somos",
          "correctCategoryId": "ser"
        },
        {
          "id": "c2",
          "text": "tienes",
          "correctCategoryId": "tener"
        },
        {
          "id": "c3",
          "text": "son",
          "correctCategoryId": "ser"
        },
        {
          "id": "c4",
          "text": "tengo",
          "correctCategoryId": "tener"
        }
      ],
      "feedback": "Сравни окончания и лицата в спреженията на двата глагола."
    }
  ],
  "order": 10
}
```
