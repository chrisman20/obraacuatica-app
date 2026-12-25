/* ============================================================
   ObraAcuática — planobra.js
   PLAN MAESTRO DE OBRA: para cada sistema constructivo arma el
   ciclo completo — compras por oleadas (derivadas del presupuesto
   real, jamás hardcodeadas), logística de entregas y acopio,
   producción previa + armado en obra, e inicio → desarrollo →
   final con los controles que separan una obra exitosa de un
   reclamo. Lo usa la pestaña Obra para mostrar e imprimir.
   ============================================================ */

/* ------------------------------------------------------------
   COMPRAS POR OLEADAS — qué se pide y CUÁNDO se dispara.
   El mapeo key→oleada cubre TODOS los rubros del presupuesto
   (ITEM_PROVIDER + rubros propios de cada sistema); cualquier
   rubro nuevo sin mapear cae en la última oleada con aviso
   visible, para que nunca se pierda una compra.
   ------------------------------------------------------------ */
const SHOPPING_WAVES = [
  {
    n: 1, icon: "🧱", label: "Gruesa — antes de mover tierra",
    cuando: "Se pide al firmar el contrato (con el anticipo del 30%) y llega antes del día 1.",
    lead: "3-7 días hábiles (el hierro demorado, 10)",
    keys: ["excav", "hormigon", "acero", "grava", "relleno", "drenPerf", "pipol", "estructuraElev", "estanqueComp"]
  },
  {
    n: 2, icon: "📦", label: "Cuerpo / kit principal",
    cuando: "Se ENCARGA en la semana 0 — el kit tiene que estar en obra cuando termina la platea.",
    lead: "7-20 días (importados: consultar stock ANTES de prometer fecha)",
    keys: ["contenedor20", "chapaAust", "linerPVC", "aislEPE", "perfilAust", "grcPanel", "epdm", "vidrioLam", "pvc"]
  },
  {
    n: 3, icon: "🛠️", label: "Equipo e hidráulica",
    cuando: "Se pide a mitad de estructura; llega antes de la fase de instalaciones (cañerías y pasamuros se posicionan sabiendo qué equipo entra).",
    lead: "5-15 días",
    keys: ["filtro", "bomba", "bombaInf", "multiv", "skimmer", "ret", "drain", "sal", "cloro", "contraCorriente", "kitHidro", "lucesLED", "transfLED", "escaleraInox", "bombaCalor", "robot", "ducha", "grating"]
  },
  {
    n: 4, icon: "🎨", label: "Terminación y extras",
    cuando: "Se pide cuando arranca la estructura — tiene que llegar para la fase de revestimiento/deck.",
    lead: "3-10 días (venecita importada: 15 · plantas de vivero: 4-8 semanas)",
    keys: ["imperm", "venecita", "adhesivo", "pastina", "micro", "epoxiM2",
      "copingGrc", "copingPiedra", "copingLadrillo", "copingMadera", "copingMosaico",
      "deckMadera", "deckPiedra", "deckHormigon", "deckCesped", "deckAtermico",
      "cobertorM2", "plantas", "sombraM2", "pinturaChapa",
      "innTanning", "innSwimbar", "innCascada", "innFuente", "innSolarHeat", "innAuto", "innRgbMusic", "innArenaReal"]
  }
];

/* ------------------------------------------------------------
   LOGÍSTICA POR SISTEMA — entregas, acopio en obra y la alerta
   que si se ignora rompe el cronograma (o el material).
   ------------------------------------------------------------ */
