// Versiones para leer en familia. Los arreglos cantados pueden variar.
// De dónde sale cada letra: FUENTES.md. Todos llevan la letra completa, salvo «Noche de paz», que solo trae la primera estrofa, y los que tienen «link»: su letra está protegida.
const songs = [
  {
    name: 'Noche de paz', video: 'eEKd8rM0qf0', karaoke: '0d9CdW2Lr3Y',
    source: 'primera estrofa atribuida a Federico Fliedner, impresa en 1893. Las demás no se copian: no se sabe quién las tradujo.',
    verses: [lecturas.letra]
  },
  {
    name: 'Tutaina', video: '0LkaKKh1RCg', karaoke: 'TK7N4WV9Ipw',
    source: 'tradicional, sin autor conocido.',
    startChorus: true,
    chorus: `Tutaina, tuturuma,
tutaina, tuturumaina.
Tutaina, tuturuma, turumá,
tutaina, tuturumaina.`,
    verses: [
      `Los pastores de Belén
vienen a adorar al Niño.
La Virgen y San José
los reciben con cariño.`,
      `Tres Reyes vienen también
con incienso, mirra y oro,
a ofrecer a Dios su bien
como el más grande tesoro.`,
      `Vamos todos a cantar
con amor y alegría,
porque acaba de llegar
de los cielos el Mesías.`
    ]
  },
  {
    name: 'Mi burrito sabanero',
    link: 'https://www.youtube.com/watch?v=rL8mjg3bScA',
    source: 'Hugo Blanco. Tiene derechos de autor, por eso no se copia aquí.'
  },
  {
    name: 'Campana sobre campana', video: 'Is9ph9d0RDY', karaoke: 'NShMHvNObPM',
    source: 'tradicional, sin autor conocido.',
    chorus: `Belén, campanas de Belén,
que los ángeles tocan,
¿qué nuevas me traéis?`,
    verses: [
      `Campana sobre campana,
y sobre campana una,
asómate a la ventana,
verás al Niño en la cuna.`,
      `Recogido tu rebaño,
¿adónde vas, pastorcillo?
Voy a llevar al portal
requesón, manteca y vino.`,
      `Campana sobre campana,
y sobre campana dos,
asómate a la ventana,
porque está naciendo Dios.`,
      `Caminando a medianoche,
¿dónde caminas, pastor?
Le llevo al Niño que nace,
como a Dios, mi corazón.`,
      `Campana sobre campana,
y sobre campana tres,
en una cruz a esta hora
el Niño va a padecer.`
    ]
  },
  {
    name: 'Los peces en el río', video: '-TfahCACWJ8', karaoke: 'U5pzX-jOpSs',
    source: 'tradicional, sin autor conocido.',
    chorus: `Pero mira cómo beben los peces en el río,
pero mira cómo beben por ver a Dios nacido.
Beben y beben y vuelven a beber,
los peces en el río por ver a Dios nacer.`,
    verses: [
      `La Virgen se está peinando
entre cortina y cortina.
Los cabellos son de oro
y el peine de plata fina.`,
      `La Virgen lava pañales
y los tiende en el romero.
Los pajarillos cantando
y el romero floreciendo.`,
      `La Virgen se está lavando
con un poquito de jabón.
Se le han picado las manos,
manos de mi corazón.`
    ]
  },
  {
    name: 'Vamos, pastores, vamos',
    source: 'atribuida a Evaristo Ciria (1802-1875).',
    startChorus: true,
    chorus: `Vamos, pastores, vamos,
vamos a Belén,
a ver en ese Niño
la gloria del Edén,
a ver en ese Niño
la gloria del Edén.`,
    verses: [
      `Ese precioso Niño,
yo me muero por Él;
sus ojitos me encantan,
su boquita también.
El padre lo acaricia,
la madre mira en Él,
y los dos, extasiados,
contemplan aquel ser,
contemplan aquel ser.`,
      `Un establo es su cuna,
su casa es un portal,
y sobre duras pajas
por nuestro amor está.
Allí duerme el Niñito
junto a una mula y un buey,
y bien cobijadito
con un blanco pañal,
con un blanco pañal.`,
      `Es tan lindo el chiquito
que nunca podrá ser
que su belleza copie
el lápiz y el pincel;
pues el eterno Padre,
con inmenso poder,
hizo que el Hijo fuera
inmenso como Él,
inmenso como Él.`,
      `Yo, pobre pastorcillo,
al Niño le diré,
no la buenaventura:
eso no puede ser.
Le diré me perdone
lo mucho que pequé,
y en la mansión eterna
un ladito me dé,
un ladito me dé.`
    ]
  },
  {
    name: 'A la nanita nana',
    source: 'Juan Francisco Muñoz y Pabón, 1904.',
    startChorus: true,
    chorus: `A la nanita nana,
nanita ea, nanita ea,
mi Jesús tiene sueño,
bendito sea, bendito sea.`,
    verses: [
      `Fuentecilla que corres
clara y sonora,
ruiseñor que en la selva
cantando lloras,
callad mientras la cuna
se balancea.
A la nanita nana,
nanita ea.`,
      `Manojito de rosas
y de alelíes,
¿qué es lo que estás soñando
que te sonríes?
¿Cuáles son tus sueños?
Dilo, alma mía;
mas ¿qué es lo que murmuras?
Eucaristía.`,
      `Pajaritos y fuentes,
auras y brisas,
respetad ese sueño
y esas sonrisas.
Callad mientras la cuna
se balancea,
que el Niño está soñando,
bendito sea.`
    ]
  },
  {
    name: 'De tierra lejana venimos',
    source: 'canción de Reyes de Puerto Rico, atribuida a Manuel Fernández Juncos (1846-1928).',
    chorus: `Oh, brillante estrella
que anuncias la aurora,
no nos falte nunca
tu luz bienhechora.
¡Gloria en las alturas
al Hijo de Dios!
¡Gloria en las alturas
y en la tierra paz!`,
    verses: [
      `De tierra lejana
venimos a verte,
nos sirve de guía
la estrella de Oriente.`,
      `Al recién nacido,
quien es Rey de reyes,
oro le regalo
para ornar sus sienes.`,
      `Como es Dios el Niño,
le regalo incienso,
con aroma dulce
que sube hasta el cielo.`,
      `Al Niño del cielo
que bajó a la tierra,
le regalo mirra
que inspira tristeza.`
    ]
  },
  {
    name: 'Venid, fieles todos',
    source: 'Juan Bautista Cabrera, 1878. Se canta con la música de «Adeste fideles».',
    verses: [
      `Venid, fieles todos; a Belén marchemos
de gozo triunfantes, henchidos de amor,
y al Rey de los cielos humilde veremos:
Venid, adoremos a Cristo el Señor.`,
      `El que es Hijo eterno del eterno Padre,
y Dios verdadero que al mundo creó,
al seno virgíneo bajó de una madre:
Venid, adoremos a Cristo el Señor.`,
      `En pobre pesebre yace reclinado,
al hombre ofreciendo eternal salvación,
el santo Mesías, el Verbo humanado:
Venid, adoremos a Cristo el Señor.`,
      `Cantad jubilosas, célicas criaturas;
resuenen los cielos con vuestra canción:
¡Al Dios bondadoso gloria en las alturas!
Venid, adoremos a Cristo el Señor.`,
      `Jesús, celebramos tu bendito nombre
con himnos solemnes de grato loor;
por siglos eternos adórete el hombre.
Venid, adoremos a Cristo el Señor.`
    ]
  },
  {
    name: 'Venid, pastorcillos',
    source: 'Francisco Martínez de la Rosa (1787-1862).',
    verses: [
      `Venid, pastorcillos,
venid a adorar
al Rey de los cielos
que nacido está.
Sin ricas ofrendas
no temáis llegar,
que al Niño le agradan
la fe y voluntad.`,
      `Un rústico techo
abrigo le da,
por cuna un pesebre,
por templo un portal.
En lecho de pajas
incógnito está
quien ve las estrellas
a sus pies brillar.`,
      `Hermoso lucero
le vino a anunciar,
y magos de Oriente
buscándole van:
delante se postran
del Rey de Judá,
de incienso, oro y mirra
tributo le dan.`
    ]
  },
  {
    name: '¡Oh, santísimo, felicísimo!',
    source: 'Juan Bautista Cabrera, impresa en 1893. Se canta con la melodía siciliana «O sanctissima».',
    chorus: `¡Alegría, alegría, cristiandad!`,
    verses: [
      `¡Oh, santísimo, felicísimo,
grato tiempo de Navidad!
Al mundo perdido
Cristo le ha nacido:`,
      `¡Oh, santísimo, felicísimo,
grato tiempo de Navidad!
Coros celestiales
oyen los mortales:`,
      `¡Oh, santísimo, felicísimo,
grato tiempo de Navidad!
Príncipe del cielo,
danos tu consuelo.`
    ]
  },
  {
    name: 'Oíd un son en alta esfera',
    source: 'sin firma, impresa en 1893. Se canta con la música de Mendelssohn.',
    verses: [
      `Oíd un son en alta esfera:
«¡En los cielos gloria a Dios,
al mortal paz en la tierra!»,
canta la celeste voz.
Con los cielos alabemos,
al eterno Rey cantemos,
a Jesús, a nuestro bien,
con el coro de Belén;
canta la celeste voz:
«¡En los cielos gloria a Dios!»`,
      `El Señor de los señores,
el Ungido celestial,
a salvar los pecadores
bajó al seno virginal.
Loor al Verbo encarnado,
en humanidad velado;
gloria al Santo de Israel,
cuyo nombre Emmanuel:
canta la celeste voz:
«¡En los cielos gloria a Dios!»`,
      `Príncipe de paz eterna,
gloria a ti, a ti, Jesús;
entregando el alma tierna,
tú nos traes vida y luz.
Has tu majestad dejado
y buscarnos te has dignado;
para darnos el vivir,
a la muerte quieres ir.
Canta la celeste voz:
«¡En los cielos gloria a Dios!»`
    ]
  },
  {
    name: 'Una pandereta suena',
    source: 'popular andaluza, impresa en 1859 y 1865.',
    verses: [
      `Una pandereta suena,
yo no sé por dónde va,
camina para Belén
hasta llegar al portal.`,
      `Al ruido que llevaba,
el santo José salió:
«No me despertéis al Niño,
que ahora poco se durmió».`,
      `Lo ha dormido entre sus brazos
aquella que lo parió,
y su canto era tan dulce
que pudo dormir a Dios.`,
      `Un soldadito ha llegado;
como el orbe goza paz,
se queda de centinela
a la puerta del portal.`
    ]
  },
  {
    name: 'Esta noche es Nochebuena',
    source: 'popular andaluza, recogida por Fernán Caballero en 1859.',
    chorus: `Y dijo Melchor:
toquen, toquen esos instrumentos
y alégrese el mundo,
que ha nacido Dios.`,
    verses: [
      `Esta noche es Nochebuena
y no es noche de dormir,
que está la Virgen de parto
y a las doce ha de parir.`,
      `La Nochebuena se viene,
la Nochebuena se va;
nosotros también nos vamos,
pero no volvemos más.`,
      `Cuando la Virgen parió,
se encontró en el portal sola;
lo primero que acudió
fue un pastor y una pastora.`,
      `Un pastor comiendo sopas
en el aire divisó
un ángel que le decía:
«Ya ha nacido el Redentor».`
    ]
  },
  {
    name: 'A Belén, Belén, pastores',
    source: 'popular andaluza, recogida por Fernán Caballero en 1859.',
    chorus: `Zamirandar y andandillo,
zamirandillo y andar.`,
    verses: [
      `A Belén, Belén, pastores,
a ver al nieto de Ana,
que trae un león atado
con una cuerda de lana.`,
      `La Virgen se fue a lavar
sus manos blancas al río;
el sol se quedó parado,
la mar perdió su ruido.`,
      `Los pastores de Belén
todos juntos van por leña,
para calentar al Niño
que nació la Nochebuena.`,
      `La Virgen está lavando
y tendiendo en el romero,
los pajaritos cantaban
y el agua se iba riendo.`,
      `La Virgen se está peinando,
su peine de marfil era;
rayos de sol sus cabellos,
la cinta la primavera.`,
      `Todos le llevan al Niño,
yo no tengo que llevarle;
le llevaré el corazón,
que le sirva de pañales.`,
      `Tomad ese capillito,
hecho de flores está,
para abrigar la cabeza
de ese Niño celestial.`
    ]
  },
  {
    name: 'En el portal de Belén',
    source: 'coplas escogidas del «Cancionero popular» de 1865.',
    verses: [
      `En el portal de Belén
hay estrellas, sol y luna;
la Virgen y san José,
y el Niño que está en la cuna.`,
      `Pastores, venid, venid,
veréis lo que no habéis visto,
en el portal de Belén
el nacimiento de Cristo.`,
      `Los pastores que supieron
que el Niño estaba en Belén
se dejaron las ovejas
y apretaron a correr.`,
      `Los pastores daban saltos
y bailaban de contento,
al par que los angelitos
tocaban los instrumentos.`,
      `Todos le llevan al Niño,
yo también le llevaré
una torta de manteca
y un jarro de blanca miel.`,
      `Esta noche nace el Niño
entre la paja y el hielo.
¡Quién pudiera, Niño mío,
vestirte de terciopelo!`,
      `En el portal de Belén
nació un clavel encarnado,
que por redimir al mundo
se ha vuelto lirio morado.`
    ]
  },
  {
    name: 'La predicción de la gitana',
    source: 'popular andaluza, recogida por Fernán Caballero en 1859.',
    chorus: `Las cosas que sé,
oh, mi dulce amor,
las llevo clavadas
en mi corazón.`,
    verses: [
      `Una gitana se acerca
al pie de la Virgen pura,
hincó la rodilla en tierra
y le dijo la ventura.`,
      `«Madre del amor hermoso
—así le dice a María—,
a Egipto irás con el Niño
y José en tu compañía.`,
      `Saldrás a la medianoche,
ocultando al sol divino;
pasaréis muchos trabajos
durante todo el camino.`,
      `Os irá bien con mi gente,
os tratarán con cariño;
los ídolos, cuando entréis,
vendrán al suelo rendidos».`,
      `Mirando al Niño divino,
le decía enternecida:
«¡Cuánto tienes que pasar,
lucerito de mi vida!`,
      `La cabeza de este Niño,
tan hermosa y agraciada,
luego la hemos de ver
con espinas traspasada.`,
      `Las manitas de este Niño,
tan blancas y torneadas,
luego las hemos de ver
en una cruz enclavadas.`,
      `Los piececitos del Niño,
tan chicos y sonrosados,
luego los hemos de ver
con un clavo taladrados.`,
      `Andarás de monte en monte
haciendo mil maravillas;
en uno sudarás sangre,
en otro darás la vida.`,
      `Morirás en vera cruz,
levantada en el Calvario,
que a tanto te obligará
ese tu amor extremado.`,
      `La más cruel de tus penas,
te la predigo con llanto,
será que en tus redimidos,
Señor, hallarás ingratos».`
    ]
  },
  {
    name: 'La Virgen y el ciego',
    source: 'romance popular andaluz, recogido por Fernán Caballero en 1859.',
    verses: [
      `Huyendo del fiero Herodes,
que al Niño quiere perder,
hacia Egipto se encaminan
María, su Hijo y José.`,
      `En medio de aquel camino
pidió el Niño de beber.
«No pidas agua, mi Niño,
no pidas agua, mi bien,
que los ríos vienen turbios
y no se pueden beber.`,
      `Andemos más adelante,
que hay un verde naranjuez,
y es un ciego que lo guarda,
es un ciego que no ve».`,
      `«Ciego, dame una naranja
para callar a Manuel».
«Coja usted las que usted quiera,
que toditas son de usted».`,
      `La Virgen, como es tan buena,
no ha cogido más que tres:
una se la dio a su Niño
y otra se la dio a José,
otra se quedó en la mano
para la Virgen oler.`,
      `Saliendo por el vallado,
el ciego comenzó a ver.
«¿Quién ha sido esta señora
que me ha hecho tanto bien?
Será la Virgen María,
que al que es ciego le hace ver».`
    ]
  },
  {
    name: 'Vamos, pastorcillos',
    source: 'anónima, de las «Letrillas místicas» de Navidad, Barcelona, 1820.',
    chorus: `Démonos prisa
luego a marchar,
pronto y con brío
el paso alargar,
que pues ha nacido
para nuestro bien,
hemos de adorarle,
darle el parabién.`,
    verses: [
      `Vamos, pastorcillos,
prontos a Belén,
que Dios ha nacido
para nuestro bien.`,
      `Envuelto en pañales
y en pobre lugar,
según dijo el ángel,
lo hemos de encontrar.`,
      `Esta feliz nueva
debemos honrar,
y llenos de gozo
a Dios alabar.`,
      `Con celestes voces
he oído entonar
gloria en las alturas
y en los hombres paz.`,
      `Oh, mi Niño hermoso,
oh, Dios inmortal,
has nacido humilde
y en este portal.`,
      `Aunque yo os vea
en este lugar,
sé que es grande el reino
que habéis de ocupar.`,
      `Entre aquestas pajas
y pobre portal
quedan mis amores,
oh, Dios inmortal.`,
      `Celebren los hombres
con grande primor
las muchas finezas
de su Salvador.`,
      `En nombre de todos,
oh, Dios de Israel,
gracias infinitas
os pedimos fiel.`
    ]
  },
  {
    name: 'Di, Niño hermoso',
    source: 'anónima, de las «Letrillas místicas» de Navidad, Barcelona, 1820.',
    chorus: `Amor que tengo
al hombre, y vengo
para librarle
de todo mal.`,
    verses: [
      `Di, Niño hermoso,
hoy que has nacido,
¿quién te ha traído
en el portal?`,
      `¿Qué significa,
dulce bien mío,
sufrir el frío
sin dar señal?`,
      `Apenas naces,
que ya padeces,
¿por quién te ofreces
a pena tal?`,
      `Dime quién eres,
oh, tierno Infante,
pues tu semblante
no tiene igual.`,
      `Soy el más rico
de todo el mundo,
soy sin segundo
y el principal.`,
      `Soy, no lo dudes,
Dios y hombre junto,
al mismo punto
físico y real.`,
      `¡Oh! ¿Quién dijera?
¡Oh! ¿Quién pensara
que un Dios tomara
carne mortal?`
    ]
  },
  {
    name: 'Gloria a Dios en las alturas',
    source: 'anónima, de las «Letrillas místicas» de Navidad, Barcelona, 1820.',
    chorus: `Gloria a Dios en las alturas
y paz al hombre en la tierra.`,
    verses: [
      `Desde el empíreo palacio,
desde las salas eternas,
venimos a anunciaros,
pastorcillos de estas sierras:`,
      `Ya amaneció el claro día
que anunciaron los profetas,
en el que el Sol de justicia
la culpa eclipsa y destierra:`,
      `Queda del todo abatido
por una pura doncella
aquel dragón infernal
que al mundo movía guerra:`,
      `Así, no temáis, pastores;
id, corred con gran presteza
a Belén, que allí veréis
verificada esta nueva:`,
      `Veréis allí un tierno Infante
entre pajas y entre bestias,
envuelto en pobres pañales
a la Majestad inmensa:`
    ]
  },
  {
    name: 'Las pajas del pesebre',
    source: 'Lope de Vega, «Pastores de Belén», 1612.',
    verses: [
      `Las pajas del pesebre,
Niño de Belén,
hoy son flores y rosas,
mañana serán hiel.`,
      `Lloráis entre las pajas
de frío que tenéis,
hermoso Niño mío,
y de calor también.
Dormid, Cordero santo;
mi vida, no lloréis,
que si os escucha el lobo,
vendrá por vos, mi bien.
Dormid entre las pajas,
que aunque frías las veis,
hoy son flores y rosas,
mañana serán hiel.`,
      `Las que para abrigaros
tan blandas hoy se ven
serán mañana espinas
en corona cruel.
Mas no quiero deciros,
aunque vos lo sabéis,
palabras de pesar
en días de placer.
Que aunque tan grandes deudas
en pajas las cobréis,
hoy son flores y rosas,
mañana serán hiel.`,
      `Dejad el tierno llanto,
divino Emanuel,
que perlas entre pajas
se pierden sin por qué.
No piense vuestra Madre
que ya Jerusalén
previene sus dolores
y llore con José.
Que aunque pajas no sean
corona para Rey,
hoy son flores y rosas,
mañana serán hiel.`
    ]
  },
  {
    name: 'Venid, niños todos',
    source: 'sin firma, impresa en «El himnario evangélico», 1893.',
    verses: [
      `Venid, niños todos, venid sin tardar,
corred al pesebre en Belén, a admirar
del Padre en los cielos el don sin igual;
¡a Él sea la gloria, la paz al mortal!`,
      `Ved sobre el pesebre de un pobre portal
lindísimo Niño en blanco pañal.
Un rayo ilumina su rostro infantil;
en vez de la púrpura sirve heno vil.`,
      `Mirad en su cuna, niñitos, su paz;
José con María contemplan su faz;
hay píos pastores orando alredor;
en lo alto mil ángeles cantan loor.`,
      `También, niños, con los pastores orad;
con ellos dad gracias, las manos alzad:
al coro celeste las voces unid,
del Padre y del Hijo el amor bendecid.`
    ]
  },
  {
    name: 'Aquel rosal lejano',
    source: 'sin firma, impresa en «El himnario evangélico», 1893.',
    verses: [
      `Aquel rosal lejano
al fin la rosa dio
que un amoroso arcano
al hombre prometió.
Venid a ver, venid,
la flor del soberano
linaje de David.`,
      `Con júbilo el pasado
predijo el sin igual
portento al hombre dado
por madre virginal.
Cantemos hoy también
al Niño deseado,
sonrisa de Belén.`,
      `Gentil botón que asoma
tan lisonjero ya,
abierto, ¡cuánta aroma
al mundo exhalará!
Oh, buen Jesús, en ti
¡qué olor de vida toma
la humanidad feliz!`
    ]
  },
  {
    name: 'Suenen dulces himnos',
    source: 'Juan Bautista Cabrera, 1878.',
    chorus: `¡Gloria! ¡Gloria sea a nuestro Dios!
¡Gloria! Sí, cantemos a una voz.
Y el cantar de gloria que se oyó en Belén
sea nuestro cántico también.`,
    verses: [
      `¡Suenen dulces himnos, gratos al Señor,
y óiganse en concierto universal!
Desde el alto cielo baja el Salvador
para beneficio del mortal.`,
      `Montes y collados fluyan leche y miel,
y abundancia esparzan y solaz.
Gócense los pueblos, gócese Israel,
que a la tierra viene ya la paz.`,
      `Salte, de alegría lleno, el corazón,
la abatida y pobre humanidad;
Dios se compadece viendo su aflicción,
y le muestra buena voluntad.`,
      `Lata en nuestro pecho noble gratitud
hacia Él que nos brinda redención;
y a Jesús el Cristo, que nos da salud,
tributemos nuestra adoración.`
    ]
  }
]
