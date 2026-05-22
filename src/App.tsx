/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  ChevronRight, 
  ChevronDown,
  Calculator, 
  Info, 
  AlertTriangle, 
  TrendingUp, 
  User, 
  Calendar, 
  TrendingDown,
  Dumbbell,
  ArrowRight,
  BrainCircuit,
  MessageSquare,
  FileText,
  RefreshCcw,
  ShieldCheck,
  HelpCircle,
  Sparkles,
  ShieldAlert,
  Target,
  Clock,
  Zap,
  Heart,
  Shield,
  CheckCircle2,
  FileCheck,
  Moon
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  AreaChart,
  Area
} from 'recharts';

import { cn } from './lib/utils';
import LandingPage from './components/LandingPage';
import { 
  calculatePHV, 
  AthleteData, 
  PHVResults, 
  SPORT_RECOMMENDATIONS,
  calculateReliability,
  DETAILED_STAGE_RECOMMENDATIONS,
  calculateSpecializationRisk,
  SpecializationData,
  SpecializationResult,
  SPORT_CATEGORY_RECOMMENDATIONS,
  getPlanDeAccion,
  getPreciseStageLabel
} from './lib/phv-logic';

export const SPORT_CATEGORIES = [
  { id: 'resistencia', name: 'Resistencia', eg: 'Atletismo fondo, ciclismo, natación' },
  { id: 'fuerza-potencia', name: 'Fuerza / Potencia', eg: 'Halterofilia, sprints, saltos, lanzamientos' },
  { id: 'equipo', name: 'Deportes de Equipo', eg: 'Fútbol, baloncesto, balonmano, rugby, voley' },
  { id: 'tecnico-coordinativo', name: 'Técnico-Coordinativos', eg: 'Golf, tiro con arco, tenis de mesa' },
  { id: 'estetico', name: 'Estéticos y Complejos', eg: 'Gimnasia rítmica/artística, patinaje, danza' },
  { id: 'combate', name: 'Deportes de Combate', eg: 'Judo, karate, taekwondo, boxeo' },
  { id: 'raqueta', name: 'Deportes de Raqueta', eg: 'Tenis, pádel, bádminton, squash' }
];

export const autoDetectCategory = (sportName: string): string => {
  const s = sportName.toLowerCase().trim();
  if (!s) return 'equipo';
  
  if (
    s.includes('fútbol') || s.includes('futbol') || 
    s.includes('basket') || s.includes('baloncesto') || 
    s.includes('balonmano') || s.includes('rugby') || 
    s.includes('voleibol') || s.includes('voley') || 
    s.includes('hockey') || s.includes('béisbol') || 
    s.includes('beisbol') || s.includes('waterpolo')
  ) {
    return 'equipo';
  }
  if (
    s.includes('tenis') || s.includes('padel') || 
    s.includes('pádel') || s.includes('bádminton') || 
    s.includes('badminton') || s.includes('squash') || 
    s.includes('ping') || s.includes('raqueta') || 
    s.includes('mesa')
  ) {
    return 'raqueta';
  }
  if (
    s.includes('correr') || s.includes('running') || 
    s.includes('ciclismo') || s.includes('natación') || 
    s.includes('natacion') || s.includes('remo') || 
    s.includes('triatlón') || s.includes('triatlon') || 
    s.includes('maratón') || s.includes('fondo') || 
    s.includes('carrera') || s.includes('piragüismo') || 
    s.includes('canoa')
  ) {
    return 'resistencia';
  }
  if (
    s.includes('gimnasia') || s.includes('rítmica') || 
    s.includes('ritmica') || s.includes('artística') || 
    s.includes('artistica') || s.includes('patinaje') || 
    s.includes('danza') || s.includes('baile') || 
    s.includes('sincro') || s.includes('aeróbic') || 
    s.includes('ballet')
  ) {
    return 'estetico';
  }
  if (
    s.includes('judo') || s.includes('karate') || 
    s.includes('taekwondo') || s.includes('boxeo') || 
    s.includes('lucha') || s.includes('combate') || 
    s.includes('artes marciales') || s.includes('esgrima') || 
    s.includes('jiu') || s.includes('kickboxing') || 
    s.includes('kung') || s.includes('muay')
  ) {
    return 'combate';
  }
  if (
    s.includes('halterofilia') || s.includes('sprint') || 
    s.includes('fuerza') || s.includes('potencia') || 
    s.includes('crossfit') || s.includes('pesos') || 
    s.includes('salto') || s.includes('lanzamiento') || 
    s.includes('velocidad') || s.includes('disco') ||
    s.includes('peso') || s.includes('jabalina')
  ) {
    return 'fuerza-potencia';
  }
  if (
    s.includes('golf') || s.includes('tiro') || 
    s.includes('arco') || s.includes('escalada') || 
    s.includes('vela') || s.includes('ajedrez') || 
    s.includes('equitación') || s.includes('hípica')
  ) {
    return 'tecnico-coordinativo';
  }
  return 'equipo';
};

export interface HistoryRecord {
  id: string;
  measurementDate: string;
  weightKg: number;
  heightCm: number;
  sittingHeightCm: number;
  results: PHVResults;
  specData?: SpecializationData;
  lastUpdated: string;
}

export interface SavedAthlete {
  id: string;
  name: string;
  gender: 'male' | 'female';
  birthDate: string;
  measurementDate: string;
  weightKg: number;
  heightCm: number;
  sittingHeightCm: number;
  currentSport: string;
  currentSportCategory: string;
  results: PHVResults;
  specData?: SpecializationData;
  lastUpdated: string;
  history?: HistoryRecord[];
}

export const defaultSamples: SavedAthlete[] = [
  {
    id: 'sample-1',
    name: 'Andrés Mateo',
    gender: 'male',
    birthDate: '2015-02-12',
    measurementDate: '2026-05-20',
    weightKg: 36.5,
    heightCm: 141.2,
    sittingHeightCm: 71.5,
    currentSport: 'Taekwondo',
    currentSportCategory: 'combate',
    results: calculatePHV({
      gender: 'male',
      birthDate: '2015-02-12',
      measurementDate: '2026-05-20',
      weightKg: 36.5,
      heightCm: 141.2,
      sittingHeightCm: 71.5,
      currentSport: 'Taekwondo'
    }),
    lastUpdated: '2026-05-20 08:30',
    specData: {
      sportsCount: 3,
      weeklyTrainingHours: 5,
      monthsPerYearMainSport: 9,
      compitesRegularly: false,
      abandonedOtherSports: false,
      trainsMoreThanAge: false
    },
    history: [
      {
        id: 'sample-1-rec-1',
        measurementDate: '2025-05-20',
        weightKg: 32.1,
        heightCm: 135.4,
        sittingHeightCm: 69.2,
        results: calculatePHV({
          gender: 'male',
          birthDate: '2015-02-12',
          measurementDate: '2025-05-20',
          weightKg: 32.1,
          heightCm: 135.4,
          sittingHeightCm: 69.2,
          currentSport: 'Taekwondo'
        }),
        lastUpdated: '2025-05-20 10:15'
      },
      {
        id: 'sample-1-rec-2',
        measurementDate: '2025-11-20',
        weightKg: 34.3,
        heightCm: 138.1,
        sittingHeightCm: 70.4,
        results: calculatePHV({
          gender: 'male',
          birthDate: '2015-02-12',
          measurementDate: '2025-11-20',
          weightKg: 34.3,
          heightCm: 138.1,
          sittingHeightCm: 70.4,
          currentSport: 'Taekwondo'
        }),
        lastUpdated: '2025-11-20 11:30'
      },
      {
        id: 'sample-1-rec-3',
        measurementDate: '2026-05-20',
        weightKg: 36.5,
        heightCm: 141.2,
        sittingHeightCm: 71.5,
        results: calculatePHV({
          gender: 'male',
          birthDate: '2015-02-12',
          measurementDate: '2026-05-20',
          weightKg: 36.5,
          heightCm: 141.2,
          sittingHeightCm: 71.5,
          currentSport: 'Taekwondo'
        }),
        lastUpdated: '2026-05-20 08:30'
      }
    ]
  },
  {
    id: 'sample-2',
    name: 'Sofía Vega',
    gender: 'female',
    birthDate: '2013-09-18',
    measurementDate: '2026-05-20',
    weightKg: 46.2,
    heightCm: 156.4,
    sittingHeightCm: 81.0,
    currentSport: 'Gimnasia Rítmica',
    currentSportCategory: 'estetico',
    results: calculatePHV({
      gender: 'female',
      birthDate: '2013-09-18',
      measurementDate: '2026-05-20',
      weightKg: 46.2,
      heightCm: 156.4,
      sittingHeightCm: 81.0,
      currentSport: 'Gimnasia Rítmica'
    }),
    lastUpdated: '2026-05-20 09:12',
    specData: {
      sportsCount: 1,
      weeklyTrainingHours: 14,
      monthsPerYearMainSport: 11,
      compitesRegularly: true,
      abandonedOtherSports: true,
      trainsMoreThanAge: true
    },
    history: [
      {
        id: 'sample-2-rec-1',
        measurementDate: '2025-05-20',
        weightKg: 39.5,
        heightCm: 148.0,
        sittingHeightCm: 77.0,
        results: calculatePHV({
          gender: 'female',
          birthDate: '2013-09-18',
          measurementDate: '2025-05-20',
          weightKg: 39.5,
          heightCm: 148.0,
          sittingHeightCm: 77.0,
          currentSport: 'Gimnasia Rítmica'
        }),
        lastUpdated: '2025-05-20 09:45'
      },
      {
        id: 'sample-2-rec-2',
        measurementDate: '2025-11-20',
        weightKg: 43.0,
        heightCm: 152.5,
        sittingHeightCm: 79.2,
        results: calculatePHV({
          gender: 'female',
          birthDate: '2013-09-18',
          measurementDate: '2025-11-20',
          weightKg: 43.0,
          heightCm: 152.5,
          sittingHeightCm: 79.2,
          currentSport: 'Gimnasia Rítmica'
        }),
        lastUpdated: '2025-11-20 10:20'
      },
      {
        id: 'sample-2-rec-3',
        measurementDate: '2026-05-20',
        weightKg: 46.2,
        heightCm: 156.4,
        sittingHeightCm: 81.0,
        results: calculatePHV({
          gender: 'female',
          birthDate: '2013-09-18',
          measurementDate: '2026-05-20',
          weightKg: 46.2,
          heightCm: 156.4,
          sittingHeightCm: 81.0,
          currentSport: 'Gimnasia Rítmica'
        }),
        lastUpdated: '2026-05-20 09:12'
      }
    ]
  },
  {
    id: 'sample-3',
    name: 'Carlos Ortiz',
    gender: 'male',
    birthDate: '2011-01-05',
    measurementDate: '2026-05-20',
    weightKg: 58.0,
    heightCm: 172.5,
    sittingHeightCm: 89.2,
    currentSport: 'Fútbol',
    currentSportCategory: 'equipo',
    results: calculatePHV({
      gender: 'male',
      birthDate: '2011-01-05',
      measurementDate: '2026-05-20',
      weightKg: 58.0,
      heightCm: 172.5,
      sittingHeightCm: 89.2,
      currentSport: 'Fútbol'
    }),
    lastUpdated: '2026-05-20 07:45',
    specData: {
      sportsCount: 2,
      weeklyTrainingHours: 9,
      monthsPerYearMainSport: 10,
      compitesRegularly: true,
      abandonedOtherSports: false,
      trainsMoreThanAge: false
    },
    history: [
      {
        id: 'sample-3-rec-1',
        measurementDate: '2025-05-20',
        weightKg: 51.0,
        heightCm: 163.5,
        sittingHeightCm: 85.0,
        results: calculatePHV({
          gender: 'male',
          birthDate: '2011-01-05',
          measurementDate: '2025-05-20',
          weightKg: 51.0,
          heightCm: 163.5,
          sittingHeightCm: 85.0,
          currentSport: 'Fútbol'
        }),
        lastUpdated: '2025-05-20 08:30'
      },
      {
        id: 'sample-3-rec-2',
        measurementDate: '2025-11-20',
        weightKg: 54.8,
        heightCm: 168.0,
        sittingHeightCm: 87.5,
        results: calculatePHV({
          gender: 'male',
          birthDate: '2011-01-05',
          measurementDate: '2025-11-20',
          weightKg: 54.8,
          heightCm: 168.0,
          sittingHeightCm: 87.5,
          currentSport: 'Fútbol'
        }),
        lastUpdated: '2025-11-20 09:10'
      },
      {
        id: 'sample-3-rec-3',
        measurementDate: '2026-05-20',
        weightKg: 58.0,
        heightCm: 172.5,
        sittingHeightCm: 89.2,
        results: calculatePHV({
          gender: 'male',
          birthDate: '2011-01-05',
          measurementDate: '2026-05-20',
          weightKg: 58.0,
          heightCm: 172.5,
          sittingHeightCm: 89.2,
          currentSport: 'Fútbol'
        }),
        lastUpdated: '2026-05-20 07:45'
      }
    ]
  }
];

export interface InterpretationOptions {
  growthPhase: 'pre-phv' | 'phv' | 'post-phv';
  maturityOffset: number;
  gender: 'male' | 'female';
  sport?: string;
}

export const getInterpretiveMessage = (opt: InterpretationOptions): string => {
  const { growthPhase, maturityOffset, gender, sport } = opt;
  const genderTerm = gender === 'male' ? 'El deportista' : 'La deportista';
  const sportTerm = sport ? ` en la práctica de ${sport}` : '';

  // Check proximity to PHV, i.e., maturity offset is between -1.0 and +0.5
  if (growthPhase === 'phv' || (maturityOffset >= -1.0 && maturityOffset <= 0.5)) {
    return `${genderTerm} se aproxima o se encuentra atravesando el PHV (Peak Height Velocity). Conviene vigilar aumentos bruscos de carga y molestias musculotendinosas (como Osgood-Schlatter o tendinitis aquílea).`;
  }
  
  if (growthPhase === 'pre-phv') {
    return `${genderTerm} se encuentra en etapa Pre-PHV. Énfasis coordinativo y agilidad integral. Fase idónea para el aprendizaje técnico multilateral y velocidad de reacción, evitando sobrecarga axial.`;
  }
  
  // post-phv
  return `${genderTerm} se encuentra en etapa Post-PHV. Gran ventana de oportunidad para el entrenamiento sistemático de fuerza (autocargar, poleas y sobrecarga progresiva), volumen aeróbico y resiliencia ósea.`;
};

export const getStageSummary = (key: string) => {
  switch (key) {
    case 'pre-phv':
      return {
        title: 'Pre-PHV',
        label: 'Antes del estirón • Desarrollo motriz estable',
        interpretation: 'Etapa de óptima plasticidad para consolidar destrezas coordinativas y bases de movimiento.',
        trainingIdea: 'Priorizar variedad integral de juegos motrices y gestos básicos (bisagras, caídas).',
        precautionIdea: 'Evitar la especialización unilateral rígida y entrenamiento monótono de alta intensidad.',
        tagLine: 'Pre-PHV: etapa de desarrollo motriz estable. Conviene priorizar diversidad de movimientos y juego libre para enriquecer la coordinación sin forzar cargas asimétricas.'
      };
    case 'phv':
      return {
        title: 'Zona PHV',
        label: 'Durante el estirón • Fase de especial atención',
        interpretation: 'El cuerpo experimenta cambios acelerados en sus palancas y longitudes óseas.',
        trainingIdea: 'Priorizar el control de carga, equilibrio y estabilidad del tronco y la pelvis (Core).',
        precautionIdea: 'Vigilar estrechamente molestias de crecimiento y adaptar de inmediato la dosificación de la carga.',
        tagLine: 'Zona PHV: etapa de crecimiento acelerado y de especial atención. Conviene priorizar control de carga, equilibrio coordinativo y el seguimiento de molestias persistentes.'
      };
    case 'post-phv':
    default:
      return {
        title: 'Post-PHV',
        label: 'Tras el estirón • Consolidación y madurez',
        interpretation: 'Entorno hormonal óptimo para el desarrollo seguro de fuerza muscular y resistencia de rendimiento.',
        trainingIdea: 'Priorizar la ganancia de fuerza-potencia con técnica estricta y sobrecarga progresiva.',
        precautionIdea: 'Evitar fatiga muscular excesiva sin pausas de recuperación idóneas y vigilar molestias físicas.',
        tagLine: 'Post-PHV: etapa de consolidación física. Conviene priorizar el entrenamiento progresivo de fuerza-potencia, técnica de gimnasio y respuesta individual al entrenamiento.'
      };
  }
};

export const getWhatItMeans = (key: string) => {
  switch (key) {
    case 'pre-phv':
      return [
        { label: 'Qué suele pasar', text: 'Crecimiento óseo estable con una excelente ventana para adquirir habilidades de coordinación.' },
        { label: 'Qué conviene priorizar', text: 'Variedad de juegos motrices, atletismo, judo, natación y desarrollo polifacético general.' },
        { label: 'Qué conviene vigilar', text: 'Evitar la especialización de puestos en equipo y adaptar la carga para favorecer la técnica.' }
      ];
    case 'phv':
      return [
        { label: 'Qué suele pasar', text: 'Estirón rápido de extremidades provocando un desajuste transitorio en el control neuromuscular.' },
        { label: 'Qué conviene priorizar', text: 'Trabajo de estabilidad, core, movilidad diaria y re-aprendizaje de gestos técnicos.' },
        { label: 'Qué conviene vigilar', text: 'Molestias persistentes o sobrecarga muscular local en estructuras de rápido desarrollo.' }
      ];
    case 'post-phv':
    default:
      return [
        { label: 'Qué suele pasar', text: 'Consolidación del crecimiento óseo y madurez hormonal oportuna para el desarrollo físico muscular.' },
        { label: 'Qué conviene priorizar', text: 'Entrenamiento sistemático de la fuerza de empuje, potencia muscular y resistencia del deporte.' },
        { label: 'Qué conviene vigilar', text: 'Vigilar sobrecargas miofasciales y controlar la fatiga acumulada excesiva.' }
      ];
  }
};

export const formatDesc = (desc: string) => {
  if (!desc) return { main: '', sub: '' };
  const parts = desc.split('. ');
  const main = parts[0] + (parts[0].endsWith('.') ? '' : '.');
  const sub = parts.slice(1).join('. ');
  return { main, sub };
};