const OBRA_LOGISTICS = {
  arena: {
    entrega: ["Cemento, cal y bulonería por corralón (pallets con fecha de llegada).", "Hormigón elaborado con bomba: reservar equipo + fecha con 1 semana."],
    acopio: ["Cemento bajo techo sobre palé — el apilado a la intemperie pierde fuerza.", "Hierro apoyado sobre calzos, nunca directo al suelo."],
    alerta: "El hormigón proyectado necesita equipo y operador reservados: si la fecha cae, la estructura entera se atrasa."
  },
  tradicional: {
    entrega: ["Gruesa por corralón con dos fechas: estructura y revoque.", "Venecita y pastina de la línea propia con fecha de entrega a obra."],
    acopio: ["Venecita en cajas, planas, a cubierto — una caja rota es un juego desparejo.", "Ladrillos apilados a media altura y estibados."],
    alerta: "La venecita se compra por el m² FINAL + 10% y se pide por UN lote: lotes distintos manchan distinto."
  },
  prefabricada: {
    entrega: ["Paneles GRC con camión con hidrogrúa, en la secuencia NUMERADA de montaje.", "Kit de anclajes y sellado viaja con los paneles."],
    acopio: ["Paneles apoyados sobre listones planos y limpios — jamás de canto ni sobre tierra.", "Zona de izaje despejada: el camión entra, descarga y arma."],
    alerta: "La platea con anclajes pre-posicionados tiene que estar lista ±5 mm ANTES de que salga el camión de fábrica: paneles sin apoyo no vuelven."
  },
  natural: {
    entrega: ["Rollo de EPDM (pesado: coordinar descarga entre 4 personas).", "Gravas de cantera en 2-3 volcadas programadas.", "Plantines del vivero con fecha de plantación, no antes."],
    acopio: ["EPDM enrollado, a la sombra, sobre lona — el pliegue al sol directo lo marca para siempre.", "Gravas lejos del borde para no dañar el talud terminado."],
    alerta: "Las plantas se piden con 4-8 semanas de anticipación al vivero: sin maduración, la zona de regeneración no limpia el agua."
  },
  contenedor: {
    entrega: ["Contenedor reforzado con grúa de 20-30 t (reservar con fecha).", "Deck y barandas por separado, una vez colocado el módulo."],
    acopio: ["Apoyado sobre durmientes nivelados hasta su posición final.", "Acceso verificado: radio de trabajo de la grúa y altura de cables eléctricos."],
    alerta: "El refuerzo UPN y el arenado se hacen EN TALLER antes del envío: un contenedor sin reforzar entregado a obra es un riesgo, no un producto."
  },
  vidrio: {
    entrega: ["Paño en A-frame acolchado, descarga con ventosas + mínimo 4 personas.", "Perfilería y calzas llegan con el paño (mismo envío, mismo proveedor)."],
    acopio: ["Vertical sobre A-frame inclinado, con goma dura en los apoyos — sin traba, sin apoyo puntual.", "Zona de tránsito cerrada el día del montaje."],
    alerta: "El paño de vidrio NO se arrastra NUNCA ni se apoya sobre puntos duros: una fisura interna no se ve hasta el llenado — y ahí ya está."
  },
  suspendida: {
    entrega: ["Perfiles cortados y perforados de metalúrgica, numerados por plano.", "Cuba liviana (GRC/contenedor) con fecha coordinada con el izaje."],
    acopio: ["Perfiles estibados por plano de corte, no por tamaño.", "Verificar carga del piso para acopiar: en altura TODO peso suma."],
    alerta: "El izaje en altura necesita verificación de carga y a veces calle cortada: tramitarlo en la semana 0, no el día del montaje."
  },
  plunge: {
    entrega: ["Monobloque con camión especial + grúa según peso de ficha técnica.", "Kit de conexión rápida y equipo viajan con el monobloque."],
    acopio: ["Platea lista y nivelada ANTES de la salida de fábrica.", "Camino de arrastre al jardín medido (¡incluye esquinas y portones!)."],
    alerta: "Medir el camino de la calle al emplazamiento: un monobloque que no entra al lote no tiene plan B el mismo día."
  },
  endless: {
    entrega: ["Contracorriente por casa de piscinas — LEAD LARGO: encargar en la semana 0.", "Nicho con camisa estanca llega con el equipo."],
    acopio: ["Equipo en caja original, a cubierto, hasta el nicho terminado.", "Electricidad dedicada verificada antes de la entrega."],
    alerta: "El nicho del jet se EMPOTRA antes del hormigón: llegar sin equipo al día del vaciado deja la obra esperando el envío."
  },
  spa: {
    entrega: ["Acrílico de fábrica (o encofrado propio) + kit hidro/jets/blower juntos.", "Trifásica y protección diferencial verificadas por el electricista ANTES del primer arranque."],
    acopio: ["Kit del conjunto a cubierto (aislación EPS y jets viajan CON el spa — un panel roto es un puente térmico para siempre).", "Kit hidro sellado hasta su montaje (polvo en las bombas = arranque sucio)."],
    alerta: "La base y las instalaciones van ANTES de que salga el conjunto de fábrica: sin platea nivelada y trifásica lista el día del montaje, la estructura se detiene."
  },
  infinity: {
    entrega: ["Gruesa con encofrado fino del weir (laminado o metálico).", "Estanque compensador + flotante eléctrico en la misma oleada."],
    acopio: ["Canaleta y rebalse protegidos de pisadas hasta la puesta a punto.", "Instrumento de nivel (láser) reservado para el día del enrasado."],
    alerta: "La arista del weir se enrasa con regla + láser UNA vez: si el encofrado fino no está en obra, el borde infinito sale torcido y se ve el primer día."
  },
  australiano: {
    entrega: ["Kit completo en UN envío paletizado: módulos por anillo, perfiles, bulonería, liner, aislación EPE.", "Torre/estructura elevada de metalúrgica con planos firmados (si va elevada)."],
    acopio: ["Liner y EPE a cubierto y planos — el liner arrugado se marca al soldar.", "Bulonería contada contra la lista del kit + 10% de repuesto."],
    alerta: "Contar los módulos por anillo contra la tabla del fabricante ANTES de arrancar: un anillo con módulos de menos desarma la mitad de la obra."
  }
};

