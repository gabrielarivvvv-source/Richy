// Contenido del programa de estudio de Richy.
// {m} se reemplaza por el símbolo de la moneda del país del usuario (Q, C$, L, $...).
// IMPORTANTE: todo el contenido debe revisarlo un contador antes del lanzamiento.

export type Exercise =
  | { kind: "choice"; tag?: string; context?: string; prompt: string; options: string[]; answer: number; explain: string }
  | { kind: "truefalse"; prompt: string; answer: boolean; explain: string }
  | { kind: "classify"; prompt: string; bins: [string, string]; items: { label: string; bin: 0 | 1 }[]; explain: string }
  | { kind: "number"; context?: string; prompt: string; answer: number; money?: boolean; explain: string };

export interface Lesson { id: string; title: string; exercises: Exercise[] }
export interface Unit { id: string; title: string; lessons: Lesson[] }
export interface Section { id: string; title: string; units: Unit[] }

export type Bonus =
  | { id: string; kind: "debate"; title: string; minutes: number; xp: number; intro: string; favor: string[]; contra: string[]; question: string; options: string[]; closing: string }
  | { id: string; kind: "mito"; title: string; minutes: number; xp: number; exercises: Exercise[] }
  | { id: string; kind: "numeros"; title: string; minutes: number; xp: number; focus: "top" | "week" };

const CASE = "PIENSA COMO ANALISTA";

