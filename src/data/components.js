// ============================================
// COMPONENT LIBRARY DATA
// ============================================

export const componentCategories = [
  {
    id: 'plc',
    name: 'CLPs',
    icon: 'Cpu',
    color: '#3b82f6'
  },
  {
    id: 'inverter',
    name: 'Inversores',
    icon: 'Zap',
    color: '#f97316'
  },
  {
    id: 'protection',
    name: 'Proteção',
    icon: 'Shield',
    color: '#ef4444'
  },
  {
    id: 'contactor',
    name: 'Contatores',
    icon: 'ToggleLeft',
    color: '#8b5cf6'
  },
  {
    id: 'sensor',
    name: 'Sensores',
    icon: 'Radio',
    color: '#10b981'
  },
  {
    id: 'actuator',
    name: 'Atuadores',
    icon: 'Cog',
    color: '#06b6d4'
  },
  {
    id: 'panel',
    name: 'Quadros',
    icon: 'Grid3x3',
    color: '#14b8a6'
  }
];

export const components = {
  // ============================================
  // PLCs
  // ============================================
  plc: [
    {
      id: 'siemens-s7-1200',
      name: 'S7-1200',
      manufacturer: 'Siemens',
      category: 'plc',
      powerRole: 'control',
      controlRole: 'source',
      controlState: true,
      type: 'CPU 1214C',
      specs: {
        voltage: '24V DC',
        digitalInputs: 14,
        digitalOutputs: 10,
        analogInputs: 2,
        memory: '100KB',
        ethernet: true
      },
      dimensions: { width: 110, height: 100, depth: 75 },
      price: 850.00,
      partNumber: '6ES7214-1AG40-0XB0'
    },
    {
      id: 'siemens-s7-1500',
      name: 'S7-1500',
      manufacturer: 'Siemens',
      category: 'plc',
      powerRole: 'control',
      controlRole: 'source',
      controlState: true,
      type: 'CPU 1515-2 PN',
      specs: {
        voltage: '24V DC',
        digitalInputs: 32,
        digitalOutputs: 32,
        analogInputs: 8,
        memory: '500KB',
        ethernet: true,
        profinet: true
      },
      dimensions: { width: 140, height: 129, depth: 129 },
      price: 2450.00,
      partNumber: '6ES7515-2AM01-0AB0'
    },
    {
      id: 'allen-bradley-micrologix',
      name: 'MicroLogix 1400',
      manufacturer: 'Allen-Bradley',
      category: 'plc',
      powerRole: 'control',
      controlRole: 'source',
      controlState: true,
      type: 'Compact PLC',
      specs: {
        voltage: '24V DC',
        digitalInputs: 20,
        digitalOutputs: 16,
        analogInputs: 4,
        memory: '10KB',
        ethernet: true
      },
      dimensions: { width: 120, height: 90, depth: 87 },
      price: 1200.00,
      partNumber: '1766-L32BWA'
    },
    {
      id: 'schneider-m221',
      name: 'Modicon M221',
      manufacturer: 'Schneider Electric',
      category: 'plc',
      powerRole: 'control',
      controlRole: 'source',
      controlState: true,
      type: 'Logic Controller',
      specs: {
        voltage: '24V DC',
        digitalInputs: 24,
        digitalOutputs: 16,
        analogInputs: 2,
        memory: '64KB',
        ethernet: true
      },
      dimensions: { width: 90, height: 110, depth: 85 },
      price: 680.00,
      partNumber: 'TM221C40R'
    },
    {
      id: 'weg-plc300',
      name: 'PLC300',
      manufacturer: 'WEG',
      category: 'plc',
      powerRole: 'control',
      controlRole: 'source',
      controlState: true,
      type: 'Compact Controller',
      specs: {
        voltage: '24V DC',
        digitalInputs: 16,
        digitalOutputs: 12,
        analogInputs: 4,
        memory: '128KB',
        ethernet: true
      },
      dimensions: { width: 100, height: 95, depth: 80 },
      price: 750.00,
      partNumber: 'PLC300-CPU'
    }
  ],

  // ============================================
  // INVERTERS / VFDs
  // ============================================
  inverter: [
    {
      id: 'weg-cfw11',
      name: 'CFW11',
      manufacturer: 'WEG',
      category: 'inverter',
      type: 'Inversor de Frequência',
      specs: {
        voltage: '380-480V 3~',
        power: '10 CV / 7.5 kW',
        current: '15A',
        frequency: '0-400Hz',
        control: 'V/f, Vetorial',
        communication: 'RS485, Modbus'
      },
      dimensions: { width: 90, height: 200, depth: 160 },
      price: 1850.00,
      partNumber: 'CFW110157T3848PSZ'
    },
    {
      id: 'siemens-g120',
      name: 'SINAMICS G120',
      manufacturer: 'Siemens',
      category: 'inverter',
      type: 'Variable Frequency Drive',
      specs: {
        voltage: '380-480V 3~',
        power: '15 CV / 11 kW',
        current: '25A',
        frequency: '0-650Hz',
        control: 'V/f, Vetorial',
        communication: 'PROFINET, Modbus'
      },
      dimensions: { width: 100, height: 275, depth: 195 },
      price: 2650.00,
      partNumber: '6SL3224-0BE27-5UA0'
    },
    {
      id: 'abb-acs580',
      name: 'ACS580',
      manufacturer: 'ABB',
      category: 'inverter',
      type: 'Drive',
      specs: {
        voltage: '380-480V 3~',
        power: '20 CV / 15 kW',
        current: '32A',
        frequency: '0-500Hz',
        control: 'DTC, Vetorial',
        communication: 'Ethernet, Modbus'
      },
      dimensions: { width: 110, height: 290, depth: 200 },
      price: 3200.00,
      partNumber: 'ACS580-01-038A-4'
    },
    {
      id: 'schneider-atv320',
      name: 'Altivar ATV320',
      manufacturer: 'Schneider Electric',
      category: 'inverter',
      type: 'Variable Speed Drive',
      specs: {
        voltage: '380-500V 3~',
        power: '5 CV / 4 kW',
        current: '9A',
        frequency: '0-500Hz',
        control: 'V/f, Vetorial',
        communication: 'Modbus, CANopen'
      },
      dimensions: { width: 72, height: 180, depth: 145 },
      price: 1250.00,
      partNumber: 'ATV320U04M2C'
    }
  ],

  // ============================================
  // PROTECTION DEVICES
  // ============================================
  protection: [
    {
      id: 'breaker-3p-50a',
      name: 'Disjuntor 3P 50A',
      manufacturer: 'Schneider Electric',
      category: 'protection',
      switchingMode: 'manual',
      manualState: true,
      type: 'Circuit Breaker',
      specs: {
        poles: 3,
        current: '50A',
        voltage: '690V',
        breakingCapacity: '10kA',
        curve: 'C'
      },
      dimensions: { width: 54, height: 85, depth: 78 },
      price: 145.00,
      partNumber: 'EZC100N3050'
    },
    {
      id: 'breaker-3p-100a',
      name: 'Disjuntor 3P 100A',
      manufacturer: 'Siemens',
      category: 'protection',
      switchingMode: 'manual',
      manualState: true,
      type: 'Circuit Breaker',
      specs: {
        poles: 3,
        current: '100A',
        voltage: '690V',
        breakingCapacity: '25kA',
        curve: 'C'
      },
      dimensions: { width: 54, height: 85, depth: 78 },
      price: 285.00,
      partNumber: '5SL6310-7'
    },
    {
      id: 'rcd-4p-40a',
      name: 'DR 4P 40A 30mA',
      manufacturer: 'WEG',
      category: 'protection',
      switchingMode: 'manual',
      manualState: true,
      type: 'Residual Current Device',
      specs: {
        poles: 4,
        current: '40A',
        sensitivity: '30mA',
        type: 'AC',
        voltage: '400V'
      },
      dimensions: { width: 72, height: 85, depth: 78 },
      price: 320.00,
      partNumber: 'DDR-40-4-030'
    },
    {
      id: 'fuse-nh00-100a',
      name: 'Fusível NH00 100A',
      manufacturer: 'Siemens',
      category: 'protection',
      switchingMode: 'manual',
      manualState: true,
      type: 'NH Fuse',
      specs: {
        size: 'NH00',
        current: '100A',
        voltage: '500V',
        breakingCapacity: '120kA',
        class: 'gL/gG'
      },
      dimensions: { width: 54, height: 140, depth: 24 },
      price: 45.00,
      partNumber: '3NA3122'
    }
  ],

  // ============================================
  // CONTACTORS & RELAYS
  // ============================================
  contactor: [
    {
      id: 'contactor-25a',
      name: 'Contator 25A',
      manufacturer: 'WEG',
      category: 'contactor',
      switchingMode: 'coil',
      controlRole: 'coil',
      type: 'Power Contactor',
      specs: {
        current: '25A',
        coilVoltage: '220V AC',
        poles: 3,
        auxContacts: '1NA + 1NF',
        power: '12kW @ 380V'
      },
      dimensions: { width: 45, height: 78, depth: 86 },
      price: 95.00,
      partNumber: 'CWM25-11-30V26'
    },
    {
      id: 'contactor-50a',
      name: 'Contator 50A',
      manufacturer: 'Schneider Electric',
      category: 'contactor',
      switchingMode: 'coil',
      controlRole: 'coil',
      type: 'TeSys D',
      specs: {
        current: '50A',
        coilVoltage: '220V AC',
        poles: 3,
        auxContacts: '1NA + 1NF',
        power: '22kW @ 400V'
      },
      dimensions: { width: 55, height: 90, depth: 95 },
      price: 165.00,
      partNumber: 'LC1D50AM7'
    },
    {
      id: 'relay-thermal',
      name: 'Relé Térmico 7-10A',
      manufacturer: 'Siemens',
      category: 'contactor',
      switchingMode: 'coil',
      controlRole: 'coil',
      type: 'Overload Relay',
      specs: {
        currentRange: '7-10A',
        tripClass: '10A',
        resetType: 'Manual/Auto',
        auxContacts: '1NA + 1NF'
      },
      dimensions: { width: 45, height: 78, depth: 86 },
      price: 125.00,
      partNumber: '3RU2126-4AB0'
    },
    {
      id: 'relay-interface',
      name: 'Relé Interface',
      manufacturer: 'Phoenix Contact',
      category: 'contactor',
      switchingMode: 'coil',
      controlRole: 'coil',
      type: 'Interface Relay',
      specs: {
        coilVoltage: '24V DC',
        contactType: '2CO',
        current: '6A',
        ledIndicator: true
      },
      dimensions: { width: 6.2, height: 90, depth: 64 },
      price: 35.00,
      partNumber: 'PLC-RSC-24DC/21'
    }
  ],

  // ============================================
  // SENSORS
  // ============================================
  sensor: [
    {
      id: 'sensor-inductive',
      name: 'Sensor Indutivo M18',
      manufacturer: 'Balluff',
      category: 'sensor',
      type: 'Inductive Proximity',
      specs: {
        size: 'M18',
        range: '8mm',
        voltage: '10-30V DC',
        output: 'PNP NO',
        connection: 'Cable 2m'
      },
      dimensions: { diameter: 18, length: 60 },
      price: 85.00,
      partNumber: 'BES M18MI-PSC80B-S04G'
    },
    {
      id: 'sensor-capacitive',
      name: 'Sensor Capacitivo M30',
      manufacturer: 'IFM',
      category: 'sensor',
      type: 'Capacitive Proximity',
      specs: {
        size: 'M30',
        range: '15mm',
        voltage: '10-30V DC',
        output: 'NPN NO+NC',
        connection: 'M12 Connector'
      },
      dimensions: { diameter: 30, length: 70 },
      price: 125.00,
      partNumber: 'KI5087'
    },
    {
      id: 'sensor-photoelectric',
      name: 'Sensor Fotoelétrico',
      manufacturer: 'Sick',
      category: 'sensor',
      type: 'Photoelectric',
      specs: {
        type: 'Diffuse',
        range: '0-300mm',
        voltage: '10-30V DC',
        output: 'PNP',
        lightSource: 'LED Red'
      },
      dimensions: { width: 20, height: 40, depth: 30 },
      price: 145.00,
      partNumber: 'WTB4-3P2161'
    },
    {
      id: 'sensor-temperature',
      name: 'Sensor Temperatura PT100',
      manufacturer: 'Novus',
      category: 'sensor',
      type: 'Temperature RTD',
      specs: {
        type: 'PT100',
        range: '-50 a 200°C',
        accuracy: '±0.3°C',
        connection: '3 fios',
        probe: '6x50mm'
      },
      dimensions: { diameter: 6, length: 150 },
      price: 95.00,
      partNumber: 'PT100-6X50-3F'
    }
  ],

  // ============================================
  // ACTUATORS
  // ============================================
  actuator: [
    {
      id: 'motor-3cv',
      name: 'Motor 3CV',
      manufacturer: 'WEG',
      category: 'actuator',
      type: 'Electric Motor',
      specs: {
        power: '3CV / 2.2kW',
        voltage: '380V 3~',
        current: '5.2A',
        rpm: '1720',
        poles: 4,
        frame: '90L'
      },
      dimensions: { length: 320, height: 230, width: 190 },
      price: 850.00,
      partNumber: 'W22-00236-3T3E-IE2'
    },
    {
      id: 'valve-solenoid',
      name: 'Válvula Solenoide 5/2',
      manufacturer: 'Festo',
      category: 'actuator',
      type: 'Pneumatic Valve',
      specs: {
        type: '5/2 vias',
        voltage: '24V DC',
        pressure: '2-8 bar',
        flow: '600 l/min',
        connection: 'G1/8"'
      },
      dimensions: { width: 32, height: 80, depth: 50 },
      price: 285.00,
      partNumber: 'CPE10-M1BH-5L-1/8'
    },
    {
      id: 'cylinder-pneumatic',
      name: 'Cilindro Pneumático Ø32',
      manufacturer: 'SMC',
      category: 'actuator',
      type: 'Pneumatic Cylinder',
      specs: {
        bore: '32mm',
        stroke: '100mm',
        pressure: '1-10 bar',
        type: 'Double Acting',
        mounting: 'ISO 15552'
      },
      dimensions: { diameter: 32, length: 250 },
      price: 195.00,
      partNumber: 'C95SDB32-100'
    },
    {
      id: 'servo-motor',
      name: 'Servo Motor 400W',
      manufacturer: 'Delta',
      category: 'actuator',
      type: 'AC Servo Motor',
      specs: {
        power: '400W',
        voltage: '220V 3~',
        torque: '1.27 Nm',
        rpm: '3000',
        encoder: '2500 ppr',
        brake: 'Optional'
      },
      dimensions: { diameter: 60, length: 140 },
      price: 1450.00,
      partNumber: 'ECMA-C20604SS'
    }
  ],

  // ============================================
  // PANEL ACCESSORIES
  // ============================================
  panel: [
    {
      id: 'panel-main-breaker-125a',
      name: 'Disjuntor Geral 3P 125A',
      manufacturer: 'WEG',
      category: 'panel',
      type: 'Main Breaker',
      powerRole: 'source',
      switchingMode: 'manual',
      manualState: true,
      specs: {
        poles: 3,
        current: '125A',
        voltage: '690V',
        breakingCapacity: '25kA',
        curve: 'C'
      },
      dimensions: { width: 81, height: 100, depth: 80 },
      price: 420.00,
      partNumber: 'DWB160-125'
    },
    {
      id: 'panel-power-supply-24v-10a',
      name: 'Fonte 24V 10A',
      manufacturer: 'Mean Well',
      category: 'panel',
      type: 'Power Supply',
      powerRole: 'source',
      controlRole: 'source',
      controlState: true,
      specs: {
        input: '100-240V AC',
        output: '24V DC',
        current: '10A',
        efficiency: '88%'
      },
      dimensions: { width: 70, height: 125, depth: 102 },
      price: 260.00,
      partNumber: 'LRS-240-24'
    },
    {
      id: 'panel-busbar-3p-200a',
      name: 'Barramento 3P 200A',
      manufacturer: 'Schneider Electric',
      category: 'panel',
      type: 'Busbar',
      powerRole: 'distribution',
      switchingMode: 'none',
      specs: {
        poles: 3,
        current: '200A',
        mounting: 'Isolado',
        length: '200mm'
      },
      dimensions: { width: 45, height: 90, depth: 30 },
      price: 180.00,
      partNumber: 'BB3P-200'
    },
    {
      id: 'panel-terminal-block-2p5',
      name: 'Borne Passagem 2,5mm²',
      manufacturer: 'Phoenix Contact',
      category: 'panel',
      type: 'Terminal Block',
      powerRole: 'distribution',
      switchingMode: 'none',
      specs: {
        current: '24A',
        voltage: '800V',
        wireRange: '0,14-4mm²'
      },
      dimensions: { width: 5.2, height: 60, depth: 45 },
      price: 8.50,
      partNumber: 'UK-2.5'
    },
    {
      id: 'panel-din-rail-35mm',
      name: 'Trilho DIN 35mm',
      manufacturer: 'Weidmuller',
      category: 'panel',
      type: 'DIN Rail',
      powerRole: 'control',
      switchingMode: 'none',
      specs: {
        profile: 'TS35',
        length: '200mm',
        material: 'Aço zincado'
      },
      dimensions: { width: 200, height: 15, depth: 7.5 },
      price: 18.00,
      partNumber: 'TS35-200'
    },
    {
      id: 'panel-emergency-stop',
      name: 'Botão de Emergência 22mm',
      manufacturer: 'Schneider Electric',
      category: 'panel',
      type: 'Safety Button',
      powerRole: 'control',
      controlRole: 'switch',
      controlState: true,
      specs: {
        contact: '1NF + 1NA',
        diameter: '22mm',
        protection: 'IP65'
      },
      dimensions: { width: 40, height: 40, depth: 35 },
      price: 58.00,
      partNumber: 'XB4BS8445'
    },
    {
      id: 'panel-pilot-light-green',
      name: 'Sinaleiro LED Verde 22mm',
      manufacturer: 'WEG',
      category: 'panel',
      type: 'Pilot Light',
      powerRole: 'load',
      controlRole: 'indicator',
      specs: {
        voltage: '24V AC/DC',
        diameter: '22mm',
        color: 'Verde'
      },
      dimensions: { width: 30, height: 30, depth: 40 },
      price: 22.00,
      partNumber: 'P22-LED-G24'
    }
  ]
};

// Helper function to get all components
export const getAllComponents = () => {
  return Object.values(components).flat();
};

// Helper function to get components by category
export const getComponentsByCategory = (category) => {
  return components[category] || [];
};

// Helper function to search components
export const searchComponents = (query, allowedCategories = null) => {
  const lowerQuery = query.toLowerCase();
  return getAllComponents().filter((comp) => {
    const matchesCategory = !allowedCategories || allowedCategories.includes(comp.category);
    if (!matchesCategory) return false;

    return (
      comp.name.toLowerCase().includes(lowerQuery) ||
      comp.manufacturer.toLowerCase().includes(lowerQuery) ||
      comp.type.toLowerCase().includes(lowerQuery)
    );
  });
};
