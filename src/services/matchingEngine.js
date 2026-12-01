class MatchingEngine {
  calculateScore(gpa, scholarship, specialTalent = false) {
    let score = 0;
    const weights = this.getWeights(specialTalent);

    // Academic fit (40%)
    if (scholarship.gpa_min) {
      const gpaFit = Math.min(gpa / scholarship.gpa_min, 1.0);
      score += gpaFit * weights.academic;
    } else {
      score += weights.academic;
    }

    // Amount fit (25%)
    const amountScore = Math.min(scholarship.amount / 25000, 1.0);
    score += amountScore * weights.financial;

    // Major match (10%)
    if (scholarship.major) {
      score += weights.major;
    }

    // Type match (20%)
    score += this.getTypeScore(scholarship.type) * weights.demographic;

    // Special talent bonus (5%)
    if (specialTalent && this.isTalentRelevant(scholarship.type)) {
      score += weights.talent;
    }

    return score;
  }

  getWeights(specialTalent) {
    if (specialTalent) {
      return {
        academic: 35,
        financial: 20,
        demographic: 15,
        major: 10,
        talent: 20
      };
    }
    return {
      academic: 40,
      financial: 25,
      demographic: 20,
      major: 10,
      talent: 5
    };
  }

  getTypeScore(type) {
    const typeScores = {
      'Merit Scholarship': 0.9,
      'STEM': 0.85,
      'State Grant': 0.75,
      'Federal Grant': 0.8,
      'Need-Based': 0.7,
      'Departmental Scholarship': 0.8,
      'Career-Specific': 0.75,
      'Specialized Scholarship': 0.85,
      'Honors Scholarship': 0.95,
      'Diversity Scholarship': 0.8
    };
    return typeScores[type] || 0.5;
  }

  isTalentRelevant(type) {
    const talentRelevantTypes = ['STEM', 'Specialized Scholarship', 'Merit Scholarship', 'Honors Scholarship'];
    return talentRelevantTypes.includes(type);
  }

  rankResults(scholarships, gpa, specialTalent = false) {
    return scholarships
      .map(scholarship => ({
        ...scholarship,
        score: this.calculateScore(gpa, scholarship, specialTalent)
      }))
      .sort((a, b) => b.score - a.score);
  }
}

const matchingEngine = new MatchingEngine();
export default matchingEngine;