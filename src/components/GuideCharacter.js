import React, { useState, useEffect, useCallback } from 'react';

const TIPS = [
  "Hi! I'm FitPal 🌸 Hover over things to get tips!",
  "Remember to stay hydrated! Drink 8 glasses of water daily 💧",
  "Consistency is the secret to success! Keep going 💪",
  "Rest days are just as important as workout days! 😴",
  "Great job staying active! You're doing amazing! 🎉",
  "Small progress is still progress! Keep it up! ⭐",
  "Listen to your body - it knows what it needs! 💖",
  "Warm up before every workout to prevent injuries! 🔥",
  "Sleep 7-9 hours for optimal recovery! 😴",
  "You're one workout away from a better mood! 🌟"
];

const HOVER_TIPS = [
  { selector: '.summary-card', tip: '📊 Tracking your stats helps you stay motivated!' },
  { selector: '.chart-card', tip: '📈 Visualizing progress makes goals feel achievable!' },
  { selector: '.activity-item', tip: '✨ Every logged activity brings you closer to your goals!' },
  { selector: '.workout-form-card', tip: '💪 Log your workouts to track your amazing progress!' },
  { selector: '.workout-table', tip: '🏋️ Look at all your hard work! You should be proud!' },
  { selector: '.meal-card', tip: '🍎 Balanced nutrition fuels your fitness journey!' },
  { selector: '.goal-btn', tip: '🎯 Your goal determines the best nutrition plan for you!' },
  { selector: '.profile-avatar', tip: '👤 You look great! Keep being awesome!' },
  { selector: '.submit-btn', tip: '🚀 Ready to save your progress? Let\'s go!' },
  { selector: '.nav-link', tip: '🧭 Explore different sections to track all aspects of fitness!' },
  { selector: '.logout-btn', tip: '👋 Taking a break? Come back soon!' },
];

export default function GuideCharacter() {
  const [message, setMessage] = useState(TIPS[0]);
  const [showBubble, setShowBubble] = useState(true);
  const [isWaving, setIsWaving] = useState(false);

  const showTip = useCallback((tip) => {
    setMessage(tip);
    setShowBubble(true);
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 1000);
  }, []);

  useEffect(() => {
    // Rotate random tips
    const interval = setInterval(() => {
      const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
      showTip(tip);
      setTimeout(() => setShowBubble(false), 8000);
    }, 12000);

    // Attach hover listeners after DOM is ready
    const timeout = setTimeout(() => {
      const listeners = [];
      HOVER_TIPS.forEach(({ selector, tip }) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          const enter = () => showTip(tip);
          const leave = () => setTimeout(() => setShowBubble(false), 3000);
          el.addEventListener('mouseenter', enter);
          el.addEventListener('mouseleave', leave);
          listeners.push({ el, enter, leave });
        });
      });

      return () => {
        listeners.forEach(({ el, enter, leave }) => {
          el.removeEventListener('mouseenter', enter);
          el.removeEventListener('mouseleave', leave);
        });
      };
    }, 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [showTip]);

  return (
    <div className="guide-character">
      <div className={`speech-bubble ${showBubble ? 'show' : ''}`}>
        <span>{message}</span>
        <div className="bubble-tail"></div>
      </div>
      <div
        className={`character-avatar ${isWaving ? 'waving' : ''}`}
        onClick={() => showTip(TIPS[Math.floor(Math.random() * TIPS.length)])}
        title="Click me for a tip!"
      >
        <span className="character-emoji">🐰</span>
      </div>
    </div>
  );
}
