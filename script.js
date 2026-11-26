(function () {
  // Conteos reales relevados del archivo del blog original (cosasdeunperro.blogspot.com)
  var BASE = [
    { y: 2008, n: 18 }, { y: 2009, n: 10 }, { y: 2010, n: 9 }, { y: 2011, n: 18 },
    { y: 2012, n: 2 }, { y: 2013, n: 11 }, { y: 2014, n: 26 }, { y: 2015, n: 9 },
    { y: 2016, n: 100 }, { y: 2017, n: 192 }, { y: 2018, n: 109 }, { y: 2019, n: 30 },
    { y: 2020, n: 27 }, { y: 2021, n: 11 }, { y: 2022, n: 7 }, { y: 2023, n: 7 },
    { y: 2024, n: 1 }, { y: 2025, n: 3 }, { y: 2026, n: 8 }
  ];

  var minSize = 1.05, maxSize = 2.6;
  var BASE_FROM = 2020;   // desde este año el respaldo (FALLBACK) está completo y los conteos salen de los poemas reales
  var CARDS_FROM = 2023;  // "Poemas, completos" dibuja solo desde este año; los anteriores se leen desde el archivo por año
  var PANEL_FROM = 2023;  // desde este año los poemas se manejan desde el panel: con servidor, el conteo del año es siempre el real
  var apiLoaded = false;  // true con los poemas del servidor (o con los antiguos cargados desde poemas-antiguos.js)

  var row = document.getElementById('yearsRow');
  var panel = document.getElementById('yearPanel');
  var panelYear = document.getElementById('panelYear');
  var panelMeta = document.getElementById('panelMeta');
  var panelList = document.getElementById('panelList');
  var cards = document.getElementById('cards');
  var stonesBox = document.querySelector('.poem-row');

  var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  function fmtDate(d) { return MESES[Number(d.slice(5, 7)) - 1] + ' ' + d.slice(0, 4); }
  function cleanTitle(t) { return String(t).replace(/[ .]+$/, ''); }
  function track(tipo, datos) { if (window.Metricas && window.Metricas.track) window.Metricas.track(tipo, datos); }

  // Poemas de respaldo (copiados del blog): se muestran al instante y si la web se abre
  // sin servidor. Con servidor se reemplazan por los de /api/poemas (editables desde el panel).
  var FALLBACK = [{"id":"6b1e31a62d","fecha":"2026-10-09","titulo":"Pequeños pecados","texto":"Estoy pensando que fue lo que hice mal\nsolo eso.\nPorque,\nsi bien\nhice muchas cosas bien,\nal fin y al cabo,\na nadie le interesa...\nsino tus fracasos,\ncuanto dieron tus balances\ntambién a mi...\npues hoy\nme pesan,\nde tanto decir\n\"pésame Dios mío,\npor mi culpa, por mi culpa, por mi culpa\"\n\nEntonces,\nde los pequeños\nfracasos de los fracasos,\nlos errores,\naquellos eventos fallidos,\nesa cadena\nligada con pequeños eslabones,\nde problemas no resueltos,\nde mentiras\na espaldas de uno mismo\no de alguien mas,\nde palabras y actitudes\nmal dichas,\nmal hechas,\nde secretos bobos,\nde verdades serias,\nhasta de muertes...\n\nTropezamos...\n\nEsa cadena que arrastramos,\ncada vez mas larga,\nva ligada\ntambién al pasado\nde nuestros pasados,\ndel pasado\nque también nos pesa,\nerrores de mis padres,\nde mis abuelos,\nde los abuelos de mis abuelos,\nmis ancestros...\nhan socavado un precipicio\na nuestras espaldas,\ncarcome un borde,\ndesde el que vamos anclados,\ncon una cadena,\nque tira y tira hacia abajo...\n\nHe sacado\nmis desaciertos a relucir,\ny los he dejado\nexpuestos al viento de esta noche,\nya se han desenpolvado,\nsi es suficientemente fuerte\nse los llevará,\ncon sus lágrimas\ny su derrotero,\ncon su manojo de verdades, y sus puñaladas,\npara que\nnunca mas nadie,\nse quede con ese grillete,\nesa ancla.","enlace":"https://cosasdeunperro.blogspot.com/2026/10/pequenos-pecados.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEjSFo8bqI_UFaboyruu_S9fODQpDqj7eFVhWUdqCyuceRjg7od72yU8o6oUxip0-YrkyZ_Q9gLr7ubMSHDxiHUkzuJTOg2chV54lqz0aLX9AwxGebpe8QwC5um1PKoqCid9KfFSQ0z5jWsXwGPLt6j8SxRolPjyKaBo0bS7uBFoHJw81BJ6i2YfYg1PL3Oc","visible":true},{"id":"ebe1aa2db5","fecha":"2026-08-23","titulo":"Carmín","texto":"Nunca se lo dije... solo me grabe su canción de niña, el nombre de su calle, y el mapa del tesoro... en mis pupilas, y me lo lleve.Nunca lo supo, pero me robe su magia, su hechizo encantador, no me lo dio, no se lo pedí, se lo robé cual magia con miradas cotidianas, bebiendolo todo, sus pasos,  atento a cada momento, un descuido y me robe su mueca de niña, dos miradas impertinentes, sonrisas burlonas de recreo, carreritas en el patio del cole, pritty naranja limón y pomelo... y zas un descuido...De hecho, con el tiempo de testigo, encontré sus besos, sus ojos en los espejos, y su voz... el primer amor nunca se olvida de ningún modo, es como ese tatuaje de tinta y fuego, de los juegos... acaso hay algo mas real, algo más serio y verdadero que los juegos cuando uno es niño?\nY así caminando por la vida fui juntando los pedazos, ocres y rojos, armé con mi botín lo que recordaba de ella, lo único que no recuerdo es su alma, cómo era su alma? De que estaba hecha...\nAhora que la veo dormida a mi lado pude robarme eso...","enlace":"https://cosasdeunperro.blogspot.com/2026/08/carmin.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEijwOFPxuTD5eS7NpPduf_vsP4LcJV0VWlXz3L0Rb6YDk3sQRX-Wpoaa-cXXJVdEYUrAFJyJDx1W1VZl5fphiQtkfZgUFs5GcqBQXESwtRfIvAziOzI7RWj_MUo-1nZmu-Q9ldMpaVU37cYj6slCgVGFIFS8rGxnf9fghRVf7UffJqw5WdbTGkR-apxb-Ly","visible":true},{"id":"465237ed1f","fecha":"2026-03-24","titulo":"Huecos en la memoria","texto":"En las paredes, en los coches,\nen los vidrios,\nen algún policía,\nen algún soldado,\nen algún vecino,\nen algún amigo de mis hermanos mas grandes,\nquizá porque era chico solo recuerdo estar en la oscuridad escuchando los tiros...\nlas sirenas...\nlas explosiones...\ncallado, asustado, con las persianas bajas las luces apagadas, encerrado en el dormitorio,\n\"no se vayan a asomar por la ventana... puede entrar una bala perdida\", decía mi vieja...\ndespués de los tiros, las sirenas de las ambulancias justo en lo peor de la siesta...\ndespués salíamos a ver, parece que Moreno era guerrillero, era el comentario, subversivo...\nMoreno, el hermano era suboficial del ejercito que ironía, hermano contra hermano.\nRecuerdo los agujeros en la pared de la almacén de Doña Grella, podían entrar todos mis dedos ahí... recuerdo la ambulancia de culata entrando a la cochera de la casa de un militar que daba a los fondos de la casa de Moreno, recuerdo que se llevaron a alguien con un hueco del tamaño de su abdomen hecho por una itaca, en mi asombro de niño se me grabaron todos los huecos de esa siesta, los tiros, el olor, el sonido de la incertidumbre, de no saber que pasaba el hablar bajito de los viejos de la cuadra, pero lo que mas recuerdo son los huecos en las paredes... con los chicos de la barra buscábamos donde había mas huecos, buscábamos por las paredes, los baldíos, los techos. Y hoy en día de vez en cuando... todavía encuentro huecos, en las charlas de mi familia de vez en cuando aparece un hueco, cuando nombran a algún amigo de la barrita desaparecido, cuando me junto con los muchachos a jugar al fútbol los veo, veo huecos por todos lados, cuando veo la clase política que tenemos, y los que quedaron veo muchos huecos...huecos entre nosotros...","enlace":"https://cosasdeunperro.blogspot.com/2026/03/huecos-en-la-memoria.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEgP-GvNihWckknIxPY3Na_mXIsXTlDIopbTcRwYtwi3y_klxqzQ7a0F-zRiYQl288uZCGwo6W5NHfNTVCNbL27bNvYDeeIysDTqVKguaIVtof-I2nZF1CRub0BaZ4sULlWdg0_iqY-4PxwXO6wWqlIgnGMlXnbhvvu4m8o3AX8exizphlbR_NhDnBGmFzMP","visible":true},{"id":"7d7f644abf","fecha":"2026-02-26","titulo":"Crazy II","texto":"Con un pié en el suelo y otro en el cielo,con la paz de la montaña y la ansiedad de recorrerla,\ncon el calor del sol o el frío cortante del viento,\ncon los pulmones inflados de tanto oxígeno,\nvoy quemando locura...\nclaro que hace falta locura para esto,\npero una locura estable,\nporque si en medio de la nada,\nde la noche,\nde la tormenta,\no ante el temblor de las piernas,\ndecidís que ya no estás loco,\nestarás perdido...","enlace":"https://cosasdeunperro.blogspot.com/2026/02/crazy-ii.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEgBRCKg5uhBYQlPQ1O210VrvGcNqnE9QalPr0o05ihYeT2MKb9rFhYePyWQih9egIZtNhryNDRDAaYMimoeaZOl3gZOPH-ybL7rE6JqqB2CEvO3X-YA7nlWhTLod6EYDZHv7zBITfpnBlXocM5N27S7qaagtdM9GuArqYS1k6goAd3kDYfHk7CtQ6XLkxsB","visible":true},{"id":"f1ed475477","fecha":"2026-01-12","titulo":"En otra vida","texto":"Escudriñando las imágenes y las sensaciones aquellas que creía deseo\nencontró en un sensual cortejo\nlo que nunca imaginó real.\n\nCreyó que se trataba de un sueño\ndivagues adolescentes\nfantasias incoherentes\nsiempre en tiempo presente\nde lo que no fue ni será.\n\nTodas esas visiones\nque creía devenidas de un delirio\nparecían sacadas\nde una vieja historieta\npelícula de otra vida.\n\nNo fueron sueño o inventos\nni tampoco fantasía\nsi no recuerdos olvidados\nque venían aferrados\na su alma vieja desde mundos  ya lejanos.","enlace":"https://cosasdeunperro.blogspot.com/2026/01/en-otra-vida.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEjqBZOepexEbYUkNiX3KlFSmEjDq107JJN6Sq3mZaOAA85nxh4a0PKPROHUvItJQWRHpghf55Mjj16QcgN4Vj3_nC1NM4be4YPnNfJ8CEwLEewFvG8fUC0Tw40TEWpmOtAW3TOFYTKpxNIk-YGaID8TwrNV2gO0walWiBjSIVd2HwudkqYJoaKL6uqMMW28","visible":true},{"id":"20a40a1f01","fecha":"2026-01-12","titulo":"El impostor","texto":"No me juzgues y no transaré contigoasí decía el primer acuerdo\ntrampa de la que jamás volví a salir...\nal final él se salió con la suya.\n\nA partir de ese momento la voz se hizo presente\ny fue dictándolo todo al oído\na veces íbamos por la calle discutiendo\nestableciendo pautas necesarias\npara poder convivir.\n\nLos límites y los bordes desaparecieron\ny el todovale se hizo moneda corriente\nera cuestión de ganar o ganar\nadueñarse de la verdad\ny tener la primera y última palabra.\n\nSe convirtió en el tirano que me metió en este laberinto\nllenó mi cabeza de ideas imposibles, de mandatos viejos,\ny mi corazón se volvió un ovillo de dudas.","enlace":"https://cosasdeunperro.blogspot.com/2026/01/el-impostor.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEjbxP7AJFan_EWv851G4sBsJSCzgvytD0D-LBIeRvHvzybYEE9tu8uJ_-XKtqaV2dtOt1rqQNekVkhnA91cISy3n4DLLYhBpFaj7Vno_7oUEUkYsQdgem5hTZfqTkN1Qx4Rvjqp4sl5UyIqhvUlz_5Jx2AzccQgTY3Gd6roXe1i9VRn15vqnj63lEPv7_sU","visible":true},{"id":"6c75a38dec","fecha":"2026-01-12","titulo":"Que digan","texto":"Dirán que soy un romántico\n\npero yo no puse a la luna entre los árboles\n\nrecortando tu rostro con la luz que entra por la ventana\nsimplemente estaba hipnotizado.\n\nQue mi hambre es tan voraz\n\nporque decidí comerte en el desayuno,\n\npero,\n\nyo no escribí el menú esta mañana\n\nme diste a elegir, te, café, o un mate dulce... te elegí a vos.\n\nQue causé daño en tu maquillaje,\n\ntu rimel desteñido,\n\ntu rouge desparramado,\n\npero yo no elegí ser el artista que pinte tus sueños\n\nsolo quise estar en tus noches de amor.\n\nVan a decir que soy un loco arrebatado\n\nal sentarte en este viaje del lado del acompañante\n\nyo no elegí este destino nuestro,\n\nno hice esta ruta, ni la dirección en que va el camino,\n\nnos fuimos juntos.","enlace":"https://cosasdeunperro.blogspot.com/2018/04/que-digan.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEjw-ekF5ht6eoik2vuDHCbomrj21qLtrCVjfHJ9jq-eMGAciZ_QX0DLM_7lNRFfeEP_P7lOBWbaCuBxXjxBqFBm99JGjiUKc-p9V1Xp6_dRnu-XLxMNgDSow6SyAQpVypS7sINVS0-vjz50FzKT01QtTs2Tac9tSbomt0L2gqXYYYFQlTu4pMkkUIOE0w6B","visible":true},{"id":"7cdf2ce1ee","fecha":"2026-01-12","titulo":"Esperma y lágrimas","texto":"En contraste extremo me ilumina\n\nla luna...\nme hipnotiza\n\nni creciente ni menguate,\n\nllena.\n\nEn mi horizonte\n\nsobre las heridas y mi oscura piel\n\npinta una acuarela\n\nde esperma y lágrimas.\n\nNunca había besado a la luna,\n\nmucho menos con el alma,\n\nbajarla no fue fácil\n\nasí sea solo por una noche\n\npara este ritual de encuentro\n\npiedra contra piedra\n\nluz agua fuego\n\na corazón abierto.\n\nNo la habían besado...\n\nhasta esa blanca noche\n\nun beso en su frente,\n\nen su boca,\n\nen su pecho,\n\nacostumbrada a girar\n\nsin satélites a su alrededor\n\nrecibió todo el calor\n\nen un baño de luz solar\n\nNo había visto a la luna llorar,\n\npero ahora le hago el amor...\n\nsomos un terreno fértil\n\ndonde la luz\n\nlo ilumina todo\n\ntan tenue que brilla\n\ntan claro que acompaña\n\nun reencuentro.","enlace":"https://cosasdeunperro.blogspot.com/2018/05/esperma-y-lagrimas_14.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEgcEL7pRJRsuAZDNoYrIPDcqytKsUuzwXzDYu9MONIiaHnuIGlz-ZBk9VP_d711LP71sBgXGAj60HjyQ4GJtX_S71f9KMKUEu7En1MWYqcu0SFRrRTXX8xmBIGZU2nZjDx8ybP06YU1u54Sz07FJSasW9kim3MhRgxoYqBKjyhXbvTn2sjBbR9c-ooQoEqh","visible":true},{"id":"166b43c7c5","fecha":"2025-09-15","titulo":"Reflexión","texto":"El espejo roto en mil pedazosnunca mas volvió a reflejar el todo\naquel que era\nluces y sombras\nahí quedaron\ndesparramadas por el suelo...\nasí el alma única\nmadre de todas las almas\nnunca será una\nhasta reunir todas sus partes.","enlace":"https://cosasdeunperro.blogspot.com/2025/09/reflexion.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEgaA8CXbIgfceagWJ6yN3ZWbM2TO90CLBqQDjVRCZJc1X-0NQLntbJBeDzW8u6gSadtoajR4R4-hnL26R_yPj34hzFQYOj1PjqzQt4YEti9FAeopqbpB5Mu9Ub4UX5KfzQftcDZtPImcrjqO6M__znHx_k-aZol_ZScAeDuMdyPw_n1OgohYArYSYGduGBw","visible":true},{"id":"49f48df699","fecha":"2025-08-18","titulo":"Redención","texto":"Lo que tienes que comprender de la lluvia es que no es para ti ni para nadie\na veces ahoga y a veces salva.","enlace":"https://cosasdeunperro.blogspot.com/2025/08/redencion.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEioVe0oXf7YLM-JyWG6oAiMs013_xEWz4BY4u93cu5sq1aRhp18A-_zsuYjrmH1zWRjGrtca0sUiIOIIhDStBj50vlYFCIqiAV4zSbR7p9wv_BGv5T6wDna-_ilVnvMGDF5eP_UPmEyRo0CpBvhZiUnDt7gN9LbCw1JnrN9gwImYZHDvuN5nLUAVn49vgg1","visible":true},{"id":"19599e9050","fecha":"2025-05-02","titulo":"Portales","texto":"Los infinitos ojos de los animales los niños y los viejos el reflejo en el agua transparente y su orificio en las olas o cascadas\nLos árboles y sus cortezas huecas mientras más viejos mejor...\n\nLos túneles en la tierra o en la frondosa cara de los bosques\nel cielo cuando se convierte en piso de nubes y las nubes en tormenta\ny después de la tormenta en arcoiris, los arcoiris...\n\nLas noches cerradas oscuras como el fondo de un aljibe\nLos puentes viejos en el momento en que crujen\nLas sombras que proyecta la luz de la luna...\n\nLos bordes y las cornisas con caídas infinitas\ncomo cristales empañados que ciegan al que observa pero,\nsimplemente al pasar la mano se abren a la vista...\n\nTodos son portales...","enlace":"https://cosasdeunperro.blogspot.com/2025/05/portales.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEjFYvfzhpH_Y6oPEIuHc4n_2UPU1-6xEJWBaK5XnhpTDdfM6Osu30N1T2teNW3vlTY5S78ismdrmyAYQUFr57qtg2tLIeqXR4AwgGO259HjjP9AkQG1wpC5EFBT2CA2Gh0Tv0Gh0w1H470OJ6OijCx4867JZ07sQiKct5fhJ6fzb6soAwMnIRQyFzijTgwT","visible":true},{"id":"4fb77631a0","fecha":"2024-07-19","titulo":"Totem","texto":"Hay un lobo negro entre la vida que sucedey las cuatro paredes de donde habito\nvan conmigo donde sea\ny marcan el límite entre lo bueno y lo malo\nlo que traen los vientos\ny atajan todo como el trébol alto\ntambién de cuatro hojas.\n\nEllos no tienen tiempo ni lugar\nsolo están allí desde el principio\ny estarán hasta el final\nmostrándole sus dientes afilados a las alimañas de la desgracia\nsin dejar huellas ni rastros de las batallas que en esa oscuridad suceden.\n\nLos que van conmigo lo saben\nse huele se percibe en el aire\nel lugar en donde habito\nmi piel\nestos huesos pesados\nla piedra y la madera\ntoda esa amalgama que crece dentro\nsolo sabe a paz...","enlace":"https://cosasdeunperro.blogspot.com/2024/07/totem.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEgeUnKw25cICXlduY-LxH1Gzk1UdqPF3Wi0vptoYDEzJsGVz3JPq2nkwBCa3HWU0EiH3gcQF07OCSoU5quIvWmwaxhQ_DFfTU1t27_uqToo3rWkNsGziyp-PN8MXxcEC_4BkXU6kK4yFXf6VkPwIk-fwVVOuby-hYVY33V2QlJcbItcZ1o9Qsg6SNetcV5D","visible":true},{"id":"78231d0371","fecha":"2023-08-12","titulo":"Onírico","texto":"Seguramente la escena será roja o amarillala luz solar del ocaso me alumbrará desde un costado\ny mitad sol mitad sombra pintara mi rostro...\n\nEl lugar irreal el instante previo en el que apareciste en mi vida\ncuando aún éramos dos extraños\npero ya imaginábamos\nel sabor de nuestros labios.\n\nLo he visto en el cine... vi como Alfredo en Cinema Paraíso\nrevisa el carrusel de imágenes una por una\nhaciendo cruces o recortes.\n\nMarcaré mis sueños como la cinta de una películacuadro por cuadro\npara que cuando tú sueñes los veas y entres en ese momento en que yo aparezco.","enlace":"https://cosasdeunperro.blogspot.com/2023/08/onirico.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEj_hbNeNGV-Yr7KLKuvJCHTU-1ZX4ZTPeg3vBiGh4o76veRNqu7RzCzwG-Y3_rhn5JjwZomo_jyA8_yH0dC4rbWXgFHYAYn8SsWe0pJ5nOqftzMKyt1-wj3cOBekN5U9DOFyCP2IDGtK-0PIn-j0eZ8XB1R6t7PyJl1N_1_gnMTbEK8_RgnYD9dMsBkh4KO","visible":true},{"id":"4a660d22e0","fecha":"2023-07-04","titulo":"Crazy","texto":"Claro que hace falta locura para estoPero una locura estable,\nporque si en medio de la nada,\nde la noche,\nde la tormenta,\no ante el temblor de las piernas\ndecidís que ya no estás loco,\nestarás perdido...","enlace":"https://cosasdeunperro.blogspot.com/2023/07/crazy.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEjfmaW8exOpN7pU6TVJ_UzpQrTBe58sZQD9RF1yaNtPdN6DAa-7g7dq38XEQ_wwbn7Af0a5VJxsKVqxb-zNGQRswka_Y-Z-yFqZCBS0Gh8MgnX252n_g5l8evoO_Ko5EJkKLGZid0JRky_HvIvwKrsnvZsORNKDHRyIzMJ5oRhzThKCqrR13FKpuncj9ckq","visible":true},{"id":"8de6519b6f","fecha":"2023-06-22","titulo":"Liquidado","texto":"Fluir como el agua... Adaptarse al terreno y recorrerlo eternamente horadando la piedra\nno descansaré\nquiero ver como se pule el camino y crece la huella.\n\nHaré una senda de colores suaves desgaste del cuerpo y el alma\ny se irán degradando los tonos hacia la cima\ngolpe a golpe marcaré un nuevo horizonte...\n\n¿Qué viene después?\n¿Qué aparecerá tras la próxima cresta?\nSe hace un nudo rocoso en el infinito horizonte\ny se desata en una cortina líquida que me acompaña a partir de ahora.","enlace":"https://cosasdeunperro.blogspot.com/2023/06/liquidado.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEgfrgd3LH8YOLKmhvr1QIbiJp1cmpUugMdOGOI5-i1UIbfk3maw_rwFFDh0QclnAuL-cLC_Do1wlWI1O3e8CB9_taeUrPtYMfb6-zO3BNAyvWX8C8293kmqQ_1t_9BjjF82WPW44lfzUT8VUcCv-g0jsURQNUjv_1lgE15y4IQ0_Yppgyfi-u6zvGFOcdU2","visible":true},{"id":"9a0c6e7a22","fecha":"2023-05-31","titulo":"Como el musguito en la piedra","texto":"Humeando el lomo va dejando una estela en la noche fría de Copinaemparda la dureza de las piedras el cuádricep derecho al borde de estallar\nmientras la suela cien por ciento caucho se aferra e invade todo como el musgo gris.\n\nLa polvorosa greda dibuja en el aire una marca que serpentea por un buen rato detrás mío\ncómo buscando un rumbo del que ni siquiera yo tengo certeza.\nPero ahí vamos.\n\nSeñora de las Nieves que estás en la roca\nsantificado sea tu nombre\ndejame llegar a la cima\nlíbrame de la piedra floja\ndel verdín traicionero\ny que el perro ladre y no muerda.\n\nSolo quiero eso... un camino sinuoso\nuna cuesta eterna una quebrada\nun horizonte imposible\nuna cascada esmeralda donde pueda ver mi reflejo\ny al llegar sentir que lo merezco.","enlace":"https://cosasdeunperro.blogspot.com/2023/05/como-el-musguito-en-la-piedra.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEiKC-8V4EihLzieT0wbnny6uEzigC-uL5ZcicL1MZNGE2hotOBWPjp07pHXcFiRLO0BGIAnVLGfiI8fHdvr4vXQxivV42UzxzMjUAR3-bg04Gz5_7WEQdRnl17TCiezlMiTkJDv04y8oIAKPvmDrqIu9gW5f3u5iC3O4q1epMysWyBJ1FJWA1s9tN5djw","visible":true},{"id":"7e13bb19c2","fecha":"2023-05-04","titulo":"Sentido","texto":"Y para qué... para que un día podamos deciryo fui sí, yo estuve\nlo creí y entonces pude\nese día el más frío del año\nesa noche en que me encontré\ntrepando aquella cumbre.\n\nO metido en alguna encrucijada\npor un camino viejo\nun sendero\nen tal río en esa nube\ny entre dientes mordiendo el polvo\nrepetir sí, de nuevo pude.\n\nY volver a los lugares ya borrosos\npor donde de niño anduve\nde la mano de los viejos\ncon los ojos más abiertos\nque hoy hacen que no dude\nreencontrando las certezas\nsentir con toda el alma...\n\ny decir yo fui sí, yo estuve.","enlace":"https://cosasdeunperro.blogspot.com/2023/05/sentido.html","imagen":"","visible":true},{"id":"9220cc04e4","fecha":"2023-04-24","titulo":"La última carrera","texto":"¿Dónde enfriaremos los huesoscuando todo pase?\ndoblados como un ciprés en la intemperie,\nen la recta final,\nun cortejo solo sucederá entre dos líneas de árboles.","enlace":"https://cosasdeunperro.blogspot.com/2023/04/la-ultima-carrera.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEgJhViDLDli9zYFludaLA9y6bzQPaekuAoVlmSa81I7fV_qnkfJu5uOV9tDydsSzAi5CRw7oP0Zso2Z_KcJc5YYPlipd0NzpL2xNQA9peaa5z7ftWv-dC84ahhdi9Si39MYwM2qdZez5q7euNUmJ5kNyLf3-OHJGBYt74Om2KRHjwuLD_OmjZAvIQRQMw","visible":true},{"id":"cf6f342905","fecha":"2023-04-03","titulo":"Narcoiris","texto":"Buscamos la olla del tesoroen los confines del arcoiris\no donde pega el primer rayo de sol al amanecer\no el último del ocaso.\n\nExtasiados y con la mirada perdida en el horizonte\nhipnotizados por viejos mandatos\ngiramos en un carrusel infinito y loco.\n\nVamos tras de un premio grande como una zanahoria\nque nos lleva colgados de las narices\ncreyendo que eso es la felicidad...\n\nA veces la ruleta de la vida\nacomoda la bolilla en tu número, solo por un minuto.","enlace":"https://cosasdeunperro.blogspot.com/2023/04/narcoiris.html","imagen":"https://blogger.googleusercontent.com/img/a/AVvXsEiEdCIkpiRmnYoeodd-OjlvB3ckypdhMJm8DV6ShgilNXHfJmP0fWHIoq_tooT9ymK9if0U9aldTY1voJ-VzfALEplUKGoJy1kijvA3YAMbe6We-RQ5I9J6qOSc5PTy7bj5JFEy8oOv_zkujH4xJdf8sqW20R_4GqKO-3_6BmxRRIrGrSlbrnPFbtMJBQ","visible":true},{"id":"52f5cc723f","fecha":"2022-10-12","titulo":"Almando","texto":"El silencio de esta noche\npuede cortarse con el filo rocoso de sierra\nel golpeteo seco en los durmientes del puente\ndespierta viejos espíritus\ny me acompañan.\n\nLas cortaderas cuentan su secreto\nal grillo\na la rana\nal zorro furtivo\ny la noche de repente cae\nante el telón dorado de la luna llena de octubre.\n\nVuelve el silencio inmaculado\nla luz ha delatado a los trashumantes\nse detiene el tiempo\ny solo se escucha el rumor del corazón\ny el sonido esférico de las estrellas besando la cara de la tierra.\n\nEl alma vuelve a ser parte del todo.","enlace":"https://cosasdeunperro.blogspot.com/2022/10/almando.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiilxLytVpZmQFy128eYpcbsfx7s9MGudxb2BqBgOLczTAQO7FoAfDU4pIu2-p64kO0zCk14aFp0CvDeOMAxDBEPA1pn4aeNPKHqjWH_8Dutsf7brU9me0Zx8U4x8IyHyObCDSW9dYq0MB4/s1600/1665571244567526-0.png","visible":true},{"id":"3ba053aa67","fecha":"2022-10-01","titulo":"Enseñanzas","texto":"Trae consigo\nel claro secreto del limo\nel sumo guardado\nel calor\nde lo que se fermenta en el frío\nrestos de vida\nlo que fue\nlo que se transforma.\n\nTodo lo que vivió\nse resume en este caldo tibio\nalmas cuerpos\nlo que se llevaron los sentidos\nlo toman\nlo hacen suyo\ny lo absorben.\n\nQué nos dejan las flores\nqué nos enseñan\nqué treaen\ncual es su mensaje\ncuál es el misterio oculto en primavera\nqué nos admira de ellas.\n\nLa flor simplemente es un espejo\nes el alma única de todo\nun lugar\ny en su cuerpo sus aromas\nsus colores\nalgún día\ntambién estarás vos.","enlace":"https://cosasdeunperro.blogspot.com/2018/10/ensenanzas.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEguHEuDjkhKUBvkfOHdbDUF8frVE554GUbyb_fo5xsghOXfGKIts8qitz9gJJ1oFnr5DU0bJ-G0BisDSQESUvcYd7p29QEyvjMHeVQfP3vZ_jn6sWNSSGL-JF-UlrH342Lv_8AEv2rzHCgb/s640/20181007_104937_HDR.jpg","visible":true},{"id":"f72c890677","fecha":"2022-09-26","titulo":"Kamasutra diet","texto":"Trescientos sesenta y cinco\ndías al año\nmientras saco la cuenta\nsigo sumando\ny cuento\nlos deseos de tu espalda\nlas oscuras lunas de tu pecho\npecado a pecado voy descendiendo\ndesde el lóbulo sonrojado\nde tu oreja\ncomo si fueran\ncincuenta mil millones de estrellas\nte doy vueltas\ncomo un satélite\ncomo si fueras venus\ny aterrizo\nentre tus piernas.\n\nTe consumo\nme consumes por minuto\n\nquinientas\n\nseiscientas\n\nsetecientas\ny persiste aún el frío\ny aún queda\ncomo media primavera\npero no pierdo la cuenta\nes simple\nun beso vale treinta\ndiez seran trescientas\nveinte mas\nsi te beso el cuello\ny esto se me complica\nsi no sé cuanto vale\nun centro en la ingle\no un mordisco en la axila\nsi te mueves\nsi me muevo.\ntranspira todo mi cuerpo.\n\nMi ritmo cardíaco\nseguro a mas de ciento setenta\nte tomo\nen lo que te queda de cintura\nvoy rodeando tu figura\nsesenta y siete\nsesenta y ocho\nme rindo\nen sesenta y nueve\ny vuelvo a contar\nsetecientas\nexhausto porque no me dan las cuentas\nTrescientos sesenta y cinco dias al año\ndos veces por semana\nun día mas o menos\nsegún como se lo mire\nsi es un año bisiesto.\n\nSolo de pensar\nte miro en eses en equis\nen dos en cuatro\ncomo desafían la gravedad\ntus pechos\no cuanto resiste\nla bisagra de tus piernas\ny allí van cuatrocientas\ngolpeando nuestras caderas\ncomo la campana de una pelea\no el disparo de largada\nde una frenética carrera\ncuento o debería\ncalcular mejor\nno bajo de peso en un año\ndos veces por semana\nno sirven los Kamasutras\nsi uno cuenta calorías.","enlace":"https://cosasdeunperro.blogspot.com/2017/10/kamasutra-diet.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjn0ad0FL1A4JcI3O5GudkaajGr1aulxiLtoU6Qh41Uh8jerc0fwm7lpjdvzd-fyPQUBE-TiHGbNaVsB6VRfTrp3IE1LtYMzQD-dUTa44qcC0V-wT_H62d2ta2maVXDNVuo-ntjIIhiO0WL/s1600/1664194663314639-0.png","visible":true},{"id":"bcd204d5cf","fecha":"2022-08-12","titulo":"Sonidos de la noche","texto":"Madre del sonido que oculta todos los murmullos del monte\nel canto del río...\nEn el eco se repite una canción hipnótica que va saltando entre las piedras\ny se desliza cuál serpiente en su silbido.\n\nVoy por un túnel\npor donde me pare el monte verde marrón y cristalino\ny como ese río\nsoy la última sombra de la tarde\ny la primera que descubre hoy esta luna llena.\n\nHabla esa cascada en nombre de la piedra\nde la rama\nde los sapos\ndel verde tapiz que la rodea...\nHabla de nosotros los animales furtivos\nque ahora acudimos a saciar la sed de vida.","enlace":"https://cosasdeunperro.blogspot.com/2022/08/sonidos-de-la-noche.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhhSvbIjb9EqYGhxltSZCg_C68WYHyWgouzV8j7XmTvtn5k7BSoGx2IkdA3vpR1PQpdX7DTiDp3OwEdyYhP1CFS4oucMCIe7rnbiMQI6MeYNyhmbTkthFhSUs6eU5tO-I4rzqYdjLbeqz8W/s1600/1660308136792792-0.png","visible":true},{"id":"6ecfc780b3","fecha":"2022-08-03","titulo":"Rolling Stones","texto":"Lugares conocidos\nensoñación deja vú\nla culminación del deseo\nespiral hipnótico que recrea sensaciones\nsendero luminoso directo al alma.\n\nLa imagen es clara y de cara a los sentidos\nvuelvo a ser la piedra en caída que rebota crepita y castiga a golpes la roca\nllevo conmigo esas ansias de volar y un increíble deseo de libertad.\n\nEn el límite del abismo busco el borde y observo\nveo como un horizonte enrojecido quema los restos del día\nato los cabos sueltos\ny en un momento onírico que recrea viejos tiempos\naullo esperando algo, alguien... alguna respuesta.","enlace":"https://cosasdeunperro.blogspot.com/2022/08/rolling-stones.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj3qmCmHYg_GlF-ITyc3zmMLkhvkdZUmht9GfPSd_wx_3rGNzFYRuMMUd3b8GOH5NVgOThzFqWyuFJKwmC5II1MDtJLXv9QxGGloVE4U51QQZeDeByoe1Db1zPAY6hgK5W_VwO8Pcc6q3XY/s1600/1659537982516494-0.png","visible":true},{"id":"508d9e80bc","fecha":"2022-05-26","titulo":"El llamado","texto":"Con sus propios gestos\nen su propio idioma\nhas sentido alguna vez\nque la montaña te llama?\nUsando símbolos conocidos y descifrables\ndibujos en el cielo\naromas del monte\nun rayo tenue\nentre la frondosa capa verde que las cubre\nel sonido rodante de una roca que rebota sin fin\nel aire cálido en espiral\no el frío que se asienta inmóvil...\nLa montaña es una trampa...\nuna infalible trampa para el alma.","enlace":"https://cosasdeunperro.blogspot.com/2022/05/el-llamado.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhMEovi4qZS2hJwn4ueJd46H1I_tpEgz2DGsXzidXMDDBELLbHHq-Ew_5CLfW4dJEpn8Wgx4J9bY7HUhvEgeWi9ZktBnGvCye5dH9f5yu6r59i5RkFUOmDVgLBd9f3vgznmdzWHbgqxevBs/s1600/1653602021101399-0.png","visible":true},{"id":"fb6e8bd4e1","fecha":"2022-01-02","titulo":"Mandato","texto":"El deseo mueve montañas, pero tu deseo no logrará mover a una hormiga segura de lo que debe...\nAdmiro a esa hormiga capaz de mover montañas e inquebrantable en lo que desea.","enlace":"https://cosasdeunperro.blogspot.com/2022/01/mandato.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiFCioyfoUrhYOIC_3zymvcE8G6sPaW1lnhyKthrK54r45oiEoeUG4ZtA9P2ZuHIbxDW9yXIVxR2cvAmd9PIL4azlvhmdAo5MknjgvdVRsw-A-jgfXMqsDNkUBggv9fwe8wkStDa9pT6Orb/s1600/1641137710613932-0.png","visible":true},{"id":"1723bfb834","fecha":"2021-12-12","titulo":"Tras la sierra","texto":"En la medianera invisible que crece entre dos valles\nla tarde entrega su último color\npegando el sol de costado envuelve todo en su luz interior\ndesde lo alto el condor (ellos se entienden) con su mirada le dice adiós.\n\nDebajo el cielo abraza a su modo\ntapiz de calma que borra el dolor\ntelón de fondo (que voy cruzando de a pie)\nmetáfora del alma y de otras vidas\nen medio hasta la roca deja crecer la flor.\n\nLa libertad no necesita pasaporte en éste paisaje\nsi lo dejas ser (si lo dejas entrar) te hará parte del todo\nya nunca te sentirás solo y la soledad tendrá gusto a miel.\n\nEn medio de dos valles crece un cauce\nbendición eterna madre del lodo\nque arrastra la vida haciéndola florecer\n(arriba o debajo estás tú) en la cima o el llano también creces...\nsolo otro milagro.","enlace":"https://cosasdeunperro.blogspot.com/2021/12/tras-la-sierra.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgz5VWPsfx3njfUxZC5Fnod8z9B98sv3F3_o4SxGz7WqZhaFEV_DIGOyjovki4XFgtjLdHy8FO6ecI84zVcoDmvZZcSdaJxqOVEaSNv3Xef0zdoREd9uMuKRmWv5vTBXGlICcYvNgnQxKUo/s1600/1639330941981060-0.png","visible":true},{"id":"a5c76fa83d","fecha":"2021-11-19","titulo":"Eclipse","texto":"Los jotes van a mi encuentro\ncon su mirada se van comiendo parte de mí\nen vuelo oscuro sobre el kilómetro veinticinco lanzan una moneda\napuestan por quién se quedará con mis ojos\ny quién con mi alma.\n\nUn duelo entre mis pies y un camino\nque se empeña en no dejarme llegar\nrecrudeciendo su cuesta hacia una cima\nque se recorta filosa del horizonte\nahora rojo sangre.\n\nMis pies arrastran arenas viejas de otros valles\nla noche no me alcanzará...\nredoblo la apuesta\nnadie se quedará con lo que lleva dentro la cáscara de mis huesos...\naún si quedara algo dentro de mí\neste corazón será duro de roer.\n\nEclipsados quedaran mis ojos al llegar,\nuna luna llena desde el este\ncomo otro animal del monte\nse robará al final mis restos.","enlace":"https://cosasdeunperro.blogspot.com/2021/11/eclipse.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj7mnhJfz-KWF5CQi1Viq2A84yNCuRuJgpehxxcpXQiHhSdw4JhuihXkgr7gqxAIv4UJMlMAOEdm0pOGpdBRbsHkVR5rsv7kyWEYos1KOTTfXk3UJlbdgIiKscWRp-KFiAyhRScQdsPynL9/s1600/1637331776968862-0.png","visible":true},{"id":"b0362e42b0","fecha":"2021-09-23","titulo":"Rito","texto":"Pequeños ritos cotidianos\ncomienzan\ncomo un hilo que une los momentos\naseguran la existencia como cuerda en la cornisa\nni muy floja ni muy tensa.\n\nLa huella mnémica que ata y desata los eventos\na veces se clava en la roca otra se desgrana\nen lágrimas...\nen sonrisas...\n\nLlevamos la mochila siempre presta\nlista para cargar de nuevo\no vaciarla de viejos sueños\ncaminamos por los bordes o las crestas\ntentando a la gravedad\nsiempre un desafío.\n\nComo una cuerda ni muy floja ni muy tensa\nasegurando la vida\nmagicofenomenista el ritual\ncuestión de suerte o estratégia\ndetrás de cada nuevo intento.","enlace":"https://cosasdeunperro.blogspot.com/2021/09/rito.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj-bJOdhvjbfenB_62WcYFz-m2HmLSGVu8DqSL68ATOYtVc1bG1ddYCEyKe2iX_M62vRlw0-JSDfAIkRXxgsA7kBq8yJKxAlmaU3JqBJMIqU0W0lmjlhetcsIE1Bj1xGIJDKbJ98SWCJOxX/s1600/1632401798414400-0.png","visible":true},{"id":"4a303ca90f","fecha":"2021-07-02","titulo":"Milagro","texto":"De qué está hecha la tierra\nque se transforma en árbol\nde qué está hecho el árbol\nque hasta el cielo se estira\nde qué está hecho el cielo\nque atardece en mis ojos...\n\nDe las hojas que llenan la tierra\nen espiral caída\nllenando el barro\ny clavando la espina\nde los frutos rojos\nque se llenan de savia\ntrepando a una nube\nque derrama una lágrima de alegría.\n\nAsí como un cuento\nde hojas\nde cielos\nde ojos\nde agua\nse llena la tarde\nse pasan los días\nse llenan los montes\nde tierra, de vida.","enlace":"https://cosasdeunperro.blogspot.com/2021/07/milagro.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjDCSY6IgG2n6meXVEiDnc5g_1mVboiojomqx4ZgvTU6qRezzq0L11jhDOpYRAasTFIHYnVyrica4QRdHyQxClgVA6vbNozqSjTe7axTsxkuhKtwLGDDO9ruEbZdX0Du04fc1m_5m6DhucM/s1600/1625250634805494-0.png","visible":true},{"id":"057ada4d5a","fecha":"2021-05-22","titulo":"En la oscuridad","texto":"Como si necesitaran de las puertas...\nellos van y vienen con nosotros a todos lados\nlos llevamos atados a nuestro cuerpo\ny aveces se convierten en muleta o estampita\notras en espanto.\n\nLlevan consigo los recuerdos o los miedos\nvan colgados de tus éxitos y fracasos\ncuál medalla que presiona ajusta o afloja el nudo\ndesde el centro de tu pecho.\n\nLos fantasmas, amigos... dibujan nuestra caricatura\ngrotesca o gentilmente nos delatan ante la vida\ndescubriendo ante todos quienes somos\no quienes no queremos ser.\n\nNo, no necesitan de las puertas ni te protegerán las sábanas\nllegan y se van sin permiso o que los llamen\nvienen con nosotros y no importa dónde vayas\nviven aferrados a nuestra alma.","enlace":"https://cosasdeunperro.blogspot.com/2021/05/en-la-oscuridad.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjkKCsWqOF39sfhhBTz36n3Mf0BWGHZoxpf1pOs-WPDyZ8Z8sMPz4YlgvR5rFQHhirecfG3HKSiLm_N9ZCPy63xo-7r2IhKG9Eni4HjibWto34-mm81J8GRckbF8QbWaLnm7qZb9zpFfiMz/s1600/1621680117189502-0.png","visible":true},{"id":"8ab4c1faad","fecha":"2021-03-14","titulo":"Conejo de plástico","texto":"Se diluyó, volvió a su forma natural con el paso de los años\ny creía de nuevo firmemente en su truco\nque nadie niega que fue real en su momento\npero había olvidado los defectos.\n\nAlgunos detalles borrosos, los más oscuros\nlos hizo desaparecer como por arte de magia\ny solo le daba brillo al relato de su historia\nhasta hacer menos dolorosa la verdad\nla culpa nunca es buena partener.\n\nSin miserias la cosa desde lejos se veía más bella y\naceptable\nsin el nudo de fracasos que apretaba hasta ahorcar\npero el aplauso se hacía rogar.\n\nPero el mago tiene sus secretos\ny tarde o temprano las mentiras se desvanecen\nante los ojos del público porque a decir verdad\nno hay nada más tonto que seguir acariciando frente a todos\nun conejo de plástico.","enlace":"https://cosasdeunperro.blogspot.com/2021/03/conejo-de-plastico.html","imagen":"","visible":true},{"id":"4ac32da804","fecha":"2021-03-06","titulo":"Pleno","texto":"Cuatro mil kilómetros sobre el lomo de la montaña\ndomando laberintos\nno me han dado\nni la capacidad,\nni la sabiduría,\nni el dominio suficiente,\npara dejar de sorprenderme\nante los colores del ocaso\nla luz de un amanecer\nel juego del sol sobre el agua dibujando brillos,\no el talento del pájaro para flotar inmóvil.\n\nBusco... no solo los senderos\nsoy también un buscador de la palabra que logre\ndar cuenta del rumor de río que traducido a nuestro idioma\nhablaría algo de la libertad,\no el murmullo vespertino de la paloma\nque en su arrullo quizá nos explique de la paz.\n\nSinónimos, parónimos, antónimos y homónimos\ndel sonido del búho en medio de la noche entre las piedras del arroyo entremezclados\ncon la música de los grillos el croar de las ranas\ny el esférico recorrido de ese tapiz de estrellas sobre la faz de la tierra.\n\nCómo nombrar a la naturaleza? Cómo darle un nuevo nombre para que entiendas a la montaña o al horizonte perdido?\nEl brillo del cielo contrasta y se hace uno cuando se mezcla con tu alma...\nla palabra es plenitud.","enlace":"https://cosasdeunperro.blogspot.com/2021/03/pleno.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjRlAOgzlCBUVScbNzIMH7ifIKn16kmsRkgWmkLS-6ArJikf2-z2Qh9y88hyOIo1YQ0_h2homabE7kCvD072Rtjhn_Ls7kE4aVx7nE7APaqGKPRZ-1GnhuoORZmznYMwP_RtXNypYXPhmPp/s1600/1615043329900123-0.png","visible":true},{"id":"347c73d970","fecha":"2021-02-12","titulo":"Secretos","texto":"Directo al alma la montaña le dice al hombre\nque escuche su corazón,\ny en medio de la noche\nle hace un guiño y le devuelve una sonrisa.\n\nComo en el sueño de un ciego\nrecorre su cuerpo suave de pajonal,\náspero de roca quebrada,\ny con una caricia fresca el río lo despierta.\n\nLas manos verdes de la montaña\nlo han atrapado...\ny saben que volverá cautivo mañana\nde nuevo a recorrer sus caminos.\n\nEl hombre busca palabras para contar lo que ha descubierto\nun poco de sol, algo de luna,\nque iluminen el secreto\nque lo desvela.","enlace":"https://cosasdeunperro.blogspot.com/2021/02/secretos.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEieKlwJcSBl9-gfIHQKYXCa4l8WGHsRv8KdLPE25D_K4LfEGxX8wcswEKcbV1DKtF5iTtnwGR8373c16YgJQ6_bpnxyfdXJaDA6b-6-tlcz0GzZqz87wOeXtaOa4zFFJt8lB6tyZCnU2__V/s1600/1613138182402925-0.png","visible":true},{"id":"1ce3365ce3","fecha":"2021-01-14","titulo":"Bautismo","texto":"Sangrando y sagrando el alma me dirijo a cualquier cima\nbuscando y rebuscando el recoveco\nque me lleve a ser mejor\nno hay soledad en los lugares\ndonde uno al final como un niño se encontró.\n\nMe presento ante mí mismo como a un desconocido\nme miro de arriba a abajo\na ver si me reconozco\nbuscando entre el todo lo mínimo\nafilando los sentidos\nya creo saber quien soy quien fui y quién no soy.\n\nMis venas verdes me llevan conectado\nun cable directo a tierra que\nbajo el agua de esta tormenta\nme mantiene respirando\nsi hasta en el cielo hay lugar\npara quienes viven soñando encontrando en este sueño un poco de realidad.\n\nNo llevo tatuajes en los bordes de mi piel\nsolo marcas con nombre de montaña o de camino\nun bautismo con agua de vertientes\nme ha llenado\nme ha salvado\nme dio un nuevo nombre\nme hizo un nuevo hombre\nme ha lavado el corazón.","enlace":"https://cosasdeunperro.blogspot.com/2021/01/bautismo.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhox0Q2klK5hKN3yfvyq54F_1Fvqqut2ov696KGEH4WwAtQwDcpIWvFo9j2aRNwt52S37xm9jiP49fukqMvjF2lAMreMoKliqggfydu97bQYwbN3I4in-cZzyO1Y0y0b49p6l3IuSd4-vKt/s1600/1610632637820582-0.png","visible":true},{"id":"23a19c7238","fecha":"2021-01-09","titulo":"Plano mental","texto":"Mientras miro las cimas ya conocidas se va encogiendo el mundo\nun hilo dorado teje y surge\nde entre las piedras, de la noche, las nubes, de los últimos rayos de sol del ocaso.\n\nVa ligando en mi cabeza cada sensación nacida de los pasos\nhuele a yuyo serrano, a vertiente helada...\ntambién quema como el sol vertical de las dos de la tarde.\n\nSe han estrechado los mapas en mi cabeza\ny los caminos se cruzan o se juntan\naprieto el paso y surge un río en el otro valle\nrespiro hondo y una bocanada de aire se convierte\nen neblina espesa sobre el bosque.\n\nQuedó atrás el dolor del fuego\ny a la montaña\nle han vuelto a crecer dos alas verdes que miran hacia el cielo\nyo también veo...\n\nDesde aquí puedo divisar otras cimas y otros valles\nes como sentarse y mirar los pies desde arriba...\nel mundo se ha reducido dramáticamente...\no mi alma ha crecido en forma desmedida.","enlace":"https://cosasdeunperro.blogspot.com/2021/01/plano-mental.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj2sbn1WJEdF8q-8hBXXN3L5N-MTGladPTWYWZNHmRTW0xe5KFwirIFfGHRtGeAoTOUrog2qi_HhkUM1sVDgyznSyEvPkB1g65uu3DQkamxXGgPSwHVFgR7bBIrD7yhRalAYN8M58cTyTYd/s1600/1610226866893248-0.png","visible":true},{"id":"9087bcb1bc","fecha":"2021-01-06","titulo":"Advertencia a la montaña","texto":"Puede que no sea hoy\nquizá ya lo intenté o trate varias veces\npero deberías entender que una vez que divise tu cima y tu cresta rocosa\nquedo hipnotizado dispuesto a conquistarte.\n\nSoy como esos pájaros nocturnos que se posan en el camino atajando las luces hasta el último minuto\npara levantar vuelo\nno reconozco cansancio ni peligro.\n\nVoy como el zorro\nbuscando la presa en la noche\noculto tras el monte\ncon los ojos brillosos\nespero el momento justo.\n\nSeré el viento que mueve la tierra\nel agua que orada la roca\nel verde invadiendo tu gris\nla nube rozando tu cabeza\ny cuando no me esperes\nestaré pisando y regando con sudor\nlo más alto de cuerpo!","enlace":"https://cosasdeunperro.blogspot.com/2021/01/advertencia-la-montana.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhHkLTag9sWfNPqZlViM-TI-Z1HQJcmdf1Y5ultRlenaweA7w7XFrk5cwVyibhcP-TXXKW_iC6rpLG42UcQim3Z7AfgKsH6o0-XYsLNfpJmQ3-BGvKJBzjDcqWTsbHS4UlVTE2wRu3dxpuD/s1600/1609996124068352-0.png","visible":true},{"id":"e755dbd8df","fecha":"2020-12-27","titulo":"Presagio","texto":"Los símbolos esta noche escriben sobre tus caderas\nun baño de luz blanco lunar ilumina a las golondrinas\nque giran alrededor de tu espalda\ny al viento del ocaso vuelven a volar los deseos\nvan montados en un diente de león.\n\nRecuerdos viejos, déjà vu en espiral\nroca sobre roca se reconstruye el tiempo y retrocede\nun instante de claridad\nde certeza que grita\ndelatando los misterios de este ocaso.\n\nLlevamos siglos esperando el momento\ndibujado en tu cuerpo como un mapa leo el camino a seguir\ncomo un augurio una representación de los hechos\nsurge del todo cada cabo suelto\ny lo ato.\n\nQuién nos trajo hasta acá y movió las runas de cuarzo rosa?\na tus pies las marcas nos llevan\nal lugar indicado\nal momento preciso\na la noche en que luna y lobo vuelven a ser uno.","enlace":"https://cosasdeunperro.blogspot.com/2020/12/presagio.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjkU74MeBGOEnfNFS4IYIGpYyGqqrX2zJqxR1cagYcoBXY8U8tJomzLNdc-zuFGew0iDcGeKz2Y-2ll-kNPghWKpKQij3MVsy1O8gs30qqR06wFvpQ1mlvb5EOhvrfHQdmAVkfSN4Igq2WD/s1600/1609070565509353-0.png","visible":true},{"id":"8d4bba6de9","fecha":"2020-12-04","titulo":"Nada que perder","texto":"La medida desaparece y esta realidad\nno pertenece ya a lo conocido\nvamos de la mano a dar la vuelta al sol\nno regresaremos sin una causa real\no simplemente por justificar las ansias.\n\nHasta aquí trajimos los miedos\naveriguaremos que los provocó\ny asentiremos con la cabeza como un monje\nlas veces necesarias para aceptarlos\ny allí mismo los abandonaremos.\n\nEl lugar adecuado solo pide a cambio\nun poco de sudor y lágrimas\nel dolor de la carne adherida a tus huesos\ny la certeza de que puedes\nes solo un canje\nresistir el bombardeo de viejas sensaciones.\n\nAl final nos quedaremos con todo.","enlace":"https://cosasdeunperro.blogspot.com/2020/12/nada-que-perder.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgIZjh_anpD58AK70fOLvsqay6mM1AviVL8eaWou8Bljn_N1v0xQawEzZxcgmiS8roOs75WDqefiJB5TD6GDWq1iH3dJT2qXKONEA_iZAMtnn4BmSNXGrqXozYnrNQigxfe5lydXUgguvvP/s1600/1607112736247284-0.png","visible":true},{"id":"4551c79b47","fecha":"2020-11-28","titulo":"Portal","texto":"Todo lo que dije estaba fuera del discurso de la cordura\nel deseo de estar ahí era más fuerte que toda razón\nle dije, venís?\ny aceptó sin dudar.\n\nEl lugar era como sacado de un sueño\nun estreno a los sentidos\ndondequiera que mirara\nalgo nuevo, nunca imaginado siquiera, aparecía.\n\nVamos por un sendero con el cuerpo mechado de energía\nla luz que atraviesa la frondosa copa de los árboles\nse vuelve tangible sólida y también nos atraviesa.\n\nNos volvimos verdes azules amarillos\nsomos lo que vemos...\neste lugar que exploramos\nestá en nuestras entrañas y juega ahora\nen el espiral del alma.","enlace":"https://cosasdeunperro.blogspot.com/2020/11/portal.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj7F_f3XQUQSdEroVMa68v7yiAGEFV1_lL5-8UD5A_9ljL-KAuLHFJ358xFOSQsf9jWdzKqad1uHi-Q23OUlKFZP8jw4vmlWUqpgWdY-FLchODpYv8xnH913_1A_MNS9IaGjsG6z_oiGTY5/s1600/1606611728423861-0.png","visible":true},{"id":"55eb0fabb3","fecha":"2020-11-18","titulo":"Genética verde","texto":"Trae consigo\nel claro secreto del limo\nel sumo guardado\nel calor\nde lo que se fermenta en el frío\nrestos de vida\nlo que fue\nlo que se transforma.\n\nTodo lo que vivió\nse resume en este caldo tibio\nalmas cuerpos\nlo que se llevaron los sentidos\nlo toman\nlo hacen suyo\ny lo absorbe.\n\nQué nos deja el bosque?\nqué nos enseña?\nqué trae?\ncuál es su mensaje?\nsu misterio oculto?\nqué nos admira de él?\n\nEl bosque simplemente es un espejo\nes el alma única de todo\nun lugar...\ny en su cuerpo sus aromas\nsus colores\nalgún día\ntambién estarás vos.","enlace":"https://cosasdeunperro.blogspot.com/2020/11/genetica-verde.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiFeAnfrt-T1G7LzIMLz1niTpri0f4irpHkecQ_CeeOZgmnPApTTJKWEvJo4EWYA1kL48CUtK8OPMB-QUdsAc6ahmO_eXHBbPS4eDAKQqEPT5cVQLr5mpjZJSK8hS7d2QQ-Y9Jw4GfAPFVu/s1600/1605726899750342-0.png","visible":true},{"id":"dd9ae15b2d","fecha":"2020-10-17","titulo":"Último aliento","texto":"La montaña ocre de tanta ceniza\nse vuelve azul en el ocaso\nacuden por ella las hojas nuevas de octubre\ny la besan desde los faldeos cercanos\nsu jadeo lento se llena de oxígeno\ne intenta revivir.\n\nSabia la naturaleza transpira desde corteza seca de la tierra\nlo poco que ha dejado la lluvia\ny en un acto lleno de magia física y química\nle hace respiración boca a boca.","enlace":"https://cosasdeunperro.blogspot.com/2020/10/ultimo-aliento.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhPFubfYTRXJVZzhtugVr_biTLYWhxXpvjDYBIK_6dKiBeNNFnY6lm6fyYepjmBt8O9bGLTRdXUJN6KUC2g9tgmcdJFYpVMoGQdQtXc9W4pEMpzDbNdJKIfGYeE9tBXQiI1fb8a9tMLDPea/s1600/1602935809254774-0.png","visible":true},{"id":"c1983fc06d","fecha":"2020-10-15","titulo":"Vívido","texto":"Se hace creíble lo que algún día fue increíble?\nSi de repente el ahora se convirtió\nen el fruto de un deseo que parecía imposible\neso que veíamos como un niño\ncon la nariz pegada detrás del cristal.\n\nY lo tocas y es tangible\ny la escena parece la de un cuento\nimaginado en cada intento\ncada noche\ncada día\ncada deseo\nreal como el perfume de los naranjos\nque florecen hoy donde caminas.\n\nY el contacto de las manos y los besos\nque soñamos en los sueños\nde pronto se convirtieron\nen esto que tenemos\ntan concreto tan vívido como la luna en el cielo que nos alumbra\njusto en este momento.\n\nY le doy gracias a ese cielo\ny a ya no poder esperar\npor hacer realidad el deseo\nque me llevó a un buen presente nuevo\nun golpe planeado de suerte\nuna jugada imposible al destino\nun truco audaz a los sueños\nuna curva obligada en nuestro camino.","enlace":"https://cosasdeunperro.blogspot.com/2020/10/vivido.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiPR-yczqprpo0By-5dl7B2yXL72Hz4OFe7jARo9ecG_XYhClLKrH8SQLqYsTL8xAIPW_dLL7V6pirc9cyebAu8gi19Cl1p2AOMz2BRUFY0amvZ9Q7-VNo9rDYo9as_McqOkPHE6H-e2c6L/s1600/1602774895238760-0.png","visible":true},{"id":"90056d4a6c","fecha":"2020-10-10","titulo":"Parquetry onírico","texto":"Al final de la calle del pueblo hay un lugar con un río transparente y profundo\nlo recorren senderos verdes a su alrededor\nla arena es gruesa y amarilla y enmarca todo ese esplendor.\n\nLo recorro... a veces voy flotando por sus aguas en el ocaso\ny me siento en alguna roca a contemplar los peces o simplemente trepo tomado de algún tronco que pasa.\n\nOtras veces camino o voy corriendo por el tapiz verde de musgo y helechos de sus bordes\nembarro mis pies y luego los enjuago en la correntada\nun acto casi mágico.\n\nAnoche otra vez estuve allí\ntodavía siento el frío en el cuerpo de sus aguas\nreconozco el lugar lleno de signos\naunque a veces se vea distinto\nun lugar que de vez en cuando visito en mis sueños.","enlace":"https://cosasdeunperro.blogspot.com/2020/10/parquetry-onirico.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiMbKEy12YlUgOepDezD9ykUO1BkEUuOycyk8AYqjvZ2IE9DPfrw5ajjnRsAurgNITQw5XbXPNmffmYcBzv1O67DBs_NyhXV39xqHVoRIMJe8cz8TDXi2amNdbbugTLdMXghEJEdrNqZiRh/s1600/1602337775929367-0.png","visible":true},{"id":"5aa9782033","fecha":"2020-10-04","titulo":"Contra uno mismo","texto":"Como un caballo en la gatera\nespero el momento de partida\nmi cuerpo se sobrecarga\ny un golpe eléctrico recorre cada músculo\nestiro las extremidades\nsalto como una bola de nervios\nrespiro, como la primera vez...\n\nSe siente como la espuma sube en una efervescencia\no como el horizonte en día de tormenta\nsuena un trueno y todo estalla\ntodo se ilumina y el corazón marca el ritmo\nes un tambor de guerra!\n\nEl vapor se despega de la piel\ny una bocanada escribe en el aire\nahora! Ahora...\ntodo termina cuando el cuerpo dijo varias veces\nbasta\nmi banda de sonido suena al final\ncomo el jadeo de una locomotora...\n\nY todo se detiene.","enlace":"https://cosasdeunperro.blogspot.com/2020/10/contra-uno-mismo.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgUONNY64DBc9WKSD2m63Z_Ciay9ulvbo1SPfDy6-zBy0TBqZSqfPK9AO4IVcjCAIdcX52UikY2xeXJ8CbGLOUpP0n2t2HV9srUa8RaytT1yEke-RGvVNBtnbtrKNmrrqos7vGuDA_Jikfc/s1600/1601826093119137-0.png","visible":true},{"id":"bd31d6ce0d","fecha":"2020-09-18","titulo":"Vida","texto":"A mí me gusta\ncomo se escribe la palabra vida\nen la corteza de los árboles\nen sus círculos infinitos\ncreando elipses como arcoíris\ncomo los círculos en el agua\ncuando cae la gota gruesa de lluvia\no salta el pez por comida.\n\nLa naturaleza escribe...\nen la Roca sombría con tinta verde de musgos\ndibujando siluetas altas achaparradas o esbeltas\ncon el pincel del viento\nun rezo una plegaria que dice\nvive vive vive!","enlace":"https://cosasdeunperro.blogspot.com/2020/09/vida.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjoMRXrYZVMRSrPWzpjUcfb7CmmimSfxfFAMvqcW885SmXK7TYxw8EKRPn6cYSlwgB6ZRy6QweF1Yu_4-ZgM0S5FJcomivyv4fgzYC_cObPxHFVPHMxO-toBVF9o6Ul_O3-Awj56Su1InNy/s1600/1600784520461012-0.png","visible":true},{"id":"10b112ce57","fecha":"2020-09-11","titulo":"Todo o nada","texto":"Ya no quiero ser ese tipo que se creía perfecto\nbuena casa\nbuen auto\nbuen pasar\ntodo bajo control\ncada detalle cada plan\ncero defecto.\n\nNo quiero tener las cosas tan claras\nser el tonto y crédulo dueño de mi destino\nquiero creer que soy yo\nel que va haciendo propio el camino.\n\nAhora quiero...\nser el musgo adherido a la piedra\no mejor\nel helecho que crece entre sus grietas\ncontra toda expectativa\nsin ninguna experiencia.\n\nO el viento que nace de la nada\ny no se sabe a ciencia cierta cuando se detendrá\nsolo se detiene\nsin explicación sin excusas\nni por favor ni conveniencia.\n\nAntes quería ser... y ahora solo soy todo esto...\nel sol las estrellas la luna\nel monte la montaña la lluvia\no su simple reflejo...\nAhora sé que perfecto es nada y rima con defecto.","enlace":"https://cosasdeunperro.blogspot.com/2020/09/todo-o-nada.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh0s039UhSCG7biWtYL3fY05PNumpgaY5K_bw5bBRF5_egpYiTs5xhuobUnhZJefv0-5Q73_oj68gzNIYsrxn6g_7h8_2sQnrtyiGnmAk21EIwSL52tquJ8FMmGES9xG6yukNPGG9DgG8br/s1600/1599848452984876-0.png","visible":true},{"id":"61b7a50494","fecha":"2020-09-01","titulo":"Domingos","texto":"Tras el cristal, se esconde un cortejo de risas...\na veces también escapa alguna lágrima,\nde esas que solo el tanino del vino puede sacar\nfruto rojo, nostalgia de años bien vividos...\ndale! contame de nuevo ese cuento.\n\nAmontonados ahí como la familia en la mesa de domingo\nesperando que alguien destape los sueños,\nse vuelvan a llenar las copas\ncumpliendo el ritual del tiempo.\n\nAcá tenes me dijo un día...\nllevate esto\nyo lo miré como diciendo\npara qué lo quiero?\npor el frasco me dijo,\nquizás te sirva para guardar algo dentro o para llenarlo de sueños,\nY si que sirvió...\n\nHoy me habla...\ncon la misma tranquilidad con la que me hablaba\ncon su paz con los ojos llenos de viento\ndestapo un vino negro y a pesar de la distancia, de los años\nbrindo de nuevo con el viejo.\nUn corcho más...","enlace":"https://cosasdeunperro.blogspot.com/2020/09/domingos.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhxQVMDRVJ1YXIOKVnm7ypSbGNHrAeOHjUD31n07k_Sgc2B3H9RuzkHvgTPJDwt8rswBE_kyMQ99wNKiYf_K6OE8bZvxWp8invt-1-QeTJ-gH9x19ClRM1PCNL87ZadN_6og7YMbVjrzBG1/s1600/1600784694870972-0.png","visible":true},{"id":"df6ae6d777","fecha":"2020-08-15","titulo":"Designio","texto":"No te preocupes... ni yo mismo supero las propias expectativas\nque espero de la vida.\nDemasiados ideales, reglas que cumplir, pruebas que superar.\n\"El de espíritu audaz... así me llamaron,\nmala combinación cuando el mundo se ofrece con los brazos abiertos!","enlace":"https://cosasdeunperro.blogspot.com/2020/08/designio.html","imagen":"","visible":true},{"id":"5f048beb97","fecha":"2020-07-17","titulo":"Ficción terrenal","texto":"Oníria, el espacio infinito en el que habita la luna nueva\ndesata tormentas hoy en el infierno\nel interior del hombre oscurece\ny se prepara para el renacimiento de la luz.\n\nLa nutación del alma y las mareas\nencuentran quietud y paz en este páramo\nvuelve el silencio\nretorno a la esencia en el deseo sidéreo.\n\nCamino la noche desde el punto vernal\nlos ciclos se cierran\nrecomenzar...\nvolver al rumbo perdido\nreconquistar Nirvana\nforzando sueños\npara que sean el anhelo inicial.","enlace":"https://cosasdeunperro.blogspot.com/2020/07/ficcion-terrenal.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgCWiCZAqBOvom4vErxbx9s9VvA90NHWM-B83LenrU99mPDcBUj-6pm0PoDyhTkOREl0vslpTOLtxwhVCxSKM6Y6SMjjcrYe564q62GhVXc-16IXkc-tVbpDvbkQ52SdTNTung4vQP25Dg0/s1600/1595026418957346-0.png","visible":true},{"id":"eae10df1ac","fecha":"2020-07-13","titulo":"Con-texto","texto":"Esa energía me sostenía flotando\ncomo una hoja en el aire\no una pluma sobre la ola...\nme dejé llevar\ny el cansancio solo se transformó\nen una sensación lejana.\n\nRealmente volaba\nno era una simple impresión\ndesde lo alto pude divisar el monte y las paredes de piedra\ndetalle a detalle\nla luz horizontal del ocaso\ncreaba un aura brillante sobre todas las cosas.\n\nHe volado\ny lejos la realidad supera mis fantasías\nhe dibujado en el aire estelas plateadas\nescribiendo textos soñados\nque solo yo comprendo\npero desatan en mí un cortejo sensual\nque unicamente puede crear\nla magia de la montaña...","enlace":"https://cosasdeunperro.blogspot.com/2020/07/con-texto.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiFxsnzwtNtC0YARrE4Qfk5pHqZUz2CwHmrlr57EkIo1tKXQbHULTvc0RqJo7-vI3J6Nbgwhc6AGpb-3qDUulDLTznLi0vj_veTOxUgaWYtsxslvYEzBwhHT5VEU2IJ-qt2febqzVAr-iRP/s1600/1594677364520402-0.png","visible":true},{"id":"74c55b1eaf","fecha":"2020-06-17","titulo":"Escritura sagrada","texto":"En este papiro\nnuevas escrituras van llenando los espacios,\nun código conocido trae consigo no solo palabras.\nSonidos, aromas, colores, sensaciones únicas\nirrelevantes para otros...\nno para mí.\n\nDiagramas de la naturaleza\ndonde la sangre se ha mezclado con savia sudor y tierra,\nen una especie de tatuaje con símbolos me hablan...\nde la noche de invierno, del coro ensordecedor de grillos, de la tormenta,\nde los astros, una estrella fugaz o la luna llena.\n\nComo un portavoz el cuero\ncurtido por el sol y la sal\nlleva historias escritas\npor la garra filosa de una rama,\nla aserrada cresta de una cortadera,\nlos dientes de la roca rota de la montaña,\no el punto final de la púa de una roceta.\n\nEn este diálogo nos reconocemos...\nhombre y camino se encuentran y reviven,\ncada minuto dejó una marca sin tiempo\ndibujos en mi piel cicatrices de corredor...\ntodo lo que carga el alma\nes una huella tangible y eterna.","enlace":"https://cosasdeunperro.blogspot.com/2020/06/escritura-sagrada.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi6rHWmmJJTsHYT7M4OrUCSh9AZgLsmVZKhYjIs2Jb_V0iHBOnMTgbX9MvpEs5w7h8wrukS-Y6lIRdSjvn2p4pim7VuM5oiwIpoDAipdh2Yt1St-DnP3UI_z0CBdans3CX3JCJhoyuc8ElC/s1600/1592421714932390-0.png","visible":true},{"id":"8ad5990222","fecha":"2020-06-03","titulo":"La niebla","texto":"Vuelve la misma sensación\nla trama se desata alrededor\nen círculos\n\nun espiral borroso va enredando todo\n\nun escándalo dentro mío.\n\nSobornando al corazón\nle pido que aumente su pulso\nhasta desatar una tormenta.\n\nLlega la niebla...\ny cada gota es algo recurrente,\nun espasmo...\npierdo la noción del tiempo\notra vez caí en la trampa\nque va mas alla del presente\nde los hechos,\nun desborde de recuerdos,\ntodo predice algo.\n\nTe veo... o trato\nel tiempo trae tu rostro sur borroso\nlas imágenes cada una a destiempo\ntienen un sentido nuevo ahora,\ncon premonitoria parsimonia dicen otra vez aquí y ahora\n\naquí y ahora...\n\nSe acaba la claridad todo se detiene\ndesafío los relojes y cerca de los límites\nencuentro un pasaje, un túnel que socava mi alma\nhasta la carne...\nme meto en la niebla y entro al cuerpo filoso de la montaña.","enlace":"https://cosasdeunperro.blogspot.com/2020/06/la-niebla.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgxSmfVhV-dWNNTMiOMlBlNn64AbYb3yycy3i50whCOWHKPaZAbdAXPtWXOGeEyieFQcr5FszzV0_0AGGHWJB2khM7LcUNGYo0HwPOFD2dstWCw_qixNc7aPkfpwWf78di_ZE86Nxgjv5ZT/s1600/1591190780888573-0.png","visible":true},{"id":"bf6b18b6d8","fecha":"2020-05-29","titulo":"Ocasos","texto":"Astros transfigurados\nsurgen desde el tiempo\nen los ojos del ocaso\npude ver su antigua cara,\nconexa el alma\nbusca\nhallar los restos\nen los míos.\n\nSe desplaza mi humanidad\nmientras sus figuras retoman marcas\nque se habían perdido,\nse vuelven a juntar\nsin explicación terrenal alguna.\n\nHemos vuelto a cruzarnos yo y la tarde\n\nsolo por este segundo\nque dura miles de años\ntú lo sabes\nyo lo sé\neso basta.","enlace":"https://cosasdeunperro.blogspot.com/2018/06/vinculo.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjuIysUqGn0TTAxIYqF5MEKqnOgj5Oes88y3TJxw3XCJMUp3yoTQmTOkVGQ-IkZBDHHZRbPHWthNfLZIZcYDGiqqAp7RyfVLDDs7xblpdhAD4iQwRbfrkcfx0dgteiEmVakvmCJ0qftMdQu/s1600/1590790433758837-0.png","visible":true},{"id":"1e7af28313","fecha":"2020-05-28","titulo":"Puentes","texto":"Despierto en otra vida\nrecorriendo un camino\nsignado por el sol y un pájaro\nhay una brisa suave y el cielo\nse pinta de un gris compacto\nnubes bajas rozan la sierra\ny flotan... como yo.\n\nUna canción vieja\nun puente largo\nun lago sonrosado\nestrenan las luces de un sábado prometedor\nbuenos augurios.\n\nSe pierden las horas y los sentidos?\ny otra vez el reloj de la avenida y sus turistas cruzan\nson como un pellizco que dice aquí y ahora,\nrealidades oníricas capaces de conservar los sueños.\n\nUn guiño amarillo de una señal del ferrocarril\nun perro mueve la cola y no deja de mirarme\nun extraño saluda,\nalto! alto! Deténgase!\nme grita un policía... Bienvenida otra vez realidad.","enlace":"https://cosasdeunperro.blogspot.com/2020/05/puentes.html","imagen":"","visible":true},{"id":"7cc8fabb32","fecha":"2020-05-22","titulo":"Ele","texto":"Un tajo en ele mayúscula detrás de mi pantalón\njusto en mi trasero\nme envía una señal en este preciso momento,\nestaba guardado,\nno es cualquier tajo ni es cualquier pantalón.\n\nNació en medio de la noche\nen una caída sobre el borde de un cerro\nno sé bien que lo provocó,\nuna rama de espinas, una piedra filosa o el eterno pajonal,\nsiento aún mis manos tratando de aferrarse a algo\nel frío de la piedra mojada, la babasa del musgo\ny todo mi cuerpo deslizándose hacia abajo.\n\nEsta es una clara marca de rebeldía,\nde rebelión interna,\nun aviso a mí mismo de cómo se debe vivir la vida\nmarca también un rumbo y señala directamente a la huella\ny a mis cicatrices\ndándole sentido a todo.\n\nDice, no somos ni seremos una cáscara vacía\ncargamos con sueños con delirios posibles\nsomos buscadores de realidades que ni sabíamos que existían.\n\nLlevo esta marca en ele y no sé de que sirve surcirla\nes como esconder de alguna manera\nese deseo de fuego\nes como tapar con un dedo\neso que me empuja\nese amor lleno de cosas que comienza con ele de Libertad.","enlace":"https://cosasdeunperro.blogspot.com/2020/05/ele.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi_jJKRtjP2YG41lXa1_YF230NyxebmguUxQrEoYhLx3WOn-RrL7OqWmkgiygXLZuIfDZNOZ4kr0yxwq9cZqHbZhJ2R0wjfT15iKys1-N8wmS2CtZxu3rfKL3WHvDwI3c7bOvwMMWaxmbUS/s1600/1590176082825304-0.png","visible":true},{"id":"7a7eca25e1","fecha":"2020-05-20","titulo":"Almalgama","texto":"No lo sé... si realmente corría solo aún no lo sé, siempre me sentí parte de algo más grande, un pedazo más de paisaje en movimiento, una piedra rodando por el precipicio, algo que se iba gestando minuto a minuto y también transformando un poco a ese lugar, como un juego de niño donde los imprevistos iban creando descubriendo situaciones nuevas llenas de imágenes y sensaciones que a simple vista no existían, pero eran tomadas tan en serio porque se sentían reales se podían palpar.\nEntonces correr iba transformándose en algo con alma, lleno de sentimientos y el espejo del lago iba devolviendo nuestro reflejo juntos e interminable tan intenso que el corazón latía al borde de estallar, el olor de los pinos, a madreselva, a pasto mojado, a yuyos del monte... un roce de peperina o poleo, ya no era el aroma de eso que pisaba sino nuestro aroma, mi aroma arrojado a los sentidos.\nSi sentía miedo? Nadie teme a sí mismo... en la noche no existían bordes se desdibujaba todo, a no ser en noches de luna llena, en que todo brillaba, era como un manto de sudor al sol oscuro y luminoso a la vez encajado sobre las cumbres y los valles, a veces atravesados por serpientes de oro, y ese cielo que se ponía de un azul que jamás había visto y la montaña tenía un brillo en todo su perfil que iba recortando perfectamente al cielo... allí, conmigo también estaban los moradores nocturnos sus ruidos y sonidos, incesantes rumores de grillos, zumbidos de alas, aullidos lejanos, murmullos de aves que se acomodaban al sentir la cercanía, no, no necesito volver a verlo, lo sé lo siento, lo llevo dentro. Mi alma tiene un poco de todo eso y del rosado del ocaso o los amaneceres en las altas cumbres, el cuadrado, o los gigantes, a veces no se sabía donde comenzaba o terminaba la montaña, no se sabía donde comenzaba o terminaba el cielo. Todo era tan rojo, todo era tan amarillo, todo era tan azul, todo era tan verde... miles de verdes, verde agua de cascada de sabor y olor verde cristalino, verde sendero, verde rocío, verde río, verde mar, verde monte, verde faldeo, valle, musgo, roca, árbol, verde humano bañado de tanto verde también reflejo.\nMe olvidé del frío o el calor, lo que produce estar empapado en lluvia o sudor, el viento, la helada, o el sol vertical de verano... había días en que el cuerpo era como una esponja absorbiendo las sensaciones y en una homeostasis también dejaba de ser carne para ser fuego, aire, agua, tierra, hielo... sin dejar de ser también cuerpo que siente.\nCorría y se desataba un sensual cortejo la tierra se contraía y se dilataba, se humedecia, se mojaba, se secaba, se iluminaba, oscurecía y seguía corriendo, era como una película sin fin un espiral en caída un baño inmenso de energía que hoy guarda el cuerpo, este cuerpo se ha hecho una masa con los lugares que he pisado y me han devuelto el alma.","enlace":"https://cosasdeunperro.blogspot.com/2020/05/almalgama.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj8X_W7A2e4lgGkeIrevV6Io5GIiF7rix415CyLrS9zwB9k1vFH82q2cluHluAIlOl4556kyvEz_cOMIh-wYIiFmNsPvfIJ5_mrmRUnw-X6yhutoYBzulF87qZSCCwM4EY6a5DBME4rY0pp/s1600/1590003255491501-0.png","visible":true},{"id":"094ffbf6b0","fecha":"2020-05-15","titulo":"Señales","texto":"Siempre alguien encontrará la botella arrojada al mar\nacaso no es para eso que se inventaron las botellas, los mares, las playas, los naufragios?\nAcaso no es para eso? Para darle sentido a tanta isla suelta por ahí...\n\nLas cartas y las notas, sus posdata\nseñuelos literarios para decir incluso lo indecible,\ntextos indescifrables tirando un s.o.s. o escondiendo angustias,\nun te quiero,\nun te odio,\nun motivo para ser feliz,\no un que carajo es esto...\n\nSimplemente mensajes tirados\nesperando lectores astutos que puedan interpretarlos\ncada uno con su carga emocional\nliberando o enroscando más el sentido,\nlaberintos, círculos, enredos,\nmadejas de sensaciones.\n\nAyer fue una botella frágil con un papel enroscado\na riesgo de borrarse con la humedad del tiempo,\nun simple cuaderno amarillo\nhoy una señal potente que circula el espacio buscando otras galaxias,\nal final otras islas,\nsolo que más lejanas.\n\nA dónde queremos llegar?\na quién necesitamos contarle nuestro sueño,\nnuestras marcas cotidianas,\nla huella imborrable que va dejando el sentimiento...\nquiénes somos?\nqué pensamos?\nen qué creemos?\n\nAl final todas las islas\nsolo hacen un trozo más grande de tierra,\nal final todos los textos se coagulan en un libro,\nel alma de todos los mortales es una sola,\nal final todos creemos tener la ficha que desde siempre le faltó al rompecabezas.","enlace":"https://cosasdeunperro.blogspot.com/2020/05/senales.html","imagen":"","visible":true},{"id":"ffb2faaa15","fecha":"2020-05-10","titulo":"Desolación (químicos de los restos)","texto":"Oscura su piel oscuro el harapo\ny la hilacha\noscura cara de los niños la mugre ahora su mugre\nque lleva pegada la grasa de las capitales.\nLos niños en la calle\nocupando los espacios que nadie ocupa\nlos canteros donde se secan las flores\nsolo las riegan los limpiavidrios y su detergente\nel que no quita la mugre de la gente.","enlace":"https://cosasdeunperro.blogspot.com/2020/05/desolacion-quimicos-de-los-restos.html","imagen":"","visible":true},{"id":"cdf798570f","fecha":"2020-05-09","titulo":"Borde del abismo","texto":"Esta vuelta ya no soy el eterno que era\nni quedaré habitando las copas de los árboles\nmi bolso va repleto de ansiedades\ny no carga tiempo para esperas.\n\nÚltima vuelta corta al universo\ny necesita el alma\ncorroborar un par de angustias\ndevolver tristezas ya guardadas\nno dejar ningún pendiente\nvoy leyendo en mi camino a las personas y las cosas\ncamino y leo.\n\nLos cabos sueltos\nson dos nudos muy difíciles de atar\npero se puede si se va atento\na las marcas que dejó el pasado\ndonde uno quedó atascado\nmirando o tal vez distraído\nlos amarres del destino.","enlace":"https://cosasdeunperro.blogspot.com/2018/06/borde-del-abismo.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi7xjfGZt6VqaVBKjilLunhfVlBvOBRv7YJS_p1kYpBCrkfiHnvsJu1dFBtFNevCrGsa-p8zpJ95Fxl4XyxlGfhu0nTuQmHStL_lu-EvQFLSVHPgt7Y_HSee6xN9LOuPmd2DK5E1OCXoLmG/s1600/1589030417253631-0.png","visible":true},{"id":"f55d2859df","fecha":"2020-05-08","titulo":"jadeo","texto":"Silencio! Escucha... la montaña respira justo ahora,\nes un sonido ronco y eterno\nun jadeo lento que solo se siente\ndesde dentro hacia afuera\nsuena como un instrumento de aire\no el rasguido filoso de una cuerda.\n\nEscucha, solo sentirás tres veces este sonido\nvibra cuando nacemos y en el último segundo de vida\nal morir\nes como el aire atravesando un túnel de fuego\nel momento mágico\nen el que la mole te susurra al oído\nestas vivo sí, estás vivo.\n\nMuchos atravesaron infiernos\nlos del espíritu y de la carne\npara revivir ese instante\ncuando lo escuches,\nsi lo logras,\nentenderás de que hablo\nes el sonido que produce un suspiro\nen el laberinto blanco del alma.","enlace":"https://cosasdeunperro.blogspot.com/2020/05/jadeo.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg46SAkypxX3fw6fjoH35z5I_Z4T-0-iS3jbKW-LC5q2lYoEqh65Iv36kIaLaJk-cUN5ZSSMxd4NrimTDhFzxWL2tR6bV3v4b8fOnE-TfU3Ll312quydLY9Y-vU3WsalSjpp7G3jv8DaBCN/s1600/1588949877710004-0.png","visible":true},{"id":"5cf6b817e0","fecha":"2020-04-05","titulo":"Pandemia","texto":"La enfermedad verdadera\nno es lo que provoca\nel dolor o la muerte\nson solo un síntoma\nuna viral consecuencia\nla enfermedad verdadera\nes la pena que da lo que refleja\nuna humanidad vacía llena de límites\nlos pobres enfermos muriendo sin cama\nla decidia global de los que gobiernan.\n\nLa enfermedad es lo que delata este encierro\nla mal llamada cuarentena\nla soledad de quién ya estaba solo y ahora tiene la certeza\nla imposibilidad de estar todos hijos padres hermanos\njuntos tanto tiempo cerca.\n\nLa falsedad de quienes hoy le cantan a la vida\ny antes no cantaban ni una letra\no dicen ahora amar la maltratada naturaleza\nhabían olvidado al otro\nal hermano necesitado por egoísmo\npequeños humanos los \"nuevos rebeldes\"\ninventando una causa una tonta rebelión\nque sucede solo en su cabeza.\n\nEs una verdadera pena\nque ahora finjas amar lo que haces\nuna comedia\nun gran trabajo virtual de repente y en el día a día ni te acuerdas por pereza\nespero no sea tarde ya...\npero debiste darte cuenta\ndebiste cantar aunque sea mal\ndebiste saltar correr por tu salud\nantes de la pandemia\ny al que pasaba a tu lado\npidiendo\ndarle ayuda o una moneda.\n\nLa verdadera cura es que alguna vez lo entiendas\nque dejes por fin tus miserias\nque ames la vida que te da segunda oportunidad\ntambién terceras\npero la muerte viene para decirte que cambies ayer\nque hoy no espera.","enlace":"https://cosasdeunperro.blogspot.com/2020/04/pandemia.html","imagen":"","visible":true},{"id":"88d330d920","fecha":"2020-02-28","titulo":"Aveces flota","texto":"Volamos sobre los cuatro elementos\ntierra\nagua\nfuego\nmetal\ny así embarrados\nmojados\ntotalmente calcinados\no cargados del mineral por dentro y fuera\nnos elevamos.\n\nVolar no es tarea sencilla\ncuando la física y la ausencia de alas\ndominan nuestro cuerpo\nsomos seres no dotados\nde tales atributos.\n\nVolamos... y no es una sensación\ndefinitivamente somos capaces\nde llegar hasta el sol o las estrellas\ncorremos...\nsimplemente una manera mas\nde forjar las alas del alma.","enlace":"https://cosasdeunperro.blogspot.com/2020/02/aveces-flota.html","imagen":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgcXXpNrr9chqn65mYJxyKniz22xGfjiEbuwij9zkaFTHE9rnU9u8b8JzvalOJHdzYVTXy_c440hbutq2bybO2lQ2SVlmpye8HcgaLM7ddxT3p1nObZNcX4r-2N6SFgbEPI2ltqAQI0xtBZ/s1600/1582898326409342-0.png","visible":true},{"id":"b6393e4dd0","fecha":"2020-02-28","titulo":"sueños","texto":"Voy yo\ny por detrás viene mi vida\nlos deseos\ny las estrellas que caen\no los dibujos en la piel\nno son necesarios\nen mí ya son historia pasada\nsueños realizados\ncaminos que ya pisé.\n\nLlevo grabadas\nsolo las historias que valieron la alegría\nhe bailado sobre el cartón pintado\ndanzas banales\ncaminos que también ya conozco.\n\nMuchos senderos se dividen\ny aún borrados\ndejan marca\ncomo una huella un mojón o una cicatriz\nla vida tiene desniveles en los que es necesario\nrasparse las rodillas\nno por el premio\nsi no para saber cuánto vale cada sueño.","enlace":"https://cosasdeunperro.blogspot.com/2020/02/suenos.html","imagen":"","visible":true}];

  var POEMS = [];
  var YEARS = [];
  var buttons = {};
  var currentYear = null;

  function mapApi(list) {
    return list.map(function (p) {
      return { id: p.id, t: p.titulo, d: p.fecha, u: p.enlace || '', x: p.texto, img: p.imagen || '' };
    });
  }

  function buildYears() {
    var n = {};
    BASE.forEach(function (d) { n[d.y] = d.n; });
    var real = {};
    POEMS.forEach(function (p) { var y = Number(p.d.slice(0, 4)); real[y] = (real[y] || 0) + 1; });
    Object.keys(real).forEach(function (y) { if (!(y in n)) n[y] = 0; });
    YEARS = Object.keys(n).map(Number).sort(function (a, b) { return a - b; }).map(function (y) {
      // Con servidor, desde PANEL_FROM manda el panel (siempre lo real); los años anteriores cuentan lo real
      // en cuanto hay poemas de ese año, y si todavía no se cargaron mantienen el conteo del blog.
      var useReal = apiLoaded ? (y >= PANEL_FROM || (real[y] || 0) > 0) : y >= BASE_FROM;
      return { y: y, n: useReal ? (real[y] || 0) : n[y] };
    });
    var maxN = Math.max.apply(null, YEARS.map(function (d) { return d.n; })) || 1;

    row.replaceChildren();
    buttons = {};
    YEARS.forEach(function (d) {
      var scale = minSize + (maxSize - minSize) * Math.sqrt(d.n / maxN);
      var btn = document.createElement('button');
      btn.className = 'year-btn';
      btn.type = 'button';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('role', 'tab');
      btn.id = 'yearbtn-' + d.y;

      var num = document.createElement('span');
      num.className = 'num';
      num.style.fontSize = scale.toFixed(2) + 'rem';
      num.textContent = d.y;

      var count = document.createElement('span');
      count.className = 'count';
      count.textContent = d.n + (d.n === 1 ? ' poema' : ' poemas');

      btn.appendChild(num);
      btn.appendChild(count);
      btn.addEventListener('click', function () { track('abrir_anio', { anio: String(d.y) }); openYear(d.y); });

      row.appendChild(btn);
      buttons[d.y] = btn;
    });
  }

  // Cada poema tiene su dirección propia (la arma el servidor en /poema/<id>) y un botón para mandarla por WhatsApp.
  // La misma lógica sirve para las tarjetas y para el lector, es decir, para todos los poemas.
  var SITIO = location.protocol === 'file:' ? 'https://findelmundo.plexi.com.ar' : location.origin;
  var ICONO_WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z"/><path d="M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1-1.6-2.3-1-1 1.1c-1.4-.6-2.1-1.4-2.7-2.7l1.1-1-1-2.3L9 8.5z"/></svg>';
  function enlacePoema(p) { return SITIO + '/poema/' + encodeURIComponent(p.id); }
  function enlaceWhatsApp(p) {
    return 'https://wa.me/?text=' + encodeURIComponent('«' + cleanTitle(p.t) + '» — Waldo Orozco\n' + enlacePoema(p));
  }
  function botonWhatsApp(p) {
    var a = document.createElement('a');
    a.className = 'share-wa';
    a.href = enlaceWhatsApp(p);
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = ICONO_WA + '<span>Compartir por WhatsApp</span>';
    a.setAttribute('aria-label', 'Compartir «' + cleanTitle(p.t) + '» por WhatsApp');
    return a;
  }

  var ICONO_COPIAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  function botonCopiar(p) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'copy-link';
    b.setAttribute('data-enlace', enlacePoema(p));
    b.innerHTML = ICONO_COPIAR + '<span aria-live="polite">Copiar enlace</span>';
    return b;
  }

  // Copia al portapapeles. Si el navegador no lo permite (viejo, o el que traen algunas apps), usa el método
  // anterior; el campo va junto al botón porque con el lector abierto el resto de la página queda inactivo.
  function copiarTexto(texto, junto) {
    function aLaAntigua() {
      return new Promise(function (ok, mal) {
        var campo = document.createElement('textarea');
        campo.value = texto;
        campo.setAttribute('readonly', '');
        campo.style.cssText = 'position:absolute;left:-9999px';
        junto.parentNode.appendChild(campo);
        campo.select();
        var hecho = false;
        try { hecho = document.execCommand('copy'); } catch (e) { /* no disponible */ }
        campo.remove();
        if (hecho) ok(); else mal();
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(texto).catch(aLaAntigua);
    return aLaAntigua();
  }

  // Un solo manejador para todos los botones "Copiar enlace" (tarjetas y lector)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-enlace]');
    if (!b) return;
    var etiqueta = b.querySelector('span');
    copiarTexto(b.getAttribute('data-enlace'), b)
      .then(function () { return 'Enlace copiado'; }, function () { return 'No se pudo copiar'; })
      .then(function (mensaje) {
        etiqueta.textContent = mensaje;
        window.clearTimeout(b.avisoTimer);
        b.avisoTimer = window.setTimeout(function () { etiqueta.textContent = 'Copiar enlace'; }, 2200);
      });
  });

  // "Compartir": abre el menú del teléfono (Web Share API). El botón solo aparece donde el navegador la tiene.
  var PUEDE_COMPARTIR = typeof navigator.share === 'function';
  var ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  function botonCompartir(p) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'share-native';
    b.setAttribute('data-compartir', p.id);
    b.innerHTML = ICONO_COMPARTIR + '<span aria-live="polite">Compartir</span>';
    return b;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-compartir]');
    if (!b) return;
    var p = buscarPoema(b.getAttribute('data-compartir'));
    if (!p) return;
    navigator.share({ title: cleanTitle(p.t), text: '«' + cleanTitle(p.t) + '» — Waldo Orozco', url: enlacePoema(p) })
      .catch(function (error) {
        if (error && error.name === 'AbortError') return; // la persona cerró el menú
        // El navegador dice tenerla pero falla (pasa dentro de algunas apps): se copia el enlace
        var etiqueta = b.querySelector('span');
        copiarTexto(enlacePoema(p), b).then(function () {
          etiqueta.textContent = 'Enlace copiado';
          window.setTimeout(function () { etiqueta.textContent = 'Compartir'; }, 2200);
        }, function () { /* sin portapapeles: queda el botón de WhatsApp */ });
      });
  });

  // "Poema del día": lo elige el servidor (uno distinto cada día, sin repetir hasta recorrer todos).
  // Sin servidor el bloque queda oculto.
  var delDia = null;
  function buscarPoema(id) {
    return POEMS.find(function (q) { return q.id === id; }) || (delDia && delDia.id === id ? delDia : null);
  }
  // Las fotos de Blogger se piden en tamaño reducido: algunas originales pesan más de 1 MB
  function imagenChica(u) {
    if (/\/s\d+(-[a-z0-9-]+)?\//.test(u)) return u.replace(/\/s\d+(-[a-z0-9-]+)?\//, '/s800/');
    if (/blogger\.googleusercontent\.com\/img\/a\//.test(u)) return u.replace(/=[a-z]\d+[^/]*$/, '') + '=s800';
    return u;
  }
  function mostrarPoemaDelDia(seccion, p, fecha) {
    delDia = p;
    var caja = document.getElementById('poemaDia');
    caja.replaceChildren();
    document.getElementById('diaFecha').textContent = Number(fecha.slice(8, 10)) + ' de ' + MESES[Number(fecha.slice(5, 7)) - 1];
    if (p.img) {
      var im = document.createElement('img');
      im.className = 'dia-img';
      im.alt = '';
      im.src = imagenChica(p.img);
      im.addEventListener('error', function () {
        if (im.getAttribute('src') !== p.img) { im.src = p.img; return; }
        im.remove();
        caja.classList.remove('con-imagen');
      });
      caja.appendChild(im);
    }
    caja.classList.toggle('con-imagen', !!p.img);
    var cuerpo = document.createElement('div'); cuerpo.className = 'dia-cuerpo';
    var d = document.createElement('p'); d.className = 'card-date'; d.textContent = fmtDate(p.d);
    var t = document.createElement('h3'); t.textContent = cleanTitle(p.t);
    var x = document.createElement('div'); x.className = 'dia-texto'; x.textContent = p.x;
    var acciones = document.createElement('div'); acciones.className = 'poem-actions';
    acciones.appendChild(botonWhatsApp(p));
    if (PUEDE_COMPARTIR) acciones.appendChild(botonCompartir(p));
    acciones.appendChild(botonCopiar(p));
    cuerpo.append(d, t, x, acciones);
    caja.appendChild(cuerpo);
    seccion.hidden = false;
    // Se muestra la primera parte; al tocar el texto o "Seguir leyendo" se agranda ahí mismo
    x.id = 'diaTexto';
    var mas = document.createElement('button');
    mas.type = 'button';
    mas.className = 'dia-mas';
    mas.setAttribute('aria-controls', x.id);
    function agrandar(abierto) {
      x.classList.toggle('abierto', abierto);
      x.classList.toggle('recortado', !abierto);
      mas.setAttribute('aria-expanded', String(abierto));
      mas.textContent = abierto ? 'Ver menos' : 'Seguir leyendo';
    }
    // El botón solo aparece si queda texto oculto (se revisa otra vez al cargar la tipografía y al cambiar el ancho)
    function revisar() {
      if (mas.parentNode || x.scrollHeight <= x.clientHeight + 4) return;
      agrandar(false);
      cuerpo.insertBefore(mas, acciones);
    }
    mas.addEventListener('click', function () {
      var abrir = !x.classList.contains('abierto');
      agrandar(abrir);
      if (abrir) track('abrir_poema', { poemaId: p.id });
      else if (caja.getBoundingClientRect().top < 0) caja.scrollIntoView({ block: 'start' });
    });
    x.addEventListener('click', function () {
      if (x.classList.contains('recortado')) mas.click();
    });
    revisar();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(revisar);
    window.addEventListener('resize', revisar);
  }
  function cargarPoemaDelDia() {
    var seccion = document.getElementById('poema-del-dia');
    if (!seccion || !window.fetch || location.protocol === 'file:') return;
    fetch('/api/poema-del-dia', { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (dia) { mostrarPoemaDelDia(seccion, mapApi([dia.poema])[0], dia.fecha); })
      .catch(function () { /* sin servidor o sin poemas: el bloque no se muestra */ });
  }

  // Sin servidor (index.html abierta con doble clic o con Live Server) se elige en el navegador, con la misma idea:
  // uno distinto cada día y sin repetir hasta recorrer todos. Puede no coincidir con el de la web publicada.
  function elegirSinServidor() {
    var seccion = document.getElementById('poema-del-dia');
    if (!seccion || delDia || !POEMS.length) return;
    var fecha = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
    var dia = Math.floor(Date.parse(fecha + 'T00:00:00Z') / 86400000);
    var n = POEMS.length;
    // Orden mezclado, distinto en cada vuelta, con un azar repetible (la semilla es el número de vuelta)
    var orden = POEMS.map(function (p) { return p.id; }).sort();
    var semilla = Math.floor(dia / n) + 1;
    for (var i = n - 1; i > 0; i--) {
      semilla = (semilla * 48271) % 2147483647;
      var j = semilla % (i + 1);
      var tmp = orden[i]; orden[i] = orden[j]; orden[j] = tmp;
    }
    mostrarPoemaDelDia(seccion, buscarPoema(orden[dia % n]), fecha);
  }

  function renderCards(animate) {
    cards.replaceChildren();
    POEMS.forEach(function (p) {
      if (Number(p.d.slice(0, 4)) < CARDS_FROM) return;
      var art = document.createElement('article');
      art.className = 'poem-card';
      art.setAttribute('data-reveal', 'up');
      if (!animate) art.classList.add('is-visible');
      if (p.img) {
        var im = document.createElement('img');
        im.className = 'card-img';
        im.loading = 'lazy';
        im.alt = '';
        im.src = p.img;
        im.addEventListener('error', function () { im.remove(); });
        art.appendChild(im);
      }
      var d = document.createElement('p'); d.className = 'card-date'; d.textContent = fmtDate(p.d);
      var t = document.createElement('h3'); t.textContent = cleanTitle(p.t);
      var x = document.createElement('div'); x.className = 'card-text'; x.textContent = p.x;
      art.appendChild(d); art.appendChild(t); art.appendChild(x);
      var acciones = document.createElement('div'); acciones.className = 'poem-actions';
      acciones.appendChild(botonWhatsApp(p));
      if (PUEDE_COMPARTIR) acciones.appendChild(botonCompartir(p));
      acciones.appendChild(botonCopiar(p));
      art.appendChild(acciones);
      cards.appendChild(art);
    });
  }

  // "Piedras del camino": los cinco poemas más recientes
  function firstLine(text) {
    var line = String(text).split('\n').map(function (s) { return s.trim(); }).filter(Boolean)[0] || '';
    line = line.replace(/[,;:.\s]+$/, '');
    return line.length > 64 ? line.slice(0, 61).replace(/\s+\S*$/, '') + '…' : line;
  }

  function renderStones(animate) {
    if (!stonesBox) return;
    stonesBox.replaceChildren();
    POEMS.slice(0, 5).forEach(function (p, i) {
      var a = document.createElement('a');
      a.className = 'poem-stone';
      a.href = '#';
      a.setAttribute('data-id', p.id);
      a.setAttribute('data-reveal', '');
      a.style.setProperty('--reveal-delay', (i * 0.1) + 's');
      if (!animate) a.classList.add('is-visible');
      var m = document.createElement('span'); m.className = 'stone-marker';
      var dt = document.createElement('span'); dt.className = 'stone-date'; dt.textContent = fmtDate(p.d);
      var ti = document.createElement('span'); ti.className = 'stone-title'; ti.textContent = cleanTitle(p.t);
      var fr = document.createElement('span'); fr.className = 'stone-frag'; fr.textContent = firstLine(p.x);
      a.append(m, dt, ti, fr);
      stonesBox.appendChild(a);
    });
  }

  function setPoems(list, animate) {
    POEMS = list.slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    buildYears();
    renderCards(animate);
    renderStones(animate);
    if (currentYear !== null) openYear(currentYear, true);
    abrirPendiente();
  }

  // Si se entra por /poema/<id>, ese poema se abre en cuanto está cargado (los antiguos llegan con la API)
  var pendiente = (location.pathname.match(/^\/poema\/([\w.\-]+)\/?$/) || [])[1] || null;
  function abrirPendiente() {
    if (!pendiente || !POEMS.some(function (q) { return q.id === pendiente; })) return;
    var id = pendiente;
    pendiente = null;
    openPoem(id);
  }

  var reader = document.getElementById('reader');
  var lastFocus = null;
  function openPoem(id) {
    var p = buscarPoema(id);
    if (!p) return;
    document.getElementById('readerDate').textContent = fmtDate(p.d);
    document.getElementById('readerTitle').textContent = cleanTitle(p.t);
    document.getElementById('readerText').textContent = p.x;
    var wa = document.getElementById('readerShare');
    wa.href = enlaceWhatsApp(p);
    var nativo = document.getElementById('readerNative');
    nativo.hidden = !PUEDE_COMPARTIR;
    nativo.setAttribute('data-compartir', p.id);
    nativo.querySelector('span').textContent = 'Compartir';
    var copiar = document.getElementById('readerCopy');
    copiar.setAttribute('data-enlace', enlacePoema(p));
    copiar.querySelector('span').textContent = 'Copiar enlace';
    wa.setAttribute('aria-label', 'Compartir «' + cleanTitle(p.t) + '» por WhatsApp');
    var img = document.getElementById('readerImg');
    img.hidden = !p.img;
    if (p.img) img.src = p.img; else img.removeAttribute('src');
    lastFocus = document.activeElement;
    document.documentElement.style.overflow = 'hidden';
    reader.scrollTop = 0;
    track('abrir_poema', { poemaId: p.id });
    if (typeof reader.showModal === 'function') reader.showModal(); else reader.setAttribute('open', '');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-id]');
    if (!a) return;
    e.preventDefault();
    openPoem(a.getAttribute('data-id'));
  });
  document.getElementById('readerClose').addEventListener('click', function () { reader.close(); });
  reader.addEventListener('click', function (e) { if (e.target === reader) reader.close(); });
  // Al cerrar: se libera el scroll y el foco vuelve a la tarjeta que abrió el lector
  reader.addEventListener('close', function () {
    document.documentElement.style.overflow = '';
    // Si se había entrado por el enlace de un poema, la dirección vuelve a la portada
    if (/^\/poema\//.test(location.pathname)) {
      history.replaceState(null, '', '/');
      document.title = 'Diario del fin del mundo — poemas de Waldo Orozco';
    }
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  });

  // Enlaces al perfil de Instagram (el de "Conoce a Waldo Orozco" y el de "Sobre")
  document.querySelectorAll('.about-social').forEach(function (a) {
    a.addEventListener('click', function () { track('click_instagram'); });
  });

  function openYear(y, quiet) {
    var data = YEARS.find(function (d) { return d.y === y; });
    if (!data) return;
    currentYear = y;

    Object.keys(buttons).forEach(function (key) {
      buttons[key].setAttribute('aria-expanded', String(Number(key) === y));
    });

    panelYear.textContent = y;
    var link = document.getElementById('panelLink');
    if (link) link.href = 'https://cosasdeunperro.blogspot.com/' + y + '/?m=0';
    panelMeta.textContent = data.n + (data.n === 1 ? ' poema publicado este año' : ' poemas publicados este año');
    panelList.innerHTML = '';

    var real = POEMS.filter(function (p) { return p.d.slice(0, 4) === String(y); });
    if (data.n === 0) {
      var li = document.createElement('li');
      li.innerHTML = '<p class="empty-note" style="padding:13px 4px;">Ese año el perro no ladró. No hay poemas publicados.</p>';
      panelList.appendChild(li);
    } else {
      real.forEach(function (p) {
        var li3 = document.createElement('li');
        var a3 = document.createElement('a');
        a3.href = '#';
        a3.setAttribute('data-id', p.id);
        a3.innerHTML = '<span class="ptitle"></span><span class="pdate"></span>';
        a3.children[0].textContent = cleanTitle(p.t);
        a3.children[1].textContent = fmtDate(p.d);
        li3.appendChild(a3);
        panelList.appendChild(li3);
      });
      for (var i = real.length; i < data.n; i++) {
        var li2 = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#';
        a.innerHTML = '<span class="ptitle">Poema sin título todavía</span><span class="pdate">' + y + '</span>';
        li2.appendChild(a);
        panelList.appendChild(li2);
      }
    }

    panel.hidden = false;
    if (!quiet) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Poemas de 2019 hacia atrás: viven en poemas-antiguos.js y se piden solo si no hay servidor
  // (index.html abierta con doble clic, hosting estático o servidor caído). Con servidor llegan por /api/poemas.
  function cargarAntiguos() {
    var s = document.createElement('script');
    s.src = 'poemas-antiguos.js';
    s.onload = function () {
      if (!Array.isArray(window.POEMAS_ANTIGUOS)) return;
      apiLoaded = true;   // con los antiguos el archivo está completo: cada año cuenta lo real
      setPoems(mapApi(FALLBACK.concat(window.POEMAS_ANTIGUOS)), false);
      elegirSinServidor();
    };
    document.head.appendChild(s);
  }

  // Carga inicial: primero el respaldo (instantáneo), después los poemas del servidor
  function loadPoems() {
    setPoems(mapApi(FALLBACK), true);
    if (!window.fetch || location.protocol === 'file:') { cargarAntiguos(); return; }
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = window.setTimeout(function () { if (ctl) ctl.abort(); }, 4000);
    fetch('/api/poemas', { headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (list) { if (Array.isArray(list)) { apiLoaded = true; setPoems(mapApi(list), false); } })
      .catch(function () { cargarAntiguos(); /* sin servidor: respaldo + poemas antiguos */ })
      .then(function () { window.clearTimeout(timer); });
  }

  /* =====================================================================
     MÓDULOS DE INTERACCIÓN
     Patrón tomado de electrotest: un solo manejador de scroll, reveal con
     IntersectionObserver + salvaguarda, scrollspy, scroll suave con offset
     del header, barra de progreso y botón "volver arriba". Sin librerías.
     ===================================================================== */

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function headerOffset() {
    var nav = document.querySelector('[data-header]');
    return (nav ? nav.offsetHeight : 64) + 8;
  }

  // Header: pasa de translúcido a sólido al scrollear
  function initHeader() {
    var header = document.querySelector('[data-header]');
    if (!header) return function () {};
    return function (scroll) { header.dataset.scrolled = String(scroll > 40); };
  }

  // Enlaces internos con scroll suave y compensación del header fijo
  function initAnchorLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href || href === '#') return;
      link.addEventListener('click', function (e) {
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - headerOffset() + 1;
        window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
        history.pushState(null, '', href);
        // El foco acompaña al destino (teclado y lectores de pantalla)
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  }

  // Scrollspy: marca en el menú la sección que se está viendo
  function initScrollSpy() {
    var links = [].slice.call(document.querySelectorAll('[data-nav-link]'));
    var map = {};
    var sections = [];
    links.forEach(function (link) {
      var id = (link.getAttribute('href') || '').replace('#', '');
      var sec = id && document.getElementById(id);
      if (!sec) return;
      (map[id] = map[id] || []).push(link);
      if (sections.indexOf(sec) < 0) sections.push(sec);
    });
    if (!sections.length || !('IntersectionObserver' in window)) return;

    var visible = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var i = visible.indexOf(en.target);
        if (en.isIntersecting && i < 0) visible.push(en.target);
        if (!en.isIntersecting && i >= 0) visible.splice(i, 1);
      });
      var top = visible.slice().sort(function (a, b) {
        return a.getBoundingClientRect().top - b.getBoundingClientRect().top;
      })[0];
      Object.keys(map).forEach(function (id) {
        map[id].forEach(function (l) {
          if (top && top.id === id) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }

  // Barra de progreso de lectura
  function initScrollProgress() {
    var bar = document.querySelector('[data-scroll-progress]');
    if (!bar) return function () {};
    return function (scroll) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scroll / max, 1) : 0) + ')';
    };
  }

  // Botón "volver arriba"
  function initScrollTop() {
    var btn = document.querySelector('[data-scroll-top]');
    if (!btn) return function () {};
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    return function (scroll) { btn.dataset.visible = String(scroll > window.innerHeight * 0.75); };
  }

  // Revelado al entrar en pantalla. Si algo falla, un timeout fuerza la
  // visibilidad: preferimos perder una animación a perder contenido.
  function initReveal() {
    var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    // Escalonado dentro de cada grupo
    document.querySelectorAll('[data-reveal-group]').forEach(function (g) {
      [].slice.call(g.querySelectorAll('[data-reveal]')).forEach(function (el, i) {
        el.style.setProperty('--reveal-delay', (i * 0.1) + 's');
      });
    });

    var show = function (el) { el.classList.add('is-visible'); };
    if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach(show); return; }

    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        show(en.target);
        obs.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });

    window.setTimeout(function () { items.forEach(show); }, 4000);
  }

  // Imágenes: fade-in al decodificar y fallback declarativo (data-fallback)
  function initImages() {
    document.querySelectorAll('img').forEach(function (img) {
      var done = function () { img.classList.add('is-loaded'); };
      img.addEventListener('error', function () {
        var fb = img.dataset.fallback;
        if (fb && img.getAttribute('src') !== fb) img.src = fb; else done();
      }, { once: true });
      if (img.complete) done(); else img.addEventListener('load', done, { once: true });
    });
    // Salvaguarda: nunca dejar una imagen invisible
    window.setTimeout(function () {
      document.querySelectorAll('img').forEach(function (i) { i.classList.add('is-loaded'); });
    }, 3000);
  }

  // Línea de tiempo: navegación con flechas, Inicio y Fin
  function initYearKeyboard() {
    row.addEventListener('keydown', function (e) {
      var btns = [].slice.call(row.querySelectorAll('.year-btn'));
      var i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      var next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: btns.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      btns[Math.max(0, Math.min(btns.length - 1, next))].focus();
    });
  }

  // Videos del hero, siempre sin sonido. Escritorio: lobo corriendo de fondo.
  // Móvil: aullidos debajo del texto. Cada uno se descarga y reproduce sólo en su
  // pantalla, se pausa fuera de vista y con "reducir movimiento" queda quieto.
  function initHeroVideo() {
    var desktop = window.matchMedia('(min-width: 821px)');
    var videos = [].slice.call(document.querySelectorAll('[data-hero-video]'));
    if (!videos.length) return;

    videos.forEach(function (v) {
      v.muted = true;
      v.defaultMuted = true;
      v._seen = true;
      v._wanted = function () { return v.dataset.heroVideo === 'desktop' ? desktop.matches : !desktop.matches; };
      v._sync = function () {
        if (reduceMotion || !v._wanted() || !v._seen) { v.pause(); return; }
        if (v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { v._seen = en.isIntersecting; v._sync(); });
        }, { threshold: 0.05 }).observe(v);
      }
      v._sync();
    });

    var onChange = function () { videos.forEach(function (v) { v._sync(); }); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else desktop.addListener(onChange);
    window.addEventListener('load', onChange);
    window.addEventListener('resize', onChange, { passive: true });
  }

  // "Conoce a Waldo Orozco": acordeón de publicaciones de Instagram. Cada panel es una portada que se abre
  // (al pasar el mouse, al enfocar con el teclado o con los botones numerados) y muestra la leyenda.
  // En celular se apila en vertical. Sin JS queda una grilla de tarjetas. Todo es local: no se carga nada de Instagram
  // hasta que alguien toca una portada y va a la publicación.
  function initInstagram() {
    var gal = document.querySelector('[data-ig-accordion]');
    if (!gal) return;
    var panels = [].slice.call(gal.querySelectorAll('[data-post-index]'));
    var controls = document.querySelector('[data-ig-controls]');
    var buttons = controls ? [].slice.call(controls.querySelectorAll('[data-ig-select]')) : [];
    var narrow = window.matchMedia('(max-width: 700px)');
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    var active = 0;
    var firstTap = null;

    function select(i) {
      active = (i + panels.length) % panels.length;
      gal.dataset.activePost = String(active);
      panels.forEach(function (p, k) {
        var on = k === active;
        p.classList.toggle('is-active', on);
        if (buttons[k]) buttons[k].setAttribute('aria-pressed', String(on));
      });
    }

    function reveal(p) {
      if (narrow.matches) p.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    gal.classList.add('ig-ready');
    if (controls) controls.hidden = false;

    panels.forEach(function (p, i) {
      p.addEventListener('pointerdown', function () { firstTap = active !== i ? i : null; }, true);
      p.addEventListener('pointercancel', function () { firstTap = null; });
      p.addEventListener('pointerenter', function () { if (fine.matches && !narrow.matches) select(i); });
      p.addEventListener('focusin', function () { if (active !== i) select(i); });
      // Primer toque: abre el panel. Segundo toque: va a la publicación en Instagram.
      p.addEventListener('click', function (e) {
        if (active !== i || firstTap === i) {
          e.preventDefault();
          firstTap = null;
          select(i);
          reveal(p);
        }
      }, true);
      p.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = (i + d + panels.length) % panels.length;
        select(n);
        panels[n].querySelector('.ig-link').focus({ preventScroll: !narrow.matches });
      });
    });

    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { select(i); reveal(panels[i]); });
    });

    select(0);
  }

  function boot() {
    var updateHeader = initHeader();
    var updateProgress = initScrollProgress();
    var updateTop = initScrollTop();

    // Un solo listener de scroll, throttled con requestAnimationFrame
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        updateHeader(y); updateProgress(y); updateTop(y);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    initAnchorLinks();
    initScrollSpy();
    initReveal();
    initImages();
    initHeroVideo();
    initYearKeyboard();
    initInstagram();

    document.querySelectorAll('[data-current-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  loadPoems();
  boot();
  cargarPoemaDelDia();
})();