/* ------------------------------------------------------------
   PRODUCCIÓN Y ARMADO POR SISTEMA — qué se fabrica ANTES
   (fábrica/taller) y cómo se arma en obra, en secuencia.
   ------------------------------------------------------------ */
const OBRA_PRODUCTION = {
  arena: {
    previo: ["Nada se fabrica: todo se produce EN OBRA — la gestión es de compras y fechas.", "Muestras de revestimiento cementicio aprobadas antes de la tanda."],
    armado: ["Excavación + platea → estructura proyectada/encofrada → media caña → revoque → impermeabilización con prueba de 72 h → revestimiento → coping.", "Las instalaciones se posicionan DURANTE la estructura (pases con camisa, jamás rotar después)."],
    entregaFinal: "Entregar plan de curado y limpieza del revestimiento cementicio (primer mes) + registro de la prueba de 72 h."
  },
  tradicional: {
    previo: ["Muestras de venecita + pastina aprobadas por el cliente ANTES de comprar el lote.", "Encofrado y camisas de pases listos en la gruesa."],
    armado: ["Platea → paredes → PRUEBA HIDRÁULICA antes de tapar → revoque → impermeabilización 72 h → venecita a doble encolado → pastina → coping.", "El fraguado manda el cronograma: 10-15 días antes de revocar, no se apura."],
    entregaFinal: "Entregar stock de reposición de venecita (1 m² del MISMO lote) + receta de pastina de la línea."
  },
  prefabricada: {
    previo: ["FÁBRICA: paneles GRC curados según ficha, NUMERADOS por secuencia de montaje, con juntas y anclajes de kit.", "Prueba hidráulica de juntas en fábrica cuando el formato es nuevo."],
    armado: ["Platea con anclajes ±5 mm → izaje panel por panel en secuencia → aplomo con calzas → sellado de juntas → relleno perimetral ALTERNADO con llenado de agua (diferencia siempre < 30 cm)."],
    entregaFinal: "Entregar plan de revisión de juntas selladas (primer mes: semanal) + acta de la prueba de relleno alternado."
  },
  natural: {
    previo: ["Plan de plantación con el vivero (especies de la zona + fecha).", "Corte de EPDM a medida con margen de solapes ya calculado."],
    armado: ["Excavación con taludes 1:2 → lecho de arena + geotextil → tendido EPDM con solapes pegados (cinta de empalme + primario) y prueba de fuga de cada solape → gravas por capas en regeneración → plantación → llenado por etapas."],
    entregaFinal: "Entregar guía de maduración del sistema (semanas verdes iniciales: qué esperar y qué NO agregar — jamás clorar el biofilm)."
  },
  contenedor: {
    previo: ["TALLER: refuerzo UPN cada 60-80 cm + viga puntera, arenado Sa 2,5 + epoxi, pases con camisa soldada y prueba a 1 bar — TODO antes de salir a obra.", "Prueba de estanqueidad en taller con inspector, no en el jardín del cliente."],
    armado: ["Izaje con grúa → nivelación en las dos diagonales ±3 mm → anclaje antiflotación (si va enterrado) → deck perimetral + barandas → equipo en gabinete."],
    entregaFinal: "Entregar plan de revisión del epoxi (línea de agua al mes 3) + acta del primer llenado con inspector."
  },
  vidrio: {
    previo: ["VIDRIERÍA: paño laminado con certificado de fabricante + perfilería bancada con tolerancia ±2 mm.", "Cálculo estructural firmado antes de fabricar el paño."],
    armado: ["Bancada enrasada → junta en U con neopeno → montaje con ventosas sobre calzas → doble sello estructural → llenado POR ETAPAS con inspección en cada nivel."],
    entregaFinal: "Entregar certificado del fabricante del paño + registro del llenado por etapas con inspección en cada nivel."
  },
  suspendida: {
    previo: ["TALLER: estructura metálica cortada y soldada por plano, con prueba de carga de anclajes.", "Cuba liviana fabricada con doble impermeabilización de fábrica."],
    armado: ["Anclajes verificados → estructura → cuba → cámara de inspección con drenaje → grating de rebalse → llenado con monitoreo de deflectometría."],
    entregaFinal: "Entregar memoria de cálculo firmada + registro de deflectometría del llenado + plan de inspección semestral de la cámara."
  },
  plunge: {
    previo: ["FÁBRICA: monobloque GRC completo con prueba hidráulica de fábrica por unidad.", "Kit de cartucho armado y probado antes del despacho."],
    armado: ["Platea simple → izaje con grúa → asentado nivelado → conexión rápida del kit → deck antiderrapante → llenado + arranque."],
    entregaFinal: "Entregar certificado de prueba de fábrica del monobloque + kit de repuestos del cartucho (juntas, tapones)."
  },
  endless: {
    previo: ["Encargo del contracorriente (lead largo) en la semana 0.", "Nicho con camisa estanca de fábrica (si va monobloque) o encofrado propio."],
    armado: ["Obra del vaso → nicho empotrado con camisa → montaje del jet con junta EPDM → prueba de caudal → rebalse/grating → puesta a punto con nadador real."],
    entregaFinal: "Entregar acta de caudal del jet con nadador real + plan de puesta a punto estacional del contracorriente."
  },
  spa: {
    previo: ["FÁBRICA: vasos acrílicos llegan terminados; en obra hormigón, banca moldeada con nichos de jets probados con personas reales.", "Tablero trifásico con protecciones separadas por circuito."],
    armado: ["Estructura con aislación EPS continua → banca y asientos → 3 circuitos (filtración/jets/blower) con succión antivórtice doble → calefacción + cobertor → subida térmica gradual 2-3 °C/día."],
    entregaFinal: "Entregar plan de standby térmico (20 °C + cobertor) + calendario de limpieza de la línea de grasa de los jets."
  },
  infinity: {
    previo: ["Encofrado fino del weir preparado (arista = producto).", "Sección de canaleta calculada para caudal + lluvia ANTES de excavar."],
    armado: ["Pared del weir con doble armadura y enrasado con láser → canaleta con pendiente 1% → estanque compensador + flotante → dos circuitos → puesta a punto del nivel con el cliente presente."],
    entregaFinal: "Entregar acta del enrasado con láser + capacitación específica del circuito de compensación (nivel y flotante semanal)."
  },
  australiano: {
    previo: ["FÁBRICA: kit paletizado y CONTADO (módulos por anillo contra tabla, bulonería +10%, liner cortado o rollo, EPE + geotextil).", "Torre metálica CALCULADA y firmada si va elevada (1 m³ = 1 t + bañistas + viento)."],
    armado: ["Cuna granular o losa nivelada ±5 mm → anillos sobre perfil inferior con bulones (2+/módulo, apriete a torque al final) → plomada en 4 puntos → EPE + geotextil → liner soldado con prueba de vacío → relleno SIMULTÁNEO al llenado (modos enterrados) → coronamiento."],
    entregaFinal: "Entregar plan de invierno según MODO (enterrada: NUNCA vacía, mínimo 25-30% del volumen) + mapa de bulones de control mensual."
  }
};

