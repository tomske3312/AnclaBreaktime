// Frases extraídas de "Meditaciones" de Marco Aurelio
// (trad. inglesa de George Long, MIT Classics Archive) y de las
// "Cartas a Lucilio" de Séneca (trad. de Richard Gummere, Wikisource,
// dominio público). Organizadas por el ánimo que elige la persona.
// La referencia va como comentario al final de cada frase:
//   número romano = libro de Meditaciones · "Carta N" = Séneca.

const FRASES = {
  // ------------------------------------------------------------
  // ACELERADO · mente disparada, no poder parar
  // Pasajes sobre retirarse en uno mismo, el presente, la calma.
  // ------------------------------------------------------------
  acelerado: [
    'Los hombres buscan retiros: casas de campo, playas, montañas. Pero está en tu poder, cuando quieras, retirarte en ti mismo.', // IV
    'En ningún lugar se retira el hombre con más quietud que en su propia alma.', // IV
    'Qué fácil es apartar y borrar toda impresión que perturba, y estar de inmediato en plena calma.', // V
    'Cuando las circunstancias te alteren, vuelve rápido a ti mismo, y no sigas fuera de ritmo más de lo que dure la fuerza que te sacó.', // VI
    'Sé como el promontorio contra el que rompen las olas sin cesar: él permanece firme, y a su alrededor se calma el furor del agua.', // IV
    'La mente libre de pasiones es una ciudadela: el hombre no tiene refugio más seguro.', // VIII
    'Hoy salí de toda dificultad; o más bien, la eché fuera: porque no estaba afuera, sino adentro, en mis opiniones.', // IX
    'Borra la imaginación. Detén los hilos que te tiran. Limítate al presente.', // VII
    'Que las cosas futuras no te perturben: llegarás a ellas, si hace falta, con la misma razón que ahora usas para las presentes.', // VII
    'No te perturbes pensando en tu vida entera. Ni el futuro ni el pasado te pesan: solo el presente. Y este se reduce a muy poco.', // VIII
    'Haz pocas cosas, si quieres tranquilidad; o mejor: haz lo necesario, y como lo pide la razón.', // IV
    'Nada te sucede que no estés formado por naturaleza para soportar.', // V
    'Las cosas no tocan el alma: permanecen inmóviles afuera. Nuestras perturbaciones nacen solo de la opinión que está adentro.', // IV
    'Desecha la opinión, y estás salvado. ¿Quién te impide desecharla?', // XII
    'No te sientas mal por lo que te pasó, sino feliz porque sigues libre de su peso: ni aplastado por el presente ni temiendo el futuro.', // IV
    'Hay más cosas que nos asustan que cosas que nos golpean: sufrimos más en la imaginación que en la realidad.', // Séneca, Carta 13
    'No seas infeliz antes de la crisis: los peligros ante los que palideces quizá nunca lleguen. Ciertamente aún no han llegado.', // Séneca, Carta 13
    'Algunas cosas nos atormentan más de lo debido, otras antes de lo debido, y otras cuando no deberían atormentarnos en absoluto.', // Séneca, Carta 13
    'Quizá venga, quizá no. Mientras tanto, no es. Mira hacia mejores cosas.', // Séneca, Carta 13
    '¿De qué sirve el silencio del barrio entero, si tus emociones están en tumulto? No hay descanso real si la razón no lo arrulla.', // Séneca, Carta 56
    'Estás en paz contigo cuando ningún ruido te alcanza, cuando ninguna palabra te saca de ti mismo.', // Séneca, Carta 56
  ],

  // ------------------------------------------------------------
  // AUTOCRÍTICO · compararse, buscar aprobación, rumiar sobre otros
  // Pasajes sobre la fama, la opinión ajena, mirar hacia adentro.
  // ------------------------------------------------------------
  autocritico: [
    'No malgastes lo que te queda de vida en pensamientos sobre otros, cuando no sirvan al bien común.', // III
    'Cuánta molestia evita el que no mira lo que dice, hace o piensa su vecino, sino solo lo que él mismo hace, para que sea justo y puro.', // IV
    'Me he preguntado a menudo cómo cada hombre se ama a sí mismo más que a todos, y sin embargo valora menos su propia opinión de sí que la opinión de los demás.', // XII
    'Todo lo que es bello, es bello en sí mismo y termina en sí: la alabanza no forma parte de ello. Nada empeora ni mejora por ser alabado.', // IV
    'El nombre es solo sonido y eco. Y las cosas tan valoradas en la vida están vacías, podridas, y son pequeñas.', // V
    '¿Quieres ser alabado por un hombre que se maldice a sí mismo tres veces por hora? ¿Quieres agradar a quien no se agrada a sí mismo?', // VIII
    '¿Alguien me desprecia? Que él se ocupe de eso. Yo me ocuparé de no hacer ni decir nada que merezca desprecio.', // XI
    'Que nadie pueda decir con verdad de ti que no eres simple o que no eres bueno. Esto está enteramente en tu poder.', // X
    '¿Cuál es tu arte? Ser bueno.', // XI
    'No hables más de cómo debería ser un hombre bueno. Sé uno.', // X
    'Mira hacia adentro. Adentro está la fuente del bien, y siempre brotará, si siempre cavas.', // VII
    'Si alguien puede mostrarme que no pienso o actúo bien, cambiaré con gusto: busco la verdad, que jamás dañó a nadie. El dañado es quien persiste en su error.', // VI
    'Breve es la vida del que alaba y del alabado, del que recuerda y del recordado.', // VIII
    'La mejor venganza es no volverte como el que hizo el daño.', // VI
    'Pronto habrás olvidado todo; pronto todos te habrán olvidado. No vivas para el aplauso.', // VII
    'Retírate en ti mismo tanto como puedas. Júntate con quienes te harán mejor; recibe a quienes tú puedes mejorar.', // Séneca, Carta 7
    'Muchos te alaban. ¿Y qué razón tienes para estar satisfecho contigo, si eres alguien a quien los muchos entienden? Tus cualidades deben mirar hacia adentro.', // Séneca, Carta 7
    'Uno solo me basta; ninguno, también me basta.', // Séneca, Carta 7
    'La grandeza no es absoluta: la comparación la agranda o la achica. El barco que parece enorme en el río es diminuto en el mar.', // Séneca, Carta 43
    'La buena conciencia recibe a la multitud; la mala, aun en soledad, vive perturbada e inquieta.', // Séneca, Carta 43
    'Si tus actos son honorables, que todos los sepan. Si son bajos, ¿qué importa que nadie los sepa, si los sabes tú?', // Séneca, Carta 43
  ],

  // ------------------------------------------------------------
  // DISPERSO · sin foco, procrastinando, dando vueltas
  // Pasajes sobre el propósito, actuar ahora, la tarea presente.
  // ------------------------------------------------------------
  disperso: [
    'Haz cada acto de tu vida como si fuera el último.', // II
    'Que ningún acto sea hecho sin propósito.', // IV
    '¿Te distraen las cosas externas? Date tiempo para aprender algo bueno, y deja de girar en círculos.', // II
    'No vagues más al azar. Apura hacia la meta que tienes delante, desecha las esperanzas vacías, y acude en tu propia ayuda mientras puedas.', // III
    'Atiende a lo que tienes delante, sea una opinión, un acto o una palabra.', // VIII
    'No actúes como si fueras a vivir diez mil años. Mientras vives, mientras está en tu poder, sé bueno.', // IV
    'Recuerda cuánto tiempo llevas postergando estas cosas, y cuántas oportunidades recibiste sin usarlas.', // II
    'El presente es lo único de lo que un hombre puede ser privado, pues es lo único que tiene.', // II
    'Haz lo que la naturaleza ahora requiere. Ponte en movimiento, y no mires alrededor a ver si alguien lo nota.', // IX
    'Sufres esto justamente: porque prefieres volverte bueno mañana en vez de serlo hoy.', // VIII
    'Al amanecer, cuando te cueste levantarte, ten presente este pensamiento: me levanto al trabajo de un ser humano.', // V
    'Fija los ojos firmemente en tu tarea, recordando que tu deber es ser un hombre bueno, y hazlo sin desviarte.', // VIII
    'Ama el arte que aprendiste, por pobre que sea, y descansa en él.', // IV
    'Corre siempre por el camino corto; y el camino corto es el natural: di y haz todo conforme a la más sana razón.', // IV
    'Es una vergüenza que el alma se rinda primero en esta vida, cuando tu cuerpo aún no se rinde.', // VI
    'Nada es nuestro, excepto el tiempo. Es la única cosa que la naturaleza nos confió, y cualquiera puede quitárnosla.', // Séneca, Carta 1
    'Sujeta cada hora. Aférrate a la tarea de hoy, y dependerás menos de la de mañana. Mientras postergamos, la vida pasa.', // Séneca, Carta 1
    'La mayor parte de la vida se nos va obrando mal; buena parte, sin hacer nada; y toda ella, en lo que no corresponde.', // Séneca, Carta 1
    'Estar en todas partes es no estar en ninguna.', // Séneca, Carta 2
    'Una planta que se trasplanta a cada rato nunca se hace fuerte.', // Séneca, Carta 2
    'El necio, entre todos sus defectos, tiene este: siempre está por empezar a vivir.', // Séneca, Carta 13
    'El bien de la vida no depende de su longitud, sino del uso que le das. Es posible, y frecuente, que quien vivió mucho haya vivido demasiado poco.', // Séneca, Carta 49
  ],

  // ------------------------------------------------------------
  // NEUTRO · centrarse sin urgencia
  // Pasajes amplios: el cambio, la naturaleza, la aceptación.
  // ------------------------------------------------------------
  neutro: [
    'Todo armoniza conmigo si armoniza contigo, universo. Nada es temprano ni tarde para mí, si es a tiempo para ti.', // IV
    'El universo es transformación: la vida es opinión.', // IV
    'El tiempo es como un río hecho de los sucesos que pasan, una corriente violenta: apenas algo es visto, ya fue arrastrado, y otra cosa ocupa su lugar.', // IV
    'La pérdida no es más que cambio. Y la naturaleza universal se deleita en el cambio.', // IX
    'Ama solo lo que te sucede y está hilado con el hilo de tu destino. ¿Qué hay más adecuado para ti?', // VII
    'Muy poco es necesario para vivir una vida feliz.', // VII
    'Adáptate a las cosas que te tocaron en suerte; y a los hombres con quienes te tocó vivir, ámalos, pero de verdad.', // VI
    'Está en nuestro poder no tener opinión sobre una cosa, y no perturbar el alma: las cosas mismas no tienen poder natural para formar nuestros juicios.', // VI
    'Vive como en una montaña. Da lo mismo vivir aquí o allá, si en todas partes vives como ciudadano del mundo.', // X
    'Mira hacia adentro. Que ni la cualidad propia de nada, ni su valor, se te escapen.', // VI
    'Considérate muerto, y tu vida completada hasta hoy; y vive lo que te queda según la naturaleza, como un regalo.', // VII
    'No queda mucho de tu vida. Vívela como quien no espera nada de afuera: erguido, no sostenido por otros.', // III
    'Observa constantemente que todo nace del cambio, y acostúmbrate a pensar que nada ama tanto la naturaleza como cambiar las cosas que son y hacer otras nuevas semejantes.', // IV
    'Todo lo que ves cambiará pronto y dejará de existir; y piensa cuántos cambios has presenciado ya.', // IV
    'La perfección del carácter consiste en esto: pasar cada día como el último, sin agitación, sin letargo, sin fingir.', // VII
    'Necesitas un cambio de alma, no un cambio de cielo. Tus fallas te seguirán adonde sea que viajes.', // Séneca, Carta 28
    '¿Por qué te asombra que viajar no te ayude, si te llevas a ti mismo contigo? La razón que te echó a vagar te pisa los talones.', // Séneca, Carta 28
    'Quién eres importa más que el lugar adonde vas.', // Séneca, Carta 28
    'No nací para un solo rincón: mi patria es el mundo entero.', // Séneca, Carta 28
    'Lo que buscas —vivir bien— se encuentra en todas partes.', // Séneca, Carta 28
    'Para sujetar el espíritu, primero detén la fuga del cuerpo.', // Séneca, Carta 69
    'No es pobre el que tiene poco, sino el que ansía más.', // Séneca, Carta 2
  ],
};

// Pool completo para cuando la persona salta la pregunta de ánimo.
FRASES.todas = [
  ...FRASES.acelerado,
  ...FRASES.autocritico,
  ...FRASES.disperso,
  ...FRASES.neutro,
];

// Las zonas del mapa de ánimo comparten pool en vez de tener el suyo. El
// nombre de la zona lo pone app.js (zonaDe); acá solo se decide con qué
// pasajes se acompaña cada una.
FRASES.agitado = FRASES.acelerado;   // la mente que no para
FRASES.bajoneado = FRASES.neutro;    // pasajes amplios sobre el cambio
FRASES.calma = FRASES.disperso;      // reset corto
FRASES.energia = FRASES.neutro;
