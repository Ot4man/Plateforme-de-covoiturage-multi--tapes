export const cities = [
  'Agadir',
  'Casablanca',
  'Chefchaouen',
  'El Jadida',
  'Essaouira',
  'Fes',
  'Kenitra',
  'Marrakech',
  'Meknes',
  'Ouarzazate',
  'Rabat',
  'Safi',
  'Tangier',
  'Tetouan',
];

const destinations = {
  Marrakech: { image: 'marrakech', theme: 'City escape' },
  Chefchaouen: { image: 'chefchaouen', theme: 'Mountain escape' },
  Essaouira: { image: 'essaouira', theme: 'Coastal escape' },
};

export const routes = [
  ['Casablanca', 'Marrakech'],
  ['Tangier', 'Chefchaouen'],
  ['Marrakech', 'Essaouira'],
  ['Agadir', 'Marrakech'],
  ['Fes', 'Chefchaouen'],
  ['Safi', 'Essaouira'],
].map(([from, to]) => ({ id: from + '-' + to, from, to, ...destinations[to] }));
