import AsyncStorage from '@react-native-async-storage/async-storage';

class Database {
  constructor() {
    this.scholarships = [];
    this.initialized = false;
  }

  async initialize() {
    try {
      const stored = await AsyncStorage.getItem('scholarships');
      if (stored) {
        this.scholarships = JSON.parse(stored);
      }
      this.initialized = true;
    } catch (err) {
      console.error('Database init error:', err);
      this.initialized = true;
    }
  }

  async insertScholarship(scholarship) {
    this.scholarships.push(scholarship);
    await this.saveToStorage();
    return this.scholarships.length;
  }

  async bulkInsert(scholarships) {
    this.scholarships = [...this.scholarships, ...scholarships];
    await this.saveToStorage();
  }

  async saveToStorage() {
    try {
      await AsyncStorage.setItem('scholarships', JSON.stringify(this.scholarships));
    } catch (err) {
      console.error('Save error:', err);
    }
  }

  async getAllScholarships() {
    return this.scholarships;
  }

  async searchByState(state) {
    return this.scholarships.filter(s => s.state === state.toUpperCase());
  }

  async matchScholarships(gpa, state, major = null, specialTalent = false) {
    let results = this.scholarships.filter(s => {
      if (s.state !== state.toUpperCase()) return false;
      if (gpa !== null && s.gpa_min && s.gpa_min > gpa) return false;
      if (major && s.major && !s.major.toLowerCase().includes(major.toLowerCase())) return false;
      return true;
    });

    const scored = results.map(scholarship => ({
      ...scholarship,
      score: this.calculateScore(gpa, scholarship, specialTalent)
    }));

    scored.sort((a, b) => b.score - a.score);
    return scored;
  }

  calculateScore(gpa, scholarship, specialTalent) {
    let score = scholarship.amount || 0;

    if (scholarship.gpa_min && gpa >= scholarship.gpa_min) {
      score *= 1.2;
    }

    if (specialTalent && (scholarship.type === 'STEM' || scholarship.type === 'Specialized Scholarship')) {
      score *= 1.15;
    }

    return score;
  }

  async getScholarshipCount() {
    return this.scholarships.length;
  }

  async getByType(type) {
    return this.scholarships.filter(s => s.type === type).sort((a, b) => b.amount - a.amount);
  }

  async clearAll() {
    this.scholarships = [];
    await this.saveToStorage();
  }

  async close() {
    return Promise.resolve();
  }
}

const db = new Database();
export default db;