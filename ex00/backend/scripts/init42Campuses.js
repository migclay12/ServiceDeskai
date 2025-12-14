const mongoose = require('mongoose');
const Office = require('../models/Office');
require('dotenv').config();

// Campus de 42 en España con sus coordenadas
const campuses42 = [
  {
    name: '42 Madrid',
    address: 'Calle de la Princesa, 1, 28008 Madrid, España',
    geolocation: {
      latitude: 40.4168,
      longitude: -3.7038,
    },
  },
  {
    name: '42 Málaga',
    address: 'Calle de la Victoria, 8, 29012 Málaga, España',
    geolocation: {
      latitude: 36.7213,
      longitude: -4.4214,
    },
  },
  {
    name: '42 Barcelona',
    address: 'Carrer de la Marina, 16-18, 08005 Barcelona, España',
    geolocation: {
      latitude: 41.3851,
      longitude: 2.1734,
    },
  },
  {
    name: '42 Urduliz',
    address: 'Calle de Urduliz, 1, 48620 Urduliz, Bizkaia, España',
    geolocation: {
      latitude: 43.3794,
      longitude: -2.9614,
    },
  },
];

const initCampuses = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/servicedeskai');
    console.log('Connected to MongoDB');

    for (const campus of campuses42) {
      const existing = await Office.findOne({ name: campus.name });
      if (!existing) {
        await Office.create(campus);
        console.log(`Created campus: ${campus.name}`);
      } else {
        console.log(`Campus already exists: ${campus.name}`);
      }
    }

    console.log('42 Campuses initialization completed');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing campuses:', error);
    process.exit(1);
  }
};

initCampuses();

