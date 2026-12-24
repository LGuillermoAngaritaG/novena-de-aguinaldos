// Versiones para leer en familia. Los arreglos cantados pueden variar.
// Cada villancico trae la letra completa, de dominio público, y un video que la canta. De dónde sale cada uno: FUENTES.md.
const songs = [
  {
    name: 'Noche de paz', video: '2IS1RGSebz4', channel: 'Art Aguilera',
    note: 'El video es una pista de karaoke.',
    source: '«El nuevo himnario evangélico», Nueva York, 1915. Se atribuye a Federico Fliedner (1845-1901).',
    verses: lecturas.letra.split('\n\n')
  },
  {
    name: 'A la nanita nana', video: 'gVXjKcFkMg8', channel: 'Contraseña Records',
    source: 'Juan Francisco Muñoz y Pabón, 1904. Versión breve que se canta hoy.',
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
    name: 'Pastores, venid', video: 'GdxesigTCjo', channel: 'apolonio aguirre',
    note: 'En el video, el coro dice «a adorar al Niño».',
    source: 'popular. Coro impreso en 1882; estrofas, en 1865 y 1907.',
    chorus: `Pastores, venid;
pastores, llegad;
que el Rey de los cielos
ha nacido ya.`,
    verses: [
      `En el portal de Belén
hay estrellas, sol y luna;
la Virgen y san José,
y el Niño que está en la cuna.`,
      `Y en el portal de Belén
hacen lumbre los pastores
para calentar al Niño
que ha nacido entre las flores.`,
      `En el portal de Belén
nació un clavel encarnado,
que por redimir al mundo
se ha vuelto lirio morado.`
    ]
  },
  {
    name: 'En Belén tocan a fuego', video: '4Bx1c5zY2BA', channel: 'VideoKidsTV Dibujos',
    note: 'En el video cantan «brincan y saltan».',
    source: 'popular. Coro impreso en Burgos en 1903; estrofas, en 1859 y 1865.',
    startChorus: true,
    chorus: `Brincan y bailan
los peces en el río,
brincan y bailan
de ver a Dios nacido.
Brincan y bailan
los peces en el agua,
brincan y bailan
de ver nacida el alba.`,
    verses: [
      `En Belén tocan a fuego,
del portal salen las llamas,
porque dicen que ha nacido
el Redentor de las almas.`,
      `La Virgen está lavando
y tendiendo en el romero,
los pajaritos cantaban
y el agua se iba riendo.`
    ]
  },
  {
    name: 'Madre, a la puerta hay un niño', video: 'CWAZnHE-07A', channel: 'Hermanos Galindo',
    note: 'El video canta las tres primeras estrofas, con algunas palabras distintas.',
    source: 'romance popular de Sevilla, impreso en 1916.',
    verses: [
      `Madre, a la puerta hay un niño
más hermoso que el sol bello.
Yo digo que tenga frío,
porque viene medio en cueros.
«Pues dile que entre,
se calentará,
porque en esta tierra
ya no hay caridad;
porque la que había
se ha acabado ya».`,
      `Entró el niño, se sentó;
se hizo que se calentaba.
Le preguntó la patrona:
«¿De qué tierra? ¿De qué patria?».
«Mi padre, del cielo;
mi madre, también;
yo bajé a la tierra
para padecer».`,
      `«Hazle la cama a este niño
en la alcoba y con primor».
«No me la haga usted, señora,
que mi cama es un rincón,
que mi cama es el suelo
desde que nací,
y hasta que me muera
ha de ser así».`,
      `Antes que fuera de día
el niño se levantó.
Le dijo a la patroncita:
«Usted quedará con Dios.
Con Dios, patroncita,
la paga vendrá;
si no esta noche,
por la madrugá».`,
      `Antes que fuera de día
ya estaba el niño en la puerta,
con una fanega de trigo
y en la mano una peseta.
«Tome usted, patrona,
tome usted, mujer,
tome usted la paga
del anochecer».`
    ]
  },
  {
    name: 'Venid, fieles todos', video: 'JjXq2q0qzos', channel: 'El Divino Salvador',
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
    name: 'De tierra lejana venimos', video: 'X5hOrlHMtJs', channel: 'Linnea Monson',
    source: 'canción de Reyes de Puerto Rico, atribuida a Manuel Fernández Juncos (1846-1928).',
    chorus: `Oh, brillante estrella
que anuncias la aurora,
no nos falte nunca
tu luz bienhechora.
¡Gloria en las alturas
al Hijo de Dios!
¡Gloria en las alturas
y en la tierra amor!`,
    verses: [
      `De tierra lejana
venimos a verte,
nos sirve de guía
la estrella de Oriente.`,
      `Al recién nacido,
que es Rey de los reyes,
oro le regalo
para ornar sus sienes.`,
      `Como es Dios el Niño,
le regalo incienso,
perfume con alas
que sube hacia el cielo.`,
      `Al Niño del cielo
que bajó a la tierra,
le regalo mirra
que inspira tristeza.`
    ]
  },
  {
    name: 'Venid, pastorcillos', video: '4v1F5tF3Ujo', channel: 'Ptr. Luis E. López',
    source: 'Francisco Martínez de la Rosa (1787-1862), según «El nuevo himnario evangélico», 1915.',
    verses: [
      `Venid, pastorcillos,
venid a adorar
al Rey de los cielos
que nace en Judá.
Sin ricas ofrendas
podemos llegar,
que el Niño prefiere
la fe y la bondad.`,
      `Un rústico techo
abrigo le da,
por cuna un pesebre,
por templo un portal;
en lecho de pajas
incógnito está
quien quiso a los astros
su gloria prestar.`,
      `Hermoso lucero
le vino a anunciar,
y magos de Oriente
buscándole van;
delante se postran
del Rey de Judá,
de incienso, oro y mirra
tributo le dan.`
    ]
  },
  {
    name: '¡Oh, santísimo, felicísimo!', video: 'N_pmSTBrpI8', channel: 'Himnos Inspirados Asambleas de Dios El Salvador',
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
    name: 'Suenen dulces himnos', video: 'JQwh7MYudrg', channel: 'Dios en la música',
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
  },
  {
    name: 'Oíd un son en alta esfera', video: '9RYT3jhAdlw', channel: 'Musica Niños',
    note: 'El video es una pista de karaoke.',
    source: '«El nuevo himnario evangélico», 1915. Se canta con la música de Mendelssohn.',
    verses: [
      `Oíd un son en alta esfera:
«¡En los cielos gloria a Dios,
y al mortal paz en la tierra!»,
canta la celeste voz.
Con los cielos alabemos
al eterno Rey; cantemos
a Jesús, que es nuestro bien,
con el coro de Belén;
canta la celeste voz:
«¡En los cielos gloria a Dios!»`,
      `El Señor de los señores,
el Ungido celestial,
a salvar los pecadores
vino al seno virginal.
Gloria al Verbo encarnado,
en humanidad velado;
gloria al Santo de Israel,
cuyo nombre es Emmanuel:
canta la celeste voz:
«¡En los cielos gloria a Dios!»`,
      `Príncipe de paz eterna,
gloria a ti, Señor Jesús;
entregando el alma tierna,
tú nos traes vida y luz.
Has tu majestad dejado,
y buscarnos te has dignado;
para darnos el vivir,
a la muerte quieres ir.
Canta la celeste voz:
«¡En los cielos gloria a Dios!»`
    ]
  },
  {
    name: 'Gloria a Dios en las alturas', video: 'EDP9RU8h90A', channel: 'Ani Ann',
    source: 'Juan Bautista Cabrera (1837-1916), en «El nuevo himnario evangélico», 1915.',
    verses: [
      `Gloria a Dios en las alturas,
que mostró su gran amor,
dando a humanas criaturas
un potente Salvador.
Con los himnos de los santos
hagan coro nuestros cantos
de alabanza y gratitud
por la divinal salud;
y digamos a una voz:
¡En los cielos gloria a Dios!`,
      `Gloria a Dios la tierra cante
al gozar de su bondad,
pues le brinda paz constante
en su buena voluntad.
Toda tribu y lenguas todas
al Excelso eleven odas
por el rey Emmanuel
que les vino de Israel;
y prorrumpan a una voz:
¡En los cielos gloria a Dios!`,
      `Gloria a Dios la Iglesia entona,
rota al ver su esclavitud
por Jesús, que es su corona,
su cabeza y plenitud.
Vigilante siempre vive
y a la lucha se apercibe,
mientras llega su solaz
en la gloria y plena paz;
donde exclama a una voz:
¡En los cielos gloria a Dios!`
    ]
  },
  {
    name: 'Los heraldos celestiales', video: 'tiupEwNmNEY', channel: 'Alf Munoz R',
    note: 'El video canta las estrofas 1, 3 y 4.',
    source: 'Charles Wesley, traducido por P. Castro, en «El nuevo himnario evangélico», 1915.',
    verses: [
      `Los heraldos celestiales
cantan con sonora voz:
¡Gloria al Rey recién nacido,
que del cielo descendió!
Paz, misericordia plena,
franca reconciliación
entre Dios, tan agraviado,
y el mortal que le ofendió.`,
      `La Divinidad sublime
en la carne se veló;
ved a Dios morando en carne,
y adorad al Hombre-Dios.
Emmanuel, Dios con nosotros,
a la tierra descendió;
y hecho hombre, con los hombres
tiene ya su habitación.`,
      `Salve, Príncipe glorioso
de la paz y del perdón;
salve a ti, que de justicia
eres el divino Sol.
Luz y vida resplandecen
a tu grata aparición,
y en tus blancas alas traes
la salud al pecador.`,
      `Nace manso, despojado
de su gloria y esplendor,
porque no muramos todos
en fatal condenación;
nace, sí, para que el hombre
tenga en él resurrección,
nace para que renazca
a la vida el pecador.`,
      `Ven, oh tú, de las naciones
deseado con ardor;
ven, simiente vencedora
que Moisés profetizó;
ven, aplasta la cabeza
ponzoñosa del dragón,
que el veneno del pecado
en nosotros infiltró.`,
      `Borra tú la semejanza
que el primer Adán nos dio;
y a la tuya, Adán perfecto,
forma nuestro corazón.
Desde el trono do te sientas
como Hombre y como Dios,
¡oh, Jesús!, pon en nosotros
tu maravilloso amor.`
    ]
  },
  {
    name: 'Venid, pequeñuelos', video: 'Cmv-BGsmu9k', channel: 'Alf Munoz R',
    source: 'sin firma, en «El nuevo himnario evangélico», 1915.',
    verses: [
      `Venid, pequeñuelos, venid sin tardar,
venid al pesebre, venid a admirar
del Padre en los cielos el don sin igual;
¡a él sea la gloria, la paz al mortal!`,
      `Mirad en pesebre de pobre portal
lindísimo Niño en un blanco pañal.
Un rayo ilumina su rostro infantil;
en vez de la púrpura sirve heno vil.`,
      `Mirad en su cuna, niñitos, la paz;
José con María contemplan la faz;
hay píos pastores orando alredor;
en lo alto mil ángeles cantan loor.`,
      `Vosotros con ellos, oh niños, cantad;
con ellos dad gracias, las manos alzad:
al coro celeste las voces unid,
del Padre y del Hijo el amor bendecid.`
    ]
  },
  {
    name: 'Tú dejaste tu trono', video: 'NRahDjD9Kcc', channel: 'CoroIEMA',
    note: 'El video canta las estrofas 1, 2 y 5.',
    source: 'Emily E. S. Elliott, 1864, en «El himnario evangélico», Nueva York, 1893.',
    chorus: `Ven a mi corazón, ¡oh, Cristo!,
pues en él hay lugar para ti.
Ven a mi corazón, ¡oh, Cristo!, ven;
pues en él hay lugar para ti.`,
    verses: [
      `Tú dejaste tu trono y corona por mí,
al venir a Belén a nacer;
mas a ti no fue dado el entrar al mesón,
y en pesebre te hicieron nacer.`,
      `Alabanzas celestes los ángeles dan
en que rinden al Verbo loor;
mas humilde viniste a la tierra, Señor,
a dar vida al más vil pecador.`,
      `Siempre pueden las zorras sus cuevas tener,
y las aves sus nidos también,
mas el Hijo del Hombre no tuvo un lugar
en el cual reclinara su sien.`,
      `Tú viniste, Señor, con tu gran bendición
para dar libertad y salud,
mas con odio y desprecio te hicieron morir,
aunque vieron tu amor y virtud.`,
      `Alabanzas sublimes los cielos darán
cuando vengas glorioso de allí,
y tu voz entre nubes dirá: «Ven a mí,
que hay lugar junto a mí para ti».`
    ]
  },
  {
    name: 'Astro más bello', video: 'tseEPSsI-QQ', channel: 'Iglesia Presbiteriana Biblica Smirna',
    source: 'Reginald Heber, traducido por T. M. Westrup, en «El himnario evangélico», Nueva York, 1893.',
    verses: [
      `Astro más bello de toda la cohorte,
suave, argentina, miramos tu luz;
haznos visible el lejano horizonte:
guíanos al lecho del Niño Jesús.`,
      `¡Vedlo dormido!, por cuna un pesebre:
quiso entre pobres humilde nacer;
ángeles ven en aquel Ser endeble
al que dispone de todo poder.`,
      `¿Qué le traeremos? ¿La mirra más fina?
¿Ricos aromas del último mar?
¿Oro sacado de todas las minas?
¿Cómo la fe en él podremos mostrar?`,
      `Vanos serán todos esos presentes:
dones no pueden su gracia alcanzar:
muévenle cuantos respiran fervientes
preces sinceras que puede aceptar.`
    ]
  },
  {
    name: 'Aquel rosal lejano', video: 'RVogL1XAdAs', channel: 'Iglesia Anglicana España (IERE)',
    source: 'impresa en «El himnario evangélico», 1893. La iglesia que la canta la atribuye a Federico Fliedner (1845-1901).',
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
    name: 'Las pajas del pesebre', video: 't8HmhSKjk_c', channel: 'Guillermo Plazas',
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
    name: 'Pues andáis en las palmas', video: 'FWFX1xbo9v8', channel: 'Canción Lírica',
    source: 'Lope de Vega, «Pastores de Belén», 1612.',
    verses: [
      `Pues andáis en las palmas,
ángeles santos,
que se duerme mi Niño,
tened los ramos.`,
      `Palmas de Belén
que mueven airados
los furiosos vientos
que suenan tanto:
no le hagáis ruido,
corred más paso,
que se duerme mi Niño,
tened los ramos.`,
      `El Niño divino,
que está cansado
de llorar en la tierra
por su descanso,
sosegar quiere un poco
del tierno llanto,
que se duerme mi Niño,
tened los ramos.`,
      `Rigurosos hielos
le están cercando,
ya veis que no tengo
con qué guardarlo.
Ángeles divinos
que vais volando,
que se duerme mi Niño,
tened los ramos.`
    ]
  },
  {
    name: 'Zagalejo de perlas', video: 'gIJnm760Sec', channel: 'Enrique Guerrero “Música Virreinal”',
    source: 'Lope de Vega, «Pastores de Belén», 1612.',
    verses: [
      `Zagalejo de perlas,
hijo del alba,
¿dónde vais, que hace frío,
tan de mañana?`,
      `Como sois lucero
del alma mía,
a traer el día
nacéis primero;
pastor y cordero,
sin choza y lana,
¿dónde vais, que hace frío,
tan de mañana?`,
      `Perlas en los ojos,
risa en la boca,
las almas provoca
a placer y enojos;
cabellicos rojos,
boca de grana,
¿dónde vais, que hace frío,
tan de mañana?`,
      `Que tenéis que hacer,
pastorcico santo,
madrugando tanto
lo dais a entender;
aunque vais a ver
disfrazado al alma,
¿dónde vais, que hace frío,
tan de mañana?`
    ]
  },
  {
    name: 'Mañanicas floridas', video: 'K4txKvVzMBI', channel: 'elaccitano',
    source: 'Lope de Vega, «El cardenal de Belén», siglo XVII.',
    verses: [
      `Mañanicas floridas
del frío invierno,
recordad a mi Niño
que duerme al hielo.`,
      `Mañanas dichosas
del frío diciembre,
aunque el cielo os siembre
de flores y rosas,
pues sois rigurosas
y Dios es tierno,
recordad a mi Niño
que duerme al hielo.`
    ]
  },
  {
    name: 'Caído se le ha un clavel', video: 'ICW5MIx7bCc', channel: 'CORAL CASTILLA VIEJA',
    source: 'Luis de Góngora (1561-1627).',
    verses: [
      `Caído se le ha un clavel
hoy a la Aurora del seno;
¡qué glorioso que está el heno,
porque ha caído sobre él!`,
      `Cuando el silencio tenía
todas las cosas del suelo,
y coronada de hielo
reinaba la noche fría,
en medio la monarquía
de tiniebla tan cruel,
caído se le ha un clavel.`,
      `De un solo clavel ceñida
la Virgen, aurora bella,
al mundo le dio, y ella
quedó cual antes florida.
A la púrpura caída
siempre fue el heno fiel;
caído se le ha un clavel.`,
      `El heno, pues que fue dino,
a pesar de tantas nieves,
de ver en sus brazos leves
este rosicler divino,
para su lecho fue lino,
oro para su dosel;
caído se le ha un clavel.`
    ]
  },
  {
    name: 'Riu, riu, chiu', video: 'JUHHyPGmzJc', channel: 'Víctor Cruz Barítono',
    source: 'anónima, del Cancionero de Uppsala, Venecia, 1556.',
    startChorus: true,
    chorus: `Riu, riu, chiu,
la guarda ribera,
Dios guarde el lobo
de nuestra cordera.`,
    verses: [
      `El lobo rabioso
la quiso morder,
mas Dios poderoso
la supo defender;
quísole hacer que
no pudiese pecar,
ni aun original
esta Virgen no tuviera.`,
      `Este que es nacido
es el gran monarca,
Cristo patriarca
de carne vestido;
hanos redimido
con se hacer chiquito:
aunque era infinito,
finito se hiciera.`,
      `Este viene a dar
a los muertos vida
y viene a reparar
de todos la caída;
es la luz del día
aqueste mozuelo,
este es el cordero
que san Juan dijera.`,
      `Muchas profecías
lo han profetizado,
y aun en nuestros días
lo hemos alcanzado;
a Dios humanado
vemos en el suelo
y al hombre en el cielo
porque él lo quisiera.`,
      `Mira bien que os cuadre,
que ansina lo oyera,
que Dios no pudiera
hacerla más que madre;
el que era su Padre
hoy de ella nació,
y el que la crió
su hijo se dijera.`,
      `Yo vi mil garzones
que andaban cantando,
por aquí volando,
haciendo mil sones,
diciendo a gascones:
«Gloria sea en el cielo
y paz en el suelo,
pues Jesús naciera».`,
      `Pues que ya tenemos
lo que deseamos,
todos juntos vamos,
presentes llevemos;
todos le daremos
nuestra voluntad,
pues a se igualar
con nosotros viniera.`
    ]
  },
  {
    name: 'Dadme albricias, hijos de Eva', video: 'PLSRaXkiOlI', channel: 'Stockholm Ensemble Villancico',
    source: 'anónima, del Cancionero de Uppsala, Venecia, 1556.',
    startChorus: true,
    chorus: `¡Dadme albricias, hijos de Eva!
—¿Di, de qué dártelas han?
—Que es nacido el nuevo Adán.
—¡Oh, hi de Dios, y qué nueva!`,
    verses: [
      `Dádmelas y habed placer,
pues esta noche es nacido
el Mesías prometido,
Dios y hombre, de mujer.
Y su nacer nos relieva
del pecado y de su afán,
pues nació el nuevo Adán.
¡Oh, hi de Dios, y qué nueva!`
    ]
  },
  {
    name: 'Los Reyes siguen la estrella', video: 'c4lY9giD5Ek', channel: 'Musica Ficta',
    source: 'Francisco Guerrero, «Canciones y villanescas espirituales», Venecia, 1589.',
    verses: [
      `Los Reyes siguen la estrella,
la estrella sigue al Señor,
y el Señor de ellos y de ella
sigue y busca al pecador.`,
      `Teniendo de Dios noticia,
buscan con divino celo
la estrella, al Sol de justicia;
los Reyes, al Rey del cielo.
Guiados son de una estrella,
la estrella, de su Señor,
y el Señor de ellos y de ella
sigue y busca al pecador.`,
      `Buscan al Rey soberano
los Reyes para adorarle,
y el rey traidor y tirano
le busca para matarle.
Siguen los tres a la estrella,
la estrella sigue al Señor,
y el Señor de ellos y de ella
sigue y busca al pecador.`
    ]
  },
  {
    name: 'Niño Dios, de amor herido', video: 'NHdmdCQdiM4', channel: 'Escolania del Escorial',
    source: 'Francisco Guerrero, «Canciones y villanescas espirituales», Venecia, 1589.',
    verses: [
      `Niño Dios, de amor herido,
tan presto os enamoráis,
que apenas habéis nacido
cuando de amores lloráis.`,
      `En esa mortal divisa
nos mostráis bien el amar,
pues siendo hijo de risa,
lo trocáis por el llorar.`,
      `La risa nos ha cabido,
el llorar vos lo aceptáis,
y apenas habéis nacido
cuando de amores lloráis.`
    ]
  },
  {
    name: 'A un niño llorando al hielo', video: 'tAAGYnklL7I', channel: 'Musica Ficta',
    source: 'Francisco Guerrero, «Canciones y villanescas espirituales», Venecia, 1589.',
    verses: [
      `A un niño llorando al hielo
van tres Reyes a adorar,
porque el niño puede dar
reinos, vida, gloria y cielo.`,
      `Nace con tanta bajeza,
aunque es poderoso Rey,
porque nos da ya por ley
abatimiento y pobreza.
Por esto, llorando al hielo,
van tres Reyes a adorar,
porque el niño puede dar
reinos, vida, gloria y cielo.`,
      `Alma, venid también vos
a adorar tan alto nombre;
veréis que este niño es hombre
y mayorazgo de Dios.
Y aunque pobre y pequeñuelo,
le van Reyes a adorar,
porque el niño puede dar
reinos, vida, gloria y cielo.`
    ]
  }
]
