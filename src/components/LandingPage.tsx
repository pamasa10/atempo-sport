import React from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  ShieldAlert, 
  TrendingUp, 
  Sparkles, 
  Dumbbell, 
  UserCheck, 
  Users, 
  ArrowRight, 
  Zap, 
  Target, 
  Play, 
  ShieldCheck, 
  BookOpen,
  CheckCircle2,
  Heart
} from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  onDemo: () => void;
}

export default function LandingPage({ onStart, onDemo }: LandingPageProps) {
  return (
    <div className="flex-1 overflow-x-hidden bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#F0F9FF] py-6 px-4 md:px-8">
      {/* Container Principal con Ancho Controlado */}
      <div className="max-w-6xl mx-auto space-y-12 pb-16">
        
        {/* HERO SECTION */}
        <section className="relative text-center max-w-4xl mx-auto space-y-6 pt-6 animate-fade-in">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-150 px-4 py-1.5 rounded-full select-none"
          >
            <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
            <span className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">
              Orientación madurativa para deporte base
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-indigo-950 uppercase italic tracking-tighter leading-none"
          >
            Entrena al ritmo <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-800">
              de cada deportista
            </span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="space-y-4"
          >
            <p className="text-sm md:text-md text-slate-705 max-w-2xl mx-auto font-bold leading-relaxed">
              Atempo Sport estima el estado madurativo del joven deportista y transforma esa información en un plan de acción para adaptar carga, técnica, recuperación y seguimiento.
            </p>
            <p className="text-xs text-indigo-700 font-extrabold uppercase tracking-wide">
              ✨ No selecciona talento. No excluye deportistas. Ayuda a entrenar mejor.
            </p>
            <p className="text-xs md:text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
              En el deporte base, dos jóvenes de la misma edad pueden encontrarse en momentos madurativos muy diferentes. Atempo Sport ayuda a interpretar esa diferencia mediante PHV/maturity offset y ofrece orientaciones prudentes para ajustar el entrenamiento al ritmo de crecimiento.
            </p>
          </motion.div>

          {/* Botones de Acción de Alto Impacto */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-3"
          >
            <button
              onClick={onStart}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-8 py-4 rounded-2xl uppercase tracking-widest text-[11px] cursor-pointer transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:translate-y-[-1px] active:translate-y-0 active:scale-98 flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Empezar evaluación
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onDemo}
              className="w-full sm:w-auto bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-extrabold px-8 py-4 rounded-2xl uppercase tracking-widest text-[11px] cursor-pointer transition-all shadow-sm hover:border-slate-300 hover:translate-y-[-1px] active:translate-y-0 active:scale-98 flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 text-emerald-650 fill-emerald-600" />
              Ver informe de muestra
            </button>
          </motion.div>
        </section>

        {/* BENTO-GRID: EL RETO Y LA SOLUCIÓN */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4">
          
          {/* Tarjeta de Problema Solucionado */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-7 bg-white p-8 rounded-[36px] border border-slate-100 shadow-sm flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center border border-rose-100">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
              </div>
              <h3 className="text-xl font-black text-indigo-950 uppercase italic tracking-tight">
                El reto: no todos crecen al mismo ritmo
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-semibold">
                La edad cronológica no refleja siempre el momento madurativo del joven deportista. Dos adolescentes de la misma edad pueden diferir en crecimiento, coordinación, fuerza, tolerancia a la carga y respuesta al entrenamiento.
              </p>
              <p className="text-xs sm:text-[13px] text-indigo-900 leading-relaxed font-bold">
                ⚠️ Atempo Sport ayuda a interpretar estas diferencias para evitar decisiones precipitadas basadas solo en el rendimiento actual.
              </p>
            </div>
            <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100">
              <p className="text-[10px] uppercase font-black text-slate-700 tracking-wider">
                💡 Importancia de Adaptar el Ritmo
              </p>
              <p className="text-[11px] text-slate-800 font-bold mt-1">
                La maduración no es una carrera de velocidad. Ofrecer orientaciones adaptadas respeta el desarrollo neuromuscular de cada joven.
              </p>
            </div>
          </motion.div>

          {/* Tarjeta de Propuesta de Valor */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-5 bg-gradient-to-br from-indigo-950 to-indigo-900 text-white p-8 rounded-[36px] flex flex-col justify-between space-y-6 shadow-md"
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-indigo-800/40 flex items-center justify-center border border-indigo-700">
                <Sparkles className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-xl font-black uppercase italic tracking-tight text-white">
                Nuestra propuesta
              </h3>
              <p className="text-xs text-indigo-100 leading-relaxed font-medium">
                Transformamos datos antropométricos sencillos en una orientación madurativa clara, visual y prudente. El objetivo es ayudar a entrenadores, familias y clubes a adaptar cargas, técnica, recuperación y seguimiento.
              </p>
              <p className="text-xs text-indigo-200 leading-relaxed font-bold italic">
                “Atempo Sport no decide por el entrenador: le ofrece información útil para entrenar con más criterio.”
              </p>
            </div>
            <div className="border border-indigo-700 bg-indigo-900/40 p-4 rounded-2xl">
              <p className="text-[10px] uppercase font-black text-indigo-300 tracking-wider">
                📈 Desarrollo a Largo Plazo
              </p>
              <p className="text-[11px] text-white/95 font-bold mt-1">
                Acompañar sin forzar, reduciendo el riesgo de lesiones de sobreuso y promoviendo una vida físicamente activa.
              </p>
            </div>
          </motion.div>
        </section>

        {/* PÚBLICO OBJETIVO Y SUS BENEFICIOS */}
        <section className="space-y-6 pt-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black text-indigo-950 uppercase italic tracking-tight">
              Diseñado para el deporte base
            </h2>
            <p className="text-xs text-slate-505 font-bold uppercase tracking-wider">
              Una herramienta útil para quienes acompañan el desarrollo del joven deportista.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Beneficios para Clubes */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-black text-indigo-950 uppercase tracking-tight">
                  🏆 Clubes y escuelas deportivas
                </h4>
                <p className="text-xs text-slate-650 font-semibold leading-relaxed">
                  Facilita el seguimiento madurativo y ayuda a adaptar cargas en grupos de jóvenes deportistas. Favorece la permanencia, previene el abandono infantil y ayuda a gestionar de forma saludable a los deportistas con un estirón tardío.
                </p>
              </div>
            </motion.div>

            {/* Beneficios para Entrenadores */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-black text-indigo-950 uppercase tracking-tight">
                  👨‍🏫 Entrenadores y preparadores físicos
                </h4>
                <p className="text-xs text-slate-650 font-semibold leading-relaxed">
                  Convierte el PHV en orientaciones prácticas sobre carga, técnica, recuperación y prevención. Olvida las estimaciones subjetivas y añade pautas claras a tus entrenamientos basados en el pico de velocidad de crecimiento de cada niño.
                </p>
              </div>
            </motion.div>

            {/* Beneficios para Familias */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-black text-indigo-950 uppercase tracking-tight">
                  🏠 Familias y tutores
                </h4>
                <p className="text-xs text-slate-650 font-semibold leading-relaxed">
                  Ayuda a comprender que cada joven crece a su ritmo y que el rendimiento actual no debe interpretarse de forma aislada. Explica con empatía las fluctuaciones temporales de la coordinación o los picos de fatiga escolar.
                </p>
              </div>
            </motion.div>

          </div>
        </section>

        {/* USO RESPONSABLE CARD DE RESPONSABILIDAD */}
        <section className="bg-amber-50/65 p-6 md:p-8 rounded-[36px] border border-amber-200">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
            <h3 className="text-xs font-black text-amber-955 uppercase tracking-wide italic">
              Compromiso con un deporte base saludable y ético
            </h3>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed font-semibold">
            Atempo Sport promueve un uso responsable de la información madurativa. Su objetivo es acompañar el desarrollo, no etiquetar ni excluir.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 mt-2 text-[11px] leading-relaxed text-amber-900 border-t border-amber-200">
            <div>
              <p className="font-extrabold uppercase mb-0.5 text-amber-950">🚫 No diagnostica</p>
              <p className="font-semibold text-slate-600">Es una estimación orientativa basada en datos antropométricos.</p>
            </div>
            <div>
              <p className="font-extrabold uppercase mb-0.5 text-amber-950">✋ No selecciona ni descarta talento</p>
              <p className="font-semibold text-slate-600">El momento madurativo no determina el potencial deportivo.</p>
            </div>
            <div>
              <p className="font-extrabold uppercase mb-0.5 text-amber-950">🤝 No sustituye el criterio profesional</p>
              <p className="font-semibold text-slate-600">Debe interpretarse junto al criterio del entrenador, familia y profesionales cualificados.</p>
            </div>
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION FOR PITCH */}
        <section className="text-center bg-indigo-50 border border-indigo-150 rounded-[40px] p-8 md:p-12 space-y-6">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-indigo-950 uppercase italic tracking-tight">
              ¿Listo para entrenar al ritmo de tus deportistas?
            </h3>
            <p className="text-xs text-slate-505 max-w-lg mx-auto font-bold uppercase tracking-wide">
              Evalúa, interpreta y genera un plan de acción madurativo en pocos minutos.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={onStart}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-8 py-4 rounded-xl uppercase tracking-widest text-[11px] cursor-pointer transition-all shadow-md active:translate-y-0.5 hover:shadow-indigo-200"
            >
              Comenzar evaluación
            </button>
            <button
              onClick={onDemo}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-8 py-4 rounded-xl uppercase tracking-widest text-[11px] cursor-pointer transition-all shadow-md active:translate-y-0.5 hover:shadow-emerald-200"
            >
              Ver informe de muestra
            </button>
          </div>
        </section>

      </div>
    </div>
  );
}