const unit1: Unit = {
  id: "s1u1", title: "Qué es el dinero", lessons: [
    { id: "s1u1l1", title: "Para qué sirve el dinero", exercises: [
      { kind: "choice", prompt: "¿Cuál de estas NO es una función del dinero?", options: ["Servir para intercambiar", "Guardar valor para después", "Medir cuánto vale algo", "Garantizar la felicidad"], answer: 3, explain: "El dinero sirve para intercambiar, guardar valor y medir precios. Que te haga feliz depende de cómo lo uses." },
      { kind: "truefalse", prompt: "Antes de que existiera el dinero, la gente intercambiaba productos directamente.", answer: true, explain: "Eso se llama trueque. El dinero lo hizo más fácil: ya no necesitas que el otro quiera justo lo que tú tienes." },
      { kind: "choice", prompt: "Si guardas dinero para usarlo dentro de un año, ¿qué función cumple?", options: ["Medio de intercambio", "Reserva de valor", "Unidad de cuenta"], answer: 1, explain: "Guardar dinero para el futuro es usarlo como reserva de valor." },
      { kind: "choice", prompt: "Comparar que un café cuesta {m}15 y un almuerzo {m}45 es usar el dinero como...", options: ["Unidad de cuenta", "Reserva de valor", "Medio de intercambio"], answer: 0, explain: "El dinero funciona como una regla para medir y comparar precios: unidad de cuenta." },
      { kind: "truefalse", prompt: "Ganar más dinero siempre significa tener mejores finanzas.", answer: false, explain: "Lo que importa es la diferencia entre lo que entra y lo que sale. Alguien que gana mucho y gasta más está peor que alguien que gana poco y ahorra." },
      { kind: "choice", tag: CASE, context: "Luis gana {m}5,000 y gasta {m}5,200 al mes. Marta gana {m}3,000 y gasta {m}2,500.", prompt: "¿Quién tiene finanzas más sanas?", options: ["Luis, porque gana más", "Marta, porque gasta menos de lo que gana", "Los dos están igual"], answer: 1, explain: "Luis pierde {m}200 cada mes. Marta ahorra {m}500. Ganar más no sirve si gastas más de lo que entra." },
    ] },
    { id: "s1u1l2", title: "Ingreso, gasto y saldo", exercises: [
      { kind: "classify", prompt: "¿Es un ingreso o un gasto?", bins: ["Ingreso", "Gasto"], items: [{ label: "Salario", bin: 0 }, { label: "Pago de luz", bin: 1 }, { label: "Venta de ropa usada", bin: 0 }, { label: "Pasaje de bus", bin: 1 }, { label: "Propina recibida", bin: 0 }, { label: "Recarga de celular", bin: 1 }], explain: "Ingreso es todo lo que entra a tu bolsillo. Gasto es todo lo que sale." },
      { kind: "number", prompt: "Ganas {m}4,000 y gastas {m}3,250. ¿Cuál es tu saldo del mes?", answer: 750, money: true, explain: "Saldo = ingresos − gastos = 4,000 − 3,250 = {m}750." },
      { kind: "truefalse", prompt: "Si tu saldo es negativo, gastaste más de lo que ganaste.", answer: true, explain: "Un saldo negativo significa que salió más dinero del que entró. Se cubre con ahorros o con deuda." },
      { kind: "number", context: "Empiezas el mes con {m}300. Recibes {m}2,500 y gastas {m}2,650.", prompt: "¿Con cuánto terminas el mes?", answer: 150, money: true, explain: "300 + 2,500 − 2,650 = {m}150." },
      { kind: "choice", prompt: "¿Qué es el saldo?", options: ["Lo que ganas", "Lo que gastas", "La diferencia entre lo que entra y lo que sale"], answer: 2, explain: "El saldo es lo que queda después de restar tus gastos a tus ingresos." },
      { kind: "choice", tag: CASE, context: "Ana solo anota sus gastos cuando son grandes.", prompt: "¿Qué problema tiene?", options: ["Ninguno, los pequeños no importan", "Los gastos pequeños suman y no los ve", "Gasta demasiado en cosas grandes"], answer: 1, explain: "Un café de {m}15 al día son {m}450 al mes. Los gastos hormiga solo se ven cuando los anotas." },
    ] },
    { id: "s1u1l3", title: "Necesidades y deseos", exercises: [
      { kind: "classify", prompt: "¿Necesidad o deseo?", bins: ["Necesidad", "Deseo"], items: [{ label: "Alquiler", bin: 0 }, { label: "Comida básica", bin: 0 }, { label: "Plataforma de streaming", bin: 1 }, { label: "Ropa de marca", bin: 1 }, { label: "Medicinas", bin: 0 }, { label: "Salir a cenar", bin: 1 }], explain: "Una necesidad es lo que no puedes dejar de cubrir. Un deseo mejora tu vida, pero puedes posponerlo." },
      { kind: "truefalse", prompt: "Los deseos siempre son malos para tus finanzas.", answer: false, explain: "Los deseos están bien si caben en tu presupuesto. El problema es cuando se pagan con dinero de necesidades o con deuda." },
      { kind: "choice", tag: CASE, context: "Tu celular funciona bien, pero salió uno nuevo de {m}6,000.", prompt: "Comprar el nuevo es...", options: ["Una necesidad", "Un deseo"], answer: 1, explain: "Si el actual cumple su función, cambiarlo es un deseo. No está prohibido, pero hay que planearlo." },
      { kind: "choice", prompt: "Una buena regla antes de comprar un deseo grande es...", options: ["Comprarlo ya antes de que suba", "Esperar 48 horas y ver si aún lo quieres", "Pedir el dinero prestado"], answer: 1, explain: "Esperar un par de días separa las compras pensadas de las compras por impulso." },
      { kind: "truefalse", prompt: "Un mismo gasto puede ser necesidad o deseo según el caso.", answer: true, explain: "Ir al trabajo es una necesidad; ir siempre en taxi cuando hay bus puede ser un deseo." },
      { kind: "number", prompt: "Gastas {m}600 al mes en deseos y recortas la mitad. ¿Cuánto ahorras en un año?", answer: 3600, money: true, explain: "La mitad de 600 es 300 al mes. 300 × 12 = {m}3,600." },
    ] },
    { id: "s1u1l4", title: "El valor del dinero cambia", exercises: [
      { kind: "choice", prompt: "¿Qué es la inflación?", options: ["Que los precios suben en general", "Que baja tu salario", "Que el banco te cobra más"], answer: 0, explain: "La inflación es la subida general de los precios a lo largo del tiempo." },
      { kind: "truefalse", prompt: "Con inflación, el mismo dinero compra menos cosas con el tiempo.", answer: true, explain: "Si los precios suben y tu dinero no crece, cada billete alcanza para menos." },
      { kind: "number", prompt: "Una compra cuesta {m}100. Si la inflación anual es 5%, ¿cuánto costará en un año?", answer: 105, money: true, explain: "100 + 5% de 100 = 100 + 5 = {m}105." },
      { kind: "choice", tag: CASE, context: "Guardas {m}10,000 en efectivo en casa y la inflación es 5% al año.", prompt: "¿Qué le pasa a tu dinero?", options: ["Sigue valiendo lo mismo", "Pierde poder de compra", "Gana intereses"], answer: 1, explain: "Sigues teniendo {m}10,000, pero en un año alcanzan para lo que hoy cuesta unos {m}9,500." },
      { kind: "choice", prompt: "¿Qué ayuda a proteger tus ahorros de la inflación?", options: ["Guardarlos en efectivo", "Una cuenta o inversión que pague intereses mayores a la inflación", "Gastarlos rápido"], answer: 1, explain: "Si tu ahorro rinde más que la inflación, conserva o aumenta su poder de compra." },
    ] },
    { id: "s1u1l5", title: "Repaso de la unidad", exercises: [
      { kind: "truefalse", prompt: "El saldo es lo que queda después de restar los gastos a los ingresos.", answer: true, explain: "Exacto: saldo = ingresos − gastos." },
      { kind: "classify", prompt: "¿Necesidad o deseo?", bins: ["Necesidad", "Deseo"], items: [{ label: "Agua potable", bin: 0 }, { label: "Videojuego", bin: 1 }, { label: "Transporte al trabajo", bin: 0 }, { label: "Concierto", bin: 1 }], explain: "Las necesidades se cubren primero; los deseos, con lo que sobra." },
      { kind: "number", prompt: "Ganas {m}3,500. Gastas {m}2,100 en necesidades y {m}900 en deseos. ¿Cuánto te queda?", answer: 500, money: true, explain: "3,500 − 2,100 − 900 = {m}500." },
      { kind: "choice", tag: CASE, context: "Llevas tres meses seguidos gastando más de lo que ganas.", prompt: "¿Qué harías primero?", options: ["Sacar otra tarjeta", "Revisar en qué se va el dinero y recortar deseos", "Esperar a que mejore solo"], answer: 1, explain: "Primero se entiende el problema: anotar y revisar los gastos muestra qué recortar sin endeudarte más." },
      { kind: "truefalse", prompt: "Si los precios suben 5% y tu salario no sube, en la práctica ganas menos.", answer: true, explain: "Tu salario compra 5% menos cosas: es como una baja de sueldo silenciosa." },
    ] },
  ],
};

