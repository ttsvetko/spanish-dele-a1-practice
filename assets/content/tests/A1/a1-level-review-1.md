# Преговор за цяло ниво A1 по испански език

Комплексен тест за проверка на ключовите граматически и лексикални умения за ниво A1 (кастилски испански).

```json
{
  "schemaVersion": 1,
  "id": "a1-level-review",
  "level": "A1",
  "title": "Преговор за цяло ниво A1 по испански език",
  "description": "Комплексен тест за проверка на ключовите граматически и лексикални умения за ниво A1 (кастилски испански).",
  "order": 30,
  "questions": [
    {
      "id": "q1",
      "type": "single-choice",
      "prompt": "Избери правилната форма на глагола *ser*: «Ellos ___ de Madrid y ___ estudiantes.»",
      "points": 1,
      "options": [
        { "id": "a", "text": "son / son" },
        { "id": "b", "text": "están / son" },
        { "id": "c", "text": "son / están" }
      ],
      "correctOptionId": "a",
      "hint": "Помисли за произход и постоянна характеристика/професия в множествено число.",
      "feedback": "Правилно е «son / son», защото *ser* изразява произход и идентичност/професия за *ellos*."
    },
    {
      "id": "q2",
      "type": "dropdown",
      "prompt": "Избери правилния определителен член за «___ agua fría».",
      "points": 1,
      "options": [
        { "id": "a", "text": "El" },
        { "id": "b", "text": "La" },
        { "id": "c", "text": "Los" }
      ],
      "correctOptionId": "a",
      "hint": "Съществителното е женски род, но започва с ударено *a* в единствено число.",
      "feedback": "Пред съществителни от женски род в единствено число, които започват с ударено *a-* или *ha-*, се използва *el* («el agua fría»)."
    },
    {
      "id": "q3",
      "type": "fill-in-the-blanks",
      "prompt": "Попълни правилните форми на глагола *tener* в сегашно време.",
      "points": 2,
      "text": "Yo {{b1}} veinte años y mi hermana {{b2}} dos gatos.",
      "blanks": [
        { "id": "b1", "acceptedAnswers": ["tengo"] },
        { "id": "b2", "acceptedAnswers": ["tiene"] }
      ],
      "hint": "Глаголът *tener* е неправилен в 1 л. ед.ч. и има промяна *e > ie* в 3 л. ед.ч.",
      "feedback": "Правилните форми са *tengo* (за *yo*) и *tiene* (за *mi hermana*)."
    },
    {
      "id": "q4",
      "type": "true-false",
      "prompt": "В кастилския испански формата *vosotros* се използва за обръщение към група хора в неформална обстановка.",
      "points": 1,
      "correctValue": true,
      "hint": "Помисли за разликата между *vosotros* и *ustedes* в Испания.",
      "feedback": "Вярно. В Испания *vosotros/vosotras* е обичайната форма за «вие» в неформални ситуации."
    },
    {
      "id": "q5",
      "type": "multiple-choice",
      "prompt": "Кои думи са съществителни от МЪЖКИ род в единствено число?",
      "points": 2,
      "options": [
        { "id": "a", "text": "el problema" },
        { "id": "b", "text": "la mano" },
        { "id": "c", "text": "el mapa" },
        { "id": "d", "text": "la flor" }
      ],
      "correctOptionIds": ["a", "c"],
      "hint": "Внимавай с думи с гръцки произход, завършващи на *-ma* или *-pa*.",
      "feedback": "*El problema* и *el mapa* са от мъжки род; *la mano* и *la flor* са от женски род."
    },
    {
      "id": "q6",
      "type": "matching",
      "prompt": "Свържи въпросителната дума с подходящия отговор.",
      "points": 2,
      "pairs": [
        { "id": "p1", "left": "¿Dónde vives?", "right": "En Valencia." },
        { "id": "p2", "left": "¿Cuándo empieza la clase?", "right": "A las nueve." },
        { "id": "p3", "left": "¿Cuánto cuesta el café?", "right": "Dos euros." }
      ],
      "hint": "*Dónde* пита за място, *cuándo* за време, а *cuánto* за количество/цена.",
      "feedback": "*¿Dónde?* -> място (*En Valencia*), *¿Cuándo?* -> час/време (*A las nueve*), *¿Cuánto?* -> цена (*Dos euros*)."
    },
    {
      "id": "q7",
      "type": "ordering",
      "prompt": "Подреди думите в естествено изречение в сегашно време.",
      "points": 2,
      "items": [
        { "id": "i1", "text": "trabaja" },
        { "id": "i2", "text": "María" },
        { "id": "i3", "text": "en" },
        { "id": "i4", "text": "una oficina" },
        { "id": "i5", "text": "cada día." }
      ],
      "correctOrder": ["i2", "i1", "i3", "i4", "i5"],
      "hint": "Започни с подлога *María*, следван от спрегнатия глагол *trabaja*.",
      "feedback": "Правилният ред е: «María trabaja en una oficina cada día.»"
    },
    {
      "id": "q8",
      "type": "short-answer",
      "prompt": "Напиши с думи на испански числото 15.",
      "points": 1,
      "acceptedAnswers": ["quince"],
      "hint": "Числото е между 10 и 20 и се пише с една дума.",
      "feedback": "Числото 15 на испански е *quince*."
    },
    {
      "id": "q9",
      "type": "single-choice",
      "prompt": "Избери правилната форма за съществуване: «En la mesa ___ dos libros.»",
      "points": 1,
      "options": [
        { "id": "a", "text": "hay" },
        { "id": "b", "text": "está" },
        { "id": "c", "text": "son" }
      ],
      "correctOptionId": "a",
      "hint": "Използваме безлична форма за неопределено съществуване на предмети.",
      "feedback": "Формата *hay* е неизменяема и показва съществуване/наличие на нещо."
    },
    {
      "id": "q10",
      "type": "dropdown",
      "prompt": "Избери правилната форма на *estar* за местоположение: «El hotel ___ cerca de la estación.»",
      "points": 1,
      "options": [
        { "id": "a", "text": "está" },
        { "id": "b", "text": "es" },
        { "id": "c", "text": "están" }
      ],
      "correctOptionId": "a",
      "hint": "Местоположението в пространството се изразява с *estar*, а подлогът е в единствено число.",
      "feedback": "За местоположение на един обект (*el hotel*) използваме *está*."
    },
    {
      "id": "q11",
      "type": "categorization",
      "prompt": "Разпредели думите по граматичен род и число.",
      "points": 2,
      "categories": [
        { "id": "c1", "label": "Мъжки род, единствено число" },
        { "id": "c2", "label": "Женски род, множествено число" }
      ],
      "items": [
        { "id": "w1", "text": "el libro", "correctCategoryId": "c1" },
        { "id": "w2", "text": "las casas", "correctCategoryId": "c2" },
        { "id": "w3", "text": "el cuaderno", "correctCategoryId": "c1" },
        { "id": "w4", "text": "las mesas", "correctCategoryId": "c2" }
      ],
      "hint": "Провери определителния член (*el* срещу *las*) и окончанието за множествено число *-s*.",
      "feedback": "*El libro* и *el cuaderno* са м.р. ед.ч.; *las casas* и *las mesas* са ж.р. мн.ч."
    },
    {
      "id": "q12",
      "type": "fill-in-the-blanks",
      "prompt": "Попълни правилните форми на глагола *vivir* в сегашно време.",
      "points": 2,
      "text": "Nosotros {{b1}} en Sevilla y tú {{b2}} en Toledo.",
      "blanks": [
        { "id": "b1", "acceptedAnswers": ["vivimos"] },
        { "id": "b2", "acceptedAnswers": ["vives"] }
      ],
      "hint": "Глаголът *vivir* завършва на *-ir*.",
      "feedback": "За *nosotros* формата е *vivimos*, а за *tú* — *vives*."
    },
    {
      "id": "q13",
      "type": "single-choice",
      "prompt": "Избери правилната притежателна форма: «___ hermana se llama Lucía.» (за *yo*)",
      "points": 1,
      "options": [
        { "id": "a", "text": "Mi" },
        { "id": "b", "text": "Mis" },
        { "id": "c", "text": "Tu" }
      ],
      "correctOptionId": "a",
      "hint": "Притежателното местоимение съгласува по число със съществителното *hermana*.",
      "feedback": "Тъй като *hermana* е в единствено число и притежателят е *yo*, правилната форма е *mi*."
    },
    {
      "id": "q14",
      "type": "true-false",
      "prompt": "В изречението «No tengo nada en la mochila» има двойно отрицание, което е граматически правилно в испанския.",
      "points": 1,
      "correctValue": true,
      "hint": "В испанския отрицателните думи след глагола обикновено изискват *no* преди глагола.",
      "feedback": "Вярно. Когато отрицателната дума (*nada*) стои след глагола, в испанския се пази *no* преди глагола."
    },
    {
      "id": "q15",
      "type": "multiple-choice",
      "prompt": "Кои от следните фрази са подходящи за поздравление или учтиво обръщение?",
      "points": 2,
      "options": [
        { "id": "a", "text": "Buenos días" },
        { "id": "b", "text": "Hasta luego" },
        { "id": "c", "text": "Por favor" },
        { "id": "d", "text": "Buenas noches" }
      ],
      "correctOptionIds": ["a", "d"],
      "hint": "Разграничи поздравленията при среща от сбогуване и молба.",
      "feedback": "*Buenos días* и *buenas noches* са поздравления; *hasta luego* е сбогуване, а *por favor* — учтива молба."
    },
    {
      "id": "q16",
      "type": "matching",
      "prompt": "Свържи прилагателното с правилната му форма за женски род единствено число.",
      "points": 2,
      "pairs": [
        { "id": "p1", "left": "alto", "right": "alta" },
        { "id": "p2", "left": "trabajador", "right": "trabajadora" },
        { "id": "p3", "left": "pequeño", "right": "pequeña" }
      ],
      "hint": "Прилагателните на *-o* и *-or* обикновено образуват женски род с *-a*.",
      "feedback": "*Alto -> alta*, *trabajador -> trabajadora*, *pequeño -> pequeña*."
    },
    {
      "id": "q17",
      "type": "short-answer",
      "prompt": "Напиши с думи на испански числото 30.",
      "points": 1,
      "acceptedAnswers": ["treinta"],
      "hint": "Десетицата след двадесет.",
      "feedback": "Числото 30 на испански е *treinta*."
    },
    {
      "id": "q18",
      "type": "ordering",
      "prompt": "Подреди думите в изречение за планове с *ir a + infinitivo*.",
      "points": 2,
      "items": [
        { "id": "i1", "text": "Voy" },
        { "id": "i2", "text": "a" },
        { "id": "i3", "text": "estudiar" },
        { "id": "i4", "text": "español" },
        { "id": "i5", "text": "hoy." }
      ],
      "correctOrder": ["i1", "i2", "i3", "i4", "i5"],
      "hint": "Конструкцията е *ir (спрегнат) + a + инфинитив*.",
      "feedback": "Правилният ред е: «Voy a estudiar español hoy.»"
    },
    {
      "id": "q19",
      "type": "single-choice",
      "prompt": "Избери правилната форма на *gustar*: «A mí ___ el chocolate.»",
      "points": 1,
      "options": [
        { "id": "a", "text": "me gusta" },
        { "id": "b", "text": "me gustan" },
        { "id": "c", "text": "le gusta" }
      ],
      "correctOptionId": "a",
      "hint": "Съгласувай глагола с *el chocolate* (единствено число) и непрякото допълнение за *a mí*.",
      "feedback": "*El chocolate* е в единствено число, затова формата е *gusta*, а за *a mí* местоимението е *me*."
    },
    {
      "id": "q20",
      "type": "fill-in-the-blanks",
      "prompt": "Попълни правилните форми на глагола *ir* в сегашно време.",
      "points": 2,
      "text": "Ellos {{b1}} al cine y tú {{b2}} a casa.",
      "blanks": [
        { "id": "b1", "acceptedAnswers": ["van"] },
        { "id": "b2", "acceptedAnswers": ["vas"] }
      ],
      "hint": "Глаголът *ir* е неправилен в сегашно време.",
      "feedback": "За *ellos* формата е *van*, а за *tú* — *vas*."
    }
  ]
}
```