/* ------------------------------------------------------------
   INICIO DE OBRA — lo que se hace antes del día 1 (común a
   todos los sistemas; el detalle de cada uno está arriba).
   ------------------------------------------------------------ */
const OBRA_INICIO = [
  { t: "Contrato firmado con alcance por escrito + anticipo del 30% (plan de pagos por hitos).", cn: "CN: el alcance lista qué NO incluye la obra — es lo que evita el reclamo." },
  { t: "Permisos y zonificación: municipalidad y (si corresponde) permiso de colindancia/registro de obra.", cn: "CN: sin habilitación, la inspección puede parar la obra en plena excavación." },
  { t: "Indagaciones de servicios antes de excavar (llamado a las empresas + verificación de planos).", cn: "CN: un cable o caño maestro partido detiene la obra y lo paga quien cavó sin llamar." },
  { t: "Replanteo con niveles: espejo de agua, hacia dónde drena el patio, sala de máquinas.", cn: "CN: foto-registro del replanteo firmado por el cliente ANTES de mover tierra." },
  { t: "Cerco de seguridad, accesos para maquinaria y zona de acopio definida.", cn: "CN: seguridad de obra — la excavación abierta es la parte más riesgosa de la pileta." },
  { t: "OLEADA 1 de compras pedida + OLEADA 2 encargada (el kit principal tiene que estar en camino).", cn: "CN: lead times verificados contra el cronograma — prometer fecha sin stock es deuda." }
];

