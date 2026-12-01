import db from './database';
import scholarshipsData from '../data/scholarships.json';

class DataLoader {
  async loadInitialData() {
    try {
      const count = await db.getScholarshipCount();
      if (count === 0) {
        await db.bulkInsert(scholarshipsData);
        console.log(`Loaded ${scholarshipsData.length} scholarships`);
      } else {
        console.log(`Database already loaded with ${count} scholarships`);
      }
    } catch (err) {
      console.error('Error loading initial data:', err);
      throw err;
    }
  }

  async getTotalCount() {
    return db.getScholarshipCount();
  }
}

const dataLoader = new DataLoader();
export default dataLoader;