const unit2: Unit = {
  id: "s1u2", title: "Tus ingresos", lessons: [
    { id: "s1u2l1", title: "Ingreso fijo y variable", exercises: [
      { kind: "classify", prompt: "¿Ingreso fijo o variable?", bins: ["Fijo", "Variable"], items: [{ label: "Salario mensual", bin: 0 }, { label: "Comisiones por venta", bin: 1 }, { label: "Propinas", bin: 1 }, { label: "Pensión mensual", bin: 0 }, { label: "Trabajos por encargo", bin: 1 }, { label: "Alquiler que cobras", bin: 0 }], explain: "Un ingreso fijo llega por el mismo monto cada mes. Uno variable cambia." },
      { kind: "truefalse", prompt: "Si tu ingreso es variable, conviene hacer tu presupuesto con un mes bajo, no con el mejor.", answer: true, explain: "Planear con un mes bajo evita gastar dinero que quizá no llegue." },
      { kind: "number", prompt: "Tus ingresos de 3 meses fueron {m}2,000, {m}3,500 y {m}2,600. ¿Cuál es el promedio?", answer: 2700, money: true, explain: "(2,000 + 3,500 + 2,600) ÷ 3 = 8,100 ÷ 3 = {m}2,700." },
      { kind: "choice", tag: CASE, context: "Carla vende pasteles: un mes gana {m}4,000 y otro {m}1,500.", prompt: "¿Qué le conviene?", options: ["Gastar todo en los meses buenos", "Guardar parte de los meses buenos para los malos", "Endeudarse en los meses malos"], answer: 1, explain: "Guardar en los meses buenos crea un colchón para los malos, sin deuda." },
      { kind: "choice", prompt: "¿Qué tipo de ingreso es más fácil de planificar?", options: ["Fijo", "Variable"], answer: 0, explain: "El ingreso fijo es predecible, por eso el presupuesto es más sencillo." },
    ] },
    { id: "s1u2l2", title: "Salario bruto y neto", exercises: [
      { kind: "choice", prompt: "¿Qué es el salario neto?", options: ["Lo que dice tu contrato antes de descuentos", "Lo que realmente recibes después de descuentos", "Tu salario más bonos"], answer: 1, explain: "Bruto es antes de descuentos; neto es lo que llega a tu cuenta." },
      { kind: "number", prompt: "Tu salario bruto es {m}5,000 y te descuentan {m}600. ¿Cuál es tu neto?", answer: 4400, money: true, explain: "5,000 − 600 = {m}4,400." },
      { kind: "truefalse", prompt: "Tu presupuesto debe hacerse con el salario bruto.", answer: false, explain: "Se hace con el neto: es el dinero que de verdad puedes usar." },
      { kind: "number", prompt: "Te descuentan 10% de un salario bruto de {m}6,000. ¿Cuánto recibes?", answer: 5400, money: true, explain: "10% de 6,000 es 600. 6,000 − 600 = {m}5,400." },
      { kind: "choice", tag: CASE, context: "Trabajo A: {m}6,000 brutos con 12% de descuentos. Trabajo B: {m}5,600 brutos con 4% de descuentos.", prompt: "¿Cuál te deja más dinero al mes?", options: ["A", "B", "Los dos igual"], answer: 1, explain: "A deja {m}5,280 y B deja {m}5,376. El salario más alto no siempre es el que más te deja; compara también las prestaciones." },
    ] },
    { id: "s1u2l3", title: "Descuentos de ley", exercises: [
      { kind: "choice", prompt: "¿Para qué sirven los descuentos de seguridad social?", options: ["Para pagar el sueldo del jefe", "Para cubrir salud, pensión u otras protecciones según tu país", "No sirven para nada"], answer: 1, explain: "Son aportes que te protegen hoy (salud) y mañana (pensión). Cada país tiene sus reglas." },
      { kind: "truefalse", prompt: "Los descuentos de ley cambian de un país a otro.", answer: true, explain: "Porcentajes y nombres cambian según el país. Richy te muestra los del tuyo en la sección de impuestos." },
      { kind: "truefalse", prompt: "Si trabajas sin contrato formal, normalmente nadie aporta a tu pensión por ti.", answer: true, explain: "En el trabajo informal, el ahorro para el retiro depende solo de ti." },
      { kind: "choice", prompt: "¿Dónde ves tus descuentos?", options: ["En tu recibo o boleta de pago", "En el estado de cuenta de tu tarjeta", "En ningún lado"], answer: 0, explain: "La boleta de pago detalla tu bruto, cada descuento y tu neto. Revísala siempre." },
      { kind: "number", context: "Tu boleta dice: salario bruto {m}4,800, seguridad social {m}230, impuesto {m}150.", prompt: "¿Cuál es tu salario neto?", answer: 4420, money: true, explain: "4,800 − 230 − 150 = {m}4,420." },
    ] },
    { id: "s1u2l4", title: "Ingresos extra", exercises: [
      { kind: "choice", prompt: "¿Cuál es una forma de aumentar ingresos sin dejar tu trabajo?", options: ["Vender algo que sabes hacer", "Pedir un préstamo", "Usar más la tarjeta"], answer: 0, explain: "Un préstamo o la tarjeta no son ingresos: es dinero que después tienes que devolver con intereses." },
      { kind: "truefalse", prompt: "Un ingreso extra que gastas por completo no mejora tus finanzas.", answer: true, explain: "Solo mejora tus finanzas si una parte se ahorra o paga deudas." },
      { kind: "number", prompt: "Ganas {m}150 extra por semana dando clases. ¿Cuánto es en un mes de 4 semanas?", answer: 600, money: true, explain: "150 × 4 = {m}600." },
      { kind: "choice", tag: CASE, context: "Te ofrecen un negocio que promete duplicar tu dinero en un mes sin ningún riesgo.", prompt: "¿Qué haces?", options: ["Invertir rápido antes de que se acabe", "Desconfiar: no existe alto rendimiento sin riesgo", "Invertir solo la mitad"], answer: 1, explain: "Las promesas de mucha ganancia rápida y sin riesgo son la señal típica de una estafa." },
      { kind: "number", prompt: "Ahorras la mitad de un ingreso extra de {m}600 al mes. ¿Cuánto juntas en un año?", answer: 3600, money: true, explain: "300 al mes × 12 = {m}3,600." },
    ] },
    { id: "s1u2l5", title: "Repaso de la unidad", exercises: [
      { kind: "classify", prompt: "¿Ingreso fijo o variable?", bins: ["Fijo", "Variable"], items: [{ label: "Salario", bin: 0 }, { label: "Ventas por catálogo", bin: 1 }, { label: "Beca mensual", bin: 0 }, { label: "Bonos por desempeño", bin: 1 }], explain: "Fijo: mismo monto cada mes. Variable: depende de lo que vendas o produzcas." },
      { kind: "number", prompt: "Salario bruto {m}7,000 con 8% de descuentos. ¿Cuál es tu neto?", answer: 6440, money: true, explain: "8% de 7,000 es 560. 7,000 − 560 = {m}6,440." },
      { kind: "truefalse", prompt: "Hacer el presupuesto con el ingreso neto evita planear con dinero que nunca recibes.", answer: true, explain: "El neto es el dinero real con el que cuentas." },
      { kind: "number", prompt: "¿Cuál es el promedio de {m}1,800, {m}2,400 y {m}3,000?", answer: 2400, money: true, explain: "(1,800 + 2,400 + 3,000) ÷ 3 = {m}2,400." },
      { kind: "choice", tag: CASE, context: "Tu ingreso cambia mucho de un mes a otro.", prompt: "¿Qué te protege más?", options: ["Un fondo para los meses bajos", "Una tarjeta con límite alto", "Gastar menos solo en diciembre"], answer: 0, explain: "Un fondo propio cubre los meses bajos sin pagar intereses." },
    ] },
  ],
};