/* ------------------------------------------------------------
   FINAL DE OBRA — la entrega: pruebas, capacitación, documentos
   y conformidad. Lo específico de cada sistema va en
   OBRA_PRODUCTION[tipo].entregaFinal.
   ------------------------------------------------------------ */
const OBRA_FINAL = [
  { t: "Prueba de estanqueidad final del sistema (72 h in situ · vacío en liner · deflexión en altura) con registro firmado.", cn: "CN: la prueba hecha ANTES de cerrar deck/revestimiento — después ya no se puede medir." },
  { t: "Puesta en marcha química: llenado suave, filtración continua 48 h, medición completa al día 3.", cn: "CN: agua clara y balanceada en el registro — el primer agua turbia pinta la opinión del cliente." },
  { t: "Capacitación al cliente: dosificación, lavado de filtro, qué NO hacer (granulado directo, sistemas cortados).", cn: "CN: 20 minutos de capacitación ahorrán el 80% de los llamados del primer verano." },
  { t: "Entrega de documentación: planos, protocolo seguido, garantías por rubro, contacto post-venta, calendario de mantenimiento.", cn: "CN: la garantía por escrito con vigencia y exclusiones — sin papel no existe." },
  { t: "Conformidad firmada + saldo final (30%) con la obra limpia y el cobertor puesto.", cn: "CN: conformidad por escrito con fotos del estado de entrega." },
  { t: "Seguimiento a los 30 días: medición química + revisión de sellados y juntas.", cn: "CN: la visita de los 30 días detecta el detalle chico antes de que sea reclamo grande." }
];

