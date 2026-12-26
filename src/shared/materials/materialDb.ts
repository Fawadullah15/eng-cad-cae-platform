import type { Material } from '../types/simulation'

export const STANDARD_MATERIALS: Material[] = [
  {
    id: 'mat_steel_structural',
    name: 'Structural Steel (ASTM A36)',
    category: 'metal',
    density: 7850,
    youngsModulus: 200e9,      // 200 GPa
    poissonsRatio: 0.30,
    yieldStrength: 250e6,      // 250 MPa
    ultimateStrength: 400e6,   // 400 MPa
    thermalConductivity: 50.0, // W/(m·K)
    specificHeat: 480,         // J/(kg·K)
    thermalExpansion: 12e-6,   // 1/K
    color: '#94a3b8'
  },
  {
    id: 'mat_al_6061_t6',
    name: 'Aluminum 6061-T6',
    category: 'metal',
    density: 2700,
    youngsModulus: 68.9e9,     // 68.9 GPa
    poissonsRatio: 0.33,
    yieldStrength: 276e6,      // 276 MPa
    ultimateStrength: 310e6,   // 310 MPa
    thermalConductivity: 167.0,
    specificHeat: 896,
    thermalExpansion: 23.6e-6,
    color: '#cbd5e1'
  },
  {
    id: 'mat_ti_6al_4v',
    name: 'Titanium Grade 5 (Ti-6Al-4V)',
    category: 'metal',
    density: 4430,
    youngsModulus: 113.8e9,    // 113.8 GPa
    poissonsRatio: 0.342,
    yieldStrength: 880e6,      // 880 MPa
    ultimateStrength: 950e6,   // 950 MPa
    thermalConductivity: 6.7,
    specificHeat: 526,
    thermalExpansion: 8.6e-6,
    color: '#64748b'
  },
  {
    id: 'mat_ss_304',
    name: 'Stainless Steel 304',
    category: 'metal',
    density: 8000,
    youngsModulus: 193e9,      // 193 GPa
    poissonsRatio: 0.29,
    yieldStrength: 215e6,      // 215 MPa
    ultimateStrength: 505e6,   // 505 MPa
    thermalConductivity: 16.2,
    specificHeat: 500,
    thermalExpansion: 17.2e-6,
    color: '#e2e8f0'
  },
  {
    id: 'mat_abs_plastic',
    name: 'ABS Polymer (Engineering Plastic)',
    category: 'polymer',
    density: 1040,
    youngsModulus: 2.3e9,      // 2.3 GPa
    poissonsRatio: 0.35,
    yieldStrength: 40e6,       // 40 MPa
    ultimateStrength: 45e6,    // 45 MPa
    thermalConductivity: 0.17,
    specificHeat: 1400,
    thermalExpansion: 90e-6,
    color: '#38bdf8'
  },
  {
    id: 'mat_carbon_fiber',
    name: 'Carbon Fiber Composite (Quasi-Isotropic)',
    category: 'composite',
    density: 1600,
    youngsModulus: 70e9,       // 70 GPa
    poissonsRatio: 0.30,
    yieldStrength: 600e6,      // 600 MPa
    ultimateStrength: 800e6,   // 800 MPa
    thermalConductivity: 5.0,
    specificHeat: 1100,
    thermalExpansion: 2e-6,
    color: '#1e293b'
  }
]
