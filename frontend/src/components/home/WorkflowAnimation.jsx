"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Scan, 
  Database, 
  ShoppingCart, 
  CheckCircle, 
  FileDown, 
  Server,
  Zap,
  Globe
} from 'lucide-react';

const WorkflowAnimation = () => {
  const [step, setStep] = useState(0);

  const scenes = [
    { 
      id: 0, 
      title: "1. Ingestion", 
      sub: "AI analyzes request...", 
      description: "Faculty submits a material request. The system's AI instantly parses the digital form to identify item specifications and urgency levels.",
      color: "bg-blue-500" 
    },
    { 
      id: 1, 
      title: "2. Intelligence", 
      sub: "Checking global inventory...", 
      description: "The request is cross-referenced with real-time stock levels. The system automatically detects shortages and triggers the procurement protocol.",
      color: "bg-indigo-500" 
    },
    { 
      id: 2, 
      title: "3. Sourcing", 
      sub: "Negotiating best quotes...", 
      description: "RFQs are broadcast to approved suppliers. The system aggregates incoming quotes and uses smart logic to highlight the most cost-effective option.",
      color: "bg-purple-500" 
    },
    { 
      id: 3, 
      title: "4. Execution", 
      sub: "Generating Purchase Order...", 
      description: "Upon selection, a Purchase Order is instantly generated. The digital workflow concludes with a ready-to-download PDF for the finance team.",
      color: "bg-emerald-500" 
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center">
      
      {/* --- HERO STAGE (The "Video" Player) --- */}
      <div className="w-full bg-white rounded-[3rem] shadow-2xl border border-gray-100 relative overflow-hidden flex flex-col md:flex-row">
        
        {/* ANIMATION SIDE (Left/Top) */}
        <div className="w-full md:w-2/3 h-[400px] relative flex items-center justify-center overflow-hidden">
            {/* Background Ambient Glow */}
            <motion.div 
                className={`absolute inset-0 opacity-10 transition-colors duration-1000 ${scenes[step].color}`} 
            />
            <div className="absolute inset-0 bg-[url('/grid-light.svg')] opacity-20"></div>

            <AnimatePresence mode="wait">
              
              {/* === SCENE 1: INGESTION (AI SCAN) === */}
              {step === 0 && (
                <motion.div 
                  key="scene1"
                  className="flex flex-col items-center text-center relative z-10"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
                  transition={{ duration: 0.5 }}
                >
                   {/* Document Icon */}
                   <motion.div 
                     className="relative p-8 bg-blue-50 rounded-3xl border border-blue-100 shadow-xl mb-6"
                     animate={{ y: [0, -10, 0] }}
                     transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                   >
                      <FileText size={64} className="text-blue-600" />
                      
                      {/* Scan Line Effect */}
                      <motion.div 
                         className="absolute -inset-4 bg-gradient-to-b from-transparent via-blue-400/30 to-transparent h-[20px] blur-md pointer-events-none"
                         animate={{ top: ["-20%", "120%"] }}
                         transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      />
                   </motion.div>
                   
                   <h3 className="text-2xl font-bold text-gray-800 mb-2">Smart Ingestion</h3>
                   <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
                      <Scan size={16} className="text-blue-500 animate-pulse" />
                      <span className="text-sm font-medium text-gray-500">Parsing Requirements...</span>
                   </div>
                </motion.div>
              )}


              {/* === SCENE 2: INTELLIGENCE (ORBIT) === */}
              {step === 1 && (
                <motion.div 
                  key="scene2"
                  className="relative w-full h-full flex items-center justify-center z-10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, filter: "blur(10px)" }}
                >
                   {/* Central Core */}
                   <motion.div 
                      className="w-32 h-32 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30 z-10 relative"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                   >
                      <Database size={40} className="text-white" />
                      <div className="absolute inset-0 border-2 border-white/20 rounded-full animate-ping"></div>
                   </motion.div>

                   {/* Orbiting Nodes */}
                   {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="absolute w-full h-[120px]"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 3 + i, repeat: Infinity, ease: "linear" }}
                      >
                         <motion.div 
                            className="w-12 h-12 bg-white border border-gray-200 shadow-md rounded-xl flex items-center justify-center absolute top-0 left-1/2 -translate-x-1/2"
                            animate={{ rotate: -360 }} // Counter-rotate to keep icon upright
                            transition={{ duration: 3 + i, repeat: Infinity, ease: "linear" }}
                         >
                            <Server size={20} className={i === 0 ? "text-red-500" : "text-gray-400"} />
                            {i === 0 && (
                                <motion.div 
                                    className="absolute -top-8 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 1 }}
                                >
                                    0 STOCK
                                </motion.div>
                            )}
                         </motion.div>
                      </motion.div>
                   ))}
                </motion.div>
              )}


              {/* === SCENE 3: MARKETPLACE (TICKER) === */}
              {step === 2 && (
                <motion.div 
                  key="scene3"
                  className="flex items-center gap-4 md:gap-8 z-10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                    {/* 3 Vendor Cards */}
                    {[1, 2, 3].map((i) => (
                       <motion.div 
                          key={i}
                          className={`w-40 p-4 rounded-2xl border-2 shadow-sm relative overflow-hidden ${
                              i === 2 ? "bg-white border-purple-500 scale-110 shadow-xl z-10" : "bg-gray-50 border-transparent opacity-60 scale-90"
                          }`}
                          initial={{ y: 50, opacity: 0 }}
                          animate={{ y: 0, opacity: i===2 ? 1 : 0.6 }}
                          transition={{ delay: i * 0.1 }}
                       >
                           <div className="flex justify-between items-center mb-4">
                               <Globe size={16} className="text-gray-400" />
                               <span className="text-[10px] font-bold text-gray-400">V-{100+i}</span>
                           </div>
                           <div className="text-2xl font-bold text-gray-800 mb-1">
                               ${(120 - i*5).toFixed(0)}
                           </div>
                           {i === 2 && (
                               <motion.div 
                                  className="absolute inset-0 bg-purple-500/10 flex items-center justify-center"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: 1 }}
                               >
                                  <div className="bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                      <CheckCircle size={12} /> SELECTED
                                  </div>
                               </motion.div>
                           )}
                       </motion.div>
                    ))}
                </motion.div>
              )}


              {/* === SCENE 4: EXECUTION (PDF MORPH) === */}
              {step === 3 && (
                <motion.div 
                  key="scene4"
                  className="flex flex-col items-center z-10"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.5 }}
                >
                    <div className="relative">
                        {/* Success Burst */}
                        <motion.div 
                            className="absolute inset-0 bg-emerald-500 rounded-full"
                            animate={{ scale: [0, 2], opacity: [0.5, 0] }}
                            transition={{ duration: 0.8 }}
                        />
                        
                        {/* Transforming Icon */}
                        <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/30 text-white mb-6">
                            <FileDown size={40} />
                        </div>
                    </div>

                    <motion.h3 
                        className="text-3xl font-bold text-gray-800 mb-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        Order Generated
                    </motion.h3>
                    
                    <motion.button 
                        className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-6 py-3 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition-colors"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                    >
                        <Zap size={18} fill="currentColor" /> Ready for Delivery
                    </motion.button>
                </motion.div>
              )}

            </AnimatePresence>
        </div>

        {/* NARRATIVE SIDE (Right/Bottom) */}
        <div className="w-full md:w-1/3 bg-gray-50 border-l border-gray-200 p-8 flex flex-col justify-center relative">
             <div className="absolute top-0 left-0 w-1 h-full bg-gray-200">
                 <motion.div 
                    layoutId="active-step-bar"
                    className={`w-full ${scenes[step].color}`}
                    initial={{ height: "0%" }}
                    animate={{ height: "100%" }}
                    transition={{ duration: 5, ease: "linear" }}
                    key={step}
                 />
             </div>

             <AnimatePresence mode="wait">
                 <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                 >
                     <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white mb-4 ${scenes[step].color}`}>
                        STEP {step + 1}
                     </div>
                     <h2 className="text-3xl font-bold text-gray-900 mb-4">{scenes[step].title}</h2>
                     <p className="text-lg text-gray-600 leading-relaxed font-medium">
                        {scenes[step].description}
                     </p>
                 </motion.div>
             </AnimatePresence>
        </div>

      </div>

      
      {/* --- PROGRESS INDICATOR (Stepper) --- */}
      <div className="flex justify-center gap-2 mt-8">
        {scenes.map((scene, idx) => (
             <div 
                key={idx}
                className="group cursor-pointer flex flex-col items-center gap-2"
                onClick={() => setStep(idx)}
             >
                 {/* Progress Bar */}
                 <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden relative">
                     {step === idx && (
                         <motion.div 
                            layoutId="active-step"
                            className={`absolute inset-0 ${scene.color}`}
                            initial={{ x: "-100%" }}
                            animate={{ x: "0%" }}
                            transition={{ duration: 5, ease: "linear" }}
                         />
                     )}
                     {step > idx && <div className={`absolute inset-0 ${scene.color}`} />}
                 </div>
                 
                 {/* Label */}
                 <span className={`text-xs font-bold transition-colors ${step === idx ? 'text-gray-800' : 'text-gray-400'}`}>
                    {scene.title.split('. ')[1]}
                 </span>
             </div>
        ))}
      </div>

    </div>
  );
};

export default WorkflowAnimation;