/* ------------------------------------------------------------
   DESARROLLO — tabla integradora: cada fase del cronograma con
   la oleada de compras que tiene que estar EN OBRA, la logística
   del día y el control de salida de la fase.
   ------------------------------------------------------------ */
const DESARROLLO_WIRING = [
  { ph: "pre", wave: 1, logistica: "Accesos y acopio listos; fechas de entregas confirmadas por escrito.", salida: "Replanteo conformado + oleada 1 pedida y oleada 2 encargada." },
  { ph: "struct", wave: 1, logistica: "Entrega gruesa en obra el día antes; grúa/equipo especial reservado (si el sistema lo necesita).", salida: "Estructura con sus CN — prueba hidráulica/estanqueidad de estructura ANTES de tapar." },
  { ph: "water", wave: 4, logistica: "Kit principal (oleada 2) colocado; terminación (oleada 4) entra a obra esta semana.", salida: "Prueba de estanqueidad final ANTES del revestimiento definitivo." },
  { ph: "install", wave: 3, logistica: "Equipo e hidráulica (oleada 3) completa en obra — los pasamuros se posicionan con el equipo a la vista.", salida: "Prueba de presión de cañerías 1,5x + tablero con diferencial 30 mA medido." },
  { ph: "startup", wave: 3, logistica: "Química de arranque y repuestos (juntas, manómetro) en obra.", salida: "Agua clara + medición completa al día 3 + capacitación agendada." }
];

/* ============================================================
   MOTOR DEL PLAN — funciones puras. Las cantidades y los
   subtotales SIEMPRE salen del presupuesto real (fuente única),
   jamás de números escritos acá.
   ============================================================ */
const PlanObra = (() => {

  /* agrupa los ítems del presupuesto en las oleadas de compra */
  function shoppingPlan(budget) {
    const waves = SHOPPING_WAVES.map(w => ({ n: w.n, icon: w.icon, label: w.label, cuando: w.cuando, lead: w.lead, items: [], total: 0 }));
    const keyWave = new Map();
    SHOPPING_WAVES.forEach((w, wi) => w.keys.forEach(k => keyWave.set(k, wi)));
    const sinClasificar = [];
    budget.items.forEach(it => {
      let wi = keyWave.get(it.key);
      if (wi === undefined) { wi = waves.length - 1; sinClasificar.push(it.key); }
      waves[wi].items.push(it);
      waves[wi].total += it.qty * it.price;
    });
    const subtotal = waves.reduce((s, w) => s + w.total, 0);
    waves.forEach(w => { w.pct = subtotal ? Math.round(w.total / subtotal * 100) : 0; });
    return { waves, subtotal, sinClasificar };
  }

  /* plan completo del proyecto actual — alimenta render e informe.
     Con borde infinito (cfg.infinity, borde — no tipo): suma el complemento
     del weir (logística + producción propios), nunca se pierde. */
  function build(cfg, geo, hyd, mat, budget, sch) {
    const type = cfg.type;
    const logistics = OBRA_LOGISTICS[type] || { entrega: [], acopio: [], alerta: "—" };
    const production = OBRA_PRODUCTION[type] || { previo: [], armado: [], entregaFinal: [] };
    const inf = !!cfg.infinity;
    const desarrollo = DESARROLLO_WIRING.map(d => {
      const w = SHOPPING_WAVES.find(x => x.n === d.wave) || SHOPPING_WAVES[0];
      return { ...d, waveLabel: `${w.icon} Oleada ${w.n} — ${w.label}` };
    });
    return {
      shopping: shoppingPlan(budget),
      logistics,
      production,
      infLogistics: inf ? OBRA_LOGISTICS.infinity : null,
      infProduction: inf ? OBRA_PRODUCTION.infinity : null,
      inicio: OBRA_INICIO,
      final: OBRA_FINAL,
      desarrollo,
      cronograma: sch
    };
  }

  return { shoppingPlan, build };
})();
