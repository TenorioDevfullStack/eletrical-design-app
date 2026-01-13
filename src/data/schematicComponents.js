// ============================================
// SCHEMATIC COMPONENT LIBRARY
// ============================================

export const schematicCategories = [
  { id: 'source', name: 'Fontes', icon: 'Zap', color: '#f97316' },
  { id: 'protection', name: 'Protecao', icon: 'Shield', color: '#ef4444' },
  { id: 'control', name: 'Comando', icon: 'ToggleLeft', color: '#8b5cf6' },
  { id: 'contact', name: 'Contatos', icon: 'Radio', color: '#10b981' },
  { id: 'load', name: 'Cargas', icon: 'Cog', color: '#06b6d4' },
  { id: 'utility', name: 'Utilitarios', icon: 'Grid3x3', color: '#94a3b8' }
];

export const schematicComponents = {
  source: [
    {
      id: 'source-ac-220',
      name: 'Fonte AC 220V',
      category: 'source',
      type: 'AC Source',
      specs: { voltage: '220V AC', frequency: '60Hz' },
      voltage: 220,
      powerRole: 'source',
      switchingMode: 'none'
    },
    {
      id: 'source-ac-380',
      name: 'Fonte AC 380V',
      category: 'source',
      type: 'AC Source',
      specs: { voltage: '380V AC', frequency: '60Hz' },
      voltage: 380,
      powerRole: 'source',
      switchingMode: 'none'
    },
    {
      id: 'source-dc-24',
      name: 'Fonte DC 24V',
      category: 'source',
      type: 'DC Source',
      specs: { voltage: '24V DC' },
      voltage: 24,
      powerRole: 'source',
      controlRole: 'source',
      controlState: true,
      switchingMode: 'none'
    }
  ],
  protection: [
    {
      id: 'breaker-2p-32a',
      name: 'Disjuntor 2P 32A',
      category: 'protection',
      type: 'Circuit Breaker',
      specs: { current: '32A', curve: 'C' },
      powerRole: 'distribution',
      switchingMode: 'manual',
      manualState: true
    },
    {
      id: 'breaker-3p-63a',
      name: 'Disjuntor 3P 63A',
      category: 'protection',
      type: 'Circuit Breaker',
      specs: { current: '63A', curve: 'C' },
      powerRole: 'distribution',
      switchingMode: 'manual',
      manualState: true
    },
    {
      id: 'fuse-16a',
      name: 'Fusivel 16A',
      category: 'protection',
      type: 'Fuse',
      specs: { current: '16A' },
      powerRole: 'distribution',
      switchingMode: 'manual',
      manualState: true
    }
  ],
  control: [
    {
      id: 'pushbutton-no',
      name: 'Botao NA',
      category: 'control',
      type: 'Pushbutton',
      specs: { contact: 'NA' },
      powerRole: 'control',
      controlRole: 'switch',
      controlState: false
    },
    {
      id: 'pushbutton-nc',
      name: 'Botao NF',
      category: 'control',
      type: 'Pushbutton',
      specs: { contact: 'NF' },
      powerRole: 'control',
      controlRole: 'switch',
      controlState: true
    },
    {
      id: 'emergency-stop',
      name: 'Emergencia NF',
      category: 'control',
      type: 'Emergency Stop',
      specs: { contact: 'NF' },
      powerRole: 'control',
      controlRole: 'switch',
      controlState: true
    },
    {
      id: 'contactor-coil',
      name: 'Bobina Contator',
      category: 'control',
      type: 'Coil',
      specs: { voltage: '24V DC' },
      powerRole: 'control',
      controlRole: 'coil'
    },
    {
      id: 'relay-coil',
      name: 'Bobina Rele',
      category: 'control',
      type: 'Coil',
      specs: { voltage: '24V DC' },
      powerRole: 'control',
      controlRole: 'coil'
    },
    {
      id: 'pilot-light',
      name: 'Sinaleiro',
      category: 'control',
      type: 'Indicator',
      specs: { voltage: '24V DC' },
      powerRole: 'control',
      controlRole: 'indicator'
    }
  ],
  contact: [
    {
      id: 'contact-no',
      name: 'Contato NA',
      category: 'contact',
      type: 'Aux Contact',
      specs: { contact: 'NA' },
      controlRole: 'contact',
      contactType: 'no',
      contactLinkTag: ''
    },
    {
      id: 'contact-nc',
      name: 'Contato NF',
      category: 'contact',
      type: 'Aux Contact',
      specs: { contact: 'NF' },
      controlRole: 'contact',
      contactType: 'nc',
      contactLinkTag: ''
    },
    {
      id: 'power-contact-no',
      name: 'Contato Potencia NA',
      category: 'contact',
      type: 'Power Contact',
      specs: { contact: 'NA' },
      controlRole: 'none',
      switchingMode: 'contact',
      contactType: 'no',
      contactLinkTag: ''
    },
    {
      id: 'power-contact-nc',
      name: 'Contato Potencia NF',
      category: 'contact',
      type: 'Power Contact',
      specs: { contact: 'NF' },
      controlRole: 'none',
      switchingMode: 'contact',
      contactType: 'nc',
      contactLinkTag: ''
    }
  ],
  load: [
    {
      id: 'motor-2cv',
      name: 'Motor 2CV',
      category: 'load',
      type: 'Motor',
      specs: { power: '1500W', voltage: '380V' },
      powerRole: 'load',
      loadPower: 1500,
      loadVoltage: 380
    },
    {
      id: 'lamp-100w',
      name: 'Lampada 100W',
      category: 'load',
      type: 'Lamp',
      specs: { power: '100W', voltage: '220V' },
      powerRole: 'load',
      loadPower: 100,
      loadVoltage: 220
    },
    {
      id: 'resistor-50',
      name: 'Resistor 50 Ohm',
      category: 'load',
      type: 'Resistor',
      specs: { resistance: '50 Ohm' },
      powerRole: 'load',
      loadResistance: 50
    }
  ],
  utility: [
    {
      id: 'terminal-block',
      name: 'Borne',
      category: 'utility',
      type: 'Terminal',
      specs: { usage: 'Passagem' },
      switchingMode: 'none'
    },
    {
      id: 'junction-box',
      name: 'Caixa de Juncao',
      category: 'utility',
      type: 'Junction',
      specs: { usage: 'Derivacao' },
      switchingMode: 'none'
    }
  ]
};

export const getSchematicComponentsByCategory = (category) =>
  schematicComponents[category] || [];

export const getAllSchematicComponents = () =>
  Object.values(schematicComponents).flat();

export const searchSchematicComponents = (query, allowedCategories = null) => {
  const lowerQuery = query.toLowerCase();
  return getAllSchematicComponents().filter((comp) => {
    const matchesCategory = !allowedCategories || allowedCategories.includes(comp.category);
    if (!matchesCategory) return false;

    return (
      comp.name.toLowerCase().includes(lowerQuery) ||
      comp.type.toLowerCase().includes(lowerQuery)
    );
  });
};
