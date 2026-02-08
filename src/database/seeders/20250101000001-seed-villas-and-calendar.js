'use strict';

/**
 * ═══════════════════════════════════════════════════════════
 * Seeder: 50 Villas + 2025 Calendar
 * ═══════════════════════════════════════════════════════════
 * 
 * PDF Section 1.5 - Seeding Script:
 *   - Generate 50 villas (readable names; locations from Goa/Lonavala/Alibaug/Coorg)
 *   - Generate per-day calendar for each villa: 2025-01-01 to 2025-12-31 (inclusive)
 *   - rate: random between 30,000 and 50,000 (per night)
 *   - is_available: random with approximately 75% true
 *   - Idempotent: clears existing data before seeding
 */
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // ─── Step 1: Clear existing data (idempotent) ─────────
    await queryInterface.bulkDelete('villa_calendar', null, {});
    await queryInterface.bulkDelete('villas', null, {});

    // ─── Villa name parts ─────────────────────────────────
    const prefixes = ['Villa', 'Casa', 'The', 'Château', 'Maison', 'La', 'Estate', 'Haven'];
    const names = [
      'Alenteho', 'Serenity', 'Azura', 'Bliss', 'Celeste', 'Damara',
      'Elara', 'Floriana', 'Giardino', 'Harmony', 'Ivory', 'Jasmine',
      'Kalista', 'Luna', 'Mirabella', 'Nuvola', 'Oceana', 'Paloma',
      'Riviera', 'Solace', 'Toscana', 'Umbria', 'Verdana', 'Wisteria',
      'Zenith', 'Aurora', 'Breeze', 'Coral', 'Driftwood', 'Ember',
      'Fern', 'Golden Oak', 'Horizon', 'Indigo', 'Jade', 'Kismet',
      'Lagoon', 'Meadow', 'Nirvana', 'Oasis', 'Pearl', 'Quartz',
      'Rosewood', 'Sapphire', 'Tranquil', 'Utopia', 'Velvet', 'Willow',
      'Amber', 'Basil',
    ];

    const locations = ['Goa', 'Lonavala', 'Alibaug', 'Coorg'];

    const microLocations = {
      'Goa': ['Assagaon', 'Anjuna', 'Vagator', 'Candolim', 'Calangute', 'Siolim', 'Moira'],
      'Lonavala': ['Tungarli', 'Khandala', 'Old Mumbai Hwy', 'Bushi Dam', 'Tiger Point'],
      'Alibaug': ['Zirad', 'Kihim', 'Mandwa', 'Nagaon', 'Varsoli'],
      'Coorg': ['Madikeri', 'Virajpet', 'Kushalnagar', 'Gonikoppal', 'Somwarpet'],
    };

    const allTags = [
      'Pet-friendly', 'Event-friendly', 'Senior-friendly', 'Kid-friendly',
      'Couple-friendly', 'Pool Villa', 'Beachfront', 'Mountain View',
    ];

    const villaImages = [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
      'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80',
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
      'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
    ];

    // Simple seeded random for reproducibility
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
    const randItem = (arr) => arr[Math.floor(rand() * arr.length)];
    const shuffle = (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    // ─── Step 2: Generate 50 villas ───────────────────────
    const now = new Date();
    const villas = [];

    for (let i = 0; i < 50; i++) {
      const location = locations[i % locations.length];
      const micros = microLocations[location];
      const micro = randItem(micros);
      const prefix = randItem(prefixes);
      const villaName = `${prefix} ${names[i]}`;
      const guests = randInt(4, 10);
      const beds = randInt(1, 5);
      const baths = beds + (rand() > 0.5 ? 1 : 0);
      const pool = rand() > 0.4 ? randInt(1, 2) : 0;
      const rating = (3.5 + rand() * 1.5).toFixed(1);
      const reviews = randInt(5, 80);

      // Random 1-3 tags
      const shuffledTags = shuffle(allTags);
      const tagCount = randInt(1, 3);
      const tags = shuffledTags.slice(0, tagCount);

      // Random 3-4 images
      const shuffledImages = shuffle(villaImages);
      const images = shuffledImages.slice(0, randInt(3, 4));

      villas.push({
        id: i + 1,
        name: villaName,
        location,
        micro_location: `${micro}, ${location}`,
        rating: parseFloat(rating),
        review_count: reviews,
        max_guests: guests,
        bedrooms: beds,
        bathrooms: baths,
        pools: pool,
        tags: JSON.stringify(tags),
        images: JSON.stringify(images),
        created_at: now,
        updated_at: now,
      });
    }

    await queryInterface.bulkInsert('villas', villas, {});
    console.log('✅ Seeded 50 villas');

    // ─── Step 3: Generate 2025–2026 calendar for each villa ─
    // 2025-01-01 to 2026-12-31 (731 days × 50 villas = 36,550 rows)
    // Batch insert for performance
    const BATCH_SIZE = 5000;
    let calendarBatch = [];
    let totalRows = 0;

    for (let villaIdx = 0; villaIdx < 50; villaIdx++) {
      const villaId = villaIdx + 1;
      const startDate = new Date('2025-01-01');
      const endDate = new Date('2026-12-31');

      for (
        let d = new Date(startDate);
        d <= endDate;
        d.setDate(d.getDate() + 1)
      ) {
        const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
        // PDF: ~75% available
        const isAvailable = rand() < 0.75;
        // PDF: rate between 30,000 and 50,000
        const rate = randInt(30000, 50000);

        calendarBatch.push({
          villa_id: villaId,
          date: dateStr,
          is_available: isAvailable,
          rate,
          created_at: now,
          updated_at: now,
        });

        // Flush batch when full
        if (calendarBatch.length >= BATCH_SIZE) {
          await queryInterface.bulkInsert('villa_calendar', calendarBatch, {});
          totalRows += calendarBatch.length;
          calendarBatch = [];
          process.stdout.write(`\r  📅 Inserted ${totalRows} calendar rows...`);
        }
      }
    }

    // Insert remaining rows
    if (calendarBatch.length > 0) {
      await queryInterface.bulkInsert('villa_calendar', calendarBatch, {});
      totalRows += calendarBatch.length;
    }

    console.log(`\n✅ Seeded ${totalRows} calendar rows (50 villas × 365 days)`);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('villa_calendar', null, {});
    await queryInterface.bulkDelete('villas', null, {});
    console.log('✅ Removed all villa and calendar data');
  },
};