/**
 * Types for PHV and Maturity Calculation
 */

export interface AthleteData {
  gender: 'male' | 'female';
  birthDate: string;
  measurementDate: string;
  weightKg: number;
  heightCm: number;
  sittingHeightCm: number;
  currentSport?: string;
}

export interface PHVResults {
  decimalAge: number;
  maturityOffset: number;
  predictedPHVAge: number;
  growthPhase: 'pre-phv' | 'phv' | 'post-phv';
  legLength: number;
}

export interface ReliabilityFactor {
  name: string;
  status: 'optimal' | 'acceptable' | 'warning';
  description: string;
  impactValue: string;
}

export interface ReliabilityResult {
  score: number;
  level: 'alta' | 'media' | 'baja';
  color: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  factors: ReliabilityFactor[];
}

export interface Recommendation {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

export interface DetailedStageRecommendation {
  title: string;
  subtitle: string;
  badge: string;
  colorClass: string;
  training: {
    title: string;
    desc: string;
  };
  precautions: {
    title: string;
    desc: string;
  };
  capacities: {
    title: string;
    desc: string;
  };
  technical: {
    title: string;
    desc: string;
  };
  injuries: {
    title: string;
    desc: string;
  };
  multisport: {
    title: string;
    desc: string;
  };
}


/**
 * Maturity Offset Calculation (Mirwald et al., 2002)
 */
export function calculatePHV(data: AthleteData): PHVResults {
  const { gender, birthDate, measurementDate, weightKg, heightCm, sittingHeightCm } = data;

  const bDate = new Date(birthDate);
  const mDate = new Date(measurementDate);
  
  // Calculate Decimal Age
  const decimalAge = (mDate.getTime() - bDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  const legLength = heightCm - sittingHeightCm;

  let maturityOffset = 0;

  if (gender === 'male') {
    maturityOffset = 
      -9.236 +
      (0.0002708 * (legLength * sittingHeightCm)) +
      (-0.001663 * (decimalAge * legLength)) +
      (0.007216 * (decimalAge * sittingHeightCm)) +
      (0.02292 * (weightKg / heightCm * 100));
  } else {
    maturityOffset = 
      -9.376 +
      (0.0001881 * (legLength * sittingHeightCm)) +
      (0.0022 * (decimalAge * legLength)) +
      (0.005841 * (decimalAge * sittingHeightCm)) +
      (-0.002658 * (decimalAge * weightKg)) +
      (0.03333 * (weightKg / heightCm * 100));
  }

  const predictedPHVAge = decimalAge - maturityOffset;

  let growthPhase: 'pre-phv' | 'phv' | 'post-phv';
  if (maturityOffset < -1.0) {
    growthPhase = 'pre-phv';
  } else if (maturityOffset >= -1.0 && maturityOffset <= 1.0) {
    growthPhase = 'phv';
  } else {
    growthPhase = 'post-phv';
  }

  return {
    decimalAge,
    maturityOffset,
    predictedPHVAge,
    growthPhase,
    legLength
  };
}

/**
 * Returns a precise stage label based on the maturity offset value
 */
export function getPreciseStageLabel(offset: number): string {
  if (offset < -1.0) {
    return 'Pre-PHV';
  }
  if (offset > 1.0) {
    return 'Post-PHV';
  }
  // Inside the PHV zone [-1.0, 1.0]
  if (offset >= -1.0 && offset < -0.25) {
    return 'Aproximación al PHV';
  }
  if (offset >= -0.25 && offset <= 0.25) {
    return 'Muy próximo al PHV';
  }
  if (offset > 0.25 && offset <= 1.0) {
    return 'Post-PHV reciente';
  }
  return 'Zona PHV / alrededor del pico de crecimiento';
}

export const SPORT_RECOMMENDATIONS = {
  'pre-phv': [
    { title: 'Deportes de Coordinación (Judo, Gimnasia)', description: 'Es la "edad de oro" del aprendizaje. Su cerebro es una esponja para aprender técnicas complejas que les servirán para cualquier deporte en el futuro.', priority: 'high' },
    { title: 'Natación (Cardio sin Impacto)', description: 'Ayuda a que sus pulmones y corazón crezcan fuertes antes del estirón, sin castigar sus articulaciones que aún son muy flexibles.', priority: 'high' },
    { title: 'Variedad de Juegos Motrices', description: 'Evita la especialización temprana. Cuantos más movimientos diferentes aprendan ahora, menos lesiones tendrán de mayores.', priority: 'medium' }
  ],
  'phv': [
    { title: 'Deportes de Salto y Agilidad (Voley, Basket)', description: 'Durante el estirón pierden un poco de control sobre sus piernas largas. Estos deportes les obligan a recuperar el equilibrio y la agilidad rápidamente.', priority: 'high' },
    { title: 'Ciclismo y Natación (Cuidado Óseo)', description: 'Sus huesos crecen más rápido que sus músculos. Estos deportes permiten entrenar duro sin el impacto de correr, protegiendo sus rodillas.', priority: 'medium' },
    { title: 'Técnica de Movimiento Eficiente', description: 'Es mejor que aprendan a moverse bien que a moverse mucho. El foco debe estar en la calidad del movimiento, no en la cantidad de esfuerzo.', priority: 'medium' }
  ],
  'post-phv': [
    { title: 'Deportes de Potencia (Rugby, Tenis, Fútbol)', description: 'Sus niveles hormonales están al máximo. Es cuando realmente pueden ganar fuerza y potencia de forma segura para proteger sus nuevos huesos largos.', priority: 'high' },
    { title: 'Entrenamiento de Resistencia de Alta Intensidad', description: 'Su sistema ya está maduro para aguantar esfuerzos intensos y recuperarse rápido. Es el momento de buscar el rendimiento deportivo real.', priority: 'medium' },
    { title: 'Fuerza en Gimnasio (Blindaje Articular)', description: 'El músculo ahora actúa como una armadura para sus articulaciones. Un cuerpo fuerte en esta etapa es un cuerpo que no se lesiona.', priority: 'medium' }
  ]
};

export const DETAILED_STAGE_RECOMMENDATIONS: Record<'pre-phv' | 'phv' | 'post-phv', DetailedStageRecommendation> = {
  'pre-phv': {
    title: 'Pre-PHV',
    subtitle: 'Antes del Estirón (Infancia Activa)',
    badge: 'Fase de Coordinación & Crecimiento Estable',
    colorClass: 'indigo',
    training: {
      title: 'Foco de entrenamiento',
      desc: 'Priorizar el aprendizaje motor variado y el juego libre. Fomentar la diversión del movimiento sin especialización de puestos deportivos todavía.'
    },
    precautions: {
      title: 'Precauciones',
      desc: 'Evitar el entrenamiento monótono repetitivo y las cargas físicas pesadas asimétricas. Fomentar siempre pautas posturales saludables.'
    },
    capacities: {
      title: 'Capacidades a desarrollar',
      desc: 'Foco en la agilidad general, equilibrio, velocidad de reacción rápida y fuerza reactiva muy ligera usando solo su propio peso corporal.'
    },
    technical: {
      title: 'Aspectos técnicos',
      desc: 'Interiorizar la biomecánica básica en gestos de bisagra, caídas silenciosas desde saltos moderados y giros de coordinación espacial.'
    },
    injuries: {
      title: 'Aspectos a vigilar',
      desc: 'Conviene vigilar posibles sobrecargas o falta de motivación si hay exceso de presión. Foco pedagógico para disfrutar del deporte.'
    },
    multisport: {
      title: 'Papel de la multideportividad',
      desc: 'Imprescindible. Practicar disciplinas variadas (natación, juegos de lucha o atletismo) para maximizar un desarrollo motriz balanceado.'
    }
  },
  'phv': {
    title: 'Alrededor del PHV',
    subtitle: 'Durante el Estirón (Zona Crítica)',
    badge: 'Fase de Re-aprendizaje y Control de Cargas',
    colorClass: 'amber',
    training: {
      title: 'Foco de entrenamiento',
      desc: 'Priorizar la estabilidad del tronco (Core) y el control corporal para adaptar su respuesta individual al ritmo acelerado de crecimiento.'
    },
    precautions: {
      title: 'Precauciones',
      desc: 'Restringir el volumen excesivo de saltos repetidos en superficies duras. Adaptar la carga ante molestias persistentes o fatiga.'
    },
    capacities: {
      title: 'Capacidades a desarrollar',
      desc: 'Fomentar la movilidad articular diaria y flexibilidad general para compensar la rigidez. Trabajo aeróbico con actividades continuas.'
    },
    technical: {
      title: 'Aspectos técnicos',
      desc: 'Re-aprendizaje motriz de patrones habituales de movimiento. Es normal notar descoordinación transitoria por el cambio rápido de estatura.'
    },
    injuries: {
      title: 'Aspectos a vigilar',
      desc: 'Fase de especial atención a molestias en estructuras en crecimiento. Adaptar de inmediato la dosificación ante quejas localizadas.'
    },
    multisport: {
      title: 'Papel de la multideportividad',
      desc: 'Estrategia ideal para distribuir las tensiones mecánicas globales. Ajustar el volumen semanal total para asegurar descanso óptimo.'
    }
  },
  'post-phv': {
    title: 'Post-PHV',
    subtitle: 'Después del Estirón (Optimización)',
    badge: 'Fase de Desarrollo de Fuerza y Potencia',
    colorClass: 'emerald',
    training: {
      title: 'Foco de entrenamiento',
      desc: 'Iniciar el entrenamiento de fuerza-potencia progresivo. Aprovechar el entorno hormonal óptimo para consolidar su estructura muscular.'
    },
    precautions: {
      title: 'Precauciones',
      desc: 'Exigir ejecución técnica estricta en levantamientos resistidos. Evitar fatiga acumulada excesiva sin pausas de hidratación idóneas.'
    },
    capacities: {
      title: 'Capacidades a desarrollar',
      desc: 'Fuerza funcional, potencia de empuje, hipertrofia equilibrada y resistencia cardiorrespiratoria adaptada a demandas del deporte.'
    },
    technical: {
      title: 'Aspectos técnicos',
      desc: 'Refinar los gestos específicos de su deporte a velocidad de competición. Desarrollar transferencia de fuerza explosiva.'
    },
    injuries: {
      title: 'Aspectos a vigilar',
      desc: 'Prestar atención a molestias musculares funcionales derivadas del aumento de fuerza. Consultar si persiste algún dolor.'
    },
    multisport: {
      title: 'Papel de la multideportividad',
      desc: 'Transición hacia la especialización formal, manteniendo disciplinas complementarias de forma lúdica como vector de descompresión.'
    }
  }
};

/**
 * Calculates reliability and confidence level of the PHV estimation using input factors
 */
export function calculateReliability(data: AthleteData, results: PHVResults): ReliabilityResult {
  const factors: ReliabilityFactor[] = [];
  let score = 0; // max 100

  // Factor 1: Edad Decimal (Decimal Age Suitability)
  const age = results.decimalAge;
  let ageScore = 5;
  let ageStatus: 'optimal' | 'acceptable' | 'warning' = 'warning';
  let ageDesc = '';

  if (data.gender === 'male') {
    if (age >= 12.0 && age <= 16.0) {
      ageScore = 25;
      ageStatus = 'optimal';
      ageDesc = 'La edad del deportista está dentro del rango óptimo de validación para varones (12-16 años).';
    } else if (age >= 10.5 && age <= 17.5) {
      ageScore = 15;
      ageStatus = 'acceptable';
      ageDesc = 'La edad está en la periferia de validación (10.5-12 o 16-17.5 años). La precisión puede diferir levemente.';
    } else {
      ageScore = 5;
      ageStatus = 'warning';
      ageDesc = 'La edad está fuera del rango óptimo (menor de 10.5 o mayor de 17.5 años), donde las ecuaciones de Mirwald pierden precisión diagnóstica.';
    }
  } else {
    if (age >= 9.0 && age <= 13.0) {
      ageScore = 25;
      ageStatus = 'optimal';
      ageDesc = 'La edad de la deportista está dentro del rango óptimo de validación para mujeres (9-13 años).';
    } else if (age >= 7.5 && age <= 14.5) {
      ageScore = 15;
      ageStatus = 'acceptable';
      ageDesc = 'La edad está en la periferia de validación (7.5-9 o 13-14.5 años). La precisión puede verse comprometida.';
    } else {
      ageScore = 5;
      ageStatus = 'warning';
      ageDesc = 'La edad está fuera del rango óptimo (menor de 7.5 o mayor de 14.5 años), donde las ecuaciones de Mirwald pierden precisión diagnóstica.';
    }
  }
  score += ageScore;
  factors.push({
    name: 'Edad del deportista',
    status: ageStatus,
    description: ageDesc,
    impactValue: `${age.toFixed(1)} años`
  });

  // Factor 2: Coherencia de Estatura
  const ratio = data.sittingHeightCm / data.heightCm;
  const legLength = data.heightCm - data.sittingHeightCm;
  let heightScore = 5;
  let heightStatus: 'optimal' | 'acceptable' | 'warning' = 'warning';
  let heightDesc = '';

  if (legLength <= 0 || isNaN(ratio)) {
    heightScore = 0;
    heightStatus = 'warning';
    heightDesc = 'Estatura sentado incoherente (mayor o igual a la estatura total). Comprueba los datos.';
  } else if (ratio >= 0.48 && ratio <= 0.58) {
    heightScore = 25;
    heightStatus = 'optimal';
    heightDesc = 'La relación entre longitud de tronco y piernas es biológicamente típica (48% - 58% de estatura sentado).';
  } else if (ratio >= 0.44 && ratio <= 0.61) {
    heightScore = 15;
    heightStatus = 'acceptable';
    heightDesc = 'Proporción entre tronco y piernas atípica o limítrofe. Sugiere revisar si el protocolo de medición sentado fue estricto.';
  } else {
    heightScore = 5;
    heightStatus = 'warning';
    heightDesc = 'La proporción es biológicamente improbable. Podría haber un error de registro en la estatura sentado o la estatura de pie.';
  }
  score += heightScore;
  factors.push({
    name: 'Coherencia de Estatura',
    status: heightStatus,
    description: heightDesc,
    impactValue: isNaN(ratio) ? 'Inválido' : `${(ratio * 100).toFixed(1)}% sentado`
  });

  // Factor 3: Peso Corporal e IMC
  const heightInMeters = data.heightCm / 100;
  const bmi = data.weightKg / (heightInMeters * heightInMeters);
  let weightScore = 5;
  let weightStatus: 'optimal' | 'acceptable' | 'warning' = 'warning';
  let weightDesc = '';

  if (isNaN(bmi) || bmi <= 5) {
    weightScore = 0;
    weightStatus = 'warning';
    weightDesc = 'Índice de masa corporal inválido. Por favor, revisa el peso y la estatura introducidos.';
  } else if (bmi >= 15 && bmi <= 25) {
    weightScore = 20;
    weightStatus = 'optimal';
    weightDesc = 'El peso corporal relativo está dentro de la distribución normal estándar para esta fórmula.';
  } else if ((bmi >= 13 && bmi < 15) || (bmi > 25 && bmi <= 29)) {
    weightScore = 12;
    weightStatus = 'acceptable';
    weightDesc = 'El peso relativo es limítrofe (muy bajo o alto). Cambios marcados en adiposidad o musculatura pueden sesgar ligeramente la predicción.';
  } else {
    weightScore = 5;
    weightStatus = 'warning';
    weightDesc = 'IMC atípico para el rango de edad. El peso corporal puede sobreestimar o subestimar el offset de madurez en la ecuación.';
  }
  score += weightScore;
  factors.push({
    name: 'Peso y Composición',
    status: weightStatus,
    description: weightDesc,
    impactValue: isNaN(bmi) ? 'Inválido' : `IMC ${bmi.toFixed(1)}`
  });

  // Factor 4: Proximidad al PHV
  const offsetAbs = Math.abs(results.maturityOffset);
  let phvScore = 5;
  let phvStatus: 'optimal' | 'acceptable' | 'warning' = 'warning';
  let phvDesc = '';

  if (offsetAbs <= 1.0) {
    phvScore = 30;
    phvStatus = 'optimal';
    phvDesc = 'Cercanía óptima. Al encontrarse a ±1 año del PHV, el margen de error de la fórmula matemática es mínimo (~0.5 años).';
  } else if (offsetAbs <= 2.2) {
    phvScore = 20;
    phvStatus = 'acceptable';
    phvDesc = 'Distancia moderada del PHV. El error típico de predicción de la ecuación aumenta levemente conforme nos alejamos del estirón.';
  } else {
    phvScore = 10;
    phvStatus = 'warning';
    phvDesc = 'Muy lejos del PHV (más de 2.2 años). La fórmula tiende a sobreestimar el offset en deportistas extremadamente jóvenes o maduros.';
  }
  score += phvScore;
  factors.push({
    name: 'Proximidad al PHV',
    status: phvStatus,
    description: phvDesc,
    impactValue: `${results.maturityOffset > 0 ? '+' : ''}${results.maturityOffset.toFixed(1)} años`
  });

  // Determine overall confidence level
  let level: 'alta' | 'media' | 'baja' = 'baja';
  let color = '#EF4444'; // red
  let textColor = 'text-rose-700';
  let bgColor = 'bg-rose-50';
  let borderColor = 'border-rose-100';

  if (score >= 80) {
    level = 'alta';
    color = '#10B981'; // green
    textColor = 'text-green-700';
    bgColor = 'bg-green-50';
    borderColor = 'border-green-100';
  } else if (score >= 50) {
    level = 'media';
    color = '#F59E0B'; // amber/yellow
    textColor = 'text-amber-700';
    bgColor = 'bg-amber-50';
    borderColor = 'border-amber-100';
  }

  return {
    score,
    level,
    color,
    textColor,
    bgColor,
    borderColor,
    factors
  };
}

export interface SpecializationData {
  sportsCount: number; // e.g. 1, 2, 3
  weeklyTrainingHours: number;
  monthsPerYearMainSport: number; 
  compitesRegularly: boolean;
  abandonedOtherSports: boolean;
  trainsMoreThanAge: boolean;
}

export interface SpecializationResult {
  riskScore: number;
  riskLevel: 'bajo' | 'moderado' | 'alto';
  color: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  description: string;
  recommendations: string[];
}

export function calculateSpecializationRisk(specData: SpecializationData): SpecializationResult {
  let score = 0;

  // 1. Número de deportes practicados
  if (specData.sportsCount === 1) {
    score += 1.5;
  } else if (specData.sportsCount === 2) {
    score += 0.5;
  } else {
    score += 0;
  }

  // 2. Horas semanales de entrenamiento organizado
  if (specData.weeklyTrainingHours > 15) {
    score += 1.5;
  } else if (specData.weeklyTrainingHours >= 8) {
    score += 1.0;
  } else {
    score += 0.2;
  }

  // 3. Meses al año practicando el deporte principal
  if (specData.monthsPerYearMainSport > 9) {
    score += 1.0;
  } else if (specData.monthsPerYearMainSport >= 6) {
    score += 0.5;
  } else {
    score += 0;
  }

  // 4. Competencia regular
  if (specData.compitesRegularly) {
    score += 1.0;
  }

  // 5. Abandono de otros deportes
  if (specData.abandonedOtherSports) {
    score += 1.0;
  }

  // 6. Entrena más horas semanales que su edad
  if (specData.trainsMoreThanAge) {
    score += 1.0;
  }

  let riskLevel: 'bajo' | 'moderado' | 'alto' = 'bajo';
  let color = '#10B981'; // Green
  let textColor = 'text-green-700';
  let bgColor = 'bg-green-50/50';
  let borderColor = 'border-green-150';
  let description = '';
  let recommendations: string[] = [];

  if (score >= 4.0) {
    riskLevel = 'alto';
    color = '#EF4444'; // Red
    textColor = 'text-rose-700';
    bgColor = 'bg-rose-50/50';
    borderColor = 'border-rose-150';
    description = 'Alta especialización. El deportista practica un único deporte de forma intensiva, compite de manera regular todo el año y supera las horas semanales saludables para su edad. El perfil sugiere mayor riesgo de sobreuso, fatiga o pérdida de adherencia si no se ajustan descanso, carga y variedad de estímulos.';
    recommendations = [
      'Reducir la carga de entrenamiento organizado si el total de horas semanales supera claramente la edad cronológica del deportista.',
      'Mantener al menos 1 o 2 días reales de descanso semanal completo para favorecer la recuperación de tejidos y el descanso cognitivo.',
      'Recuperar la variedad motriz y la práctica de actividades físicas recreativas libres fuera de la disciplina principal.',
      'Evitar competir durante todo el año de manera ininterrumpida sin planificar periodos significativos de descanso competitivo.',
      'Vigilar estrechamente la presencia de dolor persistente, fatiga acumulativa o señales de pérdida de motivación.'
    ];
  } else if (score >= 2.0) {
    riskLevel = 'moderado';
    color = '#F59E0B'; // Amber
    textColor = 'text-amber-800';
    bgColor = 'bg-amber-50/50';
    borderColor = 'border-amber-150';
    description = 'Especialización moderada. El deportista mantiene un volumen coordinado pero posee una dedicación relevante a su disciplina principal. El perfil sugiere mayor riesgo de sobreuso, fatiga o pérdida de adherencia si no se ajustan descanso, carga y variedad de estímulos.';
    recommendations = [
      'Vigilar la carga total semanal para que la suma de horas de entrenamiento no exceda habitualmente la edad cronológica del deportista.',
      'Mantener al menos 1 o 2 días reales de descanso semanal para preservar el equilibrio fisiológico y motivacional.',
      'Recuperar la variedad motriz introduciendo juegos o participando de forma complementaria en otras disciplinas.',
      'Evitar competir todo el año de forma ininterrumpida, garantizando fases transitorias de descanso o práctica alternativa.',
      'Vigilar signos sutiles de dolor persistente, cansancio excesivo o fluctuaciones en los niveles de motivación de manera temprana.'
    ];
  } else {
    riskLevel = 'bajo';
    color = '#10B981'; // Green
    textColor = 'text-green-700';
    bgColor = 'bg-green-50/50';
    borderColor = 'border-green-150';
    description = 'Perfil de especialización saludable. El deportista sigue un modelo de desarrollo polideportivo excelente y adecuado para su edad. El riesgo de sobreuso, fatiga o pérdida de adherencia es muy bajo bajo el esquema actual.';
    recommendations = [
      'Mantener la filosofía multilateral y variada, incorporando el juego libre y la práctica recreativa autónoma.',
      'Garantizar al menos 1 o 2 días reales de descanso semanal para asentar la asimilación del entrenamiento.',
      'Evitar la especialización prematura estricta para seguir nutriendo el repertorio motriz global.',
      'Vigilar dolor persistente, fatiga o pérdida de motivación de forma habitual como parte de un enfoque preventivo saludable.'
    ];
  }

  return {
    riskScore: score,
    riskLevel,
    color,
    textColor,
    bgColor,
    borderColor,
    description,
    recommendations
  };
}

export interface CategoryAdaptation {
  title: string;
  volume: string;
  intensity: string;
  technical: string;
  recovery: string;
  compensatoryStrength: string;
}

export interface SportCategoryRecommendation {
  categoryId: string;
  categoryName: string;
  description: string;
  stages: Record<'pre-phv' | 'phv' | 'post-phv', CategoryAdaptation>;
}

export const SPORT_CATEGORY_RECOMMENDATIONS: Record<string, SportCategoryRecommendation> = {
  'resistencia': {
    categoryId: 'resistencia',
    categoryName: 'Deportes de Resistencia',
    description: 'Disciplinas de rendimiento aeróbico continuo o fraccionado de larga distancia (ej. Atletismo de fondo, Ciclismo, Natación de fondo, Remo, Triatlón).',
    stages: {
      'pre-phv': {
        title: 'Fase Pre-PHV (Crecimiento Estable)',
        volume: 'Moderado a bajo, fraccionado en juegos de persecución, circuitos dinámicos y relevos para evitar la monotonía estructural.',
        intensity: 'Principalmente aeróbica suave. Restringir series agotadoras de alta concentración de lactato, ya que el sistema enzimático infantil no está maduro para procesar altas dosis de acidez de forma eficiente.',
        technical: 'Enfoque absoluto en el desarrollo de la economía de carrera o nado: conseguir un braceo fluido, zancadas rítmicas relajadas y evitar que el niño o niña "golpee" el suelo con excesiva tensión.',
        recovery: 'Pausas completas e hidratación programada cada 15-20 minutos, dado que los niños regulan peor la temperatura corporal y sudan menos que los adultos.',
        compensatoryStrength: 'Fortalecimiento muscular general y simétrico con el propio peso corporal (planchas, cuadrupedias, arrastres). El fin es prevenir desequilibrios posturales de la columna vertebral producidos por el gesto repetitivo.'
      },
      'phv': {
        title: 'Fase ALREDEDOR DEL PHV (El Estirón Activo)',
        volume: 'Reducción del volumen de carrera de impacto continuo en asfalto/superficies duras entre un 15% y 20%. Sustituir parcialmente por medios sin impacto como bicicleta o natación.',
        intensity: 'Ritmos cómodos y confortables de carácter regenerativo o aeróbico base. Evitar picos intensos que generen alta tensión tendinosa sobre las rodillas o talones en pleno crecimiento acelerado.',
        technical: 'Re-calibración mecánica. Sus palancas corporales crecen rápido y pueden volverlo temporalmente menos coordinado ("torpe"). Ajustar la longitud del paso para minimizar el impacto brusco en el talón que podría agravar tendones abiertos.',
        recovery: 'Días de descanso intermedios estrictos. Frecuente movilización miofascial y estiramientos suaves del tendón de Aquiles e isquiotibiales para compensar la rigidez muscular debida al crecimiento veloz del hueso.',
        compensatoryStrength: 'Manejo de estabilidad del núcleo (Core) y glúteos. El glúteo medio fuerte es vital para evitar el colapso medial de la rodilla (valgo biomecánico) en cada impacto de zancada.'
      },
      'post-phv': {
        title: 'Fase Post-PHV (Maduración Biológica)',
        volume: 'Progresión estructurada lineal hacia volúmenes competitivos según la especialidad, aprovechando la maduración de los sistemas circulatorio y pulmonar.',
        intensity: 'Introducción planificada de intervalos de alta intensidad y entrenamiento fraccionado láctico, dado que las reservas de glucógeno muscular y enzimas glucolíticas ya están maduras.',
        technical: 'Mantener eficiencia técnica bajo fatiga acumulada. Aprender a economizar movimientos en los últimos tramos de carreras o pruebas exigentes.',
        recovery: 'Asegurar pautas correctas de reposición rápida de glucógeno (carbohidratos y proteínas) post-sesión y reposo nocturno mínimo de 8 a 9 horas.',
        compensatoryStrength: 'Entrenamiento con cargas externas (pesas en gimnasio) para incrementar la rigidez miotendinosa ("stiffness"), lo que optimiza directamente la transferencia de energía y la resistencia.'
      }
    }
  },
  'fuerza-potencia': {
    categoryId: 'fuerza-potencia',
    categoryName: 'Deportes de Fuerza y Potencia',
    description: 'Deportes fundamentados en fuerzas explosivas breves, lanzamientos y superación de grandes resistencias (ej. Sprints, Saltos atléticos, Halterofilia, Crossfit juvenil).',
    stages: {
      'pre-phv': {
        title: 'Fase Pre-PHV (Crecimiento Estable)',
        volume: 'Volumen reducido en esfuerzos localizados. Concentrar el volumen total en la riqueza de movimientos coordinados y variados.',
        intensity: 'Baja carga externa absoluta. El estímulo debe fundamentarse en la aceleración del propio cuerpo (autocargas), juegos de rebote suave en colchonetas y lanzamientos livianos (balones medicinales < 2kg).',
        technical: 'Fase dorada para aprender a disociar la cadera y consolidar posturas seguras. Dominar la espalda neutra en la sentadilla libre y patrones de empuje/tracción es la prioridad absoluta antes de tolerar peso.',
        recovery: 'Intervalos amplios y jugados que garanticen la recarga metabólica del ATP y la fosfocreatina. Evitar agotamiento muscular severo.',
        compensatoryStrength: 'Estimular el desarrollo global (músculos antagonistas). No sobrecargar la parte dominante si el deporte implica lanzamientos unilaterales. Usar ejercicios cruzados.'
      },
      'phv': {
        title: 'Fase ALREDEDOR DEL PHV (El Estirón Activo)',
        volume: 'Eliminar o reducir fuertemente la compresión axial sobre la columna (ej. evitar sentadillas pesadas con barra en los hombros). Concentrar esfuerzos en ejercicios horizontales u oblicuos.',
        intensity: 'Baja a moderada. Priorizar levantamientos guiados y controlados (gomas elásticas, poleas ligeras o máquinas seguras) en lugar de pesos libres difíciles de equilibrar.',
        technical: 'Re-aprender el patrón de sentadilla y bisagra de cadera. El aumento repentino del largo del fémur cambia el baricentro geométrico del cuerpo, haciendo que las rodillas sufran. Énfasis en el descenso despacio y controlado.',
        recovery: 'Promover masajes de descarga y movilización fascial pasiva. Atender dolores agudos típicos de tracción ósea. Si hay dolor en la tibia inferior o rótula, parar de inmediato.',
        compensatoryStrength: 'Refuerzo isométrico del Core profundo y estabilidad escapular. Fortalecimiento del cuádriceps en isometría técnica para descargar presión sobre el tendón rotuliano.'
      },
      'post-phv': {
        title: 'Fase Post-PHV (Maduración Biológica)',
        volume: 'Aumento progresivo del número de series con cargas moderadas para inducir hipertrofia funcional saludable, blindando las articulaciones.',
        intensity: 'Progresión planificada hacia la fuerza máxima real utilizando barras convencionales, mancuernas y máquinas de sobreesfuerzo, impulsada por la eclosión hormonal de esta etapa.',
        technical: 'Enfoque en la RFD (Tasa de desarrollo de fuerza): aplicar velocidad máxima a cargas establecidas manteniendo un patrón técnico maduro sumamente pulido.',
        recovery: 'Espaciar de manera rigurosa los entrenamientos intensivos de pesas con 48 horas de recuperación para las fibras musculares trabajadas de la misma cadena motriz.',
        compensatoryStrength: 'Realización de ejercicios excéntricos específicos (ej. puente nórdico de isquiotibiales) para asimilar frenadas bruscas e impedir desgarros por alta potencia muscular.'
      }
    }
  },
  'equipo': {
    categoryId: 'equipo',
    categoryName: 'Deportes de Equipo',
    description: 'Deportes de cooperación-oposición colectivos con frenados, saltos y aceleraciones multidireccionales (ej. Fútbol, Baloncesto, Balonmano, Rugby, Voleibol).',
    stages: {
      'pre-phv': {
        title: 'Fase Pre-PHV (Crecimiento Estable)',
        volume: 'Esfuerzos dirigidos cortos complementados con amplio juego libre. Evitar sobreesfuerzos organizados acumulados o jugar en categorías excesivamente elevadas.',
        intensity: 'Divertida y espontánea. Utilizar espacios reducidos (fútbol reducidos, minibasket) para alentar la toma de decisiones rápidas sin necesidad de correr distancias extenuantes.',
        technical: 'Desarrollar la visión periférica y el disociamiento óculo-manual u óculo-pédica. Guiar al niño a dominar el balón teniendo la cabeza erguida en conducción.',
        recovery: 'Garantizar hidratación isotónica suave y agua antes, durante y después del juego. Descansos estructurados en cada cambio de bloque recreativo.',
        compensatoryStrength: 'Juegos cooperativos de cargarse, gatear, empujarse y equilibrios unipodales en diferentes superficies para formar tobillos estables de forma natural.'
      },
      'phv': {
        title: 'Fase ALREDEDOR DEL PHV (El Estirón Activo)',
        volume: 'Vigilar saturaciones de calendario. Evitar la doble competición simultánea (ej. equipo escolar y club federado). El exceso de partidos combinados rompe cartílagos del talón (Sever) y rodilla (Osgood).',
        intensity: 'Reducir el número de desaceleraciones laterales drásticas sobre superficies rígidas compactas (hormigón, pistas cubiertas de madera muy desgastada).',
        technical: 'Aprender a decelerar y girar de forma limpia con el nuevo tamaño de piernas. Los jóvenes pueden volverse imprecisos para aproximarse a defensores. Educar biomecánicamente el frenado flexionando caderas y rodillas en plano neutro.',
        recovery: 'Aumentar tiempos de descanso posts-esfuerzo competitivo. Integrar actividades de movilidad fascial en agua tibia o piscina recreativa si se reportan dolores musculares.',
        compensatoryStrength: 'Fortalecimiento compensatorio preferente de isquiotibiales y glúteos. El glúteo fuerte actúa como estabilizador activo, previniendo el valgo de rodilla mecánico que causa roturas de ligamento cruzado.'
      },
      'post-phv': {
        title: 'Fase Post-PHV (Maduración Biológica)',
        volume: 'Consolidación de las cargas de entrenamiento táctico-técnico y volumen de partidos oficial de categorías juveniles/adultas.',
        intensity: 'Alta intensidad intermitente real: Sprints repetidos (RSA), aceleraciones máximas de persecución, saltos explosivos y disputas de fuerza física de impacto.',
        technical: 'Mantener la precisión del pase, chut o finta bajo intensa fatiga física acumulada. Pulir la toma de decisiones estables en momentos de alta presión competitiva.',
        recovery: 'Protocolos inmediatos de crioterapia regenerativa controlada, estiramientos musculares amplios y planificación alimenticia equilibrada.',
        compensatoryStrength: 'Implementación sistemática de rutinas de blindaje de isquiotibiales, hombros e inglingales para asomar de forma robusta a choques y contactos con rivales.'
      }
    }
  },
  'tecnico-coordinativo': {
    categoryId: 'tecnico-coordinativo',
    categoryName: 'Deportes Técnico-Coordinativos',
    description: 'Disciplinas basadas en la puntería, equilibrio, control motor estricto y asimetría de golpeo o postura (ej. Golf, Tenis de mesa, Tiro con arco, Escalada, Patinaje de ocio).',
    stages: {
      'pre-phv': {
        title: 'Fase Pre-PHV (Crecimiento Estable)',
        volume: 'Reducido. Plantear juegos variados de puntería con diferentes distancias o blancos en lugar de repetir incesantemente el mismo movimiento idéntico de precisión.',
        intensity: 'Baja tensión atencional acumulada. Alternar desafíos físicos divertidos (juegos de puntería en movimiento) para mantener el foco alegre.',
        technical: 'Desarrollar lateralidad cruzada, equilibrio estático, orientación espacial y disociación fina analítica de manos y dedos.',
        recovery: 'Pausas atencionales cada 10-15 minutos para relajar la vista y la tensión postural del tronco. Aporte correcto de hidratación.',
        compensatoryStrength: '¡Crucial el trabajo de simetría coordinada! Obligar al menor a golpear o lanzar del lado contrario (ej. swings al revés) para evitar asimetrías lesivas de la columna durante el estallido óseo.'
      },
      'phv': {
        title: 'Fase ALREDEDOR DEL PHV (El Estirón Activo)',
        volume: 'Limitar la duración de sesiones estáticas en posturas asimétricas sostenidas. El esqueleto está maleable y vulnerable a desvíos vertebrales.',
        intensity: 'Baja a moderada. No intentar forzar el éxito frente a la pérdida provisional de coordinación motora fina típica del cambio de dimensiones.',
        technical: 'Calibración corporal constante. Alargar extremidades altera de un plumazo el golpe o dibujo técnico. Los entrenadores deben guiar con paciencia conductual, rediseñando el arco de tiro o swing al tamaño del menor.',
        recovery: 'Sesiones abundantes de estiramiento fascial general enfocado en liberar tensión acumulada en dorsal ancho, trapecio superior y cadera.',
        compensatoryStrength: 'Refuerzo muscular de Core profundo isométrico (Planchas laterales, rotacionales suaves) para estabilizar la columna vertebral durante fuerzas de torsión asimétrica de la disciplina.'
      },
      'post-phv': {
        title: 'Fase Post-PHV (Maduración Biológica)',
        volume: 'Aumento progresivo del volumen técnico de gestos precisos repetidos bajo diferentes escenarios o climatologías recreativas directas.',
        intensity: 'Simular fatiga competitiva. Practicar técnicas de precisión con el ritmo cardíaco acelerado para aprender a mantener el pulso bajo presión real.',
        technical: 'Refinar el gesto automatizándolo por completo. Esto permite liberar atención cerebral para aplicarla en la táctica de juego inmediata.',
        recovery: 'Manejo del estrés mental derivado del fallo técnico. Estiramientos globales suaves del eje lumbosacro.',
        compensatoryStrength: 'Aumentar la fuerza estructural con pesas en los músculos que estabilizan la escápula y la pelvis, contrarrestando la asimetría del deporte.'
      }
    }
  },
  'estetico': {
    categoryId: 'estetico',
    categoryName: 'Deportes Estéticos y Complejos',
    description: 'Disciplinas que exigen elasticidad máxima, simetría estéticamente compleja, acrobacias y sincronía (ej. Gimnasia Rítmica, Gimnasia Artística, Patinaje Artístico, Danza).',
    stages: {
      'pre-phv': {
        title: 'Fase Pre-PHV (Crecimiento Estable)',
        volume: 'Estrictamente acotado en tiempo diario. Evitar la hiperesencialidad o especialización prematura abusiva común en estas disciplinas tan precoces.',
        intensity: 'Priorizar el ritmo, la elasticidad activa jugada, agilidad y asimilación alegre de piruetas sobre colchonetas anchas de caída libre de impacto.',
        technical: 'Aprender la correcta alineación cifótica fisiológica y el sostén activo seguro de la zona de la pelvis sin inducir hiperextensiones intensas lesivas.',
        recovery: 'Alternar días de entrenamiento técnico exigente con descanso recreativo total. Promover nutrición densa sana e hidración sin restricciones.',
        compensatoryStrength: 'Fuerza abdominal simétrica funcional corporal dinámica. Trabajar el tren inferior de forma paralela en cuádriceps y glúteos para blindar caídas de saltos.'
      },
      'phv': {
        title: 'Fase ALREDEDOR DEL PHV (El Estirón Activo)',
        volume: '¡Ajuste progresivo de la carga! El crecimiento del hueso provoca cambios temporales en movilidad y control corporal, perdiendo flexibilidad natural transitoria. No forzar estiramientos dolorosos que pueden aumentar molestias si se fuerzan en exceso.',
        intensity: 'Atenuar los saltos con caídas en superficies rígidas. Eliminar momentáneamente las sobrecargas axiales o caídas acrobáticas complejas a un solo pie.',
        technical: 'Adaptación coreográfica comprensiva. Al cambiar la altura del centro de gravedad rápido (el torso crece, las piernas cambian de palanca), el balance se altera severamente. Priorizar estabilidad y control por encima del lucimiento extremo.',
        recovery: 'Enfoque prioritario en elongaciones musculares pasivas muy suaves y relajadas sin dolor. Baños calientes lumbares para reducir la rigidez muscular profunda.',
        compensatoryStrength: 'Focalizar esfuerzos en estabilizadores profundos de cadera y lumbares. Fortalecimiento con poleas suaves o gomas de cuádriceps y tobillos para guiar giros.'
      },
      'post-phv': {
        title: 'Fase Post-PHV (Maduración Biológica)',
        volume: 'Incrementar adecuadamente el tiempo de ensayo de coreografías una vez consolidada la dureza ósea e hiperextensiones consolidadas en el plano adulto.',
        intensity: 'Incrementos tácticos competitivos, saltos y giros con rotación rápida acelerada e integración de movimientos de alta dificultad de caídas.',
        technical: 'Lograr el control fino estético usando la nueva fuerza muscular que asiste al control de los rangos articulares extraordinarios de manera activa.',
        recovery: 'Planificación de microciclos de descarga. Masajes de descarga muscular global profundos combinados con relajación fascial progresiva.',
        compensatoryStrength: 'Robustecimiento en gimnasio del pectoral, dorsal y cadera de modo coordinado. Mantener los ligamentos y tendones tensos mediante fuerza excéntrica compensadora constante.'
      }
    }
  },
  'combate': {
    categoryId: 'combate',
    categoryName: 'Deportes de Combate',
    description: 'Deportes de cuerpo a cuerpo basados en proyecciones, inmovilizaciones, agarres o golpeos deportivos (ej. Judo, Karate, Taekwondo, Boxeo federado, Lucha, Esgrima).',
    stages: {
      'pre-phv': {
        title: 'Fase Pre-PHV (Crecimiento Estable)',
        volume: 'Volumen moderado centrado en la asimilación de esquivas, balances de oposiciones suaves por parejas y duelos interactivos de fuerza lúdicos.',
        intensity: 'Moderada y espontánea. Queda estrictamente prohibido el golpeo repetitivo real en la cara o cabeza para evitar lesiones neuronales en crecimiento precoz.',
        technical: 'Dominio absoluto de la técnica para caer y rodar en el tatami (ej. Ukemis en Judo). Un niño o niña que aprenda a caer bien raramente se romperá huesos en juegos rutinarios.',
        recovery: 'Descansos amplios y frecuentes durante las sesiones dirigidas de colchoneta para reponer energías con juegos de flexibilidad.',
        compensatoryStrength: 'Tracciones lúdicas (juegos de arrastres, sogas, suspenderse ligeramente de barra o trepar espalderas) que fortalecen la faja escapular y los hombros.'
      },
      'phv': {
        title: 'Fase ALREDEDOR DEL PHV (El Estirón Activo)',
        volume: 'Regular y reducir levemente el volumen de sparrings dinámicos agresivos. Supervisión estricta de combates para impedir rivales de peso corporal muy dispar.',
        intensity: 'Moderada. Mitigar caídas bruscas accidentales que golpeen el hombro de modo violento, ya que están vulnerables sus cartílagos humerales.',
        technical: 'Reajustar el sentido del balanceo corporal, la distancia ofensiva efectiva y la finta adaptada a extremidades que crecen rápido. Re-enseñar el centro de gravedad defensivo que ahora se encuentra situado más alto.',
        recovery: 'Insistir en estiramientos suaves de la musculatura posterior (isquios, columna) y psoas ilíaco tensado tras forzar guardas o flexiones de combate continuas.',
        compensatoryStrength: 'Fortalecimiento de la musculatura del cuello mediante isometrías técnicas suaves libres y fortalecimiento de Core para amortiguar impactos de torsión rival.'
      },
      'post-phv': {
        title: 'Fase Post-PHV (Maduración Biológica)',
        volume: 'Aumento progresivo del volumen de sparrings real competitivo simulado por asaltos prolongados oficiales adaptados.',
        intensity: 'Exigencia anaeróbica intensa y explosiva específica utilizando fuerza real para luchas tácticas, contraatques veloces y derribos autorizados.',
        technical: 'Lograr la máxima eficacia biomecánica en el desequilibrio, palancas de agarre y precisión de golpeos aprovechando la nueva potencia física muscular.',
        recovery: 'Estiramientos en cadenas miofasciales, métodos de frío post-combate recreativo y aporte de proteínas y electrolitos inmediatos.',
        compensatoryStrength: 'Uso de rutinas de fuerza máxima-potencia combinada en gimnasio con pliometría, previniendo hernias discales o desgarros lumbares en combates reales.'
      }
    }
  },
  'raqueta': {
    categoryId: 'raqueta',
    categoryName: 'Deportes de Raqueta',
    description: 'Disciplinas asimétricas basadas en aceleraciones breves con raquetas o palas dirigidas a golpeos continuados (ej. Tenis, Pádel, Bádminton, Squash).',
    stages: {
      'pre-phv': {
        title: 'Fase Pre-PHV (Crecimiento Estable)',
        volume: 'Bajo en términos de repetición rígida isolateral de un mismo tiro. Evitar realizar carros infinitos de pelotas del mismo lado para no cansar al menor.',
        intensity: 'Cortos arranques de velocidad lúdicos en pista de cambios rítmicos divertidos y velocidad coordinativa óculo-manual recreada.',
        technical: 'Enseñar el correcto agarre y fluidez coordinada utilizando raquetas adaptadas de peso y longitud liviana a su capacidad infantil, impidiendo epicondilitis asimétricas tempranas por peso excesivo.',
        recovery: 'Garantizar hidratación abundante programada con ropa transpirable, especialmente en pistas descubiertas expuestas a calor directo continuo.',
        compensatoryStrength: '¡Súper prioritario el entrenamiento simétrico del lado no dominante! Lanzamientos o golpeos con la mano opuesta para guiar la simetría muscular y proteger el crecimiento lineal de su espalda.'
      },
      'phv': {
        title: 'Fase ALREDEDOR DEL PHV (El Estirón Activo)',
        volume: 'Controlar de forma estricta las horas semanales de partido oficial. Reducir saltos o zancadas extremas buscando pelotas forzadas para no castigar sus rodillas.',
        intensity: 'Confortable. Aliviar o frenar esfuerzos que incluyan aceleraciones bruscas si el codo o el hombro muestra quejas de sobrecarga de fuerza por el estirón.',
        technical: 'Re-ajustar desplazamientos cortos. Debido a los cambios veloces del largo de brazos, es normal que se sitúe muy lejos o excesivamente cerca de la pelota al golpear. Enseñar con amabilidad a recuperar la distancia a la bola.',
        recovery: 'Movilidad de cadera rigurosa posts-entrenos y estiramientos continuados del tendón rotuliano e isquios estresados tras desplazamientos con freno.',
        compensatoryStrength: 'Refuerzo muscular preventivo del tobillo y rodilla ante giros y deslizamientos en pista. Estrecho control del Core para contrarrestar esfuerzos asimétricos unilaterales repetidos.'
      },
      'post-phv': {
        title: 'Fase Post-PHV (Maduración Biológica)',
        volume: 'Entrenamiento competitivo pleno integrando secuencias reiteradas de saques explosivos, cambios de dirección intensivos and partidos reales.',
        intensity: 'Máxima intensidad a través de sprints específicos combinados con frenos bruscos y velocidad rotacional de golpeos.',
        technical: 'Perfeccionamiento técnico en situaciones de fatiga física. Optimizar la precisión de golpes angulados en esquemas reales tácticos competitivos.',
        recovery: 'Protocolos de ingesta isotónica inmediata en entrenamientos largos. Intervalos de descanso programados minuciosamente entre torneos.',
        compensatoryStrength: 'Plan sistemático de fuerza dinámica en gimnasio enfocado en el fortalecimiento del manguito de los rotadores del hombro hábil y equilibrio de musculatura posterior lumbar.'
      }
    }
  }
};

export interface PlanDeAccion {
  priorities: string[];
  precautions: string[];
  coachRecs: string[];
  familyRecs: string[];
  repeatDate: string;
}

export function getPlanDeAccion(growthPhase: 'pre-phv' | 'phv' | 'post-phv', measurementDateStr: string): PlanDeAccion {
  const baseDate = measurementDateStr ? new Date(measurementDateStr) : new Date();
  
  if (growthPhase === 'pre-phv') {
    const nextDate = new Date(baseDate);
    nextDate.setMonth(nextDate.getMonth() + 3); // 12 semanas (dentro del rango de 8-12 semanas)
    const formattedDate = nextDate.toISOString().split('T')[0];
    return {
      priorities: [
        "Variedad motriz divertida: Se sugiere priorizar juegos diversos para asimilar múltiples destrezas de forma lúdica y alegre.",
        "Técnica de movimiento básica: Es muy valioso dominar la postura de sentadilla con el propio peso y aterrizar con suavidad.",
        "Desarrollo coordinativo ágil: Se aconseja incentivar dinámicas de agilidad y velocidad de reacción corta sin acumular cansancio."
      ],
      precautions: [
        "Evitar especialización rígida: Se recomienda no limitar al deportista a una única función táctica o técnica repetitiva precoz.",
        "Cuidar cargas mecánicas acumuladas: Se sugiere descartar el uso de pesas pesadas o barras sobre los hombros.",
        "Gestionar volumen total: Conviene vigilar que el tiempo de práctica total hasta la próxima medición no resulte excesivo."
      ],
      coachRecs: [
        "Calentar con estímulo lúdico: Se aconseja emplear retos motrices y circuitos dinámicos antes del periodo de seguimiento.",
        "Rotar roles de juego: Es valioso alternar posiciones tácticas para favorecer la riqueza de opciones de movimiento.",
        "Foco en la asimilación del gesto: Resulta útil priorizar la calidad técnica por encima del marcador o presiones de victoria."
      ],
      familyRecs: [
        "Fomentar el juego autónomo: Se sugiere propiciar momentos libres en parques y patios para asimilar el control espacial.",
        "Equilibrar actividades físicas: Se aconseja organizar la agenda mensual impidiendo duplicar entrenamientos el mismo día.",
        "Nutrición variada de base: Es preferible ofrecer menús ricos en fibra y proteínas de alta calidad que cuiden su crecimiento."
      ],
      repeatDate: formattedDate
    };
  } else if (growthPhase === 'phv') {
    const nextDate = new Date(baseDate);
    nextDate.setMonth(nextDate.getMonth() + 2); // 8 semanas (dentro del rango de 6-8 semanas)
    const formattedDate = nextDate.toISOString().split('T')[0];
    return {
      priorities: [
        "Control de cargas y tronco: Es prioritario priorizar la estabilidad en el abdomen y cadera para asimilar el crecimiento.",
        "Movilidad y flexibilidad: Se aconseja realizar estiramientos muy suaves de pierna entera para aliviar la tirantez habitual.",
        "Resistencia sin impacto continuo: Resulta de gran ayuda enfocar los ejercicios en agua, bicicleta o elíptica rasa."
      ],
      precautions: [
        "Ajuste en saltos y rebotes: Se sugiere modular actividades muy repetitivas en suelos duros que castiguen articulaciones.",
        "Atención a dolores del crecimiento: Se aconseja adaptar la tarea o dar descanso ante molestias reiteradas en rodillas o talón.",
        "Controlar de forma atenta la agenda: Es de suma importancia limitar las competiciones consecutivas para proteger el sueño."
      ],
      coachRecs: [
        "Paciencia ante baches técnicos: Sugerimos comprender las pérdidas transitorias de coordinación propias del estirón rápido.",
        "Enseñar la frenada correcta: Es de gran utilidad repasar cómo decelerar, flexionando suavemente rodillas y cadera.",
        "Disminuir volumen provisionalmente: Se sugiere dedicar más espacio a ejercicios coordinativos y de control postural corto."
      ],
      familyRecs: [
        "Higiene de sueño profunda: Se aconseja propiciar un sueño diario de 9 a 10 horas seguidas para ayudar a la recuperación.",
        "Charlas cotidianas sobre fatiga: Conviene preguntar con naturalidad por cansancio extremo o pinchazos para actuar a tiempo.",
        "Apoyo afectivo constante: Se sugiere dar tranquilidad de que estos pequeños cambios en su coordinación son normales y pasajeros."
      ],
      repeatDate: formattedDate
    };
  } else {
    const nextDate = new Date(baseDate);
    nextDate.setMonth(nextDate.getMonth() + 3); // 12 semanas (dentro del rango de 8-12 semanas)
    const formattedDate = nextDate.toISOString().split('T')[0];
    return {
      priorities: [
        "Fuerza adaptada y estructurada: Se aconseja progresar gradualmente utilizando rutinas dinámicas estables supervisadas.",
        "Estabilidad activa y prevención: Ayuda ganar masa muscular simétrica que actúe como un escudo protector para los tendones.",
        "Resistencia orientada al deporte: Es preferible entrenar las cargas físicas recreando los esfuerzos reales de su disciplina."
      ],
      precautions: [
        "Vigilar la técnica con carga: Se recomienda supervisar con atención la postura en sentadillas y trabajos de empuje.",
        "Control de entrenamientos continuos: Se sugiere evitar series máximas consecutivas de sprints si se detecta letargo muscular.",
        "Evitar prisas hacia el modelo adulto: Conviene adecuar la progresión física sin quemar etapas formativas del deportista."
      ],
      coachRecs: [
        "Fuerza integrada al juego: Se sugiere compaginar el acondicionamiento muscular básico con las destrezas colectivas.",
        "Estabilizar técnica en fatiga: Resulta excelente plantear retos de precisión al deportista cuando aparece el cansancio.",
        "Especialización táctica madura: Es idóneo instruir con serenidad en la gestión física y los contactos reglados de la disciplina."
      ],
      familyRecs: [
        "Aporte regenerativo post-esfuerzo: Se aconseja ofrecer carbohidratos saludables e hidratación copiosa tras entrenar.",
        "Fomentar hábitos de autocuidado: Se sugiere animar al uso voluntario del rodillo de espuma y estiramientos autónomos.",
        "Garantizar desconexión lúdica: Es preferible propiciar ratos libres sin hablar de marcas ni de objetivos deportivos del club."
      ],
      repeatDate: formattedDate
    };
  }
}