const unit3: Unit = {
  id: "s1u3", title: "Tus gastos", lessons: [
    { id: "s1u3l1", title: "Gastos fijos y variables", exercises: [
      { kind: "classify", prompt: "¿Gasto fijo o variable?", bins: ["Fijo", "Variable"], items: [{ label: "Alquiler", bin: 0 }, { label: "Supermercado", bin: 1 }, { label: "Internet", bin: 0 }, { label: "Salidas con amigos", bin: 1 }, { label: "Cuota de un préstamo", bin: 0 }, { label: "Ropa", bin: 1 }], explain: "Un gasto fijo se repite por el mismo monto cada mes. Uno variable cambia según lo que hagas." },
      { kind: "truefalse", prompt: "Los gastos fijos son más fáciles de planear que los variables.", answer: true, explain: "Sabes cuánto y cuándo se pagan, por eso se cubren primero en el presupuesto." },
      { kind: "number", prompt: "Pagas {m}1,500 de alquiler, {m}250 de internet y {m}600 de un préstamo. ¿Cuánto suman tus gastos fijos?", answer: 2350, money: true, explain: "1,500 + 250 + 600 = {m}2,350." },
      { kind: "number", context: "Ganas {m}4,000 al mes y tus gastos fijos suman {m}2,350.", prompt: "¿Cuánto te queda para gastos variables y ahorro?", answer: 1650, money: true, explain: "4,000 − 2,350 = {m}1,650. Ese es tu margen para todo lo demás." },
      { kind: "choice", prompt: "Si necesitas recortar gastos este mismo mes, ¿cuáles son más fáciles de bajar?", options: ["Los fijos", "Los variables"], answer: 1, explain: "Los variables dependen de tus decisiones diarias. Los fijos casi siempre requieren cambiar un contrato." },
    ] },
    { id: "s1u3l2", title: "Gastos hormiga", exercises: [
      { kind: "choice", prompt: "¿Qué es un gasto hormiga?", options: ["Un gasto grande que se hace una vez", "Un gasto pequeño y frecuente que casi no se nota", "Un gasto obligatorio"], answer: 1, explain: "Son pequeños, como un café o un snack, pero se repiten tanto que suman mucho." },
      { kind: "number", prompt: "Compras un café de {m}15 cada día laboral. En un mes de 22 días laborales, ¿cuánto gastas?", answer: 330, money: true, explain: "15 × 22 = {m}330 al mes, solo en café." },
      { kind: "truefalse", prompt: "Un gasto hormiga solo importa si es caro.", answer: false, explain: "Lo que lo hace importante es la frecuencia, no el precio de cada vez." },
      { kind: "number", prompt: "Si gastas {m}10 al día en gustos pequeños, ¿cuánto es en un año de 365 días?", answer: 3650, money: true, explain: "10 × 365 = {m}3,650 al año." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Marta gasta unos {m}25 diarios en snacks y dice que no le alcanza para ahorrar.", prompt: "¿Qué le recomiendas primero?", options: ["Que elimine todos sus gustos", "Que anote una semana y decida cuánto recortar", "Que pida un aumento"], answer: 1, explain: "Primero hay que ver el dato real. Recortar a la mitad serían unos {m}375 al mes, sin quitarse todos los gustos." },
    ] },
    { id: "s1u3l3", title: "Anotar sin esfuerzo", exercises: [
      { kind: "choice", prompt: "¿Cuál es el mejor momento para anotar un gasto?", options: ["En el momento o al cerrar el día", "A fin de mes", "Solo cuando es grande"], answer: 0, explain: "Si lo dejas para después, se olvida. Anotar al momento o al cerrar el día toma segundos." },
      { kind: "truefalse", prompt: "Puedes calcular bien cuánto gastaste en el mes solo de memoria.", answer: false, explain: "La memoria olvida los gastos pequeños, que son justo los que más se acumulan." },
      { kind: "number", prompt: "Hoy anotaste {m}45, {m}5 y {m}60. ¿Cuánto gastaste en total?", answer: 110, money: true, explain: "45 + 5 + 60 = {m}110." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Pedro anota sus gastos tres días y se cansa.", prompt: "¿Qué le ayuda más a ser constante?", options: ["Anotar solo lo importante", "Usar gastos frecuentes de un toque y cerrar el día", "Dejar de anotar"], answer: 1, explain: "Si anotar cuesta casi nada, se vuelve hábito. Por eso Richy tiene frecuentes y cierre del día." },
      { kind: "truefalse", prompt: "Los gastos fijos, como el alquiler, conviene marcarlos para que se anoten solos cada mes.", answer: true, explain: "Así no tienes que anotarlos cada vez y tu registro siempre está completo." },
    ] },
    { id: "s1u3l4", title: "Categorías y patrones", exercises: [
      { kind: "choice", prompt: "¿Para qué sirve agrupar tus gastos en categorías?", options: ["Para ver en qué se va la mayor parte del dinero", "Para gastar más", "No sirve para nada"], answer: 0, explain: "Las categorías muestran dónde está la fuga y dónde puedes ajustar." },
      { kind: "number", prompt: "Gastaste {m}4,000 en el mes y {m}1,200 fueron en comida. ¿Qué porcentaje fue comida? (escribe solo el número)", answer: 30, explain: "1,200 ÷ 4,000 = 0.30, o sea 30%." },
      { kind: "truefalse", prompt: "Comparar tus gastos de una semana con la anterior te ayuda a ver si estás mejorando.", answer: true, explain: "Una comparación simple te dice más que un número suelto." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Tus salidas pasaron de {m}300 a {m}700 en un mes.", prompt: "¿Qué haces primero?", options: ["Eliminar todas las salidas", "Ver qué cambió y ponerte un límite", "Ignorarlo"], answer: 1, explain: "Entender la causa (un cumpleaños, un viaje, un hábito nuevo) te dice si es algo puntual o un patrón." },
      { kind: "number", prompt: "Si recortas 20% de {m}700, ¿cuánto ahorras?", answer: 140, money: true, explain: "20% de 700 = 0.20 × 700 = {m}140." },
    ] },
    { id: "s1u3l5", title: "Repaso de la unidad", exercises: [
      { kind: "classify", prompt: "¿Gasto fijo o variable?", bins: ["Fijo", "Variable"], items: [{ label: "Seguro mensual", bin: 0 }, { label: "Gasolina", bin: 1 }, { label: "Mensualidad del gimnasio", bin: 0 }, { label: "Regalos", bin: 1 }], explain: "Fijo: mismo monto cada mes. Variable: depende de lo que hagas." },
      { kind: "number", prompt: "Gastas {m}20 al día en algo pequeño. ¿Cuánto es en 30 días?", answer: 600, money: true, explain: "20 × 30 = {m}600." },
      { kind: "truefalse", prompt: "Los gastos hormiga son gastos pequeños y frecuentes.", answer: true, explain: "Exacto: pequeños por separado, grandes cuando se suman." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Tus gastos fijos son el 70% de tu ingreso.", prompt: "¿Qué significa?", options: ["Tienes poco margen para gastos variables y ahorro", "Estás excelente", "No importa"], answer: 0, explain: "Con 70% comprometido, cualquier imprevisto aprieta. Bajar un fijo grande da más aire cada mes." },
      { kind: "number", prompt: "Ganas {m}5,000 y tus gastos suman {m}4,650. ¿Cuánto puedes ahorrar?", answer: 350, money: true, explain: "5,000 − 4,650 = {m}350." },
    ] },
  ],
};

const unit4: Unit = {
  id: "s1u4", title: "El presupuesto", lessons: [
    { id: "s1u4l1", title: "Qué es un presupuesto", exercises: [
      { kind: "choice", prompt: "¿Qué es un presupuesto?", options: ["Un plan de cuánto vas a gastar y ahorrar con tu ingreso", "Una lista de cosas que quieres comprar", "Un préstamo del banco"], answer: 0, explain: "Es decidir antes de que llegue el dinero a dónde va cada parte." },
      { kind: "truefalse", prompt: "Un presupuesto solo sirve para quien gana mucho dinero.", answer: false, explain: "Cuanto menos dinero hay, más importa saber a dónde va cada parte." },
      { kind: "number", prompt: "Tu ingreso es {m}5,000 y ya asignaste {m}4,200 a gastos. ¿Cuánto queda sin asignar?", answer: 800, money: true, explain: "5,000 − 4,200 = {m}800. Lo ideal es darle un destino, como ahorro o una meta." },
      { kind: "choice", prompt: "Al hacer tu presupuesto, ¿qué cubres primero?", options: ["Necesidades y gastos fijos", "Salidas y gustos", "Lo que sobre al final del mes"], answer: 0, explain: "Primero lo que no puedes dejar de pagar; después el ahorro y los gustos." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Ana hace su presupuesto el día 1, pero no lo vuelve a ver en todo el mes.", prompt: "¿Qué le falta?", options: ["Revisarlo cada semana y ajustar", "Hacerlo más detallado", "Nada, ya está bien"], answer: 0, explain: "Un presupuesto es un plan vivo. Revisarlo cada semana te deja corregir a tiempo." },
    ] },
    { id: "s1u4l2", title: "La regla 50/30/20", exercises: [
      { kind: "choice", prompt: "En la regla 50/30/20, ¿a qué va el 50%?", options: ["Necesidades", "Deseos", "Ahorro"], answer: 0, explain: "50% necesidades, 30% deseos, 20% ahorro o pago de deudas." },
      { kind: "number", prompt: "Tu ingreso neto es {m}6,000. Según la regla, ¿cuánto va a necesidades?", answer: 3000, money: true, explain: "50% de 6,000 = {m}3,000." },
      { kind: "number", prompt: "Con el mismo ingreso de {m}6,000, ¿cuánto va al ahorro (20%)?", answer: 1200, money: true, explain: "20% de 6,000 = {m}1,200." },
      { kind: "classify", prompt: "¿Va al 50 (necesidades) o al 30 (deseos)?", bins: ["Necesidades", "Deseos"], items: [{ label: "Alquiler", bin: 0 }, { label: "Cine", bin: 1 }, { label: "Transporte al trabajo", bin: 0 }, { label: "Suscripción de música", bin: 1 }], explain: "Necesidades son lo indispensable; deseos, lo que mejora tu vida pero puede esperar." },
      { kind: "truefalse", prompt: "La regla 50/30/20 se puede ajustar según tu situación.", answer: true, explain: "Es un punto de partida. Si tus necesidades pasan del 50%, ajustas los otros porcentajes." },
    ] },
    { id: "s1u4l3", title: "Límites por categoría", exercises: [
      { kind: "choice", prompt: "¿Qué es un límite por categoría?", options: ["El máximo que decides gastar en algo cada mes", "Lo que el banco te deja gastar", "El precio más alto de una tienda"], answer: 0, explain: "Por ejemplo: comida {m}1,200 al mes. Te ayuda a ver si vas bien antes de que acabe el mes." },
      { kind: "number", prompt: "Tu límite de comida es {m}1,200 al mes y el día 20 llevas {m}900. ¿Cuánto te queda?", answer: 300, money: true, explain: "1,200 − 900 = {m}300 para el resto del mes." },
      { kind: "number", prompt: "Te quedan {m}300 para 10 días. ¿Cuánto puedes gastar por día?", answer: 30, money: true, explain: "300 ÷ 10 = {m}30 al día." },
      { kind: "truefalse", prompt: "Si te pasas en una categoría, puedes compensar bajando otra ese mismo mes.", answer: true, explain: "El total es lo que importa: mover dinero entre categorías variables es parte de usar un presupuesto." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Este mes te pasaste {m}200 en salidas.", prompt: "¿Qué haces?", options: ["Bajar {m}200 de otra categoría variable", "Pagar la diferencia con la tarjeta", "Ignorarlo"], answer: 0, explain: "Compensar con otra categoría mantiene el total sin endeudarte." },
    ] },
    { id: "s1u4l4", title: "Presupuesto con ingreso variable", exercises: [
      { kind: "truefalse", prompt: "Con ingreso variable, conviene hacer el presupuesto base con tu mes más bajo.", answer: true, explain: "Así los gastos importantes siempre quedan cubiertos, aunque sea un mes flojo." },
      { kind: "number", prompt: "Tus últimos meses fueron {m}3,000, {m}4,500 y {m}2,500. ¿Con qué monto haces tu presupuesto base?", answer: 2500, money: true, explain: "Con el más bajo, {m}2,500. Lo que ganes encima es extra." },
      { kind: "number", prompt: "Tu base es {m}2,500 y este mes ganaste {m}3,700. ¿Cuánto extra puedes ahorrar?", answer: 1200, money: true, explain: "3,700 − 2,500 = {m}1,200 por encima de tu base." },
      { kind: "truefalse", prompt: "Lo que ganes por encima de tu base puede ir a ahorro, deudas o metas.", answer: true, explain: "Así los meses buenos financian los malos y tus metas." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Luis gana por comisión. En los meses buenos gasta todo y en los malos se endeuda.", prompt: "¿Qué le conviene?", options: ["Guardar el excedente de los meses buenos para los malos", "Pedir un préstamo cada mes malo", "Gastar menos solo en diciembre"], answer: 0, explain: "Un colchón propio evita pagar intereses en los meses bajos." },
    ] },
    { id: "s1u4l5", title: "Repaso de la unidad", exercises: [
      { kind: "number", prompt: "Con un ingreso de {m}4,000, ¿cuánto va a deseos según la regla 50/30/20?", answer: 1200, money: true, explain: "30% de 4,000 = {m}1,200." },
      { kind: "truefalse", prompt: "Un presupuesto que nunca revisas sirve de poco.", answer: true, explain: "Revisarlo es lo que te permite corregir a tiempo." },
      { kind: "number", prompt: "Tu límite de transporte era {m}400 y gastaste {m}460. ¿Cuánto te pasaste?", answer: 60, money: true, explain: "460 − 400 = {m}60." },
      { kind: "classify", prompt: "¿Necesidad o deseo?", bins: ["Necesidades", "Deseos"], items: [{ label: "Medicinas", bin: 0 }, { label: "Videojuego", bin: 1 }, { label: "Agua y luz", bin: 0 }, { label: "Vacaciones", bin: 1 }], explain: "Primero las necesidades; los deseos, con lo que el presupuesto permite." },
      { kind: "choice", tag: "PIENSA COMO ANALISTA", context: "Tu presupuesto nunca te alcanza, mes tras mes.", prompt: "¿Qué revisas primero?", options: ["Si tus límites son realistas comparados con tus gastos reales", "Si puedes pedir más crédito", "Nada, los presupuestos no funcionan"], answer: 0, explain: "Muchas veces el plan no coincide con la realidad. Tus registros en Richy muestran cuánto gastas de verdad en cada categoría." },
    ] },
  ],
};

const lockedUnits = ["El ahorro", "Fondo de emergencia", "El interés", "Crédito y tarjetas", "Salir de deudas", "Metas y plan financiero"];

export const SECTIONS: Section[] = [
  { id: "s1", title: "Finanzas personales", units: [unit1, unit2, unit3, unit4, ...lockedUnits.map((t, i) => ({ id: `s1u${i + 5}`, title: t, lessons: [] }))] },
  { id: "s2", title: "Fundamentos de contabilidad", units: [] },
  { id: "s3", title: "Registros contables", units: [] },
  { id: "s4", title: "Estados financieros", units: [] },
  { id: "s5", title: "Contabilidad aplicada", units: [] },
  { id: "s6", title: "Finanzas e inversión", units: [] },
];

export const BONUS: Record<string, Bonus[]> = {
  s1u1: [
    { id: "b-s1u1-debate", kind: "debate", title: "¿Está mal gastar en gustos?", minutes: 6, xp: 30,
      intro: "No hay una respuesta única. Lee los argumentos y decide con criterio propio.",
      favor: ["Un gusto planeado evita gastar de más después por frustración.", "El dinero también sirve para disfrutar la vida hoy.", "Un presupuesto realista incluye diversión; si no, se abandona."],
      contra: ["Los gustos pequeños de cada día suman mucho al mes.", "Sin ahorro, cualquier imprevisto te obliga a endeudarte.", "Muchos gustos se compran por impulso, no por decisión."],
      question: "¿Con qué postura estás más de acuerdo?", options: ["Los gustos están bien si caben en el presupuesto", "Primero ahorro, después gustos", "Depende de cada mes"],
      closing: "Pruébalo: decide hoy cuánto de tu presupuesto del mes va para gustos y anótalo como meta." },
    { id: "b-s1u1-mito", kind: "mito", title: "\u201cAhorrar es solo para quien gana mucho\u201d", minutes: 3, xp: 15, exercises: [
      { kind: "truefalse", prompt: "Ahorrar es solo para quien gana mucho.", answer: false, explain: "Ahorrar {m}10 al día son {m}3,650 al año. El hábito importa más que el monto." },
      { kind: "truefalse", prompt: "Lo que decide si ahorras es la diferencia entre lo que ganas y lo que gastas.", answer: true, explain: "Hay personas con ingresos altos sin ahorro, y personas con ingresos bajos que sí ahorran." },
      { kind: "number", prompt: "Si ahorras {m}5 al día, ¿cuánto juntas en un año de 365 días?", answer: 1825, money: true, explain: "5 × 365 = {m}1,825." },
    ] },
    { id: "b-s1u1-numeros", kind: "numeros", title: "Tu gasto más grande de la semana", minutes: 4, xp: 20, focus: "top" },
  ],
  s1u2: [
    { id: "b-s1u2-debate", kind: "debate", title: "¿Más sueldo o más prestaciones?", minutes: 7, xp: 30,
      intro: "Te ofrecen dos trabajos: uno paga más pero sin seguro ni aportes; otro paga menos con todas las prestaciones.",
      favor: ["Más sueldo hoy te permite ahorrar e invertir por tu cuenta.", "Si eres disciplinado, puedes pagar tu propio seguro.", "Al inicio de la carrera, el ingreso alto acelera tus metas."],
      contra: ["Un problema de salud sin seguro puede costar más que la diferencia de sueldo.", "Sin aportes a pensión, el retiro depende solo de tu disciplina.", "Las prestaciones tienen un valor en dinero que no se ve en el sueldo."],
      question: "¿Cuál elegirías hoy?", options: ["Más sueldo, y yo me cubro", "Más prestaciones y estabilidad", "Necesito más datos para decidir"],
      closing: "Un buen análisis convierte todo a dinero: suma el valor del seguro, los aportes y los bonos antes de comparar." },
    { id: "b-s1u2-mito", kind: "mito", title: "\u201cSi me suben el sueldo, ya estaré bien\u201d", minutes: 3, xp: 15, exercises: [
      { kind: "truefalse", prompt: "Un aumento de sueldo mejora tus finanzas automáticamente.", answer: false, explain: "Si los gastos suben al mismo ritmo, sigues igual. A eso se le llama inflación del estilo de vida." },
      { kind: "truefalse", prompt: "Ahorrar una parte fija de cada aumento es una buena forma de aprovecharlo.", answer: true, explain: "Por ejemplo, guardar la mitad de cada aumento y disfrutar la otra mitad." },
      { kind: "number", prompt: "Te suben {m}400 al mes y ahorras la mitad. ¿Cuánto ahorras en un año?", answer: 2400, money: true, explain: "200 × 12 = {m}2,400." },
    ] },
    { id: "b-s1u2-numeros", kind: "numeros", title: "Tu semana en números", minutes: 3, xp: 20, focus: "week" },
  ],
  s1u3: [
    { id: "b-s1u3-debate", kind: "debate", title: "¿Vale la pena anotar cada gasto?", minutes: 6, xp: 30,
      intro: "Algunas personas anotan todo; otras solo revisan su estado de cuenta. Piensa cuál te funciona y por qué.",
      favor: ["Anotar te hace pensar antes de gastar.", "Los gastos en efectivo no aparecen en el banco.", "Ves los gastos hormiga que se te escapan."],
      contra: ["Si anotar toma mucho tiempo, se abandona.", "El estado de cuenta ya registra los pagos con tarjeta.", "Lo importante es revisar, no solo anotar."],
      question: "¿Qué método vas a usar este mes?", options: ["Anotar todo al momento", "Anotar y cerrar el día cada noche", "Revisar el estado de cuenta cada semana"],
      closing: "El mejor método es el que vas a sostener. Pruébalo dos semanas y compara." },
    { id: "b-s1u3-mito", kind: "mito", title: "\u201cLos gastos pequeños no importan\u201d", minutes: 3, xp: 15, exercises: [
      { kind: "truefalse", prompt: "Los gastos pequeños no afectan tus finanzas.", answer: false, explain: "{m}15 al día son más de {m}5,000 al año." },
      { kind: "number", prompt: "Un snack de {m}8, cinco días a la semana, durante 52 semanas. ¿Cuánto es al año?", answer: 2080, money: true, explain: "8 × 5 × 52 = {m}2,080." },
      { kind: "truefalse", prompt: "Recortar un gasto hormiga puede financiar una meta de ahorro.", answer: true, explain: "Lo que dejas de gastar en pequeño puede ir directo a tu meta." },
    ] },
    { id: "b-s1u3-numeros", kind: "numeros", title: "Tus gastos hormiga de la semana", minutes: 4, xp: 20, focus: "top" },
  ],
  s1u4: [
    { id: "b-s1u4-debate", kind: "debate", title: "¿Presupuesto estricto o flexible?", minutes: 6, xp: 30,
      intro: "Hay quien controla cada moneda y quien solo pone límites generales. Los dos funcionan para personas distintas.",
      favor: ["Un presupuesto estricto evita sorpresas a fin de mes.", "Ayuda mucho cuando hay deudas o metas urgentes.", "Te obliga a conocer bien tus gastos."],
      contra: ["Si es demasiado estricto, se abandona.", "La vida tiene imprevistos que no caben en una tabla.", "Un plan flexible que sigues vale más que uno perfecto que no sigues."],
      question: "¿Cuál te va mejor hoy?", options: ["Estricto, con límite en cada categoría", "Flexible, con solo 3 o 4 límites grandes", "Empezar flexible y apretar con el tiempo"],
      closing: "Prueba un mes con tu opción y revisa en Richy si te acercaste a tus límites." },
    { id: "b-s1u4-mito", kind: "mito", title: "\u201cCon presupuesto ya no te puedes dar gustos\u201d", minutes: 3, xp: 15, exercises: [
      { kind: "truefalse", prompt: "Tener un presupuesto significa no darte ningún gusto.", answer: false, explain: "La regla 50/30/20 reserva 30% para deseos: los gustos están planeados, no prohibidos." },
      { kind: "truefalse", prompt: "Planear los gustos ayuda a disfrutarlos sin culpa.", answer: true, explain: "Si ya están en el presupuesto, sabes que no afectan tus necesidades ni tu ahorro." },
      { kind: "number", prompt: "Con un ingreso de {m}3,000, ¿cuánto tienes para gustos al mes con la regla 50/30/20?", answer: 900, money: true, explain: "30% de 3,000 = {m}900." },
    ] },
    { id: "b-s1u4-numeros", kind: "numeros", title: "Tu semana contra tu presupuesto", minutes: 3, xp: 20, focus: "week" },
  ],
};

export function allLessons() {
  return SECTIONS.flatMap(s => s.units.flatMap(u => u.lessons.map(l => ({ section: s, unit: u, lesson: l }))));
}