export default function App() {
  const [data, setData] = useState<AthleteData & { id?: string; name: string; currentSportCategory: string }>({
    id: undefined,
    name: '',
    gender: 'male',
    birthDate: '',
    measurementDate: format(new Date(), 'yyyy-MM-dd'),
    weightKg: 45,
    heightCm: 155,
    sittingHeightCm: 80,
    currentSport: '',
    currentSportCategory: 'equipo',
  });

  const [results, setResults] = useState<PHVResults | null>(null);
  const [isStageMeaningOpen, setIsStageMeaningOpen] = useState(false);
  const [isWhyMeasureOpen, setIsWhyMeasureOpen] = useState(false);
  const [selectedRecStage, setSelectedRecStage] = useState<'pre-phv' | 'phv' | 'post-phv' | null>(null);
  const [specData, setSpecData] = useState<SpecializationData>({
    sportsCount: 2,
    weeklyTrainingHours: 8,
    monthsPerYearMainSport: 8,
    compitesRegularly: true,
    abandonedOtherSports: false,
    trainsMoreThanAge: false,
  });
  const [report, setReport] = useState<string>("");
  const [showLanding, setShowLanding] = useState(true);
  const [showStructuredReport, setShowStructuredReport] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [activeHelp, setActiveHelp] = useState<'weight' | 'height' | 'sitting' | null>(null);

  // Estados para Navegación Interactiva por Pestañas (Vistas Individuales)
  const [isResponsibleUseOpen, setIsResponsibleUseOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('resultado');

  // Efecto para desplazar suavemente al inicio del bloque de resultados al cambiar de pestaña activa o al calcular.
  useEffect(() => {
    if (!results) return;
    const timer = setTimeout(() => {
      const container = document.getElementById('results-top-anchor');
      if (container) {
        const topOffset = 80;
        const rect = container.getBoundingClientRect();
        const offsetPosition = rect.top + window.pageYOffset - topOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 55);

    return () => clearTimeout(timer);
  }, [activeSection, results]);

  const scrollToSection = (sectionId: string) => {
    const rawKey = sectionId.replace('section-', '');
    setActiveSection(rawKey);
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handlePrint = () => {
    handlePrintReport();
  };

  // Estados para el Módulo Protocolo Interactivo de Medición (Paso a Paso)
  const [showProtocolWizard, setShowProtocolWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Checklist de Preparación (Paso 1)
  const [prepChecklist, setPrepChecklist] = useState({
    descalzo: false,
    ropaLigera: false,
    materialPreparado: false,
    fechaRegistrada: false,
    basculaEstable: false,
    tallimetroPreparado: false,
  });

  // Estatura Total (Paso 2)
  const [heightM1, setHeightM1] = useState('');
  const [heightM2, setHeightM2] = useState('');
  const [heightM3, setHeightM3] = useState('');

  // Estatura Sentado (Paso 4)
  const [sittingM1, setSittingM1] = useState('');
  const [sittingM2, setSittingM2] = useState('');
  const [sittingM3, setSittingM3] = useState('');

  // Peso Corporal (Paso 2)
  const [weightM1, setWeightM1] = useState('');
  const [weightM2, setWeightM2] = useState('');
  const [weightM3, setWeightM3] = useState('');

  // Fecha del Protocolo
  const [wizardDate, setWizardDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Cargar datos al iniciar el asistente
  const openProtocolWizardToStep = (step: number) => {
    setWizardStep(step as 1 | 2 | 3 | 4 | 5);
    setShowProtocolWizard(true);
    
    // Sincronizar con lo que ya haya en el formulario principal
    setHeightM1(data.heightCm ? data.heightCm.toString() : '');
    setHeightM2('');
    setHeightM3('');
    
    setSittingM1(data.sittingHeightCm ? data.sittingHeightCm.toString() : '');
    setSittingM2('');
    setSittingM3('');
    
    setWeightM1(data.weightKg ? data.weightKg.toString() : '');
    setWeightM2('');
    setWeightM3('');
    
    setWizardDate(data.measurementDate || format(new Date(), 'yyyy-MM-dd'));
    
    // Todos los puntos se inician desmarcados (en blanco) para que el usuario los clique individualmente según proceda
    setPrepChecklist({
      descalzo: false,
      ropaLigera: false,
      materialPreparado: false,
      fechaRegistrada: false,
      basculaEstable: false,
      tallimetroPreparado: false,
    });
  };

  // Cálculos reactivos de Estatura Total
  const heightSummary = useMemo(() => {
    const v1 = parseFloat(heightM1);
    const v2 = parseFloat(heightM2);
    const v3 = parseFloat(heightM3);

    if (isNaN(v1)) return { mean: 0, requireM3: false, diff: 0, valid: false };
    if (isNaN(v2)) {
      return { mean: v1, requireM3: false, diff: 0, valid: true, missingRepetition: true };
    }

    const diff = parseFloat(Math.abs(v1 - v2).toFixed(2));
    const requireM3 = diff > 0.5;

    if (requireM3) {
      if (isNaN(v3)) {
        return { mean: parseFloat(((v1 + v2) / 2).toFixed(2)), requireM3, diff, valid: false, missingM3: true };
      }
      const mean = parseFloat(((v1 + v2 + v3) / 3).toFixed(2));
      return { mean, requireM3, diff, valid: true };
    } else {
      const mean = parseFloat(((v1 + v2) / 2).toFixed(2));
      return { mean, requireM3, diff, valid: true };
    }
  }, [heightM1, heightM2, heightM3]);

  // Cálculos reactivos de Estatura Sentado
  const sittingSummary = useMemo(() => {
    const v1 = parseFloat(sittingM1);
    const v2 = parseFloat(sittingM2);
    const v3 = parseFloat(sittingM3);

    if (isNaN(v1)) return { mean: 0, requireM3: false, diff: 0, valid: false };
    if (isNaN(v2)) {
      return { mean: v1, requireM3: false, diff: 0, valid: true, missingRepetition: true };
    }

    const diff = parseFloat(Math.abs(v1 - v2).toFixed(2));
    const requireM3 = diff > 0.5;

    if (requireM3) {
      if (isNaN(v3)) {
        return { mean: parseFloat(((v1 + v2) / 2).toFixed(2)), requireM3, diff, valid: false, missingM3: true };
      }
      const mean = parseFloat(((v1 + v2 + v3) / 3).toFixed(2));
      return { mean, requireM3, diff, valid: true };
    } else {
      const mean = parseFloat(((v1 + v2) / 2).toFixed(2));
      return { mean, requireM3, diff, valid: true };
    }
  }, [sittingM1, sittingM2, sittingM3]);

  // Cálculos reactivos de Peso Corporal
  const weightSummary = useMemo(() => {
    const v1 = parseFloat(weightM1);
    const v2 = parseFloat(weightM2);
    const v3 = parseFloat(weightM3);

    if (isNaN(v1)) return { val: 0, requireM3: false, diff: 0, valid: false };
    
    if (isNaN(v2)) {
      return { val: v1, requireM3: false, diff: 0, valid: false, missingRepetition: true };
    }

    const diff = parseFloat(Math.abs(v1 - v2).toFixed(2));
    const requireM3 = diff > 0.5;

    if (requireM3) {
      if (isNaN(v3)) {
        return { val: parseFloat(((v1 + v2) / 2).toFixed(2)), requireM3, diff, valid: false, missingM3: true };
      }
      const val = parseFloat(((v1 + v2 + v3) / 3).toFixed(2));
      return { val, requireM3, diff, valid: true };
    } else {
      const val = parseFloat(((v1 + v2) / 2).toFixed(2));
      return { val, requireM3, diff, valid: true };
    }
  }, [weightM1, weightM2, weightM3]);

  // Semáforo de Calidad
  const qualityStatus = useMemo(() => {
    const hMean = heightSummary.mean;
    const sMean = sittingSummary.mean;
    const wVal = weightSummary.val;

    if (!hMean || !sMean || !wVal) {
      return {
        level: 'rojo' as const,
        label: 'Datos Incompletos',
        color: 'text-rose-600 bg-rose-50 border-rose-200',
        badge: 'bg-rose-500 text-white',
        desc: 'Faltan completar campos obligatorios de medición para poder validar la sesión.'
      };
    }

    if (sMean >= hMean) {
      return {
        level: 'rojo' as const,
        label: 'Incoherencia Anatómica',
        color: 'text-rose-600 bg-rose-50 border-rose-300',
        badge: 'bg-rose-600 text-white animate-pulse',
        desc: '¡Error de medición! El torso (estatura sentado) no puede medir más o igual que la estatura de pie total.'
      };
    }

    if (
      heightSummary.missingM3 || 
      sittingSummary.missingM3 || 
      weightSummary.missingM3 ||
      heightSummary.missingRepetition || 
      sittingSummary.missingRepetition ||
      weightSummary.missingRepetition
    ) {
      return {
        level: 'amarillo' as const,
        label: 'Calidad Aceptable (Falta Repetición/M3)',
        color: 'text-amber-600 bg-amber-50 border-amber-200',
        badge: 'bg-amber-500 text-white',
        desc: 'Falta alguna repetición de control, o la desviación supera 0.5 cm/kg y se requiere la tercera muestra para máxima precisión.'
      };
    }

    return {
      level: 'verde' as const,
      label: 'Calidad Excelente (Doble Registro)',
      color: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20',
      badge: 'bg-emerald-600 text-white',
      desc: 'Todas las pruebas han sido replicadas bajo el protocolo ISAK con desviaciones menores a 0.5 cm o kg. Alta fidelidad del Peak Height Velocity.'
    };
  }, [heightSummary, sittingSummary, weightSummary]);

  const [role, setRole] = useState<'trainer' | 'familiar' | 'teacher'>('trainer');
  const [activeTab, setActiveTab] = useState<'calculator' | 'database'>('calculator');
  const [savedAthletes, setSavedAthletes] = useState<SavedAthlete[]>(() => {
    try {
      const stored = localStorage.getItem('atemposport_athletes') || localStorage.getItem('biosport_athletes');
      if (stored) {
        return JSON.parse(stored);
      } else {
        localStorage.setItem('atemposport_athletes', JSON.stringify(defaultSamples));
        return defaultSamples;
      }
    } catch {
      return defaultSamples;
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | 'pre-phv' | 'phv' | 'post-phv'>('all');
  const [selectedAthleteForEvolution, setSelectedAthleteForEvolution] = useState<SavedAthlete | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setData(prev => {
      const nextState = {
        ...prev,
        [name]: (name === 'gender' || name === 'name' || name === 'currentSport' || name === 'currentSportCategory' || name.includes('Date')) ? value : parseFloat(value)
      };
      if (name === 'currentSport') {
        nextState.currentSportCategory = autoDetectCategory(value);
      }
      return nextState;
    });
  };

  const HELP_CONTENT = {
    weight: {
      title: "Masa Corporal (Peso)",
      img: "/src/assets/images/weight_guide_1779271816482.png",
      meaning: "Masa absoluta acumulada (músculo, hueso, agua y grasa). Parámetro indispensable para el control biológico, hidratación y balance energético del deportista en formación.",
      howToMeasure: [
        "<b>Báscula médica:</b> Instrumento calibrado sobre superficie plana, rígida y nivelada.",
        "<b>Ropa mínima:</b> Deportista descalzo, vistiendo únicamente pantalón corto de entrenamiento.",
        "<b>Bipedestación:</b> Parado inmóvil en el centro de la báscula, erguido y con mirada al frente."
      ],
      frequentErrors: [
        "Pesaje con calzado de running, sudaderas de abrigo o teléfonos en los bolsillos (+1.5 kg).",
        "Efectuar el registro sobre alfombras, césped o bases inestables que falsean los sensores.",
        "Medición inmediata tras ingesta de líquidos abundantes o post-entreno con deshidratación aguda."
      ],
      phvInfluence: "Establece la relación masa-estatura. Clave para evaluar el pico de masa muscular, que alcanza su velocidad máxima inmediatamente tras superar el estirón longitudinal, guiando la programación de fuerza."
    },
    height: {
      title: "Estatura Total (Estatura)",
      img: "/src/assets/images/height_guide_1779271833380.png",
      meaning: "Cota vertical máxima entre la base de sustentación y el vértex craneal. Integra longitudinalmente miembros inferiores, columna y cráneo para evaluar crecimiento óseo global.",
      howToMeasure: [
        "<b>Alineación tridimensional:</b> Talones juntos, glúteos y escápulas pegados rectos al tallímetro.",
        "<b>Plano de Frankfurt:</b> Trago auditivo alineado con el reborde óseo ocular inferior horizontal.",
        "<b>Compresión activa:</b> Inspiración profunda retenida con suave tracción manual en los procesos mastoides."
      ],
      frequentErrors: [
        "Desviación del plano horizontal (barbilla muy elevada o caída altera la altura real en ±1.5 cm).",
        "Elevación refleja de talones del suelo o micro-flexión inconsciente en las articulaciones de rodilla.",
        "Ignorar peinados densos, trenzas o coletas que impiden al cursor metálico contactar el vértex."
      ],
      phvInfluence: "Variable predictora primaria en la fórmula de estimación de Mirwald. Su velocidad de crecimiento es el pilar biométrico para determinar de forma retrospectiva y prospectiva el PHV."
    },
    sitting: {
      title: "Estatura Sentado (Torso)",
      img: "/src/assets/images/sitting_height_guide_1779271852493.png",
      meaning: "Longitud vertical del bloque pelvis-tronco-cuello-cabeza. Calculado para deducir de forma lineal la longitud de las extremidades inferiores del deportista.",
      howToMeasure: [
        "<b>Contacto firme:</b> Sacro y escápulas alineados verticalmente contra la escala del tallímetro.",
        "<b>Ángulo femoral:</b> Rodillas flectadas a 90° con los muslos horizontales sobre cajón rígido estándar.",
        "<b>Fijación e inhalación:</b> Estabilizar plano de Frankfurt ordinario e inhalar hondo bajo tracción mastoidea."
      ],
      frequentErrors: [
        "Separar o deslizar la región lumbar del respaldo por fatiga o fatiga postural del atleta.",
        "Uso de bancos acolchados o deformables que absorben la compresión reduciendo la medida real.",
        "No restar de manera exacta la altura física calibradora del banco antropométrico de apoyo."
      ],
      phvInfluence: "Permite separar la maduración del tronco frente a la de piernas. Las piernas crecen antes que el torso (secuencia distal-proximal), siendo este desfase crucial para predecir el estirón."
    }
  };

  const handleApplyProtocolData = () => {
    setData(prev => {
      const nextState = {
        ...prev,
        heightCm: heightSummary.mean,
        sittingHeightCm: sittingSummary.mean,
        weightKg: weightSummary.val,
        measurementDate: wizardDate
      };
      
      // Auto calcular si las fechas de nacimiento y medición están listas
      if (prev.birthDate && wizardDate) {
        const res = calculatePHV(nextState);
        setResults(res);
        setSelectedRecStage(res.growthPhase);
        setReport("");
      }
      return nextState;
    });
    setShowProtocolWizard(false);
  };

  const handleCalculate = () => {
    if (!data.birthDate || !data.measurementDate) {
      alert("Por favor, completa todas las fechas.");
      return;
    }
    const res = calculatePHV(data);
    setResults(res);
    setSelectedRecStage(res.growthPhase);
    setReport("");
  };

  const handleSaveAthlete = () => {
    if (!data.name || data.name.trim() === '') {
      alert("Por favor, introduce un nombre para el deportista antes de guardar.");
      return;
    }
    if (!data.birthDate || !data.measurementDate) {
      alert("Por favor, completa las fechas de nacimiento y medición antes de guardar.");
      return;
    }

    const computedResults = results || calculatePHV(data);
    const athleteId = data.id || `ath-${Date.now()}`;

    const newRecord: HistoryRecord = {
      id: `rec-${Date.now()}`,
      measurementDate: data.measurementDate,
      weightKg: data.weightKg,
      heightCm: data.heightCm,
      sittingHeightCm: data.sittingHeightCm,
      results: computedResults,
      specData: specData,
      lastUpdated: format(new Date(), 'yyyy-MM-dd HH:mm'),
    };

    setSavedAthletes(prev => {
      const idx = prev.findIndex(a => a.id === athleteId || (a.name.toLowerCase() === data.name.trim().toLowerCase() && a.birthDate === data.birthDate && a.id !== 'sample-1' && a.id !== 'sample-2' && a.id !== 'sample-3'));
      let updated;
      if (idx >= 0) {
        updated = [...prev];
        const existingAthlete = updated[idx];
        const currentHistory = existingAthlete.history || [
          {
            id: `rec-initial-${existingAthlete.id}`,
            measurementDate: existingAthlete.measurementDate,
            weightKg: existingAthlete.weightKg,
            heightCm: existingAthlete.heightCm,
            sittingHeightCm: existingAthlete.sittingHeightCm,
            results: existingAthlete.results,
            specData: existingAthlete.specData,
            lastUpdated: existingAthlete.lastUpdated
          }
        ];

        // Replace or append log based on date
        const existingRecIdx = currentHistory.findIndex(r => r.measurementDate === newRecord.measurementDate);
        let updatedHistory = [...currentHistory];
        if (existingRecIdx >= 0) {
          updatedHistory[existingRecIdx] = { ...updatedHistory[existingRecIdx], ...newRecord };
        } else {
          updatedHistory.push(newRecord);
        }

        // Sort chronologically
        updatedHistory.sort((a, b) => new Date(a.measurementDate).getTime() - new Date(b.measurementDate).getTime());

        // Update the athlete with the latest record traits
        const latestRecord = updatedHistory[updatedHistory.length - 1];

        updated[idx] = {
          ...existingAthlete,
          name: data.name.trim(),
          gender: data.gender,
          birthDate: data.birthDate,
          currentSport: data.currentSport || 'Ninguno',
          currentSportCategory: data.currentSportCategory || 'equipo',
          measurementDate: latestRecord.measurementDate,
          weightKg: latestRecord.weightKg,
          heightCm: latestRecord.heightCm,
          sittingHeightCm: latestRecord.sittingHeightCm,
          results: latestRecord.results,
          specData: latestRecord.specData,
          lastUpdated: latestRecord.lastUpdated,
          history: updatedHistory
        };
      } else {
        const newAthlete: SavedAthlete = {
          id: athleteId,
          name: data.name.trim(),
          gender: data.gender,
          birthDate: data.birthDate,
          measurementDate: data.measurementDate,
          weightKg: data.weightKg,
          heightCm: data.heightCm,
          sittingHeightCm: data.sittingHeightCm,
          currentSport: data.currentSport || 'Ninguno',
          currentSportCategory: data.currentSportCategory || 'equipo',
          results: computedResults,
          specData: specData,
          lastUpdated: format(new Date(), 'yyyy-MM-dd HH:mm'),
          history: [newRecord]
        };
        updated = [...prev, newAthlete];
      }
      localStorage.setItem('atemposport_athletes', JSON.stringify(updated));
      return updated;
    });

    // Make sure results are kept shown
    if (!results) {
       setResults(computedResults);
    }
    // Set form's ID to keep editing the same athlete
    setData(prev => ({ ...prev, id: athleteId }));

    alert(`¡Deportista "${data.name.trim()}" guardado exitosamente en el historial!`);
  };

  const handleLoadAthlete = (athlete: SavedAthlete) => {
    setData({
      id: athlete.id,
      name: athlete.name,
      gender: athlete.gender,
      birthDate: athlete.birthDate,
      measurementDate: athlete.measurementDate,
      weightKg: athlete.weightKg,
      heightCm: athlete.heightCm,
      sittingHeightCm: athlete.sittingHeightCm,
      currentSport: athlete.currentSport,
      currentSportCategory: athlete.currentSportCategory || autoDetectCategory(athlete.currentSport),
    });
    setResults(athlete.results);
    setSelectedRecStage(athlete.results.growthPhase);
    if (athlete.specData) {
      setSpecData(athlete.specData);
    }
    setReport("");
    setActiveTab('calculator');
  };

  const handleDeleteAthlete = (id: string, name: string) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar a "${name}" del historial?`)) {
      setSavedAthletes(prev => {
        const updated = prev.filter(a => a.id !== id);
        localStorage.setItem('atemposport_athletes', JSON.stringify(updated));
        return updated;
      });
      // If of loaded athlete, clear the loaded state's id
      if (data.id === id) {
        setData(prev => ({ ...prev, id: undefined }));
      }
    }
  };

  const filteredAthletes = useMemo(() => {
    return savedAthletes.filter(athlete => {
      const matchQuery = athlete.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          athlete.currentSport.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStage = stageFilter === 'all' || athlete.results.growthPhase === stageFilter;
      return matchQuery && matchStage;
    });
  }, [savedAthletes, searchQuery, stageFilter]);

  const [chartMetric, setChartMetric] = useState<'height' | 'weight' | 'offset'>('height');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddDate, setQuickAddDate] = useState('');
  const [quickAddWeight, setQuickAddWeight] = useState(45);
  const [quickAddHeight, setQuickAddHeight] = useState(155);
  const [quickAddSitting, setQuickAddSitting] = useState(80);

  const openEvolutionModal = (athlete: SavedAthlete) => {
    setSelectedAthleteForEvolution(athlete);
    setChartMetric('height');
    setShowQuickAdd(false);
    setQuickAddDate(format(new Date(), 'yyyy-MM-dd'));
    setQuickAddWeight(athlete.weightKg);
    setQuickAddHeight(athlete.heightCm);
    setQuickAddSitting(athlete.sittingHeightCm);
  };

  const handleQuickAddRecord = () => {
    if (!selectedAthleteForEvolution) return;

    const computedRes = calculatePHV({
      gender: selectedAthleteForEvolution.gender,
      birthDate: selectedAthleteForEvolution.birthDate,
      measurementDate: quickAddDate,
      weightKg: quickAddWeight,
      heightCm: quickAddHeight,
      sittingHeightCm: quickAddSitting,
      currentSport: selectedAthleteForEvolution.currentSport
    });

    const newRec: HistoryRecord = {
      id: `rec-${Date.now()}`,
      measurementDate: quickAddDate,
      weightKg: quickAddWeight,
      heightCm: quickAddHeight,
      sittingHeightCm: quickAddSitting,
      results: computedRes,
      specData: selectedAthleteForEvolution.specData,
      lastUpdated: format(new Date(), 'yyyy-MM-dd HH:mm')
    };

    const oldHistory = selectedAthleteForEvolution.history || [
      {
        id: `rec-initial-${selectedAthleteForEvolution.id}`,
        measurementDate: selectedAthleteForEvolution.measurementDate,
        weightKg: selectedAthleteForEvolution.weightKg,
        heightCm: selectedAthleteForEvolution.heightCm,
        sittingHeightCm: selectedAthleteForEvolution.sittingHeightCm,
        results: selectedAthleteForEvolution.results,
        specData: selectedAthleteForEvolution.specData,
        lastUpdated: selectedAthleteForEvolution.lastUpdated
      }
    ];

    // Remove duplicates with same date
    let updatedHistory = oldHistory.filter(r => r.measurementDate !== quickAddDate);
    updatedHistory.push(newRec);
    updatedHistory.sort((a, b) => new Date(a.measurementDate).getTime() - new Date(b.measurementDate).getTime());

    const latestRecord = updatedHistory[updatedHistory.length - 1];
    const updatedAthlete: SavedAthlete = {
      ...selectedAthleteForEvolution,
      measurementDate: latestRecord.measurementDate,
      weightKg: latestRecord.weightKg,
      heightCm: latestRecord.heightCm,
      sittingHeightCm: latestRecord.sittingHeightCm,
      results: latestRecord.results,
      specData: latestRecord.specData,
      lastUpdated: latestRecord.lastUpdated,
      history: updatedHistory
    };

    setSelectedAthleteForEvolution(updatedAthlete);
    setSavedAthletes(prev => {
      const next = prev.map(a => a.id === updatedAthlete.id ? updatedAthlete : a);
      localStorage.setItem('atemposport_athletes', JSON.stringify(next));
      return next;
    });

    // Reset Form Toggle
    setShowQuickAdd(false);
    alert("¡Nueva medición añadida y recalculada satisfactoriamente!");
  };

  const handleDeleteHistoryRecord = (recordId: string) => {
    if (!selectedAthleteForEvolution) return;
    const h = selectedAthleteForEvolution.history || [];
    if (h.length <= 1) {
      alert("No se puede eliminar la única medición del atleta. Si quieres eliminar al atleta completo, hazlo desde la lista principal.");
      return;
    }
    const confirmDelete = window.confirm("¿Seguro que deseas eliminar esta medición del historial?");
    if (!confirmDelete) return;

    const updatedHistory = h.filter(r => r.id !== recordId);
    updatedHistory.sort((a, b) => new Date(a.measurementDate).getTime() - new Date(b.measurementDate).getTime());
    const latestRecord = updatedHistory[updatedHistory.length - 1];

    const updatedAthlete: SavedAthlete = {
      ...selectedAthleteForEvolution,
      measurementDate: latestRecord.measurementDate,
      weightKg: latestRecord.weightKg,
      heightCm: latestRecord.heightCm,
      sittingHeightCm: latestRecord.sittingHeightCm,
      results: latestRecord.results,
      specData: latestRecord.specData,
      lastUpdated: latestRecord.lastUpdated,
      history: updatedHistory
    };

    setSelectedAthleteForEvolution(updatedAthlete);
    setSavedAthletes(prev => {
      const next = prev.map(a => a.id === updatedAthlete.id ? updatedAthlete : a);
      localStorage.setItem('atemposport_athletes', JSON.stringify(next));
      return next;
    });
  };

  const downloadHTMLReport = () => {
    const reportElement = document.getElementById("printable-report");
    if (!reportElement) return;

    // Build standalone HTML with beautiful styled card
    const htmlContent = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Atempo Sport - ${data.name || 'Deportista'}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;850;900&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #f8fafc;
      color: #1e293b;
      padding: 2.5rem;
    }
    @media print {
      body {
        background-color: white;
        padding: 0;
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body class="bg-slate-50 min-h-screen">
  <div class="max-w-4xl mx-auto bg-white rounded-3xl p-8 md:p-12 shadow-md border border-slate-150 relative">
    <div class="no-print mb-8 flex justify-end gap-3">
      <button onclick="window.print()" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all">
        🖨 Imprimir / PDF
      </button>
    </div>
    
    ${reportElement.innerHTML}
  </div>
  <div class="text-center text-[11px] text-slate-400 font-bold uppercase mt-8 tracking-widest no-print">
    Atempo Sport — Orientación madurativa para deporte base
  </div>
</body>
</html>
    `;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `atemposport_${(data.name || 'atleta').replace(/\s+/g, '_').toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadMarkdownReport = () => {
    if (!results) return;
    
    const phaseTitle = results.maturityOffset >= -1.0 && results.maturityOffset <= 1.0 
                       ? 'Zona PHV / alrededor del pico de crecimiento' 
                       : results.growthPhase === 'pre-phv' ? 'Antes del pico' : 'Superado el pico';
                       
    const phaseBadge = getPreciseStageLabel(results.maturityOffset);

    let decisionText = "";
    if (results.growthPhase === 'pre-phv') {
      decisionText = "El deportista se encuentra antes del pico de crecimiento. Conviene priorizar variedad motriz, técnica básica, coordinación y disfrute.";
    } else if (results.growthPhase === 'phv') {
      decisionText = "El deportista se encuentra cerca del pico de crecimiento. Conviene controlar la carga, reforzar coordinación y vigilar molestias persistentes.";
    } else {
      decisionText = "El deportista ya ha superado el pico de crecimiento. Se puede progresar gradualmente hacia mayor fuerza, potencia y especificidad.";
    }

    const actionPlanBlocks = {
      'pre-phv': {
        priorities: [
          "Fomentar la variedad de movimientos y disciplinas deportivas para expandir la riqueza motriz.",
          "Desarrollar las habilidades motrices básicas (correr, lanzar, saltar, girar) mediante el juego.",
          "Consolidar patrones biomecánicos correctos con el propio peso corporal."
        ],
        adjustments: [
          "Carga: Volumen moderado estructurado a base de sesiones lúdicas cortas.",
          "Técnica: Priorizar la simetría corporal activa y la calidad en la ejecución de los gestos.",
          "Recuperación: Asegurar descansos frecuentes y mantener alta motivación e interés."
        ],
        avoid: [
          "Sesiones de entrenamiento monótonas y repetitivas de una sola destreza técnica.",
          "Especialización temprana en un único puesto táctico o función cerrada.",
          "Carga unilateral continuada sin ejercicios alternos de compensación."
        ],
        warnings: [
          "Cansancio excesivo o desinterés recurrente por acudir a las sesiones de entrenamiento.",
          "Molestias persistentes en rodilla, talón o espalda tras realizar práctica física física.",
          "Falta de disfrute, aburrimiento prolongado o sensación de presión competitiva excesiva."
        ],
        revisit: "8-12 semanas"
      },
      'phv': {
        priorities: [
          "Adaptar el entrenamiento al crecimiento rápido del esqueleto corporal.",
          "Reforzar la estabilidad del núcleo (Core) y el control de la postura.",
          "Re-mecanizar el equilibrio dinámico y la agilidad ante el cambio de proporciones físicas."
        ],
        adjustments: [
          "Carga: Reducir la acumulación de impactos verticales repetidos sobre superficies rígidas.",
          "Técnica: Centrarse en la técnica de amortiguación de saltos y apoyos de frenadas controladas.",
          "Recuperación: Incrementar los tiempos de descanso reparador y estiramientos suaves diarios."
        ],
        avoid: [
          "Sobrecargas de flexión o torsión forzada del tronco con resistencias adicionales.",
          "Competición consecutiva intensa o sobrecarga física sin días intermedios de descanso.",
          "Ejercicios pliométricos de gran intensidad en momentos de cansancio."
        ],
        warnings: [
          "Molestias persistentes en rodilla, talón o espalda durante o después de la ejercitación.",
          "Disminución marcada en la precisión coordinativa habitual del deportista.",
          "Fatiga sostenida o alteración en el patrón regular del descanso nocturno."
        ],
        revisit: "6-8 semanas"
      },
      'post-phv': {
        priorities: [
          "Progresar gradualmente en el entrenamiento de fuerza y masa muscular de soporte.",
          "Incrementar la potencia, velocidad de transferencia y rigidez tendinosa muscular.",
          "Iniciar la especialización táctica y física de forma estructurada y moderada."
        ],
        adjustments: [
          "Carga: Incrementar de forma lineal la resistencia externa con orientación progresiva.",
          "Técnica: Refinar los gestos deportivos específicos y la eficacia bajo fatiga moderada u obstáculos.",
          "Recuperación: Asegurar pautas correctas de reposición energética e hidratación post-sesión."
        ],
        avoid: [
          "Incrementos bruscos de volumen de cargas externas sin la supervisión apropiada.",
          "Ejercicios de potencia máxima sin previo calentamiento exhaustivo.",
          "Sprints repetidos con fatiga extrema si la técnica de carrera se descompone."
        ],
        warnings: [
          "Molestias persistentes en rodilla, talón o espalda al levantar resistencias o esprintar.",
          "Rigidez extrema o molestia muscular localizada que no remite tras 48 horas de reposo.",
          "Pérdida de motivación o alteración en los niveles generales de energía vital diaria."
        ],
        revisit: "8-12 semanas"
      }
    };

    const currentActionPlan = actionPlanBlocks[results.growthPhase];

    const trainingBlocksData = {
      'pre-phv': [
        { name: "Técnica", priority: "Alta", rec: "Priorizar la variedad de destrezas coordinativas y el aprendizaje de múltiples gestos técnicos mediante dinámicas variadas.", pre: "Vigilar la simetría unilateral del movimiento y evitar la especialización prematura en un único gesto repetitivo." },
        { name: "Fuerza", priority: "Media", rec: "Estimular la fuerza general usando el propio peso corporal en retos lúdicos, gateos, empujes y trepas divertidas.", pre: "Reducir si aparecen molestias y evitar el uso de cargas adicionales de compresión en la columna." },
        { name: "Coordinación", priority: "Alta", rec: "Desarrollar la agilidad general, velocidad de reacción corta y control del espacio en situaciones lúdicas de juego directo.", pre: "Adaptar la dificultad al nivel de cada deportista y vigilar que no aparezca fatiga mental acumulada." },
        { name: "Movilidad", priority: "Media", rec: "Mantener rangos óptimos de movimiento mediante estiramientos dinámicos amplios y dinámicas de flexibilidad activas.", pre: "Evitar posturas forzadas dolorosas; consultar con un profesional cualificado si se mantienen molestias de espalda o articulaciones." },
        { name: "Resistencia", priority: "Baja", rec: "Adaptar el trabajo aeróbico mediante juegos de persecución y relevos divertidos de corta duración.", pre: "Vigilar la correcta hidratación y espaciar los esfuerzos con amplios descansos intermedios." },
        { name: "Recuperación", priority: "Alta", rec: "Garantizar un descanso nocturno adecuado de 9 a 10 horas y una nutrición equilibrada de base para el desarrollo.", pre: "Asegurar la desconexión deportiva de los jóvenes; priorizar el disfrute lúdico frente a las exigencias competitivas." }
      ],
      'phv': [
        { name: "Técnica", priority: "Media", rec: "Adaptar los movimientos a los cambios del crecimiento veloz de las extremidades y re-aprender el control postural corporal.", pre: "Tener paciencia ante mermas provisionales de coordinación y vigilar la amortiguación suave en apoyos de frenada." },
        { name: "Fuerza", priority: "Media", rec: "Reforzar la fuerza del núcleo corporal (Core) y la estabilidad de rodillas y cadera de forma estática.", pre: "Reducir si aparecen molestias y abstenerse de realizar saltos muy reiterados de gran impacto." },
        { name: "Coordinación", priority: "Alta", rec: "Priorizar ejercicios propioceptivos sobre un solo apoyo, el equilibrio dinámico y la estabilización corporal profunda.", pre: "Evitar giros bruscos forzados o virajes repentinos si la estabilidad es inestable." },
        { name: "Movilidad", priority: "Alta", rec: "Dedicar tiempo diario a estiramientos muy suaves de la musculatura posterior para mitigar la rigidez muscular natural.", pre: "No forzar el estiramiento ante molestias persistentes en rodilla, talón o espalda; reposar y ver la evolución." },
        { name: "Resistencia", priority: "Media", rec: "Progresar gradualmente en resistencia básica empleando ejercicios sin impacto continuado como ciclismo suave o piscina libre.", pre: "Vigilar el cansancio general y disminuir el volumen total de carrera continuada en superficies duras." },
        { name: "Recuperación", priority: "Alta", rec: "Fomentar de forma prioritaria el descanso nocturno óptimo e identificar a tiempo cualquier tipo de dolor mecánico.", pre: "En caso de molestias persistentes en rodilla, talón o espalda, consultar con un profesional cualificado si se mantienen." }
      ],
      'post-phv': [
        { name: "Técnica", priority: "Alta", rec: "Perfeccionar los gestos específicos de cada deporte bajo condiciones variadas e incluso de fatiga física moderada.", pre: "Vigilar la correcta postura de los hombros y flexión profunda de rodillas al ejecutar la destreza." },
        { name: "Fuerza", priority: "Alta", rec: "Progresar gradualmente en el entrenamiento sistemático de fuerza usando resistencias externas guiadas de forma lineal.", pre: "Utilizar siempre una técnica impecable supervisada y suspender el ejercicio ante cualquier molestia articular." },
        { name: "Coordinación", priority: "Media", rec: "Estimular la agilidad específica del deporte con gestos rápidos, arranques veloces y fintas coordinadas.", pre: "Compensar desequilibrios musculares bilaterales y adaptar el volumen general para asegurar una correcta salud postural." },
        { name: "Movilidad", priority: "Media", rec: "Fomentar descompresión muscular mediante el uso de rodillo de espuma y rutinas estables de estiramiento.", pre: "Vigilar posturas asimétricas sostenidas y corregir rigidces de cadera o lumbares." },
        { name: "Resistencia", priority: "Alta", rec: "Incrementar progresivamente la resistencia de alta intensidad con intervalos de esfuerzo específicos bien planificados.", pre: "Espaciar adecuadamente las sesiones exigentes y asegurar una reposición calórica de calidad." },
        { name: "Recuperación", priority: "Alta", rec: "Mantener un control riguroso de la energía general, hidratación continuada y alimentación provechosa para el soporte.", pre: "Consultar con un profesional cualificado si se mantienen molestias de espalda o fatiga prolongada." }
      ]
    };
    const currentTrainingBlocks = trainingBlocksData[results.growthPhase];

    const cat = autoDetectCategory(data.currentSport || '');
    const sportCategoryAdjustments: Record<string, { brand: string; load: string; tech: string; prec: string }> = {
      'equipo': {
        brand: 'Deportes de Equipo',
        load: 'Frecuencia de partidos, aceleraciones laterales y competiciones consecutivas semanales.',
        tech: 'Estudiar y repasar la técnica de frenado y deceleración con flexión de cadera y rodillas en plano neutro.',
        prec: 'Evitar impactos continuados en canchas rígidas si aparecen molestias en rodilla, talón o espalda.'
      },
      'resistencia': {
        brand: 'Deportes de Resistencia',
        load: 'Volumen acumulado de carrera regular y kilometraje semanal sobre superficies duras.',
        tech: 'Mantener zancada fluida, braceo relajado y zapatillas estables que optimicen la economía de esfuerzo.',
        prec: 'Alternar con entrenamientos de bajo impacto (como ciclismo o natación suave) si se detecta fatiga.'
      },
      'fuerza-potencia': {
        brand: 'Deportes de Fuerza y Potencia',
        load: 'Compresión vertical prolongada sobre la columna vertebral y levantamientos repetitivos con carga.',
        tech: 'Consolidar la correcta técnica de sentadilla profunda e inclinación de cadera con la espalda recta.',
        prec: 'Progresar de forma muy gradual en la resistencia externa y detener si se percibe dolor o fatiga técnica.'
      },
      'tecnico-coordinativo': {
        brand: 'Deportes Técnico-Coordinativos',
        load: 'Posturas estáticas asimétricas continuadas y torsión repetida del tronco o espalda.',
        tech: 'Adaptar la longitud y peso de los implementos deportivos al nuevo tamaño de las extremidades del menor.',
        prec: 'Ejecutar ejercicios compensatorios con el lado contrario para compensar la simetría muscular general.'
      },
      'estetico': {
        brand: 'Deportes Estéticos y Complejos',
        load: 'Saturación en flexiones o extensiones de la columna que ejerzan tensión excesiva sobre articulaciones.',
        tech: 'Priorizar la estabilidad profunda de la cadera y del abdomen superior en giros y recepciones.',
        prec: 'No forzar rangos de flexibilidad dolorosos; reducir volumen si aparecen molestias en rodilla, talón o espalda.'
      },
      'combate': {
        brand: 'Deportes de Combate',
        load: 'Caídas bruscas o proyecciones reiteradas sobre el hombro o espalda en superficies de tatami.',
        tech: 'Practicar y dominar la técnica de caídas amortiguando el impacto corporal general de forma coordinada.',
        prec: 'Regular el combate con compañeros de peso corporal similar y vigilar molestias persistentes.'
      },
      'raqueta': {
        brand: 'Deportes de Raqueta',
        load: 'Impactos repetitivos de frenado lateral brusco y gestos técnicos de golpeo asimétrico continuo.',
        tech: 'Combinar golpeos fluidos utilizando materiales ligeros acordes al tamaño actual de sus extremidades.',
        prec: 'Fortalecer el lado no dominante con estabilidad de core y consultar con un profesional si el dolor persiste.'
      }
    };
    const sportDetails = sportCategoryAdjustments[cat] || sportCategoryAdjustments['equipo'];

    const textContent = `# Atempo Sport
## Informe madurativo orientativo para jóvenes deportistas
--------------------------------------------------
Fecha de medición: ${data.measurementDate || format(new Date(), 'yyyy-MM-dd')}

## 1. DATOS BÁSICOS DEL DEPORTISTA
- **Nombre:** ${data.name || 'Atleta No Registrado'}
- **Edad cronológica:** ${results.decimalAge.toFixed(1)} años
- **Sexo:** ${data.gender === 'male' ? 'Masculino ♂' : 'Femenino ♀'}
- **Fecha de nacimiento:** ${data.birthDate || 'No Provista'}
- **Deporte actual:** ${data.currentSport || 'Multideporte'}
- **Estatura total:** ${data.heightCm} cm
- **Estatura sentado:** ${data.sittingHeightCm} cm
- **Peso corporal:** ${data.weightKg} kg

## 2. RESULTADO MADURATIVO RESUMIDO
- **Maturity offset:** ${results.maturityOffset > 0 ? '+' : ''}${results.maturityOffset.toFixed(2)} años
- **Etapa madurativa:** ${phaseBadge} (${phaseTitle})
- **Edad estimada al PHV:** ${results.predictedPHVAge.toFixed(2)} años
- **Margen de error:** ±0.54 años
- **Fiabilidad de la estimación:** ${reliability ? reliability.level.toUpperCase() : 'ALTA'}
- **Calidad del dato:** ${reliability?.factors[1]?.status === 'optimal' ? 'EXCELENTE' : 'ADECUADA'}

*Uso prudente*: Estimación orientativa. No es un diagnóstico. Debe interpretarse junto con el criterio profesional.

## 3. DECISIÓN PRINCIPAL
${decisionText}

## 4. PLAN DE ACCIÓN MADURATIVO
### A) Prioridad del próximo ciclo:
${currentActionPlan.priorities.map(p => `- ${p}`).join('\n')}

### B) Ajustes de entrenamiento:
${currentActionPlan.adjustments.map(p => `- ${p}`).join('\n')}

### C) Qué evitar:
${currentActionPlan.avoid.map(p => `- ${p}`).join('\n')}

### D) Señales de alerta:
${currentActionPlan.warnings.map(p => `- ${p}`).join('\n')}

## 5. GUÍA DE ENTRENAMIENTO BIOMECÁNICO
${currentTrainingBlocks.map(b => `### ${b.name} (Prioridad: ${b.priority})
- **Recomendación:** ${b.rec}
- **Precaución:** ${b.pre}`).join('\n\n')}

## 6. AJUSTES PARA EL DEPORTE ACTUAL
Este deporte requiere los siguientes ajustes según el momento madurativo (${sportDetails.brand}):
- **Carga principal a vigilar:** ${sportDetails.load}
- **Recomendación técnica:** ${sportDetails.tech}
- **Precaución preventiva:** ${sportDetails.prec}

## 7. RECOMENDACIONES PARA EL ENTRENADOR Y LA FAMILIA
### Para el entrenador:
- Regular la carga general priorizando la calidad del movimiento frente a la acumulación de esfuerzo.
- Enseñar y repasar las posturas de apoyos y desaceleración de forma atenta.
- Fomentar un espacio lúdico y de juego continuo para mantener la motivación intrínseca.

### Para la familia:
- Asegurar la higiene del sueño profundo nocturno (mínimo 9-10 horas) para su óptimo crecimiento.
- Mantener un canal de comunicación abierto y escuchar si existen sensaciones de fatiga o molestias.
- Brindar soporte de afecto incondicional apartado de la presión del marcador o competencia.

## 8. PRÓXIMA REVISIÓN
Sugerido repetir la evaluación en **${currentActionPlan.revisit}**.
La repetición de mediciones permite observar la evolución y ajustar las recomendaciones sin tomar decisiones precipitadas.

## 9. USO RESPONSABLE
- Esta herramienta no diagnostica.
- No selecciona talento.
- No excluye deportistas.
- No sustituye a profesionales.
- Su objetivo es ayudar a adaptar el entrenamiento al momento de crecimiento.
`;

    const blob = new Blob([textContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `atemposport_${(data.name || 'atleta').replace(/\s+/g, '_').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateAIReport = async () => {
    if (!results) return;
    setIsGeneratingReport(true);
    try {
      const prompt = `Analiza los siguientes resultados de maduración biológica Peak Height Velocity (PHV) para un joven deportista:
      - Género: ${data.gender === 'male' ? 'Masculino' : 'Femenino'}
      - Edad Decimal: ${results.decimalAge.toFixed(2)} años
      - Offset de Madurez: ${results.maturityOffset.toFixed(2)} años (${results.growthPhase})
      - Edad de PHV Predicha: ${results.predictedPHVAge.toFixed(2)} años
      - Deporte que ya practica: ${data.currentSport || 'Ninguno especificado'}
      
      Por favor, genera un informe detallado en español que incluya:
      1. Interpretación de la fase actual (${results.growthPhase}).
      2. Recomendaciones específicas si ya realiza un deporte (${data.currentSport || 'ninguno'}): consejos sobre qué aspectos cuidar (técnica, cargas, flexibilidad) en esa disciplina específica durante su etapa madurativa.
      3. Si no realiza deporte, sugerir los más adecuados.
      4. Recomendaciones específicas de entrenamiento (fuerza, técnica, resistencia).
      5. Discusión sobre el margen de error de la ecuación de Mirwald (aprox ±0.5-0.6 años) y cómo esto influye en la monitorización.
      6. Consejos prácticos para los padres/entrenadores sobre la planificación del entrenamiento ante el riesgo de lesiones por sobreuso durante el pico de crecimiento.
      
      Usa un tono profesional, científico pero accesible.`;

      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error("Respuesta no exitosa del servidor");
      }

      const resData = await response.json();
      setReport(resData.text || "No se pudo generar el informe.");
    } catch (error) {
      console.error(error);
      setReport("Error al conectar con la inteligencia artificial.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleNewAthleteForm = () => {
    setData({
      id: undefined,
      name: '',
      gender: 'male',
      birthDate: '',
      measurementDate: format(new Date(), 'yyyy-MM-dd'),
      weightKg: 45,
      heightCm: 155,
      sittingHeightCm: 80,
      currentSport: '',
      currentSportCategory: 'equipo',
    });
    setResults(null);
    setReport("");
  };

  // Chart data for visualization
  const chartData = useMemo(() => {
    if (!results) return [];
    const points = [];
    for (let i = -3; i <= 3; i += 0.5) {
      const age = results.predictedPHVAge + i;
      const velocity = 5 + 5 * Math.exp(-Math.pow(i, 2) / 1.5);
      points.push({
        age: age.toFixed(1),
        velocity,
        isCurrent: Math.abs(age - results.decimalAge) < 0.25
      });
    }
    return points;
  }, [results]);

  const reliability = useMemo(() => {
    if (!results) return null;
    return calculateReliability(data, results);
  }, [results, data]);

  const specRisk = useMemo(() => {
    const trainsMore = results ? (specData.weeklyTrainingHours > results.decimalAge) : specData.trainsMoreThanAge;
    return calculateSpecializationRisk({
      ...specData,
      trainsMoreThanAge: trainsMore
    });
  }, [specData, results]);

  // Render functions for clean modular view tree and order adjustment
  const renderResultado = () => {
    if (!results) return null;
    return (
      <div className="flex flex-col gap-6">
        <div id="section-resultado" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Compact Hero Result Card with Restored Deep Styling & Warm Contrast */}
          <div className={cn(
            "xl:col-span-2 p-6 rounded-[28px] text-white shadow-xl relative overflow-hidden flex flex-col justify-between border",
            results.growthPhase === 'pre-phv' ? "bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-850 border-indigo-800" :
            results.growthPhase === 'phv' ? "bg-gradient-to-br from-orange-600 via-orange-500 to-amber-700 border-orange-500" :
            "bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 border-emerald-800"
          )}>
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Activity className="w-24 h-24" />
            </div>
            
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white border border-white/20">
                Maturity Offset (Fórmula de Mirwald)
              </span>
              <span className="bg-white text-slate-950 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm">
                Etapa: {getPreciseStageLabel(results.maturityOffset)}
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center my-4">
              {/* Big Numeric Output (Large white text, no dark box behind it) */}
              <div className="sm:col-span-5 flex items-baseline gap-1.5 justify-center sm:justify-start">
                <span className="text-5xl sm:text-6xl font-black tracking-tighter text-white drop-shadow-sm font-mono">
                  {results.maturityOffset > 0 ? `+${results.maturityOffset.toFixed(2)}` : results.maturityOffset.toFixed(2)}
                </span>
                <span className="text-xl font-black uppercase tracking-tight text-white/95">años</span>
              </div>
              
              {/* Timeline Slider Column */}
              <div className="sm:col-span-7 space-y-2.5 w-full">
                <div className="w-full bg-black/25 h-3.5 rounded-full relative flex items-center border border-white/15 overflow-visible px-1">
                  {/* Visual tracking line */}
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.max(0, (results.growthPhase === 'pre-phv' ? 25 : results.growthPhase === 'phv' ? 50 : 75)))}%` }}
                    className="h-1 bg-white/20 rounded-full"
                  />
                  
                  {/* Visible physical white handle marker */}
                  <div 
                    className="absolute w-4.5 h-4.5 bg-white rounded-full border-2 border-indigo-650 shadow-md z-15 flex items-center justify-center pointer-events-none transition-all duration-300 transform -translate-x-1/2"
                    style={{ left: `${Math.min(96, Math.max(4, (results.maturityOffset + 3) * 16.67))}%` }}
                  >
                    <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></div>
                  </div>
                </div>
                <div className="flex justify-between w-full text-[9px] font-black uppercase tracking-widest text-white/90">
                  <span>Pre-PHV (-3a a -1a)</span>
                  <span className="text-yellow-300">Zona PHV (-1a a +1a)</span>
                  <span>Post-PHV (+1a a +3a)</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-start gap-2">
              <span className="text-xs shrink-0">💡</span>
              <p className="text-[11px] text-white/95 font-semibold italic leading-normal">
                <b>Interpretación:</b> {
                  results.maturityOffset < -1.0 ? 'Pre-PHV. El deportista se encuentra antes de su pico de crecimiento acelerado, una fase óptima para coordinar y variar estímulos.' :
                  (results.maturityOffset >= -1.0 && results.maturityOffset < -0.25) ? 'Aproximación al PHV. Se acerca el estirón de crecimiento, por lo que el entrenamiento de control corporal y estabilidad del Core gana relevancia primordial.' :
                  (results.maturityOffset >= -0.25 && results.maturityOffset <= 0.25) ? 'Muy próximo al PHV. Fase de máximo pico de velocidad de crecimiento y mayor vulnerabilidad biomecánica. Riguroso control de cargas.' :
                  (results.maturityOffset > 0.25 && results.maturityOffset <= 1.0) ? 'Post-PHV reciente. Pico de velocidad de crecimiento superado de forma reciente; momento propicio y seguro para asentar el entrenamiento de la fuerza.' :
                  'Post-PHV. Pico de crecimiento superado, adecuado para planificar fuerza progresiva, masa de soporte y especialización táctica.'
                } El PHV no debe interpretarse como una fecha exacta, sino como una ventana estimada de crecimiento acelerado.
              </p>
            </div>
          </div>

          {/* Panel de Fiabilidad de Estimación */}
          <div className="bg-white p-5 rounded-[24px] border border-slate-105 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-2.5">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Nivel de Confianza</p>
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-tighter italic mt-0.5">Fiabilidad de la estimación</h4>
                </div>
              </div>

              {reliability && (
                <div className={cn(
                  "text-2xl font-black uppercase tracking-tight font-sans drop-shadow-[0_0.5px_0.5px_rgba(255,255,255,0.8)]",
                  reliability.level === 'alta' ? "text-emerald-600" :
                  reliability.level === 'media' ? "text-amber-500" : "text-rose-600"
                )}>
                  {reliability.level.charAt(0).toUpperCase() + reliability.level.slice(1)} · {reliability.score}/100
                </div>
              )}

              {/* Margen de error justo debajo del score de fiabilidad */}
              <div className="mt-3 p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100/80 text-left">
                <div className="text-xs font-bold text-indigo-950 flex items-center gap-1">
                  ⏱ Margen de error: ±0.54 años
                </div>
                <p className="text-[10px] text-indigo-900/80 font-semibold leading-normal mt-1 italic">
                  El PHV debe interpretarse como una ventana estimada, no como una fecha exacta.
                </p>
              </div>

              {/* Indicadores de fiabilidad */}
              {reliability && (
                <div className="space-y-2 mt-4.5 text-left">
                  {reliability.factors.map((factor, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[12px] border-b border-slate-50 pb-2 font-medium">
                      <span className="text-slate-505 font-semibold text-left text-[12px]">{factor.name}</span>
                      <span className={cn(
                        "font-black px-2 mt-0.5 py-0.5 rounded-full text-[12px] uppercase tracking-wider border text-center shrink-0",
                        factor.status === 'optimal' ? "text-emerald-700 bg-emerald-100 border-emerald-300" :
                        factor.status === 'acceptable' ? "text-amber-800 bg-amber-100 border-amber-300" : 
                        "text-rose-700 bg-rose-100 border-rose-300"
                      )}>
                        {factor.impactValue}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ¿Por qué importa medir bien? Desplegable Compacto */}
            <div className="mt-4 border border-indigo-100 rounded-3xl overflow-hidden bg-indigo-50/15 shadow-2xs">
              <button
                type="button"
                onClick={() => setIsWhyMeasureOpen(!isWhyMeasureOpen)}
                className="w-full text-left p-4 flex items-center justify-between hover:bg-indigo-50/40 transition-colors select-none group cursor-pointer border-none outline-none bg-transparent"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <HelpCircle className="w-4 h-4 text-indigo-650 group-hover:text-indigo-800 transition-colors shrink-0" />
                    ¿Por qué importa medir bien?
                  </span>
                  <span className="bg-indigo-100 text-indigo-850 font-black uppercase rounded-full px-2.5 py-0.5 text-[8.5px] tracking-wider border border-indigo-200">
                    Calidad del dato
                  </span>
                </div>
                <ChevronDown className={cn("w-4 h-4 text-indigo-500 transition-transform duration-205", isWhyMeasureOpen ? "rotate-180" : "")} />
              </button>
              
              <AnimatePresence initial={false}>
                {isWhyMeasureOpen && (
                  <motion.div
                    key="why-measure-content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="p-5 border-t border-indigo-100/60 bg-white text-left space-y-4">
                      <div className="space-y-1">
                        <p className="text-[16px] font-extrabold text-indigo-950 leading-tight">
                          Pequeñas imprecisiones pueden modificar la estimación del PHV.
                        </p>
                        <p className="text-[13px] text-slate-500 font-semibold leading-normal">
                          La calidad del resultado depende directamente de la calidad de las mediciones.
                        </p>
                      </div>

                      {/* Three horizontal/vertical blocks */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1 text-left">
                        {/* Bloque 1 */}
                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col gap-2 shadow-3xs hover:shadow-2xs transition-shadow">
                          <div className="flex items-center gap-2">
                            <span className="p-1 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                              <Target className="w-4 h-4" />
                            </span>
                            <h6 className="text-[16px] font-black text-indigo-950 tracking-tight font-sans">Medición</h6>
                          </div>
                          <p className="text-[11.5px] font-semibold leading-relaxed text-slate-600">
                            Errores en estatura o estatura sentado pueden cambiar la estimación.
                          </p>
                        </div>

                        {/* Bloque 2 */}
                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col gap-2 shadow-3xs hover:shadow-2xs transition-shadow">
                          <div className="flex items-center gap-2">
                            <span className="p-1 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                              <User className="w-4 h-4" />
                            </span>
                            <h6 className="text-[16px] font-black text-indigo-950 tracking-tight font-sans">Postura</h6>
                          </div>
                          <p className="text-[11.5px] font-semibold leading-relaxed text-slate-600">
                            Calzado, fatiga o mala colocación alteran los datos registrados.
                          </p>
                        </div>

                        {/* Bloque 3 */}
                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col gap-2 shadow-3xs hover:shadow-2xs transition-shadow">
                          <div className="flex items-center gap-2">
                            <span className="p-1 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                            </span>
                            <h6 className="text-[16px] font-black text-indigo-950 tracking-tight font-sans">Seguimiento</h6>
                          </div>
                          <p className="text-[11.5px] font-semibold leading-relaxed text-slate-600">
                            Repetir el protocolo mejora la comparación entre mediciones.
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Navigation bar (Bottom of result tab) */}
        <div className="flex justify-end pt-5 border-t border-slate-100 mt-2">
          <button
            onClick={() => setActiveSection('etapa')}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
          >
            Siguiente: Significado Etapa →
          </button>
        </div>
      </div>
    );
  };

  const renderEtapaSignificado = () => {
    if (!results) return null;
    return (
      <div className="flex flex-col gap-6">
        <div id="section-etapa" className="bg-white rounded-[24px] border border-slate-100 shadow-3xs overflow-hidden transition-all duration-250 text-left">
          <button
            onClick={() => setIsStageMeaningOpen(!isStageMeaningOpen)}
            className="w-full text-left p-4.5 md:p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors select-none group cursor-pointer border-none outline-none bg-white"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50/80 border border-indigo-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Info className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h4 className="text-sm font-black text-indigo-950 uppercase tracking-tight italic">
                  ¿Qué significa esta etapa madurativa?
                </h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  Resumen breve para interpretar el resultado antes de aplicar el plan.
                </p>
              </div>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-100/80 flex items-center justify-center text-slate-400 group-hover:text-slate-700 transition-all shrink-0">
              <ChevronDown className={cn("w-4 h-4 transition-transform duration-250", isStageMeaningOpen ? "rotate-180" : "")} />
            </div>
          </button>

          <AnimatePresence initial={false}>
            {isStageMeaningOpen && (
              <motion.div
                key="stage-meaning-content"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                <div className="border-t border-slate-100/85 p-5 bg-slate-50/30 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* PRE-PHV */}
                    <div className={cn(
                      "p-4.5 rounded-2xl border transition-all shadow-3xs",
                      results.growthPhase === 'pre-phv' 
                        ? "bg-indigo-50/20 border-indigo-200/60" 
                        : "bg-white border-slate-100"
                    )}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                        <h5 className="text-[11px] font-black text-indigo-950 uppercase tracking-widest italic flex items-center gap-1.5 w-full justify-between">
                          <span>PRE-PHV</span>
                          {results.growthPhase === 'pre-phv' && (
                            <span className="text-[8px] font-black tracking-wider uppercase text-indigo-600 bg-indigo-100/55 px-1.5 py-0.2 rounded-md shrink-0">Atleta</span>
                          )}
                        </h5>
                      </div>
                      <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                        Antes del pico de crecimiento, conviene favorecer variedad motriz, coordinación, técnica básica y disfrute. La prioridad es construir una base amplia, no especializar de forma rígida.
                      </p>
                    </div>

                    {/* ZONA PHV */}
                    <div className={cn(
                      "p-4.5 rounded-2xl border transition-all shadow-3xs",
                      results.growthPhase === 'phv' 
                        ? "bg-amber-50/20 border-amber-200/65" 
                        : "bg-white border-slate-100"
                    )}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                        <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-widest italic flex items-center gap-1.5 w-full justify-between">
                          <span>ZONA PHV</span>
                          {results.growthPhase === 'phv' && (
                            <span className="text-[8px] font-black tracking-wider uppercase text-amber-700 bg-amber-100/60 px-1.5 py-0.2 rounded-md shrink-0">Atleta</span>
                          )}
                        </h5>
                      </div>
                      <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                        Durante la ventana de crecimiento acelerado, pueden aparecer cambios temporales en coordinación, fatiga o tolerancia a la carga. Conviene adaptar el entrenamiento y vigilar molestias persistentes.
                      </p>
                    </div>

                    {/* POST-PHV */}
                    <div className={cn(
                      "p-4.5 rounded-2xl border transition-all shadow-3xs",
                      results.growthPhase === 'post-phv' 
                        ? "bg-emerald-50/20 border-emerald-200/60" 
                        : "bg-white border-slate-100"
                    )}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-widest italic flex items-center gap-1.5 w-full justify-between">
                          <span>POST-PHV</span>
                          {results.growthPhase === 'post-phv' && (
                            <span className="text-[8px] font-black tracking-wider uppercase text-emerald-700 bg-emerald-100/60 px-1.5 py-0.2 rounded-md shrink-0">Atleta</span>
                          )}
                        </h5>
                      </div>
                      <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                        Tras el pico de crecimiento, puede progresarse gradualmente hacia mayor fuerza, potencia y especificidad, manteniendo control de carga y recuperación.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100/80 flex items-start gap-2 text-slate-500">
                    <span className="text-xs mt-0.5">ℹ️</span>
                    <p className="text-[11px] font-semibold leading-relaxed italic text-slate-505">
                      La etapa madurativa no determina el talento ni limita la participación deportiva; ayuda a contextualizar el entrenamiento.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation (of Etapa tab) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-100 mt-2">
          <button
            onClick={() => setActiveSection('resultado')}
            className="w-full sm:w-auto border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 cursor-pointer bg-white"
          >
            ← Resultado
          </button>
          <button
            onClick={() => setActiveSection('plan')}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
          >
            Siguiente: Plan de Acción →
          </button>
        </div>
      </div>
    );
  };

  const renderAjustesDeporte = () => {
    if (!results) return null;
    return (
      <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col gap-6" id="section-deporte">
        {/* Cabecera del Módulo */}
        <div className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center shadow-3xs border border-indigo-100/40 shrink-0">
              <Activity className="w-4.5 h-4.5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-indigo-950 font-black uppercase text-sm md:text-base tracking-tight italic leading-tight">
                Ajustes para el deporte actual
              </h3>
              <p className="text-[12px] text-slate-400 font-bold uppercase tracking-wider mt-0.5 leading-snug">
                Adaptación de las recomendaciones al deporte practicado, sin emitir juicios de valor.
              </p>
            </div>
          </div>
        </div>

        {/* Nota Neutra sobre Práctica Deportiva */}
        <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl">
          <p className="text-[16.5px] text-slate-600 font-semibold leading-relaxed">
            Este módulo no evalúa si el deporte elegido es bueno o malo. Su objetivo es adaptar la carga, la técnica y la recuperación al momento madurativo del deportista.
          </p>
        </div>

        {/* Ficha Táctica / Tabla de Adaptación */}
        {(() => {
          const activeStageKey = results.growthPhase;
          const categoryKey = data.currentSportCategory || 'equipo';
          const sportName = data.currentSport ? data.currentSport.trim() : 'Deporte Practicado';
          const categoryName = SPORT_CATEGORIES.find(c => c.id === categoryKey)?.name || 'Multideporte / General';

          const isResistencia = categoryKey === 'resistencia';
          const isFuerzaPotencia = categoryKey === 'fuerza-potencia';
          const isEquipo = categoryKey === 'equipo';
          const isTecnicoCoordinativo = categoryKey === 'tecnico-coordinativo';
          const isEstetico = categoryKey === 'estetico';
          const isCombate = categoryKey === 'combate';
          const isRaqueta = categoryKey === 'raqueta';

          let volDoc = { desc: "Evitar acumulación de sesiones intensas o repetitivas.", label: "Vigilar" };
          let intDoc = { desc: "Priorizar variedad y progresión gradual.", label: "Priorizar" };
          let tecDoc = { desc: "Favorecer habilidades motrices amplias.", label: "Priorizar" };
          let recDoc = { desc: "Mantener descanso, disfrute y comunicación.", label: "Priorizar" };
          let fueDoc = { desc: "Reforzar control corporal general y movilidad activa.", label: "Priorizar" };

          if (isResistencia) {
            volDoc = { desc: "Vigilar duración total, frecuencia semanal y fatiga acumulada.", label: "Vigilar" };
            intDoc = { desc: "Progresar ritmos y cargas sin aumentos bruscos.", label: "Adaptar" };
            tecDoc = { desc: "Mantener técnica eficiente incluso con fatiga.", label: "Priorizar" };
            recDoc = { desc: "Respetar descanso y controlar cansancio persistente.", label: "Priorizar" };
            fueDoc = { desc: "Reforzar core, cadera y estabilidad de tobillo.", label: "Priorizar" };
          } else if (isFuerzaPotencia) {
            volDoc = { desc: "Controlar series, impactos y repeticiones intensas.", label: "Vigilar" };
            intDoc = { desc: "Evitar progresiones bruscas de carga o potencia.", label: "Adaptar" };
            tecDoc = { desc: "Priorizar ejecución correcta antes que carga elevada.", label: "Priorizar" };
            recDoc = { desc: "Alternar estímulos intensos con recuperación suficiente.", label: "Priorizar" };
            fueDoc = { desc: "Reforzar control postural, core y estabilidad articular.", label: "Priorizar" };
          } else if (isEquipo) {
            volDoc = { desc: "Vigilar entrenamientos, partidos y minutos competitivos acumulados.", label: "Vigilar" };
            intDoc = { desc: "Controlar cambios de ritmo, saltos, contactos y duelos.", label: "Adaptar" };
            tecDoc = { desc: "Reforzar frenadas, apoyos, giros y control corporal.", label: "Adaptar" };
            recDoc = { desc: "Evitar alta competición con poco descanso.", label: "Vigilar" };
            fueDoc = { desc: "Trabajar core, cadera, rodilla y tobillo.", label: "Priorizar" };
          } else if (isTecnicoCoordinativo) {
            volDoc = { desc: "Vigilar repeticiones técnicas y sesiones muy largas.", label: "Vigilar" };
            intDoc = { desc: "Progresar elementos complejos sin forzar en fatiga.", label: "Adaptar" };
            tecDoc = { desc: "Priorizar calidad, control postural y precisión.", label: "Priorizar" };
            recDoc = { desc: "Aceptar baches temporales de coordinación.", label: "Adaptar" };
            fueDoc = { desc: "Reforzar estabilidad, control bilateral y movilidad activa.", label: "Priorizar" };
          } else if (isEstetico) {
            volDoc = { desc: "Vigilar repeticiones, saltos, recepciones y flexibilidad forzada.", label: "Vigilar" };
            intDoc = { desc: "Progresar elementos complejos de forma gradual.", label: "Adaptar" };
            tecDoc = { desc: "Priorizar calidad, control postural y seguridad.", label: "Priorizar" };
            recDoc = { desc: "Favorecer descanso, movilidad suave y comunicación.", label: "Priorizar" };
            fueDoc = { desc: "Reforzar core, cadera, tobillo y control bilateral.", label: "Priorizar" };
          } else if (isCombate) {
            volDoc = { desc: "Controlar contactos, caídas, asaltos y fatiga acumulada.", label: "Vigilar" };
            intDoc = { desc: "Regular la intensidad según recuperación.", label: "Adaptar" };
            tecDoc = { desc: "Priorizar técnica segura, equilibrio y control corporal.", label: "Priorizar" };
            recDoc = { desc: "Evitar sesiones intensas acumuladas sin descanso.", label: "Vigilar" };
            fueDoc = { desc: "Reforzar cuello, core, cadera y estabilidad general.", label: "Priorizar" };
          } else if (isRaqueta) {
            volDoc = { desc: "Vigilar repeticiones unilaterales y desplazamientos acumulados.", label: "Vigilar" };
            intDoc = { desc: "Controlar cambios de dirección y acciones explosivas repetidas.", label: "Adaptar" };
            tecDoc = { desc: "Cuidar apoyos, frenadas y coordinación bilateral.", label: "Adaptar" };
            recDoc = { desc: "Compensar carga unilateral y fatiga acumulada.", label: "Priorizar" };
            fueDoc = { desc: "Reforzar hombro, core, cadera y lado no dominante.", label: "Priorizar" };
          }

          const categoryRec = SPORT_CATEGORY_RECOMMENDATIONS[categoryKey] || SPORT_CATEGORY_RECOMMENDATIONS['equipo'];
          const stageAdopt = categoryRec.stages[activeStageKey];

          const sanitizeText = (text: string): string => {
            if (!text) return "";
            return text
              .trim()
              .replace(/Reducción y ajuste obligatorio/gi, "Ajuste progresivo de la carga")
              .replace(/desgarran inserciones frágiles/gi, "pueden aumentar molestias si se fuerzan en exceso")
              .replace(/sobresaltos bruscos/gi, "saltos, recepciones o cambios técnicos intensos")
              .replace(/rigidez muscular temporal/gi, "cambios temporales en movilidad y control corporal")
              .replace(/análisis biológico/gi, "adaptación madurativa")
              .replace(/prevenir lesiones por sobrecarga/gi, "reducir el riesgo de molestias y sobrecarga");
          };

          const stageLabel = activeStageKey === 'pre-phv' 
            ? 'Pre-PHV (Antes del pico)' 
            : activeStageKey === 'phv' 
              ? 'PHV (Pico de estirón)' 
              : 'Post-PHV (Superado el pico)';
          
          const stageColor = activeStageKey === 'pre-phv'
            ? 'text-indigo-400 bg-indigo-950/50 border-indigo-900/50'
            : activeStageKey === 'phv'
              ? 'text-amber-400 bg-amber-950/50 border-amber-900/50'
              : 'text-emerald-400 bg-emerald-950/50 border-emerald-900/50';

          const rows = [
            {
              id: 'volumen',
              area: 'Volumen',
              icon: Clock,
              color: 'text-indigo-600 bg-indigo-50 border-indigo-150',
              priority: volDoc.label,
              observar: volDoc.desc,
              recomendacion: stageAdopt.volume
            },
            {
              id: 'intensidad',
              area: 'Intensidad',
              icon: Zap,
              color: 'text-amber-600 bg-amber-50 border-amber-150',
              priority: intDoc.label,
              observar: intDoc.desc,
              recomendacion: stageAdopt.intensity
            },
            {
              id: 'tecnico',
              area: 'Gesto Técnico',
              icon: Target,
              color: 'text-sky-600 bg-sky-50 border-sky-150',
              priority: tecDoc.label,
              observar: tecDoc.desc,
              recomendacion: stageAdopt.technical
            },
            {
              id: 'recuperacion',
              area: 'Recuperación',
              icon: Heart,
              color: 'text-rose-600 bg-rose-50 border-rose-150',
              priority: recDoc.label,
              observar: recDoc.desc,
              recomendacion: stageAdopt.recovery
            },
            {
              id: 'fuerza',
              area: 'Fuerza Compensatoria',
              icon: Shield,
              color: 'text-emerald-600 bg-emerald-50 border-emerald-150',
              priority: fueDoc.label,
              observar: fueDoc.desc,
              recomendacion: stageAdopt.compensatoryStrength
            }
          ];

          return (
            <div className="flex flex-col gap-6">
              {/* 1. Ficha Breve (Estilo Ficha Táctica) */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 text-white relative overflow-hidden shadow-md">
                <div className="absolute inset-0 opacity-[0.04] pointer-events-none z-0">
                  <div className="border border-white rounded-full w-40 h-40 absolute -top-12 -left-12" />
                  <div className="border border-white rounded-full w-40 h-40 absolute -bottom-12 -right-12" />
                  <div className="border border-white rounded-full w-24 h-24 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  <div className="border-t border-white w-full absolute top-1/2 left-0 -translate-y-1/2" />
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
                  <div className="flex flex-col justify-center">
                    <span className="text-[14px] font-black text-slate-400 uppercase tracking-widest mb-1">Deporte actual</span>
                    <span className="text-[19px] font-black text-white italic uppercase tracking-tight">
                      {sportName}
                    </span>
                  </div>

                  <div className="sm:pl-5 flex flex-col justify-center">
                    <span className="text-[14px] font-black text-indigo-400 uppercase tracking-widest mb-1 font-mono">Categoría deportiva</span>
                    <div className="mt-0.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-950 border border-slate-800 text-indigo-300">
                        {categoryName}
                      </span>
                    </div>
                  </div>

                  <div className="sm:pl-5 pt-3 sm:pt-0 flex flex-col justify-center">
                    <span className="text-[14px] font-black text-amber-400 uppercase tracking-widest mb-1">Etapa madurativa</span>
                    <div className="mt-0.5">
                      <span className={cn("inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider border", stageColor)}>
                        {stageLabel}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Tabla Táctica Central */}
              <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-3xs">
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <div className="col-span-3 text-[14px] text-indigo-950">Área de ajuste</div>
                  <div className="col-span-4 text-[14px] text-indigo-950">Qué observar</div>
                  <div className="col-span-1 md:col-span-5 text-[14px] text-indigo-950">Recomendación práctica</div>
                </div>

                <div className="divide-y divide-slate-100">
                  {rows.map((row) => {
                    const Icon = row.icon;
                    return (
                      <div 
                        key={row.id}
                        className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 p-5 md:px-6 md:py-4.5 hover:bg-slate-50/40 transition-colors items-start"
                      >
                        <div className="col-span-1 md:col-span-3 flex flex-row md:flex-col items-center md:items-start justify-between md:justify-center md:gap-2">
                          <div className="flex items-center gap-2">
                            <div className={cn("w-7.5 h-7.5 rounded-lg flex items-center justify-center shrink-0 border shadow-3xs", row.color)}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="text-xs md:text-[13px] font-black text-slate-800 uppercase tracking-tight">
                              {row.area}
                            </span>
                          </div>
                          
                          <div className="mt-0.5 md:mt-0">
                            <span className={cn(
                              "inline-block text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded border shadow-3xs shrink-0 select-none",
                              row.priority === 'Vigilar' ? "bg-amber-50 text-amber-700 border-amber-200/50" :
                              row.priority === 'Adaptar' ? "bg-sky-50 text-sky-700 border-sky-200/50" :
                              "bg-indigo-50 text-indigo-700 border-indigo-200/50"
                            )}>
                              {row.priority}
                            </span>
                          </div>
                        </div>

                        <div className="col-span-1 md:col-span-4 self-center pr-2">
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider md:hidden block mb-1">Qué observar</span>
                          <p className="text-[13.5px] text-slate-705 font-semibold leading-relaxed">
                            {row.observar}
                          </p>
                        </div>

                        <div className="col-span-1 md:col-span-5">
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider md:hidden block mb-1">Recomendación práctica</span>
                          <p className="text-[13.5px] text-[#314158] font-medium leading-relaxed bg-slate-50/40 md:bg-transparent p-3 md:p-0 rounded-2xl border border-slate-100/50 md:border-0">
                            {sanitizeText(row.recomendacion)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Frase Final (Banda táctica inferior elegante y estilizada) */}
              <div className="bg-slate-900 border border-slate-850 rounded-2xl py-3 px-4.5 text-center shadow-xs">
                <p className="text-xs font-bold text-slate-300 leading-normal flex items-center justify-center gap-1.5 min-h-[16px] flex-wrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 animate-pulse"></span>
                  <span className="text-[14px]">No se trata de cambiar de deporte, sino de ajustar cómo se entrena.</span>
                </p>
              </div>

              {/* Botón de navegación al final de sección 4 */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-100 mt-4">
                <button
                  onClick={() => setActiveSection('plan')}
                  className="w-full sm:w-auto border border-slate-200 hover:bg-slate-50 text-slate-705 font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 cursor-pointer bg-white"
                >
                  ← Plan de Acción
                </button>
                <button
                  onClick={() => setActiveSection('guia')}
                  className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
                >
                  Siguiente: Guía de Entrenamiento →
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    );
  };

  const renderGuiaEntrenamiento = () => {
    if (!results) return null;
    const blocks = (() => {
      const phase = results.growthPhase;
      if (phase === 'pre-phv') {
        return [
          { name: "Técnica", priority: "Alta", rec: "Favorecer un repertorio motriz amplio mediante actividades multilaterales y juegos que estimulen la exploración libre.", pre: "Evitar especializaciones prematuras en un único gesto técnico; promover la variedad y el juego cognitivo." },
          { name: "Fuerza", priority: "Media", rec: "Estimular la fuerza general de forma lúdica con empujes, arrastres, saltos y desafíos con el propio peso corporal.", pre: "Evitar sobrecargas directas en la columna; se aconseja reducir o adaptar la intensidad si aparecen molestias." },
          { name: "Coordinación", priority: "Alta", rec: "Priorizar dinámicas de agilidad perceptiva, equilibrio dinámico y velocidad de reacción en entornos lúdicos cambiantes.", pre: "Evitar imponer automatismos cerrados o esquemas tácticos rígidos; guiar hacia la resolución de tareas." },
          { name: "Movilidad", priority: "Media", rec: "Mantener los rangos de movilidad articular a través de estiramientos lúdicos dinámicos activos en amplitud completa.", pre: "Evitar estiramientos estáticos forzados o posiciones dolorosas; adaptar según el nivel individual de tensión." },
          { name: "Resistencia", priority: "Baja", rec: "Sugerir un desarrollo aeróbico orgánico indirecto, alternando fases de esfuerzo espontáneo y descanso activo.", pre: "Evitar entrenamientos continuos extenuantes; vigilar el volumen general para asegurar una recuperación completa." },
          { name: "Recuperación", priority: "Alta", rec: "Fomentar un descanso de 9 a 10 horas de sueño regular para acompañar de forma saludable el crecimiento deportivo.", pre: "Vigilar el estrés o cansancio excesivo del deportista tras competiciones y favorecer pausas frecuentes." }
        ];
      } else if (phase === 'phv') {
        return [
          { name: "Técnica", priority: "Media", rec: "Reforzar el dominio postural en apoyos estables y reaprender de manera progresiva los gestos de frenado.", pre: "Vigilar baches transitorios en la coordinación motora ante el acelerado crecimiento longitudinal de las extremidades." },
          { name: "Fuerza", priority: "Media", rec: "Priorizar la estabilidad del tronco (core) y el control excéntrico suave para proteger de forma segura las articulaciones.", pre: "Controlar la pliometría intensa repetida; se sugiere reducir o adaptar la carga si aparecen molestias corporales." },
          { name: "Coordinación", priority: "Alta", rec: "Enfatizar ejercicios de propiocepción monopodal y equilibrio dinámico para proteger los rangos articulares vulnerables.", pre: "Evitar giros bruscos o retornos imprevistos en estados de fatiga; vigilar la alineación neutra de rodillas." },
          { name: "Movilidad", priority: "Alta", rec: "Estimular la elongación suave de los principales grupos musculares tensos debido al rápido estirón corporal.", pre: "Evitar estirar zonas con molestias persistentes en rodilla, talón o espalda; reducir o adaptar si aparecen molestias." },
          { name: "Resistencia", priority: "Media", rec: "Mantener la capacidad aeróbica global mediante actividades de bajo impacto articular como natación o ciclismo suave.", pre: "Evitar la fatiga acumulada excesiva y regular la carga global en el calendario general de entrenamientos." },
          { name: "Recuperación", priority: "Alta", rec: "Asegurar un descanso de 9-10 horas para favorecer la recuperación y la adaptación al entrenamiento.", pre: "Vigilar de cerca si surgen molestias persistentes en rodilla, talón o espalda; regular la carga antes del agotamiento." }
        ];
      } else {
        return [
          { name: "Técnica", priority: "Alta", rec: "Perfeccionar gestos técnicos especializados y consolidar secuencias complejas bajo presión del juego real.", pre: "Vigilar que la fatiga acumulada de la sesión no deteriore el patrón técnico de base; regular descansos." },
          { name: "Fuerza", priority: "Alta", rec: "Progresar gradualmente en el acondicionamiento de fuerza estructural con técnica excelente supervisada en gimnasio.", pre: "Evitar incrementos rápidos de cargas máximas sin control; reducir o adaptar de inmediato si aparecen molestias." },
          { name: "Coordinación", priority: "Media", rec: "Optimizar la agilidad de aceleración, frenado y la toma de decisiones rápidas bajo exigencias específicas de juego.", pre: "Monitorear posibles asimetrías de fuerza en miembros inferiores; adecuar ejercicios compensatorios regulares." },
          { name: "Movilidad", priority: "Media", rec: "Integrar rutinas de descompresión miofascial autónoma (foam roller) y movilidad dinámica sistemática.", pre: "Evitar estiramientos pasivos extremos sin control de fuerza previo; priorizar la estabilidad articular óptima." },
          { name: "Resistencia", priority: "Alta", rec: "Desarrollar la potencia aeróbica específica con esfuerzos fraccionados e interválicos propios de la competición.", pre: "Controlar el descanso acumulado entre partidos y sesiones intensas para evitar estados de fatiga crónica." },
          { name: "Recuperación", priority: "Alta", rec: "Favorecer la reposición de energía post-esfuerzo con hidratación oportuna y pautas de sueño de alta calidad.", pre: "Vigilar signos sutiles de fatiga nerviosa o bajo rendimiento persistente; adecuar el volumen si es necesario." }
        ];
      }
    })();

    const getPriorityBadge = (priority: string) => {
      switch (priority) {
        case 'Alta':
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/10 text-rose-700 border border-rose-500/20 shadow-3xs uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0"></span>
              <span>Alta | Enfoque</span>
            </span>
          );
        case 'Media':
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/10 text-amber-800 border border-amber-500/20 uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
              <span>Media | Soporte</span>
            </span>
          );
        default:
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100/80 text-slate-600 border border-slate-200/60 uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"></span>
              <span>Baja | Mantener</span>
            </span>
          );
      }
    };

    interface BlockTheme {
      borderAccent: string;
      iconBg: string;
      iconColor: string;
      vigilarBg: string;
      vigilarBorder: string;
      vigilarText: string;
      icon: React.ReactNode;
    }

    const getBlockTheme = (name: string): BlockTheme => {
      const iconClass = "w-5 h-5";
      switch (name) {
        case "Técnica":
          return {
            borderAccent: "border-l-indigo-600",
            iconBg: "bg-indigo-50 border-indigo-101/60 text-indigo-600",
            iconColor: "text-indigo-600",
            vigilarBg: "bg-indigo-50/20",
            vigilarBorder: "border-indigo-100/30",
            vigilarText: "text-indigo-950/80",
            icon: <Target className={iconClass} />
          };
        case "Fuerza":
          return {
            borderAccent: "border-l-rose-500",
            iconBg: "bg-rose-50 border-rose-100/60 text-rose-600",
            iconColor: "text-rose-600",
            vigilarBg: "bg-rose-50/20",
            vigilarBorder: "border-rose-100/30",
            vigilarText: "text-rose-955/80",
            icon: <Dumbbell className={iconClass} />
          };
        case "Coordinación":
          return {
            borderAccent: "border-l-amber-500",
            iconBg: "bg-amber-50 border-amber-100/60 text-amber-600",
            iconColor: "text-amber-600",
            vigilarBg: "bg-amber-50/20",
            vigilarBorder: "border-amber-100/30",
            vigilarText: "text-amber-955/80",
            icon: <BrainCircuit className={iconClass} />
          };
        case "Movilidad":
          return {
            borderAccent: "border-l-sky-500",
            iconBg: "bg-sky-50 border-sky-100/60 text-sky-600",
            iconColor: "text-sky-600",
            vigilarBg: "bg-sky-50/20",
            vigilarBorder: "border-sky-100/35",
            vigilarText: "text-sky-950/80",
            icon: <RefreshCcw className="w-4 h-4" />
          };
        case "Resistencia":
          return {
            borderAccent: "border-l-emerald-500",
            iconBg: "bg-emerald-50 border-emerald-100/60 text-emerald-600",
            iconColor: "text-emerald-600",
            vigilarBg: "bg-emerald-50/20",
            vigilarBorder: "border-emerald-100/30",
            vigilarText: "text-emerald-950/80",
            icon: <Heart className={iconClass} />
          };
        default:
          return {
            borderAccent: "border-l-violet-500",
            iconBg: "bg-violet-50 border-violet-101/60 text-violet-600",
            iconColor: "text-violet-650",
            vigilarBg: "bg-violet-50/20",
            vigilarBorder: "border-violet-100/30",
            vigilarText: "text-violet-955/80",
            icon: <Moon className={iconClass} />
          };
      }
    };



    return (
      <div id="section-guia" className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-slate-100 space-y-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-100 pb-5">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-indigo-50 text-indigo-700 tracking-wider">
                Guía orientativa: debe adaptarse al contexto real del deportista.
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-black text-indigo-950 uppercase italic tracking-tight">
              ⚡ Guía de entrenamiento para el próximo ciclo
            </h3>
            <p className="text-xs md:text-sm text-slate-505 font-medium max-w-2xl leading-relaxed">
              Estas orientaciones deben ajustarse al calendario, la fatiga, la competición y el criterio del entrenador.
            </p>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 p-3.5 px-4.5 rounded-2xl flex flex-col justify-center min-w-[200px] shrink-0">
            <span className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest leading-none mb-1 text-center">Etapa de desarrollo actual</span>
            <span className="font-mono text-xs font-black text-white text-center uppercase tracking-wide">
              {getPreciseStageLabel(results.maturityOffset)}
            </span>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100/80 px-4.5 py-4 rounded-[20px] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-3xs">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-lg">ℹ️</span>
            <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Leyenda de Prioridades</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0 shadow-[0_0_6px_rgba(244,63,94,0.3)]"></span>
              <span><b>Prioridad alta</b>: Foco principal</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
              <span><b>Prioridad media</b>: Soporte clave</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400 shrink-0"></span>
              <span><b>Prioridad baja</b>: Mantener prudencia</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blocks.map((b, idx) => {
            const theme = getBlockTheme(b.name);
            return (
              <div 
                key={idx} 
                className={`relative bg-white border border-slate-100 hover:border-slate-200/80 shadow-[0_4px_20px_rgba(15,23,42,0.02)] hover:shadow-[0_12px_32px_rgba(15,23,42,0.05)] hover:-translate-y-0.5 transition-all duration-300 rounded-[22px] flex flex-col justify-between overflow-hidden border-l-[5px] ${theme.borderAccent}`}
              >
                <div className="p-5.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9.5 h-9.5 rounded-xl flex items-center justify-center border shrink-0 ${theme.iconBg}`}>
                          {theme.icon}
                        </div>
                        <span className="text-base font-extrabold text-slate-900 tracking-tight">{b.name}</span>
                      </div>
                      {getPriorityBadge(b.priority)}
                    </div>

                    <div className="space-y-1.5 mb-5">
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-indigo-900 tracking-wider">
                        <span className="flex items-center justify-center w-4 h-4 rounded-full bg-indigo-50 text-[10px]">🎯</span>
                        <span>Priorizar</span>
                      </div>
                      <p className="text-[13.5px] md:text-[14px] leading-relaxed font-bold text-slate-805">
                        {b.rec}
                      </p>
                    </div>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${theme.vigilarBg} ${theme.vigilarBorder} self-stretch`}>
                    <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-rose-600 mb-1.5">
                      <span className="flex items-center justify-center w-4 h-4 rounded-full bg-rose-50 text-[10px]">⚠️</span>
                      <span>Vigilar</span>
                    </div>
                    <p className={`text-[12px] md:text-[12.5px] leading-relaxed font-semibold ${theme.vigilarText}`}>
                      {b.pre}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-[28px] text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>
          
          <div className="relative flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-850 border border-slate-700 flex items-center justify-center text-xl shadow-inner">
                  🤝
                </div>
                <div className="text-left">
                  <h4 className="text-sm md:text-base font-black text-white uppercase italic tracking-wider">
                    Orientación deportiva complementaria
                  </h4>
                  <p className="text-[11px] text-slate-350 font-semibold leading-relaxed">
                    Actividades que pueden enriquecer el desarrollo motor sin sustituir el deporte principal.
                  </p>
                </div>
              </div>
              <div className="self-start sm:self-center">
                <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/35 rounded-full text-[10px] font-black uppercase tracking-wider text-indigo-300">
                  Práctica complementaria
                </span>
              </div>
            </div>

            {/* 1. Diagnóstico de orientación (Lectura práctica) */}
            <div className="bg-slate-950/80 p-5 rounded-2.5xl border border-indigo-950/45 flex flex-col md:flex-row items-start md:items-center gap-4 text-left">
              <div className="p-2.5 bg-indigo-600/10 rounded-xl border border-indigo-500/20 text-indigo-400 shrink-0">
                <Info className="w-5 h-5 text-indigo-400" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest leading-none block">Lectura práctica</span>
                <p className="text-xs md:text-[13.5px] font-bold text-slate-200 leading-relaxed mt-1">
                  {results.growthPhase === 'pre-phv' && "Conviene ampliar experiencias motrices, coordinación, juego y técnica básica. La prioridad es construir una base variada y disfrutar del movimiento."}
                  {results.growthPhase === 'phv' && "Conviene priorizar actividades de bajo impacto, control corporal, movilidad suave y estabilidad. La prioridad es adaptar la carga durante el crecimiento acelerado."}
                  {results.growthPhase !== 'pre-phv' && results.growthPhase !== 'phv' && "Puede progresarse gradualmente hacia fuerza, potencia, velocidad y mayor especificidad, manteniendo variedad, recuperación y control de carga."}
                </p>
              </div>
            </div>

            {/* 2. Tres tarjetas de actividades complementarias */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-1 text-left">
              {/* Card 1 */}
              <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between hover:border-slate-705 transition-all duration-300">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl shrink-0" role="img" aria-label="icono">
                      {results.growthPhase === 'pre-phv' ? "🤸" : results.growthPhase === 'phv' ? "🏊" : "🏋️"}
                    </span>
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest leading-snug">
                      {results.growthPhase === 'pre-phv' ? "Coordinación y control motor" : results.growthPhase === 'phv' ? "Bajo impacto" : "Fuerza general"}
                    </span>
                  </div>
                  <div>
                    <p className="text-[12px] font-bold text-slate-200 tracking-tight leading-snug">
                      <span className="text-[10.5px] font-black uppercase text-slate-400 block mb-0.5">Ejemplos:</span>
                      {results.growthPhase === 'pre-phv' ? "Gimnasia básica, danza, juegos motores, deportes de raqueta." : results.growthPhase === 'phv' ? "Natación, aqua-running, ciclismo suave, elíptica." : "Entrenamiento con autocargas, gimnasio supervisado, escalada, judo adaptado."}
                    </p>
                    <p className="text-[12px] text-slate-400 font-semibold mt-2.5 leading-relaxed">
                      {results.growthPhase === 'pre-phv' ? "Favorecen equilibrio, ritmo, orientación espacial y ajuste corporal." : results.growthPhase === 'phv' ? "Permiten mantener estímulo aeróbico reduciendo impacto repetitivo." : "Permiten progresar en fuerza con técnica y control."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between hover:border-slate-705 transition-all duration-300">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl shrink-0" role="img" aria-label="icono">
                      {results.growthPhase === 'pre-phv' ? "⚽" : results.growthPhase === 'phv' ? "🧘" : "⚡"}
                    </span>
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest leading-snug">
                      {results.growthPhase === 'pre-phv' ? "Toma de decisiones y cooperación" : results.growthPhase === 'phv' ? "Control postural" : "Velocidad y agilidad"}
                    </span>
                  </div>
                  <div>
                    <p className="text-[12px] font-bold text-slate-200 tracking-tight leading-snug">
                      <span className="text-[10.5px] font-black uppercase text-slate-400 block mb-0.5">Ejemplos:</span>
                      {results.growthPhase === 'pre-phv' ? "Fútbol, baloncesto, balonmano, rugby tag, juegos colectivos." : results.growthPhase === 'phv' ? "Pilates adaptado, trabajo de core, equilibrio, ejercicios de estabilidad." : "Atletismo, deportes de equipo, deportes de raqueta, juegos de reacción."}
                    </p>
                    <p className="text-[12px] text-slate-400 font-semibold mt-2.5 leading-relaxed">
                      {results.growthPhase === 'pre-phv' ? "Estimulan percepción, anticipación, comunicación y resolución de problemas." : results.growthPhase === 'phv' ? "Ayudan a mejorar estabilidad, control corporal y coordinación." : "Estimulan aceleraciones, frenadas, cambios de dirección y respuesta rápida."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between hover:border-slate-705 transition-all duration-300">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl shrink-0" role="img" aria-label="icono">
                      {results.growthPhase === 'pre-phv' ? "🥋" : results.growthPhase === 'phv' ? "🚶" : "🚴"}
                    </span>
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest leading-snug">
                      {results.growthPhase === 'pre-phv' ? "Movilidad y conciencia corporal" : results.growthPhase === 'phv' ? "Movilidad y recuperación activa" : "Resistencia y potencia controlada"}
                    </span>
                  </div>
                  <div>
                    <p className="text-[12px] font-bold text-slate-200 tracking-tight leading-snug">
                      <span className="text-[10.5px] font-black uppercase text-slate-400 block mb-0.5">Ejemplos:</span>
                      {results.growthPhase === 'pre-phv' ? "Danza, artes marciales, atletismo técnico, gimnasia." : results.growthPhase === 'phv' ? "Movilidad guiada, yoga adaptado, estiramientos suaves, caminatas." : "Ciclismo, natación, carrera progresiva, circuitos supervisados."}
                    </p>
                    <p className="text-[12px] text-slate-400 font-semibold mt-2.5 leading-relaxed">
                      {results.growthPhase === 'pre-phv' ? "Ayudan a conocer el cuerpo y mejorar la calidad del movimiento." : results.growthPhase === 'phv' ? "Favorecen recuperación, percepción corporal y control de molestias." : "Ayudan a desarrollar capacidad física con progresión y recuperación."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Aviso final */}
            <div className="bg-indigo-950/40 p-4 rounded-xl border border-indigo-900/30 text-left">
              <p className="text-[12px] leading-relaxed text-indigo-200/90 font-bold">
                💡 <span className="font-extrabold text-white uppercase tracking-wider text-[10px] bg-indigo-900/60 px-2.5 py-0.5 rounded mr-2">Nota de integración</span>{' '}
                La recomendación no es cambiar de deporte, sino complementar la práctica con estímulos adecuados, seguros y disfrutados.
                {data.currentSport && data.currentSport.trim() !== "" && (
                  <>
                    {' '}Si ya practica <span className="text-indigo-300 font-black">{data.currentSport}</span>, estas actividades pueden integrarse como complemento ocasional, siempre controlando la carga total semanal.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Botón de navegación al final de sección 5 */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-100 mt-4">
          <button
            onClick={() => setActiveSection('deporte')}
            className="w-full sm:w-auto border border-slate-200 hover:bg-slate-50 text-slate-705 font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 cursor-pointer bg-white"
          >
            ← Ajuste Deporte actual
          </button>
          <button
            onClick={() => setActiveSection('especializacion')}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
          >
            Siguiente: Especialización →
          </button>
        </div>
      </div>
    );
  };

  const renderPlanAccion = () => {
    if (!results) return null;
    const plan = getPlanDeAccion(results.growthPhase, data.measurementDate);
    
    // Custom variables for 5 discrete cards
    const prioritiesLabel = results.growthPhase === 'pre-phv' ? 'Multilateralidad' : results.growthPhase === 'phv' ? 'Control de Cargas' : 'Fuerza Estructural';
    
    const taskList = results.growthPhase === 'pre-phv' ? [
      "Variar disciplinas: Se sugiere motivar al juego libre e incentivar otras prácticas recreativas.",
      "Mecánica amortiguada: Es aconsejable entrenar el aterrizaje suave del salto flexionando las rodillas.",
      "Control del volumen: Se recomienda cuidar que el tiempo combinado de club no cause fatiga acumulada."
    ] : results.growthPhase === 'phv' ? [
      "Soporte de tronco: Se aconseja incorporar planchas dinámicas y posturas estables para proteger la espalda.",
      "Estiramientos selectivos: Es preferible realizar sesiones suaves de movilidad de piernas al terminar cada práctica.",
      "Actividad libre de impacto: Sugerimos alternar la carrera en cemento con ciclismo, elíptica o natación."
    ] : [
      "Fortalecimiento progresivo: Se aconseja avanzar paulatinamente mediante ejercicios estables y supervisados en gimnasio.",
      "Compensación activa: Es valioso realizar ejercicios coordinados para fortalecer ambos lados del cuerpo por igual.",
      "Soporte fascial preventivo: Resulta excelente dedicar unos minutos al rodillo de espuma para mitigar sobrecargas."
    ];

    const alertList = results.growthPhase === 'pre-phv' ? [
      "Agotamiento psicofísico: Vigilar si disminuye la apetencia o alegría espontánea por salir a jugar.",
      "Alineación táctica precoz: Se sugiere advertir si se encasilla al menor en un rol deportivo cerrado antes de los 12 años.",
      "Molestia en articulaciones: Vigilar sensibilidad o dolores reiterados al finalizar de entrenar consecuentemente."
    ] : results.growthPhase === 'phv' ? [
      "Sensibilidad debajo de la rótula: Vigilar dolores localizados en tendones de piernas y rodillas por el estirón.",
      "Baches coordinativos breves: Se aconseja asimilar con total naturalidad desajustes pasajeros de agilidad o espacio.",
      "Apatía o cansancio al despertar: Vigilar letargos notables motivados por falta de un sueño ininterrumpido regular."
    ] : [
      "Tensión en zona lumbar: Vigilar quejas de dolor o tirantez en la espalda al cargar peso en las sesiones.",
      "Descompensaciones persistentes: Vigilar si un lado del cuerpo acumula contracturas severas frente al otro.",
      "Descenso del rendimiento: Vigilar fatiga prolongada o estancamientos atípicos en la asimilación del esfuerzo."
    ];

    return (
      <div id="section-plan" className="bg-slate-900 text-white p-6 md:p-8 rounded-[32px] border border-slate-800 shadow-2xl flex flex-col gap-6 text-left">
        <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-6 bg-yellow-450 rounded-sm inline-block"></span>
              <h3 className="text-base font-black uppercase italic tracking-tighter text-slate-100 flex items-center gap-2">
                🎯 PLAN DE ACCIÓN MADURATIVO
              </h3>
            </div>
            <p className="text-[11px] md:text-xs font-semibold text-slate-400 mt-2 italic max-w-2xl leading-relaxed">
              “El objetivo no es elegir un deporte por el niño, sino adaptar el entrenamiento a su momento de crecimiento.”
            </p>
          </div>
          <div className="bg-yellow-400/10 border border-yellow-400/35 px-4 py-2 rounded-2xl text-center self-start md:self-auto shadow-sm">
            <span className="text-[9px] font-black uppercase text-yellow-400 block tracking-wider leading-none mb-1">Próxima medición sugerida</span>
            <span className="font-mono text-xs font-black text-yellow-300">{plan.repeatDate}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Prioridad Principal (Foco) */}
          <div className="bg-white/[0.03] border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 border-b border-slate-800/60 pb-2 mb-3 text-[18px]">
                <Target className="w-6 h-6 text-indigo-400 shrink-0" />
                <span className="text-[14px] font-black uppercase tracking-widest font-mono">01. Prioridad Principal</span>
              </div>
              <h5 className="text-xs font-black text-white uppercase tracking-tight mb-2 italic">
                Foco: {prioritiesLabel}
              </h5>
              <ul className="space-y-2">
                {plan.priorities.slice(0, 3).map((pri, index) => (
                  <li key={index} className="flex gap-2 text-[13px] leading-relaxed text-slate-300">
                    <span className="text-indigo-400 shrink-0">🎯</span>
                    <span className="text-[13px]">{pri}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Card 2: Orientaciones de entrenamiento */}
          <div className="bg-white/[0.03] border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 border-b border-slate-800/60 pb-2 mb-3 text-[18px]">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                  <span className="text-[14px] font-black uppercase tracking-widest font-mono">02. Orientaciones</span>
                </div>
                <ul className="space-y-2">
                  {taskList.map((task, index) => (
                    <li key={index} className="flex gap-2 text-[13px] leading-relaxed text-slate-300">
                      <span className="font-bold text-emerald-400 shrink-0">✔</span>
                      <span className="text-[13px]">{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
          </div>

          {/* Card 3: Qué Evitar / Ajustar */}
          <div className="bg-white/[0.03] border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-rose-400 border-b border-slate-800/65 pb-2 mb-3 text-[18px]">
                <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
                <span className="text-[14px] font-black uppercase tracking-widest font-mono">03. Qué ajustar o evitar</span>
              </div>
              <ul className="space-y-2">
                {plan.precautions.slice(0, 3).map((pre, index) => (
                  <li key={index} className="flex gap-2 text-[13px] leading-relaxed text-slate-300">
                    <span className="text-rose-400 shrink-0">❌</span>
                    <span className="text-[13px]">{pre}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Card 4: Señales de Alerta */}
          <div className="bg-white/[0.03] border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-amber-400 border-b border-slate-800/65 pb-2 mb-3 text-[18px]">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <span className="text-[14px] font-black uppercase tracking-widest font-mono">04. Señales de Alerta</span>
              </div>
              <ul className="space-y-2">
                {alertList.map((al, index) => (
                  <li key={index} className="flex gap-2 text-[13px] leading-relaxed text-slate-300">
                    <span className="text-amber-400 shrink-0">⚠️</span>
                    <span className="text-[13px]">{al}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>

        {/* Bottom Navigation (of Plan de Acción tab) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-800 mt-2">
          <button
            onClick={() => setActiveSection('etapa')}
            className="w-full sm:w-auto border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 cursor-pointer bg-transparent"
          >
            ← Significado Etapa
          </button>
          <button
            onClick={() => setActiveSection('deporte')}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
          >
            Siguiente: Ajuste Deporte actual →
          </button>
        </div>
      </div>
    );
  };

  const renderEspecializacionTemprana = () => {
    if (!results) return null;
    return (
      <div id="section-especializacion" className="bg-white p-5 sm:p-6 rounded-[28px] shadow-sm border border-slate-105 flex flex-col gap-6 text-left">
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
              </div>
              <h3 className="text-indigo-950 font-black uppercase text-sm tracking-tighter italic">Semáforo de Especialización Temprana</h3>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 leading-snug">
              Evaluación de riesgos de sobreuso, burnout y abandono deportivo precoz
            </p>
          </div>
          
          {/* Semáforo Visual Indicator */}
          <div className={cn(
            "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-2 border self-start sm:self-auto shadow-xs",
            specRisk.riskLevel === 'alto' ? "bg-rose-50 text-rose-700 border-rose-250" :
            specRisk.riskLevel === 'moderado' ? "bg-amber-50 text-amber-805 border-amber-250" :
            "bg-emerald-50 text-emerald-700 border-emerald-250"
          )}>
            <span className="relative flex h-2.5 w-2.5">
              <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", 
                specRisk.riskLevel === 'alto' ? "bg-rose-400" :
                specRisk.riskLevel === 'moderado' ? "bg-amber-400" : "bg-emerald-400"
              )}></span>
              <span className={cn("relative inline-flex rounded-full h-2.5 w-2.5", 
                specRisk.riskLevel === 'alto' ? "bg-rose-500" :
                specRisk.riskLevel === 'moderado' ? "bg-amber-500" : "bg-emerald-500"
              )}></span>
            </span>
            Riesgo: {specRisk.riskLevel}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          {/* Questionnaire Side */}
          <div className="space-y-5 lg:col-span-12 xl:col-span-5 border-r border-slate-150 lg:pr-6">
            <h4 className="text-xs font-black text-indigo-950 uppercase tracking-widest border-b border-slate-200 pb-1.5 italic">Cuestionario de Hábitos</h4>
            
            <div className="space-y-2.5">
              <label className="text-[12px] font-black text-indigo-950 uppercase tracking-wide block">
                ¿Cuántos deportes practica regularmente?
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { value: 1, label: '1 Deporte', desc: 'Especialista' },
                  { value: 2, label: '2 Deportes', desc: 'Bilateral' },
                  { value: 3, label: '3 o más', desc: 'Multideportes' }
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSpecData(prev => ({ ...prev, sportsCount: opt.value }))}
                    className={cn(
                      "py-2.5 px-1.5 rounded-xl text-center border transition-all cursor-pointer flex flex-col items-center justify-center select-none bg-white shadow-3xs",
                      specData.sportsCount === opt.value
                        ? "bg-indigo-700 text-white border-indigo-805 font-extrabold shadow-md scale-[1.02]"
                        : "border-slate-300 text-slate-700 hover:bg-slate-55 hover:border-slate-450"
                    )}
                  >
                    <span className="text-[10px] uppercase font-black tracking-tight leading-none">{opt.label}</span>
                    <span className={cn("text-[8.5px] uppercase font-bold mt-1", specData.sportsCount === opt.value ? "text-indigo-100/90" : "text-slate-500")}>
                      {opt.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[12px] font-black text-indigo-950 uppercase tracking-wide block">
                  Horas semanales de entrenamiento
                </label>
                <span className="text-[12px] font-black text-indigo-950 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-lg shadow-3xs">
                  {specData.weeklyTrainingHours} horas
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                value={specData.weeklyTrainingHours}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setSpecData(prev => {
                    const resAge = results ? results.decimalAge : 12;
                    const trainsMore = val > resAge;
                    return { 
                      ...prev, 
                      weeklyTrainingHours: val,
                      trainsMoreThanAge: trainsMore
                    };
                  });
                }}
                className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer transition-all hover:bg-slate-300"
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[12px] font-black text-indigo-950 uppercase tracking-wide block">
                  Meses al año en deporte principal
                </label>
                <span className="text-[12px] font-black text-indigo-950 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-lg shadow-3xs">
                  {specData.monthsPerYearMainSport} meses
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                value={specData.monthsPerYearMainSport}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setSpecData(prev => ({ ...prev, monthsPerYearMainSport: val }));
                }}
                className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer transition-all hover:bg-slate-300"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 shadow-3xs">
                <div className="max-w-[70%]">
                  <span className="text-[11.5px] font-black text-indigo-950 uppercase tracking-tight block">¿Compite de forma oficial?</span>
                  <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block mt-0.5 leading-tight">Ligas, torneos federados u otras competencias</span>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSpecData(p => ({ ...p, compitesRegularly: true }))}
                    className={cn(
                      "px-3 py-1 rounded-lg text-[10.5px] font-black uppercase cursor-pointer select-none transition-all",
                      specData.compitesRegularly 
                        ? "bg-indigo-700 text-white border border-indigo-805 shadow-xs" 
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                    )}
                  >Sí</button>
                  <button
                    type="button"
                    onClick={() => setSpecData(p => ({ ...p, compitesRegularly: false }))}
                    className={cn(
                      "px-3 py-1 rounded-lg text-[10.5px] font-black uppercase cursor-pointer select-none transition-all",
                      !specData.compitesRegularly 
                        ? "bg-indigo-700 text-white border border-indigo-805 shadow-xs" 
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                    )}
                  >No</button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 shadow-3xs">
                <div className="max-w-[70%] text-left">
                  <span className="text-[11.5px] font-black text-indigo-950 uppercase tracking-tight block">¿Abandonó otros deportes?</span>
                  <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block mt-0.5 leading-tight">Dejar disciplinas por exclusividad</span>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSpecData(p => ({ ...p, abandonedOtherSports: true }))}
                    className={cn(
                      "px-3 py-1 rounded-lg text-[10.5px] font-black uppercase cursor-pointer select-none transition-all",
                      specData.abandonedOtherSports 
                        ? "bg-indigo-700 text-white border border-indigo-805 shadow-xs" 
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                    )}
                  >Sí</button>
                  <button
                    type="button"
                    onClick={() => setSpecData(p => ({ ...p, abandonedOtherSports: false }))}
                    className={cn(
                      "px-3 py-1 rounded-lg text-[10.5px] font-black uppercase cursor-pointer select-none transition-all",
                      !specData.abandonedOtherSports 
                        ? "bg-indigo-700 text-white border border-indigo-805 shadow-xs" 
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                    )}
                  >No</button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 shadow-3xs">
                <div className="max-w-[70%] text-left">
                  <span className="text-[11.5px] font-black text-indigo-950 uppercase tracking-tight block">¿Horas semanales &gt; Edad?</span>
                  <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block mt-0.5 leading-tight">
                    {`Ej: > 12 hrs con 12 años (Edad: ${results ? results.decimalAge.toFixed(1) : '?'} años)`}
                  </span>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSpecData(p => ({ ...p, trainsMoreThanAge: true }))}
                    className={cn(
                      "px-3 py-1 rounded-lg text-[10.5px] font-black uppercase cursor-pointer select-none transition-all",
                      specData.trainsMoreThanAge 
                        ? "bg-indigo-700 text-white border border-indigo-805 shadow-xs" 
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                    )}
                  >Sí</button>
                  <button
                    type="button"
                    onClick={() => setSpecData(p => ({ ...p, trainsMoreThanAge: false }))}
                    className={cn(
                      "px-3 py-1 rounded-lg text-[10.5px] font-black uppercase cursor-pointer select-none transition-all",
                      !specData.trainsMoreThanAge 
                        ? "bg-indigo-700 text-white border border-indigo-805 shadow-xs" 
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                    )}
                  >No</button>
                </div>
              </div>
            </div>
          </div>

          {/* Classification Result & Recommendations Side */}
          <div className="space-y-4 lg:col-span-12 xl:col-span-7 flex flex-col gap-2">
            <h4 className="text-xs font-black text-indigo-950 uppercase tracking-widest border-b border-slate-200 pb-1.5 italic">Interpretación del riesgo</h4>
            
            {/* Bloque superior “Estado de especialización” (Restored 3-circle visual design) */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col sm:flex-row items-center justify-between gap-5 select-none text-left">
              <div className="flex flex-col gap-1.5 text-center sm:text-left">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none">Estado de especialización</span>
                <span className={cn("text-[20px] font-black uppercase italic tracking-tight mt-1 transition-colors duration-300", 
                  specRisk.riskLevel === 'alto' ? "text-red-400" :
                  specRisk.riskLevel === 'moderado' ? "text-amber-400" : "text-emerald-400"
                )}>
                  Riesgo {specRisk.riskLevel === 'alto' ? 'Alto 🔴' : specRisk.riskLevel === 'moderado' ? 'Moderado 🟡' : 'Bajo 🟢'}
                </span>
                <span className="text-[11.5px] text-slate-300 font-semibold mt-1">
                  Score de Riesgo: <span className="text-white font-black bg-slate-900/60 px-2.5 py-0.5 rounded-md border border-slate-800 ml-1 inline-block">{specRisk.riskScore.toFixed(1)} / 7.0</span>
                </span>
              </div>
              
              <div className="bg-slate-900/90 px-4 py-3 rounded-2xl flex items-center gap-4 border border-slate-800">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-7 h-7 rounded-full transition-all duration-300 flex items-center justify-center text-[10px] font-black",
                    specRisk.riskLevel === 'bajo' 
                      ? "bg-emerald-400 text-slate-950 shadow-[0_0_14px_rgba(52,211,153,0.95)] scale-105 border border-emerald-300" 
                      : "bg-slate-800 text-slate-500/80 font-bold"
                  )}>
                    {specRisk.riskLevel === 'bajo' ? '✓' : 'B'}
                  </div>
                  <span className={cn(
                    "text-[8.5px] font-black uppercase mt-1 tracking-wider text-center transition-colors duration-200",
                    specRisk.riskLevel === 'bajo' ? "text-emerald-400" : "text-slate-400"
                  )}>Bajo</span>
                </div>
                
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-7 h-7 rounded-full transition-all duration-300 flex items-center justify-center text-[10px] font-black",
                    specRisk.riskLevel === 'moderado' 
                      ? "bg-amber-400 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.95)] scale-105 border border-amber-300" 
                      : "bg-slate-800 text-slate-500/80 font-bold"
                  )}>
                    {specRisk.riskLevel === 'moderado' ? '⚠' : 'M'}
                  </div>
                  <span className={cn(
                    "text-[8.5px] font-black uppercase mt-1 tracking-wider text-center transition-colors duration-200",
                    specRisk.riskLevel === 'moderado' ? "text-amber-400" : "text-slate-400"
                  )}>Mod.</span>
                </div>
                
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-7 h-7 rounded-full transition-all duration-300 flex items-center justify-center text-[10px] font-black",
                    specRisk.riskLevel === 'alto' 
                      ? "bg-red-500 text-white shadow-[0_0_14px_rgba(239,68,68,0.95)] scale-105 border border-red-400" 
                      : "bg-slate-800 text-slate-500/80 font-bold"
                  )}>
                    {specRisk.riskLevel === 'alto' ? '✖' : 'A'}
                  </div>
                  <span className={cn(
                    "text-[8.5px] font-black uppercase mt-1 tracking-wider text-center transition-colors duration-200",
                    specRisk.riskLevel === 'alto' ? "text-red-400" : "text-slate-400"
                  )}>Alto</span>
                </div>
              </div>
            </div>

            {/* Resumen del riesgo */}
            <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200 shadow-3xs text-left">
              <span className="text-[12px] font-black text-indigo-950 uppercase tracking-widest block mb-1.5">Resumen del riesgo</span>
              <p className="text-[13px] font-bold text-slate-900 leading-relaxed">
                {specRisk.description}
              </p>
            </div>

            {/* Aviso de no diagnóstico */}
            <div className="border-l-4 border-indigo-600 bg-indigo-50 p-4 rounded-r-2xl border border-y-indigo-100 border-r-indigo-100 text-left">
              <div className="flex gap-2.5 items-start">
                <Info className="w-4.5 h-4.5 text-indigo-700 shrink-0 mt-0.5" />
                <p className="text-[12.5px] leading-relaxed text-indigo-950 font-extrabold">
                  Este semáforo no diagnostica ni predice lesiones; ayuda a detectar factores de carga y especialización.
                </p>
              </div>
            </div>

            {/* Bloque de recomendaciones */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs text-left">
              <div className={cn("px-4 py-2.5 text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5",
                specRisk.riskLevel === 'alto' ? "bg-red-700" :
                specRisk.riskLevel === 'moderado' ? "bg-amber-600" : "bg-emerald-700"
              )}>
                <Shield className="w-4 h-4 text-white shrink-0" />
                Recomendaciones Preventivas de Acción Rápida (Checklist)
              </div>
              <div className="p-5 space-y-4">
                <div className="flex gap-3.5 items-start">
                  <span className="text-xl shrink-0 leading-none pt-0.5" role="img" aria-label="icono">📉</span>
                  <div>
                    <p className="text-[13px] font-black text-slate-900 leading-snug">Reducción de carga</p>
                    <p className="text-[12.5px] text-slate-700 font-bold mt-1 leading-relaxed">
                      Revisar horas semanales si superan la edad cronológica.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3.5 items-start">
                  <span className="text-xl shrink-0 leading-none pt-0.5" role="img" aria-label="icono">📅</span>
                  <div>
                    <p className="text-[13px] font-black text-slate-900 leading-snug">Garantizar descanso</p>
                    <p className="text-[12.5px] text-slate-700 font-bold mt-1 leading-relaxed">
                      Asegurar 1-2 días reales de descanso semanal.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3.5 items-start">
                  <span className="text-xl shrink-0 leading-none pt-0.5" role="img" aria-label="icono">🔄</span>
                  <div>
                    <p className="text-[13px] font-black text-slate-900 leading-snug">Variedad motriz</p>
                    <p className="text-[12.5px] text-slate-700 font-bold mt-1 leading-relaxed">
                      Introducir práctica libre o recreativa fuera del deporte principal.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation (of Especialización tab) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-100 mt-2">
          <button
            onClick={() => setActiveSection('guia')}
            className="w-full sm:w-auto border border-slate-200 hover:bg-slate-50 text-slate-705 font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 cursor-pointer bg-white"
          >
            ← Guía de Entrenamiento
          </button>
          <button
            onClick={() => setActiveSection('informe')}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
          >
            Siguiente: Informe →
          </button>
        </div>
      </div>
    );
  };

  const renderInformeFinal = () => {
    if (!results) return null;
    return (
      <div className="flex flex-col gap-6 text-left">
        {/* ==========================================================
            H. INFORME FINAL Y RECURSOS
            ========================================================== */}
        <div id="section-informe" className="bg-slate-50 p-5 sm:p-6 rounded-[24px] border border-slate-105 flex flex-col md:flex-row gap-5 justify-between items-center">
          <div className="space-y-1 max-w-lg">
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-indigo-650 shrink-0" />
              <h3 className="text-indigo-950 font-black uppercase text-xs tracking-tighter italic">
                Generación de informe orientativo
              </h3>
            </div>
            <p className="text-[10px] font-semibold text-slate-555 leading-relaxed">
              Compila e imprime los resultados obtenidos para obtener un informe madurativo orientativo. Incorpora sugerencias biomecánicas de prevención ajustadas a su edad biológica.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0 justify-end">
            <button 
              onClick={() => setShowStructuredReport(true)}
              disabled={!results}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-5 rounded-2xl transition-all disabled:opacity-50 text-[9.5px] uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
            >
              <FileText className="w-3.5 h-3.5 text-white" />
              Generar informe madurativo
            </button>
          </div>
        </div>

        {/* Sección: Uso responsable de la herramienta (Collapsible) */}
        <div className="bg-slate-50 rounded-[24px] border border-slate-100 shadow-3xs overflow-hidden transition-all duration-250">
          <button
            onClick={() => setIsResponsibleUseOpen(!isResponsibleUseOpen)}
            className="w-full text-left p-4.5 sm:p-5 flex items-center justify-between hover:bg-slate-100/50 transition-colors select-none group cursor-pointer border-none outline-none bg-slate-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <h4 className="text-indigo-950 font-black uppercase text-xs tracking-tighter italic leading-none">
                  Uso responsable de la herramienta
                </h4>
                <p className="text-[9.5px] text-slate-404 font-bold uppercase tracking-wider mt-1 leading-none">
                  Principios de aplicación ética y deportiva
                </p>
              </div>
            </div>
            <div className="w-7 h-7 rounded-full bg-white border border-slate-150 flex items-center justify-center text-slate-400 group-hover:text-slate-705 transition-all shrink-0">
              <ChevronDown className={cn("w-4 h-4 transition-transform duration-250", isResponsibleUseOpen ? "rotate-180" : "")} />
            </div>
          </button>

          <AnimatePresence initial={false}>
            {isResponsibleUseOpen && (
              <motion.div
                key="responsible-use-content"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                <div className="border-t border-slate-105 p-5 bg-white text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1 */}
                    <div className="bg-white p-4 rounded-xl border border-slate-150 flex flex-col gap-1.5 shadow-3xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        <h5 className="text-[9px] font-black text-indigo-950 uppercase tracking-wider">No diagnostica</h5>
                      </div>
                      <p className="text-[10px] font-semibold text-slate-605 leading-normal">
                        Es una estimación orientativa basada en datos antropométricos.
                      </p>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-white p-4 rounded-xl border border-slate-150 flex flex-col gap-1.5 shadow-3xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        <h5 className="text-[9px] font-black text-indigo-950 uppercase tracking-wider">No selecciona talento</h5>
                      </div>
                      <p className="text-[10px] font-semibold text-slate-650 leading-normal">
                        El momento madurativo no determina el potencial deportivo.
                      </p>
                    </div>

                    {/* Card 3 */}
                    <div className="bg-white p-4 rounded-xl border border-slate-150 flex flex-col gap-1.5 shadow-3xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        <h5 className="text-[9px] font-black text-indigo-950 uppercase tracking-wider">No sustituye profesionales</h5>
                      </div>
                      <p className="text-[10px] font-semibold text-slate-650 leading-normal">
                        Debe interpretarse junto al criterio de entrenadores y profesionales cualificados.
                      </p>
                    </div>

                    {/* Card 4 */}
                    <div className="bg-white p-4 rounded-xl border border-slate-150 flex flex-col gap-1.5 shadow-3xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        <h5 className="text-[9px] font-black text-indigo-950 uppercase tracking-wider">No excluye</h5>
                      </div>
                      <p className="text-[10px] font-semibold text-slate-650 leading-normal">
                        No debe utilizarse para apartar, etiquetar o limitar la participación deportiva.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation (of Informe tab) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-100 mt-2">
          <button
            onClick={() => setActiveSection('especializacion')}
            className="w-full sm:w-auto border border-slate-200 hover:bg-slate-50 text-slate-705 font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 cursor-pointer bg-white"
          >
            ← Especialización
          </button>
          <button
            onClick={() => setActiveSection('resultado')}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest italic flex items-center justify-center gap-2 shadow-xs cursor-pointer border-none"
          >
            Volver al resultado ↺
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F0F9FF] text-slate-800 font-sans flex flex-col">
      {/* Header - Vibrant Palette Style */}
      <header className="bg-white px-8 py-4 flex flex-col sm:flex-row justify-between items-center shadow-sm z-50">
        <div className="flex items-center gap-3 mb-4 sm:mb-0">
          <div 
            onClick={() => setShowLanding(true)}
            className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md cursor-pointer hover:bg-indigo-700 transition-colors"
          >
            <Activity className="w-6 h-6 text-white" />
          </div>
          <h1 
            onClick={() => setShowLanding(true)}
            className="text-2xl font-black tracking-tight text-indigo-950 uppercase italic cursor-pointer hover:text-indigo-600 transition-colors select-none"
          >
            Atempo <span className="text-indigo-500">Sport</span>
          </h1>
        </div>
        <div className="flex gap-4 items-center">
          <div className="bg-indigo-50 border-2 border-indigo-100 rounded-full px-4 py-1.5 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest hidden md:block">Seguimiento: Activo</span>
          </div>
          
          {/* Landing / App Toggler */}
          {!showLanding ? (
            <button 
              onClick={() => setShowLanding(true)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-805 font-black px-4 py-2 rounded-full transition-all active:scale-95 text-[10px] uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              🛡️ Presentación Product Pitch
            </button>
          ) : (
            <button 
              onClick={() => setShowLanding(false)}
              className="bg-indigo-600 text-white font-black px-5 py-2 rounded-full shadow-md hover:bg-indigo-700 transition-all active:scale-95 text-[10px] uppercase tracking-wider cursor-pointer"
            >
              Iniciar Aplicación 🚀
            </button>
          )}

          <button 
            onClick={() => { setResults(null); setReport(""); setShowLanding(false); }}
            className="bg-indigo-600 text-white font-bold px-6 py-2 rounded-full shadow-lg hover:bg-indigo-700 transition-all active:scale-95 text-sm"
          >
            Nuevo Análisis
          </button>
        </div>
      </header>

      {/* Selector de Rol y Pestañas Globales */}
      {!showLanding && (
        <div className="bg-white border-b border-indigo-100/60 px-4 md:px-8 py-3 flex flex-col md:flex-row justify-between items-center gap-4 shadow-2xs z-40">
          {/* Selector de Rol */}
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block">Tu Rol:</span>
            <div className="flex bg-slate-100 p-0.5 rounded-full border border-slate-200 flex-wrap gap-1 md:gap-0">
              <button
                onClick={() => {
                  setRole('trainer');
                  // Refresh tab text representation implicitly
                }}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tight transition-all cursor-pointer",
                  role === 'trainer' ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                👨‍🏫 Entrenador / Club
              </button>
              <button
                onClick={() => {
                  setRole('teacher');
                }}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tight transition-all cursor-pointer",
                  role === 'teacher' ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                🏫 Profesor E.F.
              </button>
              <button
                onClick={() => {
                  setRole('familiar');
                }}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tight transition-all cursor-pointer",
                  role === 'familiar' ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                🏠 Familiar
              </button>
            </div>
          </div>

          {/* Selector de Pestaña */}
          <div className="flex bg-indigo-50/50 p-0.5 rounded-full border border-indigo-100/60 w-full md:w-auto mt-2 md:mt-0">
            <button
              onClick={() => setActiveTab('calculator')}
              className={cn(
                "flex-1 md:flex-initial px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                activeTab === 'calculator' 
                  ? "bg-indigo-600 text-white shadow-xs" 
                  : "text-indigo-600 hover:bg-indigo-100/50"
              )}
            >
              <Calculator className="w-3.5 h-3.5" />
              Calculadora y Diagnóstico
            </button>
            <button
              onClick={() => setActiveTab('database')}
              className={cn(
                "flex-1 md:flex-initial px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                activeTab === 'database' 
                  ? "bg-indigo-600 text-white shadow-xs" 
                  : "text-indigo-600 hover:bg-indigo-100/50"
              )}
            >
              {role === 'trainer' ? "📋 Base de Datos de Cantera" : role === 'teacher' ? "🏫 Registro de Alumnado" : "🏠 Historial de mis Hijos"}
            </button>
          </div>
        </div>
      )}

      {showLanding ? (
        <LandingPage
          onStart={() => setShowLanding(false)}
          onDemo={() => {
            const demoAthlete = savedAthletes.find(a => a.id === 'sample-2') || savedAthletes[0] || defaultSamples[1];
            if (demoAthlete) {
              setData({
                id: demoAthlete.id,
                name: demoAthlete.name,
                gender: demoAthlete.gender,
                birthDate: demoAthlete.birthDate,
                measurementDate: demoAthlete.measurementDate,
                weightKg: demoAthlete.weightKg,
                heightCm: demoAthlete.heightCm,
                sittingHeightCm: demoAthlete.sittingHeightCm,
                currentSport: demoAthlete.currentSport,
                currentSportCategory: demoAthlete.currentSportCategory || autoDetectCategory(demoAthlete.currentSport),
              });
              setResults(demoAthlete.results);
              if (demoAthlete.specData) {
                setSpecData(demoAthlete.specData);
              }
              setShowLanding(false);
              setActiveTab('calculator');
              setShowStructuredReport(true);
            }
          }}
        />
      ) : activeTab === 'database' ? (
        <div className="flex-1 p-4 md:p-8 max-w-[1400px] mx-auto w-full flex flex-col gap-6">
          {/* Header & Stats Card */}
          <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-100 shadow-2xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                {role === 'trainer' ? 'Base de Datos de Cantera' : role === 'teacher' ? 'Registro de Alumnado' : 'Gestión de Crecimiento'}
              </p>
              <h2 className="text-xl md:text-2xl font-black text-indigo-950 uppercase italic tracking-tighter mt-1">
                {role === 'trainer' ? '📋 Panel de Gestión y Control Biológico' : role === 'teacher' ? '🏫 Control Madurativo del Alumnado' : '🏠 Historial Clínico-Deportivo Familiar'}
              </h2>
              <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-tight">
                {role === 'teacher' 
                  ? 'Filtra y monitoriza el desarrollo y maduración biológica de tus alumnos en clase de educación física.'
                  : role === 'trainer' 
                    ? 'Filtra y monitoriza la maduración biológica de tu roster para programar cargas físicas de entrenamiento.' 
                    : 'Sigue cada estirón y las fases de desarrollo mecánico de tus hijos de modo estructurado.'}
              </p>
            </div>
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 self-stretch md:self-auto shrink-0">
              <div className="flex flex-col min-w-[70px]">
                <span className="text-[9px] font-bold text-slate-400 uppercase">Fichas</span>
                <span className="text-lg font-black text-slate-900">{savedAthletes.length}</span>
              </div>
              <div className="flex flex-col border-l border-slate-200/60 pl-3 min-w-[70px]">
                <span className="text-[9px] font-bold text-indigo-500 uppercase">Pre-PHV</span>
                <span className="text-lg font-black text-indigo-600">
                  {savedAthletes.filter(a => a.results.growthPhase === 'pre-phv').length}
                </span>
              </div>
              <div className="flex flex-col border-l border-slate-200/60 pl-3 min-w-[70px]">
                <span className="text-[9px] font-bold text-amber-500 uppercase">Cerca PHV</span>
                <span className="text-lg font-black text-amber-600 animate-pulse">
                  {savedAthletes.filter(a => a.results.growthPhase === 'phv').length}
                </span>
              </div>
              <div className="flex flex-col border-l border-slate-200/60 pl-3 min-w-[70px]">
                <span className="text-[9px] font-bold text-emerald-500 uppercase">Post-PHV</span>
                <span className="text-lg font-black text-emerald-600">
                  {savedAthletes.filter(a => a.results.growthPhase === 'post-phv').length}
                </span>
              </div>
            </div>
          </div>

          {/* Database Control Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="🔍 Buscar por nombre o disciplina deportiva..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-indigo-500"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-[30%] text-slate-400 hover:text-slate-600 text-xs font-black cursor-pointer align-middle"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Stage filter pills */}
            <div className="flex flex-wrap gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100 select-none">
              <button
                onClick={() => setStageFilter('all')}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer",
                  stageFilter === 'all' ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Todos
              </button>
              <button
                onClick={() => setStageFilter('pre-phv')}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer",
                  stageFilter === 'pre-phv' ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Pre-PHV
              </button>
              <button
                onClick={() => setStageFilter('phv')}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer",
                  stageFilter === 'phv' ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Cerca del PHV
              </button>
              <button
                onClick={() => setStageFilter('post-phv')}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer",
                  stageFilter === 'post-phv' ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Post-PHV
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-450 select-none">
                    <th className="py-4 px-6">{role === 'trainer' ? 'Deportista / Atleta' : role === 'teacher' ? 'Alumno/a' : 'Tu Hijo/a'}</th>
                    <th className="py-2 px-4 text-center">Género</th>
                    <th className="py-4 px-6">Edad Cronológica</th>
                    <th className="py-4 px-6 text-center">Maturity Offset</th>
                    <th className="py-4 px-6">Etapa Madurativa</th>
                    <th className="py-4 px-6 font-mono">Deporte Actual</th>
                    <th className="py-4 px-6">Último Registro</th>
                    <th className="py-4 px-6 text-slate-500 max-w-xs">Recomendación Principal</th>
                    <th className="py-4 px-6 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAthletes.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-16 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <span className="text-3xl">📋</span>
                          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No se encontraron deportistas</p>
                          <p className="text-[10px] text-slate-400">Prueba con otra búsqueda o agrega uno nuevo.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredAthletes.map((athlete) => {
                      const ageYears = athlete.results.decimalAge;
                      const offsetValue = athlete.results.maturityOffset;
                      const gp = athlete.results.growthPhase;

                      let primaryRec = "";
                      if (gp === 'pre-phv') {
                        primaryRec = "Énfasis coordinativo y agilidad integral. Evitar sobreesfuerzo simétrico continuado.";
                      } else if (gp === 'phv') {
                        primaryRec = "Frenar impacto en asfalto 15%. Cuidado en rodillas (Osgood-Schlatter) y estiramiento fascial.";
                      } else {
                        primaryRec = "Ganancia de fuerza máxima con autocargas/poleas, y volumen táctico maduro en campo.";
                      }

                      return (
                        <tr key={athlete.id} className="hover:bg-slate-50/50 transition-colors group text-xs font-bold text-slate-700">
                          <td className="py-3 px-6">
                            <span className="text-slate-900 font-extrabold block text-sm">{athlete.name}</span>
                            {athlete.id?.startsWith('sample-') && (
                              <span className="mt-1 px-1.5 py-0.2 bg-indigo-50 border border-indigo-100 text-[8px] rounded text-indigo-500 uppercase font-black inline-block">
                                DEMO
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-4 text-center">
                            {athlete.gender === 'male' ? (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-blue-50 border border-blue-100 text-blue-600">M</span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-pink-50 border border-pink-100 text-pink-600">F</span>
                            )}
                          </td>
                          <td className="py-3 px-6 text-slate-850 font-mono">{ageYears.toFixed(2)} años</td>
                          <td className="py-3 px-6 text-center font-black font-mono">
                            <span className={offsetValue > 0 ? "text-emerald-600" : "text-indigo-600"}>
                              {offsetValue > 0 ? `+${offsetValue.toFixed(2)}` : offsetValue.toFixed(2)} años
                            </span>
                          </td>
                          <td className="py-3 px-6">
                            <span className={cn(
                              "inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border",
                              gp === 'pre-phv' ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                              gp === 'phv' ? "bg-amber-50 text-amber-700 border-amber-300 animate-pulse" :
                              "bg-emerald-50 text-emerald-700 border-emerald-200"
                            )}>
                              {gp === 'pre-phv' ? 'Pre-PHV' : gp === 'phv' ? 'Cerca del PHV' : 'Post-PHV'}
                            </span>
                          </td>
                          <td className="py-3 px-6 font-black uppercase text-indigo-950">
                            {athlete.currentSport}
                          </td>
                          <td className="py-3 px-6 text-[10px] text-slate-400 font-bold font-mono">
                            {athlete.lastUpdated}
                          </td>
                          <td className="py-3 px-6 text-slate-500 max-w-xs leading-relaxed font-semibold">
                            {primaryRec}
                          </td>
                          <td className="py-3 px-6 text-right">
                            <div className="flex gap-2 justify-end opacity-90 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleLoadAthlete(athlete)}
                                className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-600 border border-indigo-100 hover:border-indigo-600 hover:text-white text-indigo-600 text-[10px] font-black rounded-lg transition-all cursor-pointer shadow-xs"
                              >
                                🔬 Cargar
                              </button>
                              <button
                                onClick={() => openEvolutionModal(athlete)}
                                className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-600 border border-emerald-100 hover:border-emerald-600 hover:text-white text-emerald-600 text-[10px] font-black rounded-lg transition-all cursor-pointer shadow-xs flex items-center gap-1"
                              >
                                📈 Evolución ({athlete.history?.length || 1})
                              </button>
                              <button
                                onClick={() => handleDeleteAthlete(athlete.id, athlete.name)}
                                className="p-1.5 hover:bg-rose-50 border border-transparent hover:border-rose-100 text-slate-400 hover:text-rose-500 rounded-lg transition-all cursor-pointer text-xs"
                                title="Eliminar Atleta"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <main className="flex-1 p-4 md:p-8 grid grid-cols-12 gap-6 max-w-[1400px] mx-auto w-full">
        
        {/* Columna 1: Perfil y Mediciones (Input Panel) */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
          <section className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
            <h3 className="text-indigo-950 font-black mb-6 uppercase text-sm tracking-tighter italic">Métricas Biométricas</h3>
            
            <div className="space-y-4">
              <div className="bg-indigo-50/50 p-4 rounded-xl border-l-4 border-indigo-600">
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Nombre del Deportista</p>
                <input 
                  type="text" name="name"
                  placeholder="Ej: Sofía Vega..."
                  value={data.name || ''} onChange={handleInputChange}
                  className="bg-transparent text-xs font-black text-indigo-950 w-full focus:outline-none mt-1 placeholder:text-indigo-300"
                />
              </div>

              <div className="bg-indigo-50 p-4 rounded-2xl border-l-4 border-indigo-500">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Género</p>
                <div className="grid grid-cols-2 gap-2 mt-2">
                   <button 
                    onClick={() => setData(d => ({...d, gender: 'male'}))}
                    className={cn(
                      "py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                      data.gender === 'male' ? "bg-indigo-600 text-white" : "bg-white text-indigo-400 border border-indigo-100"
                    )}
                  >Masc</button>
                  <button 
                    onClick={() => setData(d => ({...d, gender: 'female'}))}
                    className={cn(
                      "py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                      data.gender === 'female' ? "bg-pink-600 text-white" : "bg-white text-pink-400 border border-pink-100"
                    )}
                  >Fem</button>
                </div>
              </div>

              <div className="bg-purple-50 p-4 rounded-2xl border-l-4 border-purple-500">
                <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-1">Fecha de Nacimiento</p>
                <input 
                  type="date" name="birthDate"
                  value={data.birthDate} onChange={handleInputChange}
                  className="bg-transparent text-xs font-black text-purple-900 w-full focus:outline-none mt-1"
                />
              </div>

              <div className="bg-amber-50 p-4 rounded-2xl border-l-4 border-amber-400 flex flex-col gap-2">
                <div>
                  <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Deporte Actual</p>
                  <input 
                    type="text" name="currentSport"
                    placeholder="Ej: Fútbol, Tenis..."
                    value={data.currentSport} onChange={handleInputChange}
                    className="bg-transparent text-xs font-black text-amber-900 w-full focus:outline-none mt-1 placeholder:text-amber-200"
                  />
                </div>
                <div className="border-t border-amber-200/50 pt-2">
                  <p className="text-[8px] font-black text-amber-500/80 uppercase tracking-widest mb-1">Tipo/Categoría de Deporte</p>
                  <select
                    name="currentSportCategory"
                    value={data.currentSportCategory}
                    onChange={handleInputChange}
                    className="bg-white/90 text-[10px] font-bold text-amber-950 px-2 py-1.5 rounded-lg border border-amber-200/60 w-full focus:outline-none cursor-pointer"
                  >
                    {SPORT_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Botón de Protocolo Independiente */}
              <div>
                <button
                  type="button"
                  onClick={() => openProtocolWizardToStep(1)}
                  className="w-full flex items-center justify-center gap-1.5 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-[9.5px] font-black uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer text-center duration-150 border border-indigo-500/20"
                >
                  <Activity className="w-4 h-4 shadow-xs" />
                  Iniciar protocolo de mediciones
                </button>
              </div>

              <div className="bg-orange-50 p-4 rounded-2xl border-l-4 border-orange-400">
                <div className="flex justify-between items-center mb-1">
                  <p className="text-[10px] font-black text-orange-655 uppercase tracking-widest">Peso Corporal</p>
                  <button 
                    type="button"
                    onClick={() => openProtocolWizardToStep(2)} 
                    className="flex items-center gap-1 text-[8px] bg-orange-100 hover:bg-orange-200 text-orange-700 px-2 py-0.5 rounded-md transition-all border border-orange-300/30 cursor-pointer font-bold uppercase tracking-wider shadow-2xs active:scale-95"
                  >
                    <Info className="w-2.5 h-2.5 text-orange-500" />
                    Protocolo
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="number" step="0.1" name="weightKg"
                    value={data.weightKg || ''} onChange={handleInputChange}
                    className="bg-transparent text-xl font-black text-orange-900 w-full focus:outline-none"
                  />
                  <span className="text-xs font-bold text-orange-400 uppercase">kg</span>
                </div>
              </div>

              <div className="bg-teal-50 p-4 rounded-2xl border-l-4 border-teal-500">
                <div className="flex justify-between items-center mb-1">
                  <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest">Estatura Total</p>
                  <button 
                    onClick={() => openProtocolWizardToStep(3)} 
                    className="flex items-center gap-1 text-[8px] bg-teal-100 hover:bg-teal-200 text-teal-700 px-2 py-0.5 rounded-md transition-all border border-teal-300/30 cursor-pointer font-bold uppercase tracking-wider shadow-2xs active:scale-95"
                  >
                    <Info className="w-2.5 h-2.5" />
                    Protocolo
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="number" step="0.1" name="heightCm"
                    value={data.heightCm} onChange={handleInputChange}
                    className="bg-transparent text-xl font-black text-teal-900 w-full focus:outline-none"
                  />
                  <span className="text-xs font-bold text-teal-400 uppercase">cm</span>
                </div>
              </div>

              <div className="bg-rose-50 p-4 rounded-2xl border-l-4 border-rose-400">
                <div className="flex justify-between items-center mb-1">
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Estatura Sentado</p>
                  <button 
                    onClick={() => openProtocolWizardToStep(4)} 
                    className="flex items-center gap-1 text-[8px] bg-rose-100 hover:bg-rose-200 text-rose-700 px-2 py-0.5 rounded-md transition-all border border-rose-300/30 cursor-pointer font-bold uppercase tracking-wider shadow-2xs active:scale-95"
                  >
                    <Info className="w-2.5 h-2.5" />
                    Protocolo
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="number" step="0.1" name="sittingHeightCm"
                    value={data.sittingHeightCm} onChange={handleInputChange}
                    className="bg-transparent text-xl font-black text-rose-900 w-full focus:outline-none"
                  />
                  <span className="text-xs font-bold text-rose-400 uppercase">cm</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border-l-4 border-slate-400">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha de Medición</p>
                <div className="space-y-2 mt-2">
                  <input 
                    type="date" name="measurementDate"
                    value={data.measurementDate} onChange={handleInputChange}
                    className="text-[10px] font-bold text-slate-600 bg-white border border-slate-200 rounded px-2 py-1 w-full"
                  />
                </div>
              </div>

              {/* Guía Sencilla para Padres */}
              <div className="mt-8 bg-white p-6 rounded-3xl border border-indigo-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-indigo-600 p-1.5 rounded-lg">
                    <Info className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="text-xs font-black text-indigo-900 uppercase italic tracking-tighter">Guía para Familias</h4>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1 italic">¿Qué es el PHV?</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">Es el famoso <b>"estirón"</b>. Es el momento de la adolescencia en el que tu hijo/a crece a su máxima velocidad por año.</p>
                  </div>
                  
                  <div>
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1 italic">¿Qué significa el resultado?</p>
                    <ul className="space-y-2">
                      <li className="flex gap-2">
                        <span className="text-indigo-600 font-bold">•</span>
                        <p className="text-[10px] text-slate-500"><b className="text-[#385a69]">Maturity Offset:</b> Si es negativo (ej: -1.5), falta ese tiempo para el estirón. Si es positivo (ej: +0.8), ya lo ha pasado.</p>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-indigo-600 font-bold">•</span>
                        <p className="text-[10px] text-slate-500"><b className="text-[#385a69]">Edad Predicha:</b> La edad exacta a la que pegará (o pegó) su crecimiento más fuerte.</p>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-indigo-600 font-bold">•</span>
                        <p className="text-[10px] text-slate-500"><b className="text-[#385a69]">En PHV:</b> Es la "zona roja". Hay que cuidar mucho el descanso y no cargarle de ejercicios bruscos porque es cuando más riesgo de lesión hay.</p>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 mt-6">
              <button 
                onClick={handleCalculate}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl shadow-md uppercase tracking-widest text-xs italic transition-all active:scale-95"
              >
                🔬 Calcular PHV
              </button>

              <button 
                type="button"
                onClick={handleSaveAthlete}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-2xl shadow-md uppercase tracking-widest text-[10px] italic transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                💾 Guardar en Historial
              </button>

              {(data.id || data.name) && (
                <button 
                  type="button"
                  onClick={handleNewAthleteForm}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 rounded-xl text-[9px] uppercase tracking-wider transition-all cursor-pointer"
                >
                  Nuevo Atleta (Limpiar)
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Columna de Resultados (Predictor PHV) */}
        <div className={cn(
          "col-span-12 flex flex-col gap-6 transition-all duration-300",
          results ? "lg:col-span-9" : "lg:col-span-6"
        )}>
          <AnimatePresence mode="wait">
            {!results ? (
              <motion.div 
                key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex-1 flex flex-col items-center justify-center text-center italic"
              >
                <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                  <ArrowRight className="w-8 h-8 text-indigo-300" />
                </div>
                <h2 className="text-2xl font-black text-indigo-950 uppercase mb-2">Inicia el Análisis</h2>
                <p className="text-slate-400 max-w-xs uppercase font-bold text-[10px] tracking-widest">Ingresa las métricas biométricas para visualizar el estado madurativo</p>
              </motion.div>
            ) : (
              <motion.div 
                key="results" 
                id="results-top-anchor"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col gap-6 h-full text-slate-800"
              >
                {/* 1. MENÚ DE NAVEGACIÓN Y PROGRESO POR SECCIONES */}
                <div className="sticky top-0 z-35 bg-[#F0F9FF]/95 backdrop-blur-md border-b border-indigo-100/60 pb-2.5 pt-2 -mx-4 px-4 sm:mx-0 sm:px-0 select-none">
                  {/* Progress Path Indicator line (Hidden on small) */}
                  <div className="hidden md:flex items-center justify-between text-[11px] font-black uppercase text-slate-400 tracking-wider mb-2 px-1 border-b border-slate-100 pb-1.5 w-full">
                    <span>Navegación Interactiva</span>
                    <div className="flex items-center gap-1.5 text-[9.5px] font-mono text-indigo-650">
                      <span className={cn("transition-colors", activeSection === 'resultado' ? "text-indigo-650 font-black" : "text-slate-400 font-semibold")}>Resultado</span>
                      <span className="text-slate-300">→</span>
                      <span className={cn("transition-colors", activeSection === 'etapa' ? "text-indigo-650 font-black" : "text-slate-400 font-semibold")}>Etapa</span>
                      <span className="text-slate-300">→</span>
                      <span className={cn("transition-colors", activeSection === 'plan' ? "text-indigo-650 font-black" : "text-slate-400 font-semibold")}>Plan</span>
                      <span className="text-slate-300">→</span>
                      <span className={cn("transition-colors", activeSection === 'deporte' ? "text-indigo-650 font-black" : "text-slate-400 font-semibold")}>Deporte</span>
                      <span className="text-slate-300">→</span>
                      <span className={cn("transition-colors", activeSection === 'guia' ? "text-indigo-650 font-black" : "text-slate-400 font-semibold")}>Guía</span>
                      <span className="text-slate-300">→</span>
                      <span className={cn("transition-colors", activeSection === 'especializacion' ? "text-indigo-650 font-black" : "text-slate-400 font-semibold")}>Especialización</span>
                      <span className="text-slate-300">→</span>
                      <span className={cn("transition-colors", activeSection === 'informe' ? "text-indigo-650 font-black" : "text-slate-400 font-semibold")}>Informe</span>
                    </div>
                  </div>

                  {/* Desktop / Horizontal Mobile Scrollable Nav Menu */}
                  <div className="flex items-center gap-1 md:gap-1.5 overflow-x-auto scrollbar-none py-1 whitespace-nowrap -mx-2 px-2 md:mx-0 md:px-0">
                    {[
                      { id: 'section-resultado', label: '📊 Resultado', key: 'resultado' },
                      { id: 'section-etapa', label: '📖 Etapa', key: 'etapa' },
                      { id: 'section-plan', label: '🎯 Plan', key: 'plan' },
                      { id: 'section-deporte', label: '⚽ Deporte Actual', key: 'deporte' },
                      { id: 'section-guia', label: '⚡ Guía', key: 'guia' },
                      { id: 'section-especializacion', label: '🚦 Especialización', key: 'especializacion' },
                      { id: 'section-informe', label: '📄 Informe', key: 'informe' },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => scrollToSection(btn.id)}
                        className={cn(
                          "px-3.5 py-1.5 rounded-full text-[10.5px] font-black uppercase tracking-tight transition-all duration-200 outline-none flex items-center justify-center gap-1 cursor-pointer",
                          activeSection === btn.key
                            ? "bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-500/30 font-extrabold"
                            : "bg-white text-slate-500 border border-slate-150/80 hover:bg-slate-50 hover:text-slate-800"
                        )}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Contenido Modular de la Pestaña Activa con Transición Suave */}
                <div id="results-dashboard-tabs" className="mt-2 min-h-[420px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSection}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="w-full"
                    >
                      {activeSection === 'resultado' && renderResultado()}
                      {activeSection === 'etapa' && renderEtapaSignificado()}
                      {activeSection === 'plan' && renderPlanAccion()}
                      {activeSection === 'deporte' && renderAjustesDeporte()}
                      {activeSection === 'guia' && renderGuiaEntrenamiento()}
                      {activeSection === 'especializacion' && renderEspecializacionTemprana()}
                      {activeSection === 'informe' && renderInformeFinal()}
                    </motion.div>
                  </AnimatePresence>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      )}

      {/* Structured Biological Report Modal */}
      <AnimatePresence>
        {showStructuredReport && results && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-indigo-950/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 print:p-0 print:bg-white"
          >
             <motion.div 
                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
                className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-indigo-100 print:max-h-none print:shadow-none print:border-none print:w-full print:h-full print:rounded-none"
              >
                {/* Header */}
                <div className="p-6 border-b border-indigo-50 bg-indigo-50/50 flex justify-between items-center print:hidden">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-base font-black text-indigo-950 uppercase italic tracking-tighter">
                      INFORME DE RENDIMIENTO Y BIODEVELOPMENT
                    </h3>
                  </div>
                  <button 
                    onClick={() => setShowStructuredReport(false)} 
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-indigo-400 hover:text-indigo-600 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {/* Main Content Area */}
                <div className="p-8 overflow-y-auto flex-1 font-medium text-slate-700 leading-relaxed print:overflow-visible print:p-0" id="printable-report">
                  <div id="informe-printable" className="max-w-3xl mx-auto">
                    {/* PAGE 1: RESULTADOS & PLAN DE ACCIÓN */}
                    <div style={{ pageBreakAfter: 'always', breakAfter: 'page' }} className="space-y-6 pb-6 border-b border-dashed border-slate-200 print:border-none print:pb-0">
                      
                      {/* 1. Encabezado */}
                      <div className="border-b border-indigo-150 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <h1 className="text-2xl md:text-3xl font-black text-indigo-950 tracking-tight uppercase italic">
                            Atempo Sport
                          </h1>
                          <p className="text-xs md:text-sm font-semibold text-slate-500 uppercase tracking-widest mt-0.5">
                            Informe madurativo orientativo para jóvenes deportistas
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2 text-right">
                          <span className="inline-block bg-slate-100 border border-slate-200 text-slate-600 font-mono text-[11px] uppercase font-bold tracking-wider px-3 py-1 rounded-md">
                            MEDICIÓN: {data.measurementDate || format(new Date(), 'yyyy-MM-dd')}
                          </span>
                        </div>
                      </div>

                      {/* 2. Datos básicos del deportista */}
                      <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-150/80 print:bg-white print:border-slate-300">
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                          1. DATOS BÁSICOS DEL DEPORTISTA
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs md:text-sm">
                          <div>
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-tight">Nombre Completo</span>
                            <span className="font-extrabold text-slate-800 break-words">{data.name || 'Atleta No Registrado'}</span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-tight">Edad Cronológica</span>
                            <span className="font-extrabold text-slate-800">{results.decimalAge.toFixed(1)} años</span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-tight">Sexo Biológico</span>
                            <span className="font-extrabold text-slate-800 capitalize">{data.gender === 'male' ? 'Masculino ♂' : 'Femenino ♀'}</span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-tight">Fecha de Nacimiento</span>
                            <span className="font-extrabold text-slate-800">{data.birthDate || 'No Provista'}</span>
                          </div>
                          <div className="pt-2 border-t border-slate-100 col-span-2 sm:col-span-1 print:border-slate-200">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-tight">Deporte Actual</span>
                            <span className="font-extrabold text-indigo-600 uppercase break-words">{data.currentSport || 'Multideporte'}</span>
                          </div>
                          <div className="pt-2 border-t border-slate-100 print:border-slate-200">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-tight">Estatura Total</span>
                            <span className="font-extrabold text-slate-800">{data.heightCm} cm</span>
                          </div>
                          <div className="pt-2 border-t border-slate-100 print:border-slate-200">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-tight">Estatura Sentado</span>
                            <span className="font-extrabold text-slate-800">{data.sittingHeightCm} cm</span>
                          </div>
                          <div className="pt-2 border-t border-slate-100 print:border-slate-200">
                            <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider leading-tight">Peso Corporal</span>
                            <span className="font-extrabold text-slate-800">{data.weightKg} kg</span>
                          </div>
                        </div>
                      </div>

                    {/* 3. Resultado madurativo resumido */}
                    <div className="space-y-4">
                      <h2 className="text-xs font-black text-indigo-900 uppercase tracking-widest leading-none">
                        2. RESULTADO MADURATIVO RESUMIDO
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:grid-cols-3">
                        {/* Card A: Maturity Offset */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 text-center print:bg-white print:border-slate-300">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Maturity Offset</span>
                          <span className="text-xl md:text-2xl font-black text-slate-800 mt-1 block">
                            {results.maturityOffset > 0 ? '+' : ''}{results.maturityOffset.toFixed(2)} años
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mt-1">
                            Distancia al PHV
                          </span>
                        </div>

                        {/* Card B: Etapa Madurativa */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 text-center print:bg-white print:border-slate-300">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Etapa Madurativa</span>
                          <span className="text-lg md:text-xl font-black text-indigo-700 mt-1 block uppercase">
                            {getPreciseStageLabel(results.maturityOffset)}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mt-1">
                            {results.maturityOffset >= -1.0 && results.maturityOffset <= 1.0 
                              ? 'Zona PHV / alrededor del pico de crecimiento' 
                              : results.growthPhase === 'pre-phv' ? 'Antes del pico' : 'Superado el pico'}
                          </span>
                        </div>

                        {/* Card C: Edad Estimada al PHV */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 text-center print:bg-white print:border-slate-300">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Edad PHV Estimada</span>
                          <span className="text-xl md:text-2xl font-black text-emerald-700 mt-1 block">
                            {results.predictedPHVAge.toFixed(1)} años
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mt-1">
                            Tempo madurativo
                          </span>
                        </div>
                      </div>

                      {/* Error margins and quality */}
                      <div className="bg-slate-50/50 px-4 py-2.5 rounded-xl border border-slate-150 text-xs flex flex-wrap gap-x-6 gap-y-2 justify-between print:bg-white print:border-slate-300">
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Margen de error:</span>
                          <span className="font-extrabold text-slate-700 ml-1.5 font-sans">±0.54 años</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Fiabilidad:</span>
                          <span className="font-extrabold text-slate-700 ml-1.5 uppercase font-sans">
                            {reliability ? reliability.level : 'Alta'}
                          </span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Calidad del dato:</span>
                          <span className="font-extrabold text-emerald-600 ml-1.5 uppercase font-sans">
                            {reliability?.factors[1]?.status === 'optimal' ? 'EXCELENTE' : 'ADECUADA'}
                          </span>
                        </div>
                      </div>

                      <div className="text-center bg-amber-50/30 border border-amber-100 px-4 py-3 rounded-xl text-[11px] md:text-xs font-medium text-slate-600 italic print:bg-white print:border-slate-300 space-y-1">
                        <p>“Estimación orientativa • No es un diagnóstico • Debe interpretarse junto con el criterio profesional”</p>
                        <p className="text-[10px] md:text-xs text-slate-500 font-bold not-italic">
                          El PHV no debe interpretarse como una fecha exacta, sino como una ventana estimada de crecimiento acelerado.
                        </p>
                      </div>
                    </div>

                    {/* 4. Decisión principal */}
                    <div className="bg-[#F0F9FF] border border-blue-150 p-4 rounded-2xl print:bg-white print:border-slate-150 shadow-sm">
                      <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-widest block leading-none mb-1.5">
                        ⭐ Decisión principal
                      </span>
                      <div className="text-xs md:text-sm font-extrabold text-indigo-950 leading-relaxed">
                        {results.growthPhase === 'pre-phv' && (
                          "El deportista se encuentra antes del pico de crecimiento. Conviene priorizar variedad motriz, técnica básica, coordinación y disfrute general."
                        )}
                        {results.growthPhase === 'phv' && (
                          "El deportista se encuentra cerca del pico de crecimiento. Conviene controlar la carga, reforzar coordinación y vigilar molestias del desarrollo sin alarmas."
                        )}
                        {results.growthPhase === 'post-phv' && (
                          "El deportista ya ha superado el pico de crecimiento. Se puede progresar gradualmente hacia mayor fuerza estructural (sobrecarga progresiva limpia, autocargas pesadas, tracción excéntrica) y especialización técnica."
                        )}
                      </div>
                    </div>

                    {/* 5. Plan de Acción Madurativo */}
                    <div className="space-y-4">
                      <h2 className="text-xs font-black text-indigo-900 uppercase tracking-widest leading-none">
                        3. PLAN DE ACCIÓN MADURATIVO
                      </h2>

                      {(() => {
                        const planItems = {
                          'pre-phv': {
                            priorities: [
                              "Fomentar la variedad de movimientos y disciplinas deportivas para expandir la riqueza motriz.",
                              "Desarrollar las habilidades motrices básicas (correr, saltar, lanzar, girar) mediante el juego.",
                              "Consolidar patrones biomecánicos correctos con el propio peso corporal."
                            ],
                            adjustments: [
                              "Carga: Mantener volumen moderado y estructurado a base de sesiones lúdicas cortas.",
                              "Técnica: Priorizar la simetría corporal activa y la calidad en la ejecución de movimientos.",
                              "Recuperación: Asegurar descansos frecuentes y mantener alta motivación e interés."
                            ],
                            avoid: [
                              "Sesiones de entrenamiento monótonas y repetitivas de una sola destreza técnica.",
                              "Especialización temprana en un único puesto táctico o función cerrada.",
                              "Carga unilateral continuada sin ejercicios que la compensen."
                            ],
                            warnings: [
                              "Cansancio excesivo o desinterés recurrente por acudir a los entrenamientos.",
                              "Molestias persistentes en rodilla, talón o espalda tras la práctica física.",
                              "Falta de disfrute o sensación de presión competitiva excesiva."
                            ]
                          },
                          'phv': {
                            priorities: [
                              "Adaptar el entrenamiento al crecimiento rápido del esqueleto.",
                              "Reforzar la estabilidad del núcleo (Core) y el control de la postura.",
                              "Re-mecanizar el equilibrio y la agilidad ante el cambio de proporciones físicas."
                            ],
                            adjustments: [
                              "Carga: Reducir la acumulación de impactos verticales sobre superficies duras.",
                              "Técnica: Centrarse en la técnica de amortiguación de saltos y giros controlados.",
                              "Recuperación: Incrementar los tiempos de descanso y estiramientos suaves diarios."
                            ],
                            avoid: [
                              "Sobrecargas de flexión o torsión forzada del tronco con resistencia adicional.",
                              "Competición consecutiva intensa o sobrecarga física sin días intermedios de descanso.",
                              "Ejercicios pliométricos de gran intensidad en momentos de cansancio."
                            ],
                            warnings: [
                              "Molestias persistentes en rodilla, talón o espalda durante o después del ejercicio, consultando con un profesional cualificado si se mantienen.",
                              "Disminución marcada en la precisión coordinativa habitual del deportista.",
                              "Fatiga de largo plazo o alteración en el patrón regular de descanso nocturno."
                            ]
                          },
                          'post-phv': {
                            priorities: [
                              "Progresar gradualmente en el entrenamiento de fuerza y masa muscular de soporte.",
                              "Incrementar la potencia y velocidad de transferencia de energía de forma sistemática.",
                              "Iniciar la especialización táctica y física de forma estructurada."
                            ],
                            adjustments: [
                              "Carga: Incrementar de forma lineal la resistencia externa con orientación progresiva.",
                              "Técnica: Refinar los gestos específicos de cada deporte bajo condiciones variadas e incluso de fatiga física moderada.",
                              "Recuperación: Asegurar pautas correctas de reposición energética e hidratación post-sesión."
                            ],
                            avoid: [
                              "Incrementos bruscos de volumen de pesas sin supervisión apropiada.",
                              "Ejercicios de potencia máxima sin previo calentamiento exhaustivo y completo.",
                              "Sprints repetidos con fatiga extrema si la técnica de carrera se descompone."
                            ],
                            warnings: [
                              "Molestias de espalda o dolor articular localizado al entrenar, consultando con un profesional si se mantienen.",
                              "Rigidez extrema o dolor muscular localizado que no remite tras 48 horas.",
                              "Pérdida de motivación o alteración en los niveles generales de energía vital."
                            ]
                          }
                        };

                        const curPlan = planItems[results.growthPhase || 'pre-phv'];

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2 text-xs">
                            {/* Box A */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 print:bg-white print:border-slate-300 shadow-sm flex flex-col justify-between">
                              <div>
                                <span className="block text-xs font-black text-indigo-900 uppercase tracking-wider mb-2 font-sans">
                                  A) Prioridades de entrenamiento
                                </span>
                                <ul className="list-disc pl-4 space-y-1.5 text-slate-600 print:text-black font-semibold font-sans">
                                  {curPlan.priorities.map((item, i) => (
                                    <li key={i} className="leading-relaxed">{item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Box B */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 print:bg-white print:border-slate-300 shadow-sm flex flex-col justify-between">
                              <div>
                                <span className="block text-xs font-black text-indigo-900 uppercase tracking-wider mb-2 font-sans">
                                  B) Ajustes de entrenamiento
                                </span>
                                <ul className="list-disc pl-4 space-y-1.5 text-slate-600 print:text-black font-semibold font-sans">
                                  {curPlan.adjustments.map((item, i) => (
                                    <li key={i} className="leading-relaxed">{item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Box C */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 print:bg-white print:border-slate-300 shadow-sm flex flex-col justify-between">
                              <div>
                                <span className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2 font-sans">
                                  C) Qué evitar (Pautas de salud)
                                </span>
                                <ul className="list-disc pl-4 space-y-1.5 text-slate-600 print:text-black font-semibold font-sans">
                                  {curPlan.avoid.map((item, i) => (
                                    <li key={i} className="leading-relaxed">{item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Box D */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 print:bg-white print:border-slate-300 shadow-sm flex flex-col justify-between">
                              <div>
                                <span className="block text-xs font-black text-indigo-950 uppercase tracking-wider mb-2 font-sans">
                                  D) Señales de alerta (Consulte a especialista)
                                </span>
                                <ul className="list-disc pl-4 space-y-1.5 text-slate-600 print:text-black font-semibold font-sans">
                                  {curPlan.warnings.map((item, i) => (
                                    <li key={i} className="leading-relaxed">{item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* PAGE 2: GUÍA DE ENTRENAMIENTO POR BLOQUES & AJUSTES DEPORTE */}
                  <div className="mt-8 space-y-6 pt-6 border-t border-dashed border-slate-200 print:border-none print:pt-0">
                    
                    {/* Guía de Entrenamiento (6 Bloques) */}
                    <div className="space-y-4">
                      <h2 className="text-xs font-black text-indigo-900 uppercase tracking-widest leading-none">
                        4. GUÍA DE ENTRENAMIENTO DE 6 BLOQUES
                      </h2>
                      
                      {(() => {
                        const phase = results.growthPhase;
                        const blocks = phase === 'pre-phv' ? [
                          { name: "Técnica", priority: "Alta", rec: "Adquirir un repertorio motriz amplio y variado; priorizar la diversión activa y multilateral.", pre: "Evitar la reiteración excesiva de un solo gesto técnico." },
                          { name: "Fuerza", priority: "Media", rec: "Estimulación general con autocargas, juegos de empuje y tracción.", pre: "Evitar sobrecargas de compresión axial innecesarias en esta etapa." },
                          { name: "Coordinación", priority: "Alta", rec: "Agilidad, velocidad de reacción rápida y toma de decisiones divertidas.", pre: "Mantener esquemas tácticos sencillos, dando margen al juego libre de exploración." },
                          { name: "Movilidad", priority: "Media", rec: "Movilidad dinámica y estiramientos integrados en de forma recreativa.", pre: "No forzar rangos articulares incómodos o dolorosos." },
                          { name: "Resistencia", priority: "Baja", rec: "Trabajo aeróbico integrado a través de juegos continuos y activos.", pre: "Garantizar pausas si se observa fatiga visible o cansancio general." },
                          { name: "Recuperación", priority: "Alta", rec: "Asegurar descanso óptimo (9-10 horas de sueño) y nutrición de calidad.", pre: "Monitorear el disfrute diario para prevenir la saturación deportiva." }
                        ] : phase === 'phv' ? [
                          { name: "Técnica", priority: "Media", rec: "Ajustar la técnica ante el crecimiento acelerado de piernas y tronco; re-educar apoyos estables.", pre: "Tener prudencia ante la pérdida temporal o baches de coordinación motora." },
                          { name: "Fuerza", priority: "Media", rec: "Priorizar control postural profundo y estabilización de la zona central (Core).", pre: "Evitar entrenamientos repetitivos de saltos intensos continuados en superficies duras." },
                          { name: "Coordinación", priority: "Alta", rec: "Propiocepción, equilibrio dinámico unipodal y distribución simétrica del peso corporal.", pre: "Priorizar gestos controlados ante cambios drásticos de estatura femoral." },
                          { name: "Movilidad", priority: "Alta", rec: "Elongación muy suave de los principales grupos musculares que se tensan con el estirón.", pre: "No realizar estiramientos intensos ante sospecha de dolor localizado o fatiga." },
                          { name: "Resistencia", priority: "Media", rec: "Entrenamiento cardiovascular de base sin cargas de impacto elevadas (ej. natación o ciclismo suave).", pre: "Supervisar la recuperación general tras esfuerzos prolongados." },
                          { name: "Recuperación", priority: "Baja", rec: "Suficiente descanso para apoyar las elevadas demandas energéticas del crecimiento.", pre: "Vigilar molestias persistentes en rodilla, talón o espalda, consultando con especialista si se mantienen." }
                        ] : [
                          { name: "Técnica", priority: "Alta", rec: "Optimizar gestos deportivos específicos y robustecer paulatinamente la técnica fina.", pre: "Evitar realizar gestos complejos bajo condiciones de cansancio extremo." },
                          { name: "Fuerza", priority: "Alta", rec: "Introducción guiada a fuerza estructural con sobrecarga progresiva y limpia.", pre: "Siempre priorizar técnica impecable antes de aumentar resistencia o peso." },
                          { name: "Coordinación", priority: "Media", rec: "Agilidad reactiva avanzada y cambios de dirección con transferencia atlética específica.", pre: "Controlar desbalances musculares mediante trabajo compensatorio." },
                          { name: "Movilidad", priority: "Media", rec: "Movilidad sistemática y descompresión fascial de grupos musculares tensos.", pre: "No ignorar la rigidez localizada tras entrenamientos exigentes." },
                          { name: "Resistencia", priority: "Alta", rec: "Entrenamiento de base aeróbica y anaeróbica fraccionada progresiva.", pre: "Establecer semanas claras de descarga física para evitar sobreentrenamiento." },
                          { name: "Recuperación", priority: "Alta", rec: "Establecer pautas de hidratación y reposición de energía post-ejercicio.", pre: "Asegurar un descanso suficiente para evitar fatiga acumulada a largo plazo." }
                        ];

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2 text-xs">
                            {blocks.map((b, idx) => (
                              <div key={idx} className="bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col justify-between print:border-slate-300">
                                <div>
                                  <div className="flex justify-between items-center mb-1.5 border-b border-slate-150 pb-1">
                                    <span className="font-sans text-indigo-950 font-black tracking-tight text-[10.5px] uppercase print:text-black">{b.name}</span>
                                    <span className={cn(
                                      "text-[9px] font-black uppercase px-2 py-0.5 rounded-full border",
                                      b.priority === 'Alta' ? "bg-emerald-100 text-emerald-700 border-emerald-200 print:border-slate-400 print:bg-slate-100 print:text-black" :
                                      b.priority === 'Media' ? "bg-amber-100 text-amber-700 border-amber-200 print:border-slate-400 print:bg-slate-100 print:text-black" :
                                      "bg-slate-100 text-slate-600 border-slate-150 print:border-slate-400 print:bg-slate-100 print:text-black"
                                    )}>
                                      {b.priority}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] leading-relaxed text-slate-600 print:text-black font-semibold font-sans">
                                    <b className="text-[9px] text-indigo-950 uppercase tracking-wide block print:text-black mb-0.5">Recomendación:</b>
                                    {b.rec}
                                  </p>
                                </div>
                                <div className="mt-2 text-[10px] leading-relaxed text-slate-500 print:text-black font-semibold font-sans">
                                  <b className="text-[#BF5F00] font-black text-[9px] uppercase tracking-wide block print:text-black mb-0.5">⚠️ Precaución:</b>
                                  {b.pre}
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Ajustes Deporte Actual */}
                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-150/80 print:bg-white print:border-slate-300 space-y-2">
                      <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider font-sans">
                        5. SEGUIMIENTO DEL DESARROLLO DEPORTIVO: {data.currentSport || 'General'}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-600 print:text-black font-semibold font-sans">
                        Como joven deportista practicando <span className="text-indigo-700 font-bold">{data.currentSport || 'Multideporte'}</span>, las pautas de maduración biológica deben integrarse de manera coordinada. Es fundamental adaptar los volúmenes totales de saltos, apoyos y el volumen general del entrenamiento para evitar molestias físicas. El progreso deportivo óptimo se fundamenta en un crecimiento sano, un entrenamiento respetuoso con las etapas biológicas y el mantenimiento de una actitud lúdica y disfrutable.
                      </p>
                    </div>

                    {/* Recomendaciones Entrenador y Familia */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2 text-xs">
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 print:bg-white print:border-slate-300 space-y-2.5">
                        <span className="block text-xs font-black text-indigo-900 uppercase tracking-wider font-sans">
                          Para el Entrenador (Orientación)
                        </span>
                        <ul className="list-disc pl-4 space-y-2 text-slate-600 print:text-black font-semibold font-sans">
                          <li>Priorizar el aprendizaje coordinativo y técnico fino frente a demandas de resistencia física o volumétricas extenuantes.</li>
                          <li>Tener flexibilidad y tolerancia ante las transitorias alteraciones espontáneas de la coordinación.</li>
                          <li>Establecer descansos o adaptaciones individuales en tareas repetitivas ante síntomas pasajeros de cansancio.</li>
                        </ul>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 print:bg-white print:border-slate-300 space-y-2.5">
                        <span className="block text-xs font-black text-indigo-900 uppercase tracking-wider font-sans">
                          Para la Familia (Acompañamiento)
                        </span>
                        <ul className="list-disc pl-4 space-y-2 text-slate-600 print:text-black font-semibold font-sans">
                          <li>Garantizar el soporte y afecto incondicional, manteniendo la diversión motriz como eje prioritario.</li>
                          <li>Prestar atención a molestias persistentes en rodilla, talón o espalda, consultando con un profesional cualificado si se mantienen.</li>
                          <li>Facilitar horas suficientes de sueño nocturno (8 a 10 horas) y rutinas ordenadas.</li>
                        </ul>
                      </div>
                    </div>

                    {/* Próxima revisión e informe de uso responsable */}
                    <div className="bg-amber-50/15 border border-amber-100 p-4 rounded-2xl print:bg-white print:border-slate-300 space-y-3">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-amber-100 pb-2 gap-2">
                        <span className="text-xs font-black text-amber-950 uppercase tracking-widest font-sans italic">
                          🛡️ USO RESPONSABLE Y CONSIDERACIONES TÉCNICAS
                        </span>
                        <span className="bg-indigo-600 text-white font-mono text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded print:bg-black print:text-white">
                          PRÓXIMA REVISIÓN PROPUESTA: EN 3 MESES
                        </span>
                      </div>
                      <p className="text-[10.5px] leading-relaxed text-slate-600 print:text-black font-semibold font-sans">
                        Este informe es una <b>herramienta de orientación madurativa</b> diseñada para el seguimiento pedagógico y el acompañamiento en la preparación biomecánica. Se calcula a partir de variables antropométricas de manera indirecta para fines informativos y deportivos. **No es un diagnóstico de salud**, ni sustituye las evaluaciones especializadas clínicas de carácter médico. Queda desaconsejado su uso aislado para fines de selección formal de talento o exclusión infantil, debiendo interpretarse de manera prudente acompañando la valiosa opinión cualificada de entrenadores acreditados y pediatras.
                      </p>
                    </div>

                  </div>
                </div>
              </div>

                {/* Footer Controls */}
                <div className="p-6 bg-slate-50 border-t border-slate-150 flex flex-col gap-4 print:hidden">
                  <div className="bg-amber-50 border border-amber-200/80 p-3 rounded-xl text-[11px] leading-relaxed text-amber-900 font-semibold flex items-start gap-2">
                    <span className="text-sm">💡</span>
                    <p>
                      <b>Nota sobre PDF/Impresión:</b> Si estás usando esta herramienta dentro de la vista previa integrada de un explorador y el botón no responde, haz clic en el botón superior derecho de esta barra de navegación para <b>abrir el aplicativo en una pestaña nueva</b>. Esto habilitará la opción nativa de impresión y guardado como PDF en tu navegador.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 justify-end items-center">
                    <button 
                      type="button"
                      onClick={downloadMarkdownReport} 
                      className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold px-5 py-2.5 rounded-2xl uppercase tracking-widest text-[9px] cursor-pointer transition-colors"
                    >
                      Descargar MD
                    </button>
                    <button 
                      type="button"
                      onClick={downloadHTMLReport} 
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 rounded-2xl uppercase tracking-widest text-[9px] cursor-pointer transition-colors shadow-md active:scale-98"
                    >
                      Descargar HTML Web
                    </button>
                    <button 
                      type="button"
                      onClick={handlePrintReport} 
                      className="bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold px-6 py-3 rounded-2xl uppercase tracking-widest text-[9px] cursor-pointer transition-all shadow-lg flex items-center gap-1.5 active:scale-98 no-print"
                    >
                      🚀 Imprimir / Guardar PDF
                    </button>
                  </div>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Report Modal/Overlay (Vibrant Palette Style) */}
      <AnimatePresence>
        {report && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-indigo-950/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
             <motion.div 
               initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
               className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden max-h-[80vh] flex flex-col border border-indigo-100"
             >
                <div className="p-6 border-b border-indigo-50 bg-indigo-50/50 flex justify-between items-center">
                  <h3 className="text-lg font-black text-indigo-950 uppercase italic tracking-tighter">ANÁLISIS BIOMECÁNICO IA</h3>
                  <button onClick={() => setReport("")} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-indigo-400 hover:text-indigo-600">✕</button>
                </div>
                <div className="p-8 overflow-y-auto text-sm text-slate-600 leading-relaxed font-medium">
                  {report}
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                   <button type="button" onClick={handlePrintReport} className="bg-indigo-600 text-white font-black px-8 py-3 rounded-2xl uppercase tracking-widest text-[10px] shadow-lg no-print select-none cursor-pointer">Imprimir Informe</button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Historial de Progreso y Evolución Modal */}
      <AnimatePresence>
        {selectedAthleteForEvolution && (() => {
          const athlete = selectedAthleteForEvolution;
          const historyList = athlete.history && athlete.history.length > 0 
            ? athlete.history 
            : [
                {
                  id: 'initial',
                  measurementDate: athlete.measurementDate,
                  weightKg: athlete.weightKg,
                  heightCm: athlete.heightCm,
                  sittingHeightCm: athlete.sittingHeightCm,
                  results: athlete.results,
                  specData: athlete.specData,
                  lastUpdated: athlete.lastUpdated
                }
              ];

          // Compute latest metrics
          const latestRecord = historyList[historyList.length - 1];
          const interpMsg = getInterpretiveMessage({
            growthPhase: latestRecord.results.growthPhase,
            maturityOffset: latestRecord.results.maturityOffset,
            gender: athlete.gender,
            sport: athlete.currentSport
          });

          // Prep chart data
          const chartData = historyList.map(item => ({
            fecha: item.measurementDate,
            estimatedAge: item.results.decimalAge.toFixed(1),
            "Estatura (cm)": item.heightCm,
            "Estatura Sentado (cm)": item.sittingHeightCm,
            "Peso (kg)": item.weightKg,
            "Maturity Offset (años)": parseFloat(item.results.maturityOffset.toFixed(2)),
          }));

          return (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/60 backdrop-blur-sm z-[105] flex items-center justify-center p-4 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.93, y: 15 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.93, y: 15 }}
                className="bg-slate-50 w-full max-w-5xl rounded-[32px] shadow-2xl overflow-hidden my-8 border border-indigo-100 flex flex-col max-h-[92vh]"
                onClick={e => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="p-6 border-b border-indigo-50 bg-white flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg font-black italic">
                      {athlete.gender === 'male' ? '♂' : '♀'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-indigo-950 uppercase tracking-tight">{athlete.name}</h3>
                        <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-[8px] rounded text-indigo-500 font-black uppercase">
                          {athlete.currentSport}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                        Historial de Progreso Biológico • Nacimiento: {athlete.birthDate}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedAthleteForEvolution(null)} 
                    className="w-10 h-10 rounded-full bg-slate-50 font-black text-slate-400 hover:text-slate-600 border border-slate-100 flex items-center justify-center shadow-sm cursor-pointer transition-all active:scale-95"
                  >
                    ✕
                  </button>
                </div>

                {/* Modal Body Scroll */}
                <div className="p-6 md:p-8 overflow-y-auto flex-1 grid grid-cols-12 gap-6">
                  
                  {/* LEFT COLUMN: Integrated Charts (7 cols) */}
                  <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-2xs">
                      
                      {/* Interactive Metric Selectors (Tabs) */}
                      <div className="flex items-center justify-between mb-6">
                        <span className="text-[11px] font-black text-indigo-950 uppercase tracking-widest italic flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                          Curva de Desarrollo Temporal
                        </span>
                        
                        <div className="flex bg-slate-100/80 p-0.5 rounded-lg border border-slate-150 text-[9px] font-black uppercase select-none">
                          <button
                            onClick={() => setChartMetric('height')}
                            className={cn(
                              "px-2.5 py-1 rounded-md transition-all cursor-pointer",
                              chartMetric === 'height' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                            )}
                          >Estatura</button>
                          <button
                            onClick={() => setChartMetric('weight')}
                            className={cn(
                              "px-2.5 py-1 rounded-md transition-all cursor-pointer",
                              chartMetric === 'weight' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                            )}
                          >Peso</button>
                          <button
                            onClick={() => setChartMetric('offset')}
                            className={cn(
                              "px-2.5 py-1 rounded-md transition-all cursor-pointer",
                              chartMetric === 'offset' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                            )}
                          >Maduración</button>
                        </div>
                      </div>

                      {/* Responsive Chart Container */}
                      <div className="h-64 sm:h-72 w-full font-mono text-[9px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="fecha" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" domain={['auto', 'auto']} />
                            <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '12px', border: '1px solid #e2e8f0', fontFamily: 'inherit' }} />
                            
                            {chartMetric === 'height' && (
                              <>
                                <Line type="monotone" dataKey="Estatura (cm)" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="Estatura Sentado (cm)" stroke="#a855f7" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                              </>
                            )}
                            {chartMetric === 'weight' && (
                              <Line type="monotone" dataKey="Peso (kg)" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            )}
                            {chartMetric === 'offset' && (
                              <>
                                <ReferenceLine y={0} stroke="#cbd5e1" strokeWidth={2} strokeDasharray="4 4" label={{ value: 'Actual PHV', position: 'top', fill: '#64748b', fontSize: '9px', fontWeight: 'bold' }} />
                                <Line type="monotone" dataKey="Maturity Offset (años)" stroke="#3b82f6" strokeWidth={3} dot={{ r: r => r.payload["Maturity Offset (años)"] >= 0 ? 6 : 4 }} activeDot={{ r: 6 }} />
                              </>
                            )}
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="mt-4 flex flex-wrap justify-between items-center text-[9px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <span>💡 Tip o Guía:</span>
                        {chartMetric === 'height' && <span>La curva morada (Sentado) revela el crecimiento troncal, que se acelera antes del total.</span>}
                        {chartMetric === 'weight' && <span>El repunte del peso acompaña el desarrollo de masa muscular esquelética post-estirón.</span>}
                        {chartMetric === 'offset' && <span>Valores bajo cero (-) se consideran Pre-PHV, y sobre cero (+) representan la fase Post-PHV.</span>}
                      </div>
                    </div>

                    {/* Explicación familiar / entrenadores sobre imprecisiones físicas */}
                    <div className="bg-amber-50/75 border border-amber-100 p-5 rounded-3xl flex gap-4">
                      <span className="text-xl shrink-0 select-none">⚖️</span>
                      <div>
                        <span className="text-[10px] font-black text-amber-950 uppercase tracking-widest block mb-1">
                          ¿Por qué pequeñas imprecisiones en la medición alteran el resultado?
                        </span>
                        <p className="text-[10px] sm:text-[11px] font-semibold text-slate-600 leading-relaxed">
                          La fórmula de predicción biológica (Mirwald 2002) es altamente sensible a la relación matemática entre la <b>estatura total</b> y la <b>estatura sentado</b> (un milímetro de error en el tronco desplaza la proporción de longitud de piernas). Si mides mal la postura sentado, el sistema creerá que el tronco es más corto o más largo de lo real, pudiendo desviar la edad predicha del PHV hasta en 0.5 años. 
                        </p>
                        <p className="text-[9px] text-indigo-950 uppercase font-black tracking-wider mt-2">
                          👉 RECOMENDACIÓN: Realizar siempre tres mediciones consecutivas, tomar el promedio y aplicar el Plano de Frankfurt estrictamente.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Interpretations & Chronology list (5 cols) */}
                  <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
                    
                    {/* Interpretive Automatic Announcement */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-2xs flex flex-col gap-4">
                      <span className="text-[11px] font-black text-indigo-950 uppercase tracking-widest italic flex items-center gap-1.5 border-b border-slate-50 pb-2">
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                        Mensaje Interpretativo Automático
                      </span>
                      
                      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-155 border-l-4 border-l-emerald-500 flex flex-col gap-2">
                        <p className="text-[11px] font-extrabold text-slate-800 leading-relaxed">
                          "{interpMsg}"
                        </p>
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1 block self-end">
                          Última medición registrada el {latestRecord.measurementDate}
                        </span>
                      </div>
                    </div>

                    {/* Chronological List of Records */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-2xs flex flex-col gap-4">
                      <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                        <span className="text-[11px] font-black text-indigo-950 uppercase tracking-widest italic flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-indigo-600" />
                          Historial Cronológico ({historyList.length})
                        </span>
                        
                        <button
                          onClick={() => {
                            setShowQuickAdd(!showQuickAdd);
                          }}
                          className="px-2.5 py-1 text-[9px] font-black uppercase text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 border border-indigo-150 rounded-lg cursor-pointer transition-all"
                        >
                          {showQuickAdd ? 'Cancelar' : '➕ Progresar'}
                        </button>
                      </div>

                      {/* Quick Add Inner Folding Micro-Form */}
                      {showQuickAdd && (
                        <div className="p-4 bg-slate-50/70 border border-slate-150 rounded-2xl flex flex-col gap-3">
                          <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block border-b border-slate-100 pb-1">
                            Añadir Entrada de Progreso
                          </span>
                          
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">Fecha</label>
                              <input 
                                type="date"
                                value={quickAddDate}
                                onChange={e => setQuickAddDate(e.target.value)}
                                className="w-full bg-white p-1.5 border border-slate-200 rounded text-[10px] font-bold"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">Peso (kg)</label>
                              <input 
                                type="number" step="0.1"
                                value={quickAddWeight}
                                onChange={e => setQuickAddWeight(parseFloat(e.target.value) || 0)}
                                className="w-full bg-white p-1.5 border border-slate-200 rounded text-[10px] font-black"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">Estatura total (cm)</label>
                              <input 
                                type="number" step="0.1"
                                value={quickAddHeight}
                                onChange={e => setQuickAddHeight(parseFloat(e.target.value) || 0)}
                                className="w-full bg-white p-1.5 border border-slate-200 rounded text-[10px] font-black"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">Est. sentado (cm)</label>
                              <input 
                                type="number" step="0.1"
                                value={quickAddSitting}
                                onChange={e => setQuickAddSitting(parseFloat(e.target.value) || 0)}
                                className="w-full bg-white p-1.5 border border-slate-200 rounded text-[10px] font-black"
                              />
                            </div>
                          </div>

                          <button
                            onClick={handleQuickAddRecord}
                            className="bg-indigo-600 text-white py-2 text-[9px] font-black uppercase tracking-wider rounded-lg hover:bg-indigo-700 transition-all cursor-pointer shadow-xs mt-1"
                          >
                            📏 Confirmar y Guardar Registro
                          </button>
                        </div>
                      )}

                      {/* History Table List */}
                      <div className="max-h-[220px] overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50">
                        <table className="w-full text-left border-collapse text-[10px]">
                          <thead>
                            <tr className="bg-slate-100 text-[8px] font-black uppercase tracking-widest text-slate-400 border-b border-indigo-50">
                              <th className="py-2.5 px-3">Fecha</th>
                              <th className="py-2 px-2 text-center">Peso</th>
                              <th className="py-2 px-2 text-center">Talla / Sent.</th>
                              <th className="py-2 px-3 text-center">Offset</th>
                              <th className="py-2 px-3 text-right">Acción</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-150">
                            {[...historyList].reverse().map((item, idx) => {
                              const phVal = item.results.growthPhase;
                              return (
                                <tr key={item.id || idx} className="hover:bg-slate-100/50 text-[10px] font-bold text-slate-600">
                                  <td className="py-2 px-3 text-slate-900 font-extrabold font-mono">
                                    {item.measurementDate}
                                  </td>
                                  <td className="py-2 px-2 text-center font-mono font-semibold">
                                    {item.weightKg.toFixed(1)} kg
                                  </td>
                                  <td className="py-2 px-2 text-center font-mono font-semibold">
                                    {item.heightCm.toFixed(1)} / {item.sittingHeightCm.toFixed(1)} cm
                                  </td>
                                  <td className="py-2 px-3 text-center">
                                    <span className={cn(
                                      "inline-block px-1.5 py-0.2 rounded text-[7px] font-black uppercase tracking-tight border leading-none",
                                      phVal === 'pre-phv' ? "bg-indigo-50 border-indigo-150 text-indigo-700" :
                                      phVal === 'phv' ? "bg-amber-50 border-amber-300 text-amber-700 font-black animate-none" :
                                      "bg-emerald-50 border-emerald-150 text-emerald-700"
                                    )}>
                                      {item.results.maturityOffset > 0 ? `+${item.results.maturityOffset.toFixed(2)}` : item.results.maturityOffset.toFixed(2)}
                                    </span>
                                  </td>
                                  <td className="py-2 px-3 text-right">
                                    <button
                                      disabled={historyList.length <= 1}
                                      onClick={() => handleDeleteHistoryRecord(item.id)}
                                      className="p-1 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-md transition-all cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                                      title="Eliminar este hito de medición"
                                    >
                                      🗑️
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Modal Footer */}
                <div className="p-6 bg-white border-t border-slate-105 flex justify-between items-center shrink-0">
                  <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest italic flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                    Registros encriptados localmente (localStorage) 
                  </div>
                  <button 
                    onClick={() => setSelectedAthleteForEvolution(null)} 
                    className="bg-indigo-600 text-white font-black px-8 py-3 rounded-2xl uppercase tracking-widest text-[10px] shadow-md hover:bg-indigo-700 transition-all select-none active:scale-95"
                  >
                    Cerrar Vista
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Manual de Medición Modal Integrado y Protocolo Interactivo Paso a Paso */}
      <AnimatePresence>
        {showProtocolWizard && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-[110] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
            onClick={() => setShowProtocolWizard(false)}
          >
            <motion.div 
              initial={{ scale: 0.96, y: 12 }} 
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-250 flex flex-col my-4 max-h-[92vh]"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md">
                    <Activity className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-900 tracking-wider uppercase">MODO PROTOCOLO INTERACTIVO</h3>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none mt-1">
                      Asistente de Medición en Tiempo Real • ISAK Standard
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowProtocolWizard(false)} 
                  className="w-8 h-8 rounded-full bg-white shadow-xs flex items-center justify-center text-slate-400 hover:text-slate-900 border border-slate-100 transition-colors cursor-pointer text-sm font-black"
                  aria-label="Cerrar"
                >
                  ✕
                </button>
              </div>

              {/* Progress Stepper Navigation */}
              <div className="bg-slate-50/50 border-b border-slate-100 px-6 py-3.5 shrink-0">
                <div className="flex items-center justify-between max-w-2xl mx-auto">
                  {[
                    { s: 1, label: "1. Preparación" },
                    { s: 2, label: "2. Peso Corporal" },
                    { s: 3, label: "3. Estatura" },
                    { s: 4, label: "4. Estatura sentado" },
                    { s: 5, label: "5. Revisión" }
                  ].map((item, idx) => {
                    const isCompleted = wizardStep > item.s;
                    const isActive = wizardStep === item.s;
                    return (
                      <React.Fragment key={item.s}>
                        {idx > 0 && (
                          <div className={cn(
                            "flex-1 h-0.5 mx-2 transition-all duration-350",
                            wizardStep >= item.s ? "bg-indigo-600" : "bg-slate-200"
                          )} />
                        )}
                        <button
                          onClick={() => setWizardStep(item.s as 1|2|3|4|5)}
                          className="flex flex-col items-center gap-1 group focus:outline-none"
                        >
                          <div className={cn(
                            "w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all border shadow-xs duration-300",
                            isActive 
                              ? "bg-indigo-600 border-indigo-600 text-white ring-4 ring-indigo-100" 
                              : isCompleted 
                                ? "bg-emerald-600 border-emerald-600 text-white" 
                                : "bg-white border-slate-200 text-slate-400 hover:border-slate-400 hover:text-slate-700"
                          )}>
                            {isCompleted ? "✓" : item.s}
                          </div>
                          <span className={cn(
                            "hidden sm:inline text-[9px] font-black uppercase tracking-wider",
                            isActive ? "text-indigo-600" : isCompleted ? "text-emerald-650" : "text-slate-450"
                          )}>
                            {item.label}
                          </span>
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Body Section */}
              <div className="overflow-y-auto p-6 flex-1 max-h-[calc(92vh-180px)]">
                
                {/* STEP 1: PREPARATION */}
                {wizardStep === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-5 bg-gradient-to-tr from-slate-50 to-indigo-50/30 p-5 rounded-2xl border border-indigo-100/30 flex flex-col items-center">
                      <div className="w-16 h-16 rounded-3xl bg-indigo-50 flex items-center justify-center shadow-xs mb-4 text-indigo-600/80">
                        <FileCheck className="w-8 h-8" />
                      </div>
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest text-center">Fase de Preparación</h4>
                      <p className="text-[10.5px] leading-relaxed text-slate-500 font-medium text-center mt-2 max-w-xs">
                        Para salvaguardar la confiabilidad y validez de la estimación del PHV deportivo, confirme los siguientes criterios pre-evaluación.
                      </p>
                    </div>

                    <div className="md:col-span-7 space-y-4">
                      <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-450 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                        Lista de Control Obligatoria (Filtro Técnico)
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { key: 'descalzo', label: "Deportista descalzo", desc: "Sin calcetines gruesos, zapatos ni plantillas de altura." },
                          { key: 'ropaLigera', label: "Ropa ligera", desc: "Shorts y camiseta ligera para evitar excesos de masa en báscula." },
                          { key: 'materialPreparado', label: "Material preparado", desc: "Equipos antropométricos colocados a nivel sobre plano recto." },
                          { key: 'fechaRegistrada', label: "Fecha de medición", desc: "Calendario de evaluación al día para determinar la edad decimal justa." },
                          { key: 'basculaEstable', label: "Báscula estable", desc: "Base sólida sin desniveles ni alfombras de absorción de masa." },
                          { key: 'tallimetroPreparado', label: "Tallímetro o pared preparada", desc: "Pared vertical regular con plano a plomo o tallímetro rígido." },
                        ].map((item) => {
                          const isChecked = prepChecklist[item.key as keyof typeof prepChecklist];
                          return (
                            <button
                              key={item.key}
                              onClick={() => setPrepChecklist(prev => ({ ...prev, [item.key]: !isChecked }))}
                              className={cn(
                                "flex items-start gap-3 p-3 rounded-xl border text-left transition-all group cursor-pointer duration-200",
                                isChecked 
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-950" 
                                  : "bg-slate-50/50 border-slate-100 hover:border-slate-300 hover:bg-white text-slate-800"
                              )}
                            >
                              <div className={cn(
                                "w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5",
                                isChecked ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 bg-white group-hover:border-slate-400"
                              )}>
                                {isChecked && <span className="text-[9px] font-black">✓</span>}
                              </div>
                              <div>
                                <p className="text-[10.5px] font-black leading-none">{item.label}</p>
                                <p className={cn("text-[9px] mt-1 font-semibold leading-relaxed", isChecked ? "text-emerald-700" : "text-slate-400")}>{item.desc}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Manual Calendar Selector in Prep */}
                      <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl space-y-1.5 mt-2">
                        <label className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider">Fecha de la Toma de Datos</label>
                        <input 
                          type="date"
                          value={wizardDate}
                          onChange={e => {
                            setWizardDate(e.target.value);
                            setPrepChecklist(prev => ({ ...prev, fechaRegistrada: !!e.target.value }));
                          }}
                          className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-extrabold focus:outline-indigo-600 w-full"
                        />
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setWizardStep(2);
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] tracking-widest uppercase px-6 py-3 rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-2 active:scale-95"
                        >
                          Empezar medición
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: BODY WEIGHT */}
                {wizardStep === 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    
                    {/* Visual Vector Illustration */}
                    <div className="md:col-span-12 lg:col-span-5 flex flex-col gap-3">
                      <div className="bg-slate-50 rounded-2xl border border-slate-150 p-4 flex items-center justify-center relative aspect-square max-h-64 shadow-inner">
                        <svg viewBox="0 0 160 140" className="w-full h-full text-orange-600 p-4">
                          <ellipse cx="80" cy="90" rx="60" ry="30" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="2.5" />
                          <ellipse cx="80" cy="94" rx="56" ry="28" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
                          <ellipse cx="58" cy="90" rx="10" ry="16" fill="currentColor" opacity="0.08" transform="rotate(-8, 58, 90)" />
                          <ellipse cx="102" cy="90" rx="10" ry="16" fill="currentColor" opacity="0.08" transform="rotate(8, 102, 90)" />
                          <rect x="62" y="32" width="36" height="18" rx="4" fill="#111827" stroke="#ea580c" strokeWidth="1.5" />
                          <text x="80" y="44" fill="#ea580c" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                            {weightSummary.val > 0 ? `${weightSummary.val}` : "00.0"}
                          </text>
                        </svg>
                        <div className="absolute top-3 left-3 bg-orange-950 text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Báscula Digital de Precisión
                        </div>
                      </div>
                      
                      {/* Study Guide Mini card */}
                      <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl border border-slate-850">
                        <div className="flex items-center gap-1.5 text-orange-400 mb-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span className="text-[8.5px] font-black uppercase tracking-widest leading-none">Importancia en el PHV</span>
                        </div>
                        <p className="text-[10px] leading-relaxed text-slate-350 font-medium leading-normal">
                          La masa corporal total determina la carga alométrica metabólica y la dosificación adaptativa del volumen de fuerza.
                        </p>
                      </div>
                    </div>

                    {/* Controls & Inputs */}
                    <div className="md:col-span-12 lg:col-span-7 space-y-4">
                      <div>
                        <span className="text-[8px] font-black tracking-widest uppercase text-orange-700 bg-orange-50 border border-orange-150 px-2 py-0.5 rounded">
                          PRUEBA 1/3 • ESTÁNDAR ISAK
                        </span>
                        <h4 className="text-base font-black text-slate-900 mt-1 uppercase">Peso Corporal Total</h4>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl space-y-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-slate-450 tracking-wider">Instrucciones de Posicionamiento</p>
                        <ul className="grid grid-cols-1 gap-1.5">
                          {[
                            "<b>Nivelación exacta:</b> Asegúrese de que la báscula no tambalee sobre baldosas u otras superficies.",
                            "<b>Balanza a cero:</b> Encender e iniciar la calibración a 0.0 kg antes de subir el deportista.",
                            "<b>Distribución estática:</b> Parado en el centro, brazos relajados al costado, mirada inmóvil al frente.",
                            "<b>Mínima ropa:</b> Evaluar con shorts sin objetos, descalzo tras acudir al baño preferentemente."
                          ].map((inst, i) => (
                            <li key={i} className="flex gap-2 items-start text-[10.5px] leading-snug text-slate-650 font-medium">
                              <span className="text-orange-500 shrink-0 font-black">0{i+1}.</span>
                              <span dangerouslySetInnerHTML={{ __html: inst }} />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Weight entry */}
                      <div className="space-y-3.5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-450">Toma de Peso</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider">Peso 1 (kg)</label>
                            <input 
                              type="number" step="0.1" placeholder="ej. 45.3"
                              value={weightM1}
                              onChange={e => setWeightM1(e.target.value)}
                              className="bg-white border border-slate-200 focus:border-orange-550 focus:outline-none rounded-xl px-4 py-3 text-sm font-black text-slate-900 w-full"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider">Peso 2 (kg)</label>
                            <input 
                              type="number" step="0.1" placeholder="ej. 45.4"
                              value={weightM2}
                              onChange={e => setWeightM2(e.target.value)}
                              className="bg-white border border-slate-200 focus:border-orange-550 focus:outline-none rounded-xl px-4 py-3 text-sm font-black text-slate-900 w-full"
                            />
                          </div>
                        </div>

                        {/* Optional Measurement 3: Conditional Trigger */}
                        {weightSummary.requireM3 && (
                          <motion.div 
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2.5"
                          >
                            <div className="flex gap-2 items-start text-[11px] text-amber-900 font-bold leading-normal">
                              <span className="text-lg">⚠️</span>
                              <div>
                                <p className="font-extrabold uppercase text-[9px] tracking-widest text-amber-850">Se requiere Tercer Peso de Control (Peso 3)</p>
                                <p className="mt-0.5 font-semibold text-amber-700">
                                  La diferencia entre Peso 1 y Peso 2 es de <b className="underline font-mono">{weightSummary.diff} kg</b> (supera el límite de tolerancia de 0.5 kg). Complete el registro de Peso 3.
                                </p>
                              </div>
                            </div>
                            <div className="space-y-1 max-w-xs">
                              <label className="text-[9px] font-extrabold uppercase text-amber-850 tracking-wider">Peso 3 (Opcional, kg)</label>
                              <input 
                                type="number" step="0.1" placeholder="ej. 45.3"
                                value={weightM3}
                                onChange={e => setWeightM3(e.target.value)}
                                className="bg-white border border-amber-300 focus:border-orange-500 focus:outline-none rounded-lg px-3 py-2 text-xs font-black text-slate-900 w-full"
                              />
                            </div>
                          </motion.div>
                        )}

                        {/* Calculations display panel */}
                        {weightSummary.val > 0 && (
                          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex justify-between items-center py-3">
                            <div>
                              <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Peso Resultante Confirmado</p>
                              <p className="text-xl font-black text-indigo-950 mt-0.5">
                                {weightSummary.val} <span className="text-xs font-bold text-slate-400">kg</span>
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Desviación M1-M2</p>
                              <p className={cn(
                                "text-xs font-black font-mono mt-0.5",
                                weightSummary.diff > 0.5 ? "text-amber-600" : "text-emerald-600"
                              )}>
                                {weightM2 ? `${weightSummary.diff} kg` : "Pendiente Peso 2"}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <button
                          type="button"
                          onClick={() => setWizardStep(1)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-[9px] tracking-widest uppercase px-5 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95"
                        >
                          Volver al Check
                        </button>
                        <button
                          type="button"
                          onClick={() => setWizardStep(3)}
                          disabled={!weightSummary.valid}
                          className={cn(
                            "font-black text-[10px] tracking-widest uppercase px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-1.5 active:scale-95",
                            weightSummary.valid 
                              ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer" 
                              : "bg-slate-150 text-slate-405 border border-slate-200/50 cursor-not-allowed"
                          )}
                        >
                          Siguiente: Estatura
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: TOTAL HEIGHT */}
                {wizardStep === 3 && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    
                    {/* Visual Vector Illustration */}
                    <div className="md:col-span-12 lg:col-span-5 flex flex-col gap-3">
                      <div className="bg-slate-50 rounded-2xl border border-slate-150 p-4 flex items-center justify-center relative aspect-square max-h-64 shadow-inner">
                        <svg viewBox="0 0 160 220" className="w-full h-full text-indigo-600 p-2">
                          <line x1="10" y1="200" x2="150" y2="200" stroke="#312e81" strokeWidth="3" />
                          <line x1="130" y1="20" x2="130" y2="200" stroke="#4f46e5" strokeWidth="2" strokeDasharray="4 2" />
                          {[30, 50, 70, 90, 110, 130, 150, 170, 190].map((y, i) => (
                            <line key={i} x1="124" y1={y} x2="130" y2={y} stroke="#4f46e5" strokeWidth="1.5" />
                          ))}
                          <circle cx="80" cy="50" r="14" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="2" />
                          <rect x="77" y="64" width="6" height="10" fill="currentColor" opacity="0.3" />
                          <path d="M70,74 L90,74 L92,130 L85,130 L85,198 L75,198 L75,130 L68,130 Z" fill="currentColor" opacity="0.25" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M66,75 L69,120 A2,2 0 0,0 72,120 L72,75 Z" fill="currentColor" opacity="0.15" />
                          <path d="M94,75 L91,120 A2,2 0 0,0 88,120 L88,75 Z" fill="currentColor" opacity="0.15" />
                          <path d="M73,198 L76,198 M84,198 L88,198" stroke="#312e81" strokeWidth="2" />
                          <circle cx="75" cy="130" r="3" fill="#f43f5e" />
                          <circle cx="75" cy="80" r="3" fill="#f43f5e" />
                          <line x1="60" y1="50" x2="140" y2="50" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 3" />
                          <circle cx="80" cy="42" r="3.5" fill="#f43f5e" />
                          <path d="M110,36 L130,36 L130,40 L110,40 Z" fill="#4f46e5" />
                        </svg>
                        <div className="absolute top-3 left-3 bg-indigo-950 text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Tallímetro (Lectura de Pie)
                        </div>
                      </div>
                      
                      {/* Study Guide Mini card */}
                      <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl border border-slate-850">
                        <div className="flex items-center gap-1.5 text-indigo-400 mb-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span className="text-[8.5px] font-black uppercase tracking-widest leading-none">Importancia en el PHV</span>
                        </div>
                        <p className="text-[10px] leading-relaxed text-slate-350 font-medium leading-normal">
                          La velocidad de crecimiento óseo longitudinal es el pilar de predicción Mirwald. Pequeños milímetros de desvío distorsionan la fecha de disparo del ritmo hormonal.
                        </p>
                      </div>
                    </div>

                    {/* Controls & Inputs */}
                    <div className="md:col-span-12 lg:col-span-7 space-y-4">
                      <div>
                        <span className="text-[8px] font-black tracking-widest uppercase text-teal-700 bg-teal-50 border border-teal-150 px-2 py-0.5 rounded">
                          PRUEBA 2/3 • ESTÁNDAR ISAK
                        </span>
                        <h4 className="text-base font-black text-slate-900 mt-1 uppercase">Estatura Total de Pie</h4>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl space-y-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-slate-450 tracking-wider">Instrucciones de Posicionamiento</p>
                        <ul className="grid grid-cols-1 gap-1.5">
                          {[
                            "<b>Contacto en 4 puntos:</b> Talones, glúteos, escápulas y cabeza firmes sobre la regla vertical.",
                            "<b>Plano de Frankfurt a escuadra:</b> Mirada al frente en línea recta horizontal con el eje auditivo.",
                            "<b>Tracción mastoidea leve:</b> El evaluador aplica tracción hacia arriba desde las apófisis mastoides.",
                            "<b>Apnea inspiratoria:</b> Medir durante inhalación suave y profunda para estilar las vértebras corporales."
                          ].map((inst, i) => (
                            <li key={i} className="flex gap-2 items-start text-[10.5px] leading-snug text-slate-650 font-medium">
                              <span className="text-indigo-500 shrink-0 font-black">0{i+1}.</span>
                              <span dangerouslySetInnerHTML={{ __html: inst }} />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Double measurement entry */}
                      <div className="space-y-3.5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-450">Toma de Muestras (Antropometría)</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider">Medición 1 (cm)</label>
                            <input 
                              type="number" step="0.1" placeholder="ej. 155.4"
                              value={heightM1}
                              onChange={e => setHeightM1(e.target.value)}
                              className="bg-white border border-slate-200 focus:border-indigo-550 focus:outline-none rounded-xl px-4 py-3 text-sm font-black text-slate-900 w-full"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider">Medición 2 (cm)</label>
                            <input 
                              type="number" step="0.1" placeholder="ej. 155.6"
                              value={heightM2}
                              onChange={e => setHeightM2(e.target.value)}
                              className="bg-white border border-slate-200 focus:border-indigo-550 focus:outline-none rounded-xl px-4 py-3 text-sm font-black text-slate-900 w-full"
                            />
                          </div>
                        </div>

                        {/* Optional Measurement 3: Conditional Trigger */}
                        {heightSummary.requireM3 && (
                          <motion.div 
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2.5"
                          >
                            <div className="flex gap-2 items-start text-[11px] text-amber-900 font-bold leading-normal">
                              <span className="text-lg">⚠️</span>
                              <div>
                                <p className="font-extrabold uppercase text-[9px] tracking-widest text-amber-800">Se requiere Tercera Medición de Control</p>
                                <p className="mt-0.5 font-semibold text-amber-700">
                                  La diferencia entre M1 y M2 es de <b className="underline font-mono">{heightSummary.diff} cm</b> (supera el límite de tolerancia de 0.5 cm). Complete un tercer registro.
                                </p>
                              </div>
                            </div>
                            <div className="space-y-1 max-w-xs">
                              <label className="text-[9px] font-extrabold uppercase text-amber-850 tracking-wider">Medición 3 (Control, cm)</label>
                              <input 
                                type="number" step="0.1" placeholder="ej. 155.5"
                                value={heightM3}
                                onChange={e => setHeightM3(e.target.value)}
                                className="bg-white border border-amber-300 focus:border-indigo-550 focus:outline-none rounded-lg px-3 py-2 text-xs font-black text-slate-900 w-full"
                              />
                            </div>
                          </motion.div>
                        )}

                        {/* Calculations display panel */}
                        {heightSummary.mean > 0 && (
                          <div className="bg-slate-50/60 border border-slate-100 p-4 rounded-xl flex justify-between items-center py-3">
                            <div>
                              <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Media del Protocolo</p>
                              <p className="text-xl font-black text-indigo-950 mt-0.5">
                                {heightSummary.mean} <span className="text-xs font-bold text-slate-400">cm</span>
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Desviación M1-M2</p>
                              <p className={cn(
                                "text-xs font-black font-mono mt-0.5",
                                heightSummary.diff > 0.5 ? "text-amber-600" : "text-emerald-600"
                              )}>
                                {heightM2 ? `${heightSummary.diff} cm` : "Pendiente M2"}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <button
                          type="button"
                          onClick={() => setWizardStep(2)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-[9px] tracking-widest uppercase px-5 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95"
                        >
                          Volver a Peso
                        </button>
                        <button
                          type="button"
                          onClick={() => setWizardStep(4)}
                          disabled={!heightSummary.valid}
                          className={cn(
                            "font-black text-[10px] tracking-widest uppercase px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-1.5 active:scale-95",
                            heightSummary.valid 
                              ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer" 
                              : "bg-slate-150 text-slate-405 border border-slate-200/50 cursor-not-allowed"
                          )}
                        >
                          Siguiente: Torso
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: SITTING HEIGHT */}
                {wizardStep === 4 && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    
                    {/* Visual Vector Illustration */}
                    <div className="md:col-span-12 lg:col-span-5 flex flex-col gap-3">
                      <div className="bg-slate-50 rounded-2xl border border-slate-150 p-4 flex items-center justify-center relative aspect-square max-h-64 shadow-inner">
                        <svg viewBox="0 0 160 220" className="w-full h-full text-rose-600 p-2">
                          <rect x="50" y="130" width="60" height="70" fill="#be123c" opacity="0.12" stroke="#be123c" strokeWidth="2" />
                          <line x1="10" y1="200" x2="150" y2="200" stroke="#9f1239" strokeWidth="3" />
                          <line x1="45" y1="20" x2="45" y2="200" stroke="#be123c" strokeWidth="2" strokeDasharray="4 2" />
                          {[30, 50, 70, 90, 110, 130, 150, 170, 190].map((y, i) => (
                            <line key={i} x1="41" y1={y} x2="45" y2={y} stroke="#be123c" strokeWidth="1.5" />
                          ))}
                          <circle cx="80" cy="50" r="14" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="2" />
                          <rect x="77" y="64" width="6" height="10" fill="currentColor" opacity="0.3" />
                          <path d="M70,74 L90,74 L88,130 L120,130 L120,140 L80,140 L78,130 L70,130 Z" fill="currentColor" opacity="0.25" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M120,135 L120,188 L110,188 L110,135 Z" fill="currentColor" opacity="0.15" />
                          <line x1="50" y1="50" x2="140" y2="50" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 3" />
                          <circle cx="80" cy="42" r="3.5" fill="#f43f5e" />
                          <circle cx="78" cy="80" r="3" fill="#f43f5e" />
                          <circle cx="79" cy="120" r="3" fill="#f43f5e" />
                          <path d="M35,60 L35,130" stroke="#9f1239" strokeWidth="1.5" />
                        </svg>
                        <div className="absolute top-3 left-3 bg-rose-955 text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Cajón / Estatura Sentado (Torso)
                        </div>
                      </div>
                      
                      {/* Study Guide Mini card */}
                      <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl border border-slate-850">
                        <div className="flex items-center gap-1.5 text-rose-400 mb-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span className="text-[8.5px] font-black uppercase tracking-widest leading-none">Importancia en el PHV</span>
                        </div>
                        <p className="text-[10px] leading-relaxed text-slate-350 font-medium leading-normal">
                          Diferencia la maduración ósea del tronco frente a las extremidades de forma diferencial. Las piernas crecen antes, siendo este desequilibrio lineal la clave matemática fundamental.
                        </p>
                      </div>
                    </div>

                    {/* Controls & Inputs */}
                    <div className="md:col-span-12 lg:col-span-7 space-y-4">
                      <div>
                        <span className="text-[8px] font-black tracking-widest uppercase text-rose-700 bg-rose-50 border border-rose-150 px-2 py-0.5 rounded">
                          PRUEBA 3/3 • ESTÁNDAR ISAK
                        </span>
                        <h4 className="text-base font-black text-slate-900 mt-1 uppercase">Estatura Sentado (Tronco)</h4>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl space-y-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-slate-455 tracking-wider">Instrucciones de Posicionamiento</p>
                        <ul className="grid grid-cols-1 gap-1.5">
                          {[
                            "<b>Banco antropométrico sólido:</b> Sentado en cajón rígido con altura pre-calibrada y resto.",
                            "<b>Contacto espinal total:</b> Sacro y escápulas alineadas verticalmente contra el tallímetro.",
                            "<b>Ángulo femoral de 90°:</b> Rodillas dobladas estables con muslos horizontales, sin encorvar.",
                            "<b>Tracción y apnea rectal:</b> Inhalación honda, tracción mastoidea del evaluador para elongar torso."
                          ].map((inst, i) => (
                            <li key={i} className="flex gap-2 items-start text-[10.5px] leading-snug text-slate-650 font-medium font-semibold font-semibold">
                              <span className="text-rose-500 shrink-0 font-black">0{i+1}.</span>
                              <span dangerouslySetInnerHTML={{ __html: inst }} />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Double measurement entry */}
                      <div className="space-y-3.5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-450">Toma de Muestras (Antropometría)</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider">Medición 1 (cm)</label>
                            <input 
                              type="number" step="0.1" placeholder="ej. 80.2"
                              value={sittingM1}
                              onChange={e => setSittingM1(e.target.value)}
                              className="bg-white border border-slate-200 focus:border-rose-550 focus:outline-none rounded-xl px-4 py-3 text-sm font-black text-slate-900 w-full"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider">Medición 2 (cm)</label>
                            <input 
                              type="number" step="0.1" placeholder="ej. 80.4"
                              value={sittingM2}
                              onChange={e => setSittingM2(e.target.value)}
                              className="bg-white border border-slate-200 focus:border-rose-550 focus:outline-none rounded-xl px-4 py-3 text-sm font-black text-slate-900 w-full"
                            />
                          </div>
                        </div>

                        {/* Optional Measurement 3: Conditional Trigger */}
                        {sittingSummary.requireM3 && (
                          <motion.div 
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2.5"
                          >
                            <div className="flex gap-2 items-start text-[11px] text-amber-900 font-bold leading-normal">
                              <span className="text-lg">⚠️</span>
                              <div>
                                <p className="font-extrabold uppercase text-[9px] tracking-widest text-amber-805">Se requiere Tercera Medición de Control</p>
                                <p className="mt-0.5 font-semibold text-amber-700">
                                  La diferencia entre M1 y M2 es de <b className="underline font-mono">{sittingSummary.diff} cm</b> (supera el límite de tolerancia de 0.5 cm). Complete un tercer registro.
                                </p>
                              </div>
                            </div>
                            <div className="space-y-1 max-w-xs">
                              <label className="text-[9px] font-extrabold uppercase text-amber-850 tracking-wider">Medición 3 (Control, cm)</label>
                              <input 
                                type="number" step="0.1" placeholder="ej. 80.3"
                                value={sittingM3}
                                onChange={e => setSittingM3(e.target.value)}
                                className="bg-white border border-rose-500 focus:outline-none rounded-lg px-3 py-2 text-xs font-black text-slate-900 w-full"
                              />
                            </div>
                          </motion.div>
                        )}

                        {/* Calculations display panel */}
                        {sittingSummary.mean > 0 && (
                          <div className="bg-slate-50/60 border border-slate-100 p-4 rounded-xl flex justify-between items-center py-3">
                            <div>
                              <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Media del Protocolo (Torso)</p>
                              <p className="text-xl font-black text-rose-955 mt-0.5">
                                {sittingSummary.mean} <span className="text-xs font-bold text-slate-400">cm</span>
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Desviación M1-M2</p>
                              <p className={cn(
                                "text-xs font-black font-mono mt-0.5",
                                sittingSummary.diff > 0.5 ? "text-amber-600" : "text-emerald-600"
                              )}>
                                {sittingM2 ? `${sittingSummary.diff} cm` : "Pendiente M2"}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <button
                          type="button"
                          onClick={() => setWizardStep(3)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-[9px] tracking-widest uppercase px-5 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95"
                        >
                          Estatura de Pie
                        </button>
                        <button
                          type="button"
                          onClick={() => setWizardStep(5)}
                          disabled={!sittingSummary.valid}
                          className={cn(
                            "font-black text-[10px] tracking-widest uppercase px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-1.5 active:scale-95",
                            sittingSummary.valid 
                              ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer" 
                              : "bg-slate-150 text-slate-405 border border-slate-200/50 cursor-not-allowed"
                          )}
                        >
                          Siguiente: Revisión
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: FINAL REVISION */}
                {wizardStep === 5 && (
                  <div className="space-y-6">
                    <div>
                      <span className="text-[8px] font-black tracking-widest uppercase text-slate-700 bg-slate-50 border border-slate-150 px-2 py-0.5 rounded">
                        REVISIÓN Y CONTROL DE CALIDAD
                      </span>
                      <h4 className="text-base font-black text-slate-900 mt-1 uppercase">Resumen Biométrico</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                      
                      {/* Interactive quality traffic light */}
                      <div className="md:col-span-4 bg-slate-50 rounded-2xl border border-slate-150 p-5 flex flex-col items-center">
                        <h5 className="text-[9px] font-black uppercase text-slate-500 tracking-wider mb-4">Semáforo de Calidad</h5>
                        
                        {/* Physical Traffic Light */}
                        <div className="w-20 bg-slate-900 rounded-3xl p-4 flex flex-col items-center gap-4 border-2 border-slate-800 shadow-xl mb-4">
                          {/* RED LIGHT */}
                          <div className={cn(
                            "w-10 h-10 rounded-full transition-all duration-300 border-2",
                            qualityStatus.level === 'rojo' 
                              ? "bg-rose-500 border-rose-400 shadow-[0_0_15px_#f43f5e] opacity-100" 
                              : "bg-rose-950/40 border-slate-800 opacity-20"
                          )} />
                          {/* YELLOW LIGHT */}
                          <div className={cn(
                            "w-10 h-10 rounded-full transition-all duration-300 border-2",
                            qualityStatus.level === 'amarillo' 
                              ? "bg-amber-500 border-amber-400 shadow-[0_0_15px_#f59e0b] opacity-100" 
                              : "bg-amber-950/40 border-slate-800 opacity-15"
                          )} />
                          {/* GREEN LIGHT */}
                          <div className={cn(
                            "w-10 h-10 rounded-full transition-all duration-300 border-2",
                            qualityStatus.level === 'verde' 
                              ? "bg-emerald-500 border-emerald-400 shadow-[0_0_15px_#10b981] opacity-100" 
                              : "bg-emerald-950/30 border-slate-800 opacity-10"
                          )} />
                        </div>

                        {/* Status Label */}
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
                          qualityStatus.badge
                        )}>
                          {qualityStatus.label}
                        </span>

                        <p className="text-[10px] text-slate-500 font-semibold leading-relaxed text-center mt-3 max-w-[200px]">
                          {qualityStatus.desc}
                        </p>
                      </div>

                      {/* Table summary values */}
                      <div className="md:col-span-8 space-y-4">
                        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                <th className="px-5 py-3.5">Prueba</th>
                                <th className="px-5 py-3.5 text-center">Registros de Toma</th>
                                <th className="px-5 py-3.5 text-right">Resultado Final</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-800">
                              {/* Weight */}
                              <tr className="hover:bg-slate-50/50">
                                <td className="px-5 py-4">
                                  <p className="text-xs font-black text-slate-900 uppercase">Peso Corporal</p>
                                  <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Masa estática descalzo</p>
                                </td>
                                <td className="px-5 py-4 text-center">
                                  <div className="flex justify-center gap-1.5 text-[10px] font-bold font-mono text-slate-500">
                                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">M1: {weightM1 || "-"}</span>
                                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">M2: {weightM2 || "-"}</span>
                                    {weightSummary.requireM3 && (
                                      <span className="bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-amber-700">M3: {weightM3 || "✕"}</span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-5 py-4 text-right">
                                  <b className="text-sm font-black text-orange-650">{weightSummary.val || "-"}</b>
                                  <span className="text-[10px] font-bold text-slate-400 ml-0.5">kg</span>
                                </td>
                              </tr>
                              {/* Height */}
                              <tr className="hover:bg-slate-50/50">
                                <td className="px-5 py-4">
                                  <p className="text-xs font-black text-slate-900 uppercase">Estatura Total</p>
                                  <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">De pie, talones planos</p>
                                </td>
                                <td className="px-5 py-4 text-center">
                                  <div className="flex justify-center gap-1.5 text-[10px] font-bold font-mono text-slate-500">
                                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">M1: {heightM1 || "-"}</span>
                                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">M2: {heightM2 || "-"}</span>
                                    {heightSummary.requireM3 && (
                                      <span className="bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-amber-700">M3: {heightM3 || "✕"}</span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-5 py-4 text-right">
                                  <b className="text-sm font-black text-teal-650">{heightSummary.mean || "-"}</b>
                                  <span className="text-[10px] font-bold text-slate-400 ml-0.5">cm</span>
                                </td>
                              </tr>
                              {/* Sitting Height */}
                              <tr className="hover:bg-slate-50/50">
                                <td className="px-5 py-4">
                                  <p className="text-xs font-black text-slate-900 uppercase">Estatura Sentado</p>
                                  <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Tronco en cajón rígido</p>
                                </td>
                                <td className="px-5 py-4 text-center">
                                  <div className="flex justify-center gap-1.5 text-[10px] font-bold font-mono text-slate-500">
                                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">M1: {sittingM1 || "-"}</span>
                                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">M2: {sittingM2 || "-"}</span>
                                    {sittingSummary.requireM3 && (
                                      <span className="bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-amber-700">M3: {sittingM3 || "✕"}</span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-5 py-4 text-right">
                                  <b className="text-sm font-black text-rose-650">{sittingSummary.mean || "-"}</b>
                                  <span className="text-[10px] font-bold text-slate-400 ml-0.5">cm</span>
                                </td>
                              </tr>
                              {/* Metadata Date */}
                              <tr className="bg-slate-50/40">
                                <td className="px-5 py-3" colSpan={2}>
                                  <p className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wide">Fecha Registrada de Evaluación</p>
                                </td>
                                <td className="px-5 py-3 text-right">
                                  <span className="text-[10.5px] font-bold text-slate-700">{format(new Date(wizardDate), 'dd MMMM, yyyy', { locale: es })}</span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        {/* Coherency alerts if sittingHeight is larger than totalHeight */}
                        {sittingSummary.mean >= heightSummary.mean && heightSummary.mean > 0 && (
                          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 text-rose-955 font-bold text-[11px] leading-relaxed">
                            <span className="text-lg">🚨</span>
                            <div>
                              <p className="text-[10px] font-black uppercase text-rose-800 tracking-wider">Incoherencia de Datos Crítica</p>
                              <p className="font-semibold text-rose-600 mt-1 leading-normal">
                                La Estatura Sentada ({sittingSummary.mean} cm) es mayor o igual que la Estatura Total ({heightSummary.mean} cm). Esto es biológicamente imposible ya que la estatura sentado mide únicamente el tronco del deportista. Revise las tomas de datos.
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-between items-center pt-2">
                          <button
                            type="button"
                            onClick={() => setWizardStep(4)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-[9px] tracking-widest uppercase px-5 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95"
                          >
                            Volver a Estatura Sentado
                          </button>
                          <button
                            type="button"
                            onClick={handleApplyProtocolData}
                            disabled={qualityStatus.level === 'rojo'}
                            className={cn(
                              "font-black text-[10.5px] tracking-widest uppercase px-8 py-3.5 rounded-2xl shadow-xl transition-all flex items-center gap-2 active:scale-95 duration-200",
                              qualityStatus.level !== 'rojo' 
                                ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer hover:shadow-indigo-200" 
                                : "bg-slate-150 text-slate-405 border border-slate-200/50 cursor-not-allowed"
                            )}
                          >
                            Usar estos datos en cálculo PHV
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Footer indicator */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center shrink-0">
                <span className="text-[8.5px] font-black tracking-widest uppercase text-slate-410 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                  Educación de evaluadores: protocolo oficial de crecimiento continuo ISAK
                </span>
                <span className="text-[8.5px] font-black text-indigo-650 cursor-pointer hover:underline uppercase tracking-wide" onClick={() => {
                  // Permitir abrir la ficha del manual antiguo cargado
                  setActiveHelp(wizardStep === 2 ? 'height' : wizardStep === 3 ? 'sitting' : 'weight');
                }}>
                  {wizardStep !== 1 && wizardStep !== 5 ? "📝 Ver Ficha Técnica del Manual" : ""}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manual de Medición Modal (Ficha técnica clásica complementaria) */}
      <AnimatePresence>
        {activeHelp && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-[120] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
            onClick={() => setActiveHelp(null)}
          >
             <motion.div 
                initial={{ scale: 0.96, y: 12 }} 
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 12 }}
                className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-4 max-h-[92vh]"
                onClick={e => e.stopPropagation()}
             >
                {/* Academic Header */}
                <div className="px-5 py-3.5 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-slate-900 flex items-center justify-center shadow-xs">
                      <Calculator className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-[10px] font-black text-slate-900 tracking-wider uppercase">PROTOCOLO ANTROPOMÉTRICO OFICIAL</h3>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">Estándar Científico Internacional (ISAK)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-1.5 bg-slate-200/50 text-slate-600 px-2 py-1 rounded-md text-[9px] font-black tracking-wider uppercase">
                      <Clock className="w-3 h-3 text-slate-500" />
                      Lectura &lt; 30s
                    </div>
                    <button 
                      onClick={() => setActiveHelp(null)} 
                      className="w-7 h-7 rounded-full bg-white shadow-xs flex items-center justify-center text-slate-400 hover:text-slate-900 border border-slate-100 transition-colors cursor-pointer text-xs"
                      aria-label="Cerrar"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Body Content with Responsive Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto divide-y md:divide-y-0 md:divide-x divide-slate-100 max-h-[calc(92vh-110px)]">
                  
                  {/* Left Column: Visual Guide & PHV Impact */}
                  <div className="md:col-span-5 bg-slate-50/50 p-4 flex flex-col gap-3.5">
                    
                    {/* Professional Graphic Frame */}
                    <div className="rounded-xl overflow-hidden bg-slate-200 border border-slate-200 relative shadow-inner aspect-[4/3] md:aspect-auto md:h-52 shrink-0">
                      <img 
                        src={HELP_CONTENT[activeHelp].img} 
                        alt={HELP_CONTENT[activeHelp].title}
                        className="w-full h-full object-cover grayscale-0 contrast-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent"></div>
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="bg-slate-900/90 text-[8px] font-black text-white uppercase px-2 py-0.5 rounded-md border border-white/10 tracking-widest [letter-spacing:0.08em]">
                          GUÍA ANATÓMICA
                        </span>
                      </div>
                    </div>

                    {/* Biomechanical PHV Card (Academic Slate) */}
                    <div className="bg-slate-900 text-slate-50 p-4 rounded-xl flex flex-col gap-2 shadow-sm border border-slate-800">
                      <div className="flex items-center gap-1.5 text-indigo-400">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <h4 className="text-[9px] font-black uppercase tracking-widest [letter-spacing:0.07em]">RELEVANCIA EN ESTIMACIÓN PHV</h4>
                      </div>
                      <p className="text-[10.5px] leading-relaxed text-slate-300 font-medium select-none">
                        {HELP_CONTENT[activeHelp].phvInfluence}
                      </p>
                    </div>

                  </div>

                  {/* Right Column: Definition, Protocol & Errors */}
                  <div className="md:col-span-7 p-4 sm:p-5 space-y-4">
                    
                    {/* Header Title */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[8px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 border border-indigo-100/40 px-2 py-0.5 rounded-md">
                          FICHA TÉCNICA
                        </span>
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mt-1">
                          {HELP_CONTENT[activeHelp].title}
                        </h4>
                      </div>
                      <div className="sm:hidden flex items-center gap-1 bg-slate-200/50 text-slate-600 px-2 py-0.5 rounded text-[8px] font-black uppercase">
                        <Clock className="w-2.5 h-2.5 text-slate-500" />
                        &lt; 30s
                      </div>
                    </div>

                    {/* Variable Meaning */}
                    <div className="space-y-1">
                      <h5 className="text-[9px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                        <Info className="w-2.5 h-2.5 text-slate-400" />
                        1. Definición Analítica
                      </h5>
                      <div className="text-[11px] leading-relaxed text-slate-600 font-semibold bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {HELP_CONTENT[activeHelp].meaning}
                      </div>
                    </div>

                    {/* How to Measure correctly */}
                    <div className="space-y-1.5">
                      <h5 className="text-[9px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                        <Activity className="w-2.5 h-2.5 text-emerald-600" />
                        2. Secuencia Procedimental Correcta
                      </h5>
                      <div className="grid grid-cols-1 gap-1.5">
                        {HELP_CONTENT[activeHelp].howToMeasure.map((step, i) => (
                          <div key={i} className="flex gap-2 items-start bg-emerald-50/20 px-3 py-2 rounded-xl border border-emerald-100/10">
                            <div className="w-4 h-4 rounded bg-emerald-600 text-white flex items-center justify-center text-[9px] font-black shrink-0 shadow-xs">
                              {i + 1}
                            </div>
                            <p className="text-[10.5px] font-medium text-slate-600 leading-snug pt-0.5" dangerouslySetInnerHTML={{ __html: step }}></p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Common Errors */}
                    <div className="space-y-1.5 bg-rose-50/15 p-3 rounded-xl border border-rose-100/30">
                      <h5 className="text-[9px] font-black uppercase text-rose-700 tracking-wider flex items-center gap-1.5">
                        <AlertTriangle className="w-2.5 h-2.5 text-rose-500" />
                        3. Desviaciones Técnicas (A Evitar)
                      </h5>
                      <ul className="space-y-1.5">
                        {HELP_CONTENT[activeHelp].frequentErrors.map((error, i) => (
                          <li key={i} className="flex gap-2 items-start text-[10.5px] font-medium text-rose-950 leading-snug">
                            <span className="text-rose-500 shrink-0 text-[10px] mt-0.5">✕</span>
                            <span dangerouslySetInnerHTML={{ __html: error }}></span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                </div>

                {/* Footer close button */}
                <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
                  <button 
                    onClick={() => setActiveHelp(null)}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-6 rounded-lg uppercase tracking-wider text-[9px] shadow-sm hover:shadow transition-all cursor-pointer active:scale-98"
                  >
                    Entendido, Cerrar Guía
                  </button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="bg-indigo-950 text-white px-8 py-6 flex flex-col md:flex-row justify-between items-center mt-auto">
        <div className="flex items-center gap-6 mb-4 md:mb-0">
          <div className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
            Seguimiento de Desarrollo: <span className="text-white">ACTIVO</span>
          </div>
          <div className="hidden md:block w-px h-4 bg-indigo-800"></div>
          <div className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
            Metodología: <span className="text-white">Mirwald 2002</span>
          </div>
        </div>
        <div className="flex gap-6">
          <span className="text-[9px] uppercase font-black text-indigo-400 tracking-widest">Validación Científica</span>
          <span className="text-[9px] uppercase font-black text-indigo-400 tracking-widest">Sport Science Lab</span>
        </div>
      </footer>
    </div>
  );
}
