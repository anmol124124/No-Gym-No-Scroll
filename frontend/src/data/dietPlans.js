// Indian Diet Plans — by goal × diet type
// calories and protein are approximate

const PLANS = {
  gain_weight: {
    label: 'Bulk Up',
    tagline: 'High calories + high protein to build muscle mass',
    calories: { veg: 2800, nonveg: 3000 },
    protein: { veg: 130, nonveg: 165 },

    veg: [
      {
        id: 'breakfast', name: 'Breakfast', time: '7:00 – 8:00 AM', icon: '🌅', color: '#f59e0b',
        items: [
          { food: 'Paneer Bhurji', qty: '150g paneer', cal: 380, pro: 30 },
          { food: 'Whole Wheat Chapati', qty: '3 rotis', cal: 240, pro: 9 },
          { food: 'Banana', qty: '1 large', cal: 90, pro: 1 },
          { food: 'Full-Fat Milk', qty: '1 glass (250ml)', cal: 150, pro: 8 },
        ],
      },
      {
        id: 'midmorning', name: 'Mid-Morning Snack', time: '10:30 – 11:00 AM', icon: '🥜', color: '#34d399',
        items: [
          { food: 'Roasted Peanuts', qty: '40g (handful)', cal: 230, pro: 10 },
          { food: 'Boiled Sprouts (Moong)', qty: '1 cup', cal: 100, pro: 8 },
          { food: 'Apple or Banana', qty: '1 medium', cal: 80, pro: 1 },
        ],
      },
      {
        id: 'lunch', name: 'Lunch', time: '1:00 – 2:00 PM', icon: '🍛', color: '#6366f1',
        items: [
          { food: 'Rajma or Chole', qty: '1 cup cooked', cal: 250, pro: 15 },
          { food: 'Steamed Rice', qty: '1.5 cup cooked', cal: 300, pro: 6 },
          { food: 'Moong Dal (thick)', qty: '1 cup', cal: 150, pro: 9 },
          { food: 'Mixed Salad (kheera, tomato)', qty: '1 bowl', cal: 30, pro: 1 },
        ],
      },
      {
        id: 'evening', name: 'Evening Snack', time: '5:00 – 6:00 PM', icon: '☕', color: '#f472b6',
        items: [
          { food: 'Peanut Butter Sandwich', qty: '2 tbsp PB + 2 bread', cal: 300, pro: 12 },
          { food: 'Curd (Dahi)', qty: '1 cup', cal: 100, pro: 7 },
        ],
      },
      {
        id: 'dinner', name: 'Dinner', time: '8:00 – 9:00 PM', icon: '🌙', color: '#818cf8',
        items: [
          { food: 'Paneer Sabzi or Matar Paneer', qty: '150g paneer', cal: 350, pro: 24 },
          { food: 'Whole Wheat Chapati', qty: '3 rotis', cal: 240, pro: 9 },
          { food: 'Dal Tadka', qty: '1 cup', cal: 150, pro: 9 },
          { food: 'Curd (Dahi)', qty: '1 cup', cal: 100, pro: 7 },
        ],
      },
      {
        id: 'prebed', name: 'Pre-Bed', time: '10:00 – 10:30 PM', icon: '🥛', color: '#a78bfa',
        items: [
          { food: 'Haldi Milk (Turmeric Milk)', qty: '1 glass', cal: 160, pro: 8 },
          { food: 'Mixed Dry Fruits', qty: '10–12 pieces', cal: 120, pro: 3 },
        ],
      },
    ],

    nonveg: [
      {
        id: 'breakfast', name: 'Breakfast', time: '7:00 – 8:00 AM', icon: '🌅', color: '#f59e0b',
        items: [
          { food: 'Whole Boiled / Scrambled Eggs', qty: '4 eggs + 1 tbsp ghee', cal: 360, pro: 28 },
          { food: 'Whole Wheat Chapati', qty: '3 rotis', cal: 240, pro: 9 },
          { food: 'Banana', qty: '1 large', cal: 90, pro: 1 },
          { food: 'Full-Fat Milk', qty: '1 glass (250ml)', cal: 150, pro: 8 },
        ],
      },
      {
        id: 'midmorning', name: 'Mid-Morning Snack', time: '10:30 – 11:00 AM', icon: '🥜', color: '#34d399',
        items: [
          { food: 'Boiled Eggs', qty: '2 whole eggs', cal: 140, pro: 12 },
          { food: 'Peanut Butter + Brown Bread', qty: '2 tbsp + 2 slices', cal: 280, pro: 10 },
          { food: 'Banana', qty: '1 medium', cal: 90, pro: 1 },
        ],
      },
      {
        id: 'lunch', name: 'Lunch', time: '1:00 – 2:00 PM', icon: '🍛', color: '#6366f1',
        items: [
          { food: 'Grilled / Curry Chicken', qty: '200g boneless', cal: 330, pro: 46 },
          { food: 'Steamed Rice', qty: '1.5 cup cooked', cal: 300, pro: 6 },
          { food: 'Dal (any)', qty: '1 cup', cal: 150, pro: 9 },
          { food: 'Mixed Salad', qty: '1 bowl', cal: 30, pro: 1 },
        ],
      },
      {
        id: 'evening', name: 'Evening Snack', time: '5:00 – 6:00 PM', icon: '☕', color: '#f472b6',
        items: [
          { food: 'Egg Omelette', qty: '2 eggs + veggies', cal: 200, pro: 16 },
          { food: 'Brown Bread Toast', qty: '2 slices', cal: 140, pro: 4 },
          { food: 'Curd', qty: '1 cup', cal: 100, pro: 7 },
        ],
      },
      {
        id: 'dinner', name: 'Dinner', time: '8:00 – 9:00 PM', icon: '🌙', color: '#818cf8',
        items: [
          { food: 'Chicken Curry or Tandoori Chicken', qty: '150g boneless', cal: 250, pro: 35 },
          { food: 'Whole Wheat Chapati', qty: '3 rotis', cal: 240, pro: 9 },
          { food: 'Dal + Vegetable Sabzi', qty: '1 cup each', cal: 200, pro: 10 },
          { food: 'Curd', qty: '1 cup', cal: 100, pro: 7 },
        ],
      },
      {
        id: 'prebed', name: 'Pre-Bed', time: '10:00 – 10:30 PM', icon: '🥛', color: '#a78bfa',
        items: [
          { food: 'Haldi Milk', qty: '1 glass', cal: 160, pro: 8 },
          { food: 'Mixed Dry Fruits', qty: '10–12 pieces', cal: 120, pro: 3 },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  lose_weight: {
    label: 'Cut Fat',
    tagline: 'High protein, calorie deficit — lose fat, keep muscle',
    calories: { veg: 1580, nonveg: 1650 },
    protein: { veg: 98, nonveg: 130 },

    veg: [
      {
        id: 'breakfast', name: 'Breakfast', time: '7:00 – 8:00 AM', icon: '🌅', color: '#f59e0b',
        items: [
          { food: 'Oats (Daliya) with Low-Fat Milk', qty: '1 cup oats + 200ml milk', cal: 250, pro: 12 },
          { food: 'Paneer (grilled, no oil)', qty: '80g', cal: 180, pro: 14 },
          { food: 'Green Tea (no sugar)', qty: '1 cup', cal: 5, pro: 0 },
        ],
      },
      {
        id: 'midmorning', name: 'Mid-Morning Snack', time: '10:30 – 11:00 AM', icon: '🍎', color: '#34d399',
        items: [
          { food: 'Apple or Papaya', qty: '1 medium', cal: 80, pro: 1 },
          { food: 'Curd (low-fat)', qty: '½ cup', cal: 60, pro: 5 },
        ],
      },
      {
        id: 'lunch', name: 'Lunch', time: '1:00 – 2:00 PM', icon: '🍛', color: '#6366f1',
        items: [
          { food: 'Moong Dal or Masoor Dal', qty: '1 cup cooked', cal: 150, pro: 9 },
          { food: 'Whole Wheat Chapati', qty: '2 rotis (no ghee)', cal: 160, pro: 6 },
          { food: 'Paneer Bhurji (low oil)', qty: '80g paneer', cal: 180, pro: 14 },
          { food: 'Cucumber + Tomato Salad', qty: '1 large bowl', cal: 40, pro: 2 },
        ],
      },
      {
        id: 'evening', name: 'Evening Snack', time: '4:30 – 5:30 PM', icon: '☕', color: '#f472b6',
        items: [
          { food: 'Roasted Chana (Bengal Gram)', qty: '40g', cal: 130, pro: 8 },
          { food: 'Black Coffee or Green Tea', qty: '1 cup (no sugar)', cal: 5, pro: 0 },
        ],
      },
      {
        id: 'dinner', name: 'Dinner', time: '7:00 – 8:00 PM', icon: '🌙', color: '#818cf8',
        items: [
          { food: 'Palak Paneer (low oil)', qty: '100g paneer', cal: 250, pro: 18 },
          { food: 'Whole Wheat Chapati', qty: '2 rotis', cal: 160, pro: 6 },
          { food: 'Vegetable Soup / Sabzi', qty: '1 bowl', cal: 80, pro: 3 },
        ],
      },
    ],

    nonveg: [
      {
        id: 'breakfast', name: 'Breakfast', time: '7:00 – 8:00 AM', icon: '🌅', color: '#f59e0b',
        items: [
          { food: 'Boiled Eggs (whole + whites)', qty: '2 whole + 2 whites', cal: 210, pro: 22 },
          { food: 'Oats with Water', qty: '1 cup', cal: 150, pro: 5 },
          { food: 'Green Tea (no sugar)', qty: '1 cup', cal: 5, pro: 0 },
        ],
      },
      {
        id: 'midmorning', name: 'Mid-Morning Snack', time: '10:30 – 11:00 AM', icon: '🍎', color: '#34d399',
        items: [
          { food: 'Apple or Guava', qty: '1 medium', cal: 80, pro: 1 },
          { food: 'Low-Fat Curd', qty: '½ cup', cal: 60, pro: 5 },
        ],
      },
      {
        id: 'lunch', name: 'Lunch', time: '1:00 – 2:00 PM', icon: '🍛', color: '#6366f1',
        items: [
          { food: 'Grilled / Boiled Chicken', qty: '150g boneless (no skin)', cal: 250, pro: 40 },
          { food: 'Whole Wheat Chapati', qty: '2 rotis', cal: 160, pro: 6 },
          { food: 'Dal (any thin variety)', qty: '1 cup', cal: 130, pro: 8 },
          { food: 'Salad (kheera, tomato, onion)', qty: '1 large bowl', cal: 40, pro: 2 },
        ],
      },
      {
        id: 'evening', name: 'Evening Snack', time: '4:30 – 5:30 PM', icon: '☕', color: '#f472b6',
        items: [
          { food: 'Egg White Omelette (no yolk)', qty: '3 whites + veggies', cal: 100, pro: 18 },
          { food: 'Black Coffee (no sugar)', qty: '1 cup', cal: 5, pro: 0 },
        ],
      },
      {
        id: 'dinner', name: 'Dinner', time: '7:00 – 8:00 PM', icon: '🌙', color: '#818cf8',
        items: [
          { food: 'Chicken Curry (low oil) or Tandoori', qty: '120g boneless', cal: 200, pro: 30 },
          { food: 'Whole Wheat Chapati', qty: '2 rotis', cal: 160, pro: 6 },
          { food: 'Vegetable Sabzi (no potato)', qty: '1 bowl', cal: 80, pro: 3 },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  maintain: {
    label: 'Stay Fit',
    tagline: 'Balanced macros to maintain weight and feel great',
    calories: { veg: 2000, nonveg: 2100 },
    protein: { veg: 100, nonveg: 125 },

    veg: [
      {
        id: 'breakfast', name: 'Breakfast', time: '7:00 – 8:00 AM', icon: '🌅', color: '#f59e0b',
        items: [
          { food: 'Vegetable Poha or Upma', qty: '1.5 cup cooked', cal: 250, pro: 6 },
          { food: 'Paneer Bhurji', qty: '80g paneer', cal: 200, pro: 16 },
          { food: 'Masala Chai (low sugar)', qty: '1 cup', cal: 60, pro: 2 },
        ],
      },
      {
        id: 'midmorning', name: 'Mid-Morning Snack', time: '10:30 – 11:00 AM', icon: '🍎', color: '#34d399',
        items: [
          { food: 'Banana', qty: '1 medium', cal: 90, pro: 1 },
          { food: 'Handful Mixed Dry Fruits', qty: '20g (almonds, walnuts)', cal: 120, pro: 3 },
        ],
      },
      {
        id: 'lunch', name: 'Lunch', time: '1:00 – 2:00 PM', icon: '🍛', color: '#6366f1',
        items: [
          { food: 'Dal Tadka', qty: '1 cup', cal: 150, pro: 9 },
          { food: 'Steamed Rice or 2 Chapati', qty: '1 cup rice / 2 rotis', cal: 220, pro: 5 },
          { food: 'Paneer Sabzi or Rajma', qty: '100g paneer or 1 cup rajma', cal: 230, pro: 16 },
          { food: 'Salad + Curd', qty: '1 bowl each', cal: 120, pro: 6 },
        ],
      },
      {
        id: 'evening', name: 'Evening Snack', time: '5:00 – 6:00 PM', icon: '☕', color: '#f472b6',
        items: [
          { food: 'Roasted Makhana (Fox Nuts)', qty: '1 cup', cal: 100, pro: 3 },
          { food: 'Masala Chai', qty: '1 cup', cal: 60, pro: 2 },
        ],
      },
      {
        id: 'dinner', name: 'Dinner', time: '8:00 – 9:00 PM', icon: '🌙', color: '#818cf8',
        items: [
          { food: 'Sabzi (any seasonal vegetable)', qty: '1 bowl', cal: 120, pro: 4 },
          { food: 'Whole Wheat Chapati', qty: '2 rotis', cal: 160, pro: 6 },
          { food: 'Dal or Chole', qty: '1 cup', cal: 150, pro: 9 },
          { food: 'Curd (Dahi)', qty: '1 cup', cal: 100, pro: 7 },
        ],
      },
    ],

    nonveg: [
      {
        id: 'breakfast', name: 'Breakfast', time: '7:00 – 8:00 AM', icon: '🌅', color: '#f59e0b',
        items: [
          { food: 'Egg Bhurji (Scrambled Egg)', qty: '3 eggs + onion + tomato', cal: 280, pro: 22 },
          { food: 'Whole Wheat Chapati', qty: '2 rotis', cal: 160, pro: 6 },
          { food: 'Masala Chai (low sugar)', qty: '1 cup', cal: 60, pro: 2 },
        ],
      },
      {
        id: 'midmorning', name: 'Mid-Morning Snack', time: '10:30 – 11:00 AM', icon: '🍎', color: '#34d399',
        items: [
          { food: 'Boiled Egg', qty: '1 whole', cal: 70, pro: 6 },
          { food: 'Banana or Apple', qty: '1 medium', cal: 85, pro: 1 },
          { food: 'Handful Peanuts', qty: '25g', cal: 145, pro: 6 },
        ],
      },
      {
        id: 'lunch', name: 'Lunch', time: '1:00 – 2:00 PM', icon: '🍛', color: '#6366f1',
        items: [
          { food: 'Chicken Curry (home style)', qty: '150g boneless', cal: 250, pro: 35 },
          { food: 'Steamed Rice or 2 Chapati', qty: '1 cup rice / 2 rotis', cal: 220, pro: 5 },
          { food: 'Dal (any)', qty: '1 cup', cal: 150, pro: 9 },
          { food: 'Salad', qty: '1 bowl', cal: 40, pro: 1 },
        ],
      },
      {
        id: 'evening', name: 'Evening Snack', time: '5:00 – 6:00 PM', icon: '☕', color: '#f472b6',
        items: [
          { food: 'Egg Omelette (2-egg)', qty: '2 eggs + veggies', cal: 180, pro: 14 },
          { food: 'Masala Chai', qty: '1 cup', cal: 60, pro: 2 },
        ],
      },
      {
        id: 'dinner', name: 'Dinner', time: '8:00 – 9:00 PM', icon: '🌙', color: '#818cf8',
        items: [
          { food: 'Grilled / Tandoori Chicken', qty: '120g boneless', cal: 200, pro: 30 },
          { food: 'Whole Wheat Chapati', qty: '2 rotis', cal: 160, pro: 6 },
          { food: 'Dal + Sabzi', qty: '1 cup each', cal: 200, pro: 10 },
          { food: 'Curd', qty: '1 cup', cal: 100, pro: 7 },
        ],
      },
    ],
  },
}

export function getDietPlan(goal, dietType) {
  const plan = PLANS[goal] || PLANS['maintain']
  return {
    label: plan.label,
    tagline: plan.tagline,
    calories: plan.calories[dietType],
    protein: plan.protein[dietType],
    meals: plan[dietType],
  }
}

export const GOAL_INFO = {
  gain_weight: { color: '#34d399', bg: 'from-emerald-600 to-teal-600', icon: '💪', label: 'Bulk Up' },
  lose_weight: { color: '#f472b6', bg: 'from-pink-600 to-rose-600', icon: '🔥', label: 'Cut Fat' },
  maintain:    { color: '#6366f1', bg: 'from-indigo-600 to-purple-600', icon: '⚖️', label: 'Stay Fit' },
}
