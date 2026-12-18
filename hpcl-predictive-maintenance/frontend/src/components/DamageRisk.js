import React from 'react';

// Plain-English wording for each damage_mechanism name sent by the API.
const PLAIN_TEXT = {
  'Cavitation': [
    'Bubble damage inside the pump',
    'Low pressure at the inlet forms bubbles. When they burst, they chip the metal.',
  ],
  'Erosion-Corrosion': [
    'Metal wearing thin from fast flow',
    'Fast liquid or solid particles scrape off the protective layer, so the metal rusts faster.',
  ],
  'Mechanical Fatigue (Bearing/Seal)': [
    'Worn bearings or seals',
    'Constant turning slowly weakens these parts, so they run hot and dirty the oil.',
  ],
  'Vibration-Induced Fatigue': [
    'Cracks from constant shaking',
    'Repeated vibration weakens small pipe joints and mountings.',
  ],
  'Valve & Piston Wear (Mechanical Fatigue)': [
    'Worn valves or piston rings',
    'Repeated impact stops them sealing well, so the machine uses more power and builds less pressure.',
  ],
  'Sulfidation / High-Temp H2/H2S Corrosion': [
    'Sulfur corrosion at high heat',
    'Sulfur in the hot gas eats into the metal and makes it thinner.',
  ],
  'Erosion-Corrosion (Tube-Side)': [
    'Tubes wearing thin inside',
    'Fast or dirty liquid scrapes the inside of the tubes, mostly near the inlet.',
  ],
  'Wet H2S Damage (HIC/SOHIC)': [
    'Blisters and cracks in the steel',
    'Hydrogen from wet sulfur gas gets trapped inside the steel and splits it.',
  ],
  'Chloride Stress Corrosion Cracking': [
    'Cracks caused by salty water',
    'Salt builds up in warm cooling water and cracks stressed stainless steel, often at welds.',
  ],
  'Soil / Bottom-Plate Corrosion': [
    'Rust under the tank floor',
    'Damp soil rusts the bottom plate from outside, where it cannot easily be seen.',
  ],
  'Corrosion Under Insulation (CUI)': [
    'Hidden rust under insulation',
    'Water gets trapped under the insulation and rusts the metal out of sight.',
  ],
  'Microbiologically Induced Corrosion (MIC)': [
    'Pitting caused by bacteria',
    'Bacteria in still water at the bottom make small, deep holes in the metal.',
  ],
  'External / Under-Insulation Corrosion': [
    'Rust on the outside of the pipe',
    'Moist air or water trapped under insulation rusts the pipe from outside.',
  ],
  'Wet H2S Cracking (Sulfide Stress Cracking)': [
    'Sudden cracks near welds',
    'Hydrogen from wet sulfur gas makes hard welds brittle, so they can crack without warning.',
  ],
};

export const problemName = (mechanism) => (PLAIN_TEXT[mechanism] || [mechanism])[0];

const DamageRisk = ({ mechanism, description }) => {
  const [problem, reason] = PLAIN_TEXT[mechanism] || [mechanism, description];
  return (
    <>
      <div className="text-xs uppercase tracking-wide text-gray-400">Common problem for this equipment</div>
      <div className="text-sm font-semibold text-hpcl-blue-900">{problem}</div>
      {reason && <p className="text-xs text-gray-600 mt-1">{reason}</p>}
    </>
  );
};

export default DamageRisk;
