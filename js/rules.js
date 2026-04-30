const rules = [
  {
    id: 'rule_flip',
    condition: (state) => state.score >= 3,
    effectId: 'flipControls',
    get cooldown() { return Math.max(4000, 8000 - state.score * 50); }, // 12 seconds
    lastTriggered: 0
  },
  {
    id: 'rule_gravity',
    condition: (state) => state.score >= 7,
    effectId: 'gravityFlip',
    get cooldown() { return Math.max(5000, 12000 - state.score * 50); }, // 24 seconds
    lastTriggered: 0
  },
  {
    id: 'rule_paddleshrink',
    condition: () => Math.random() < (0.001 + state.score * 0.0001), // score ke saath probability badhe
    effectId: 'paddleShrink',
    get cooldown() { return Math.max(5000, 15000 - state.score * 50); },
    lastTriggered: 0
  },
  {
    id: 'rule_speedUp',
    condition: (state) => state.score >= 5,
    effectId: 'speedUp',
    get cooldown() { return Math.max(4000, 8000 - state.score * 50); }, // 16 seconds
    lastTriggered: 0
  },
  {
    id: 'rule_ghostball',
    condition: () => Math.random() < 0.002 + state.score * 0.0001, // score ke saath probability badhe
    effectId: 'ghostBall',
    get cooldown() { return Math.max(4000, 10000 - state.score * 50); },
    lastTriggered: 0
  }
];

function checkRules(timestamp) {
  rules.forEach(rule => {
    const cooldownExpired = timestamp - rule.lastTriggered > rule.cooldown;
    const notTooManyEffects = state.activeEffects.length < 2;
    const conditionMet = rule.condition(state);
    const alreadyActive = state.activeEffects.some(e => e.id === rule.effectId);
    if (cooldownExpired && notTooManyEffects && conditionMet && !alreadyActive) {
      triggerEffect(rule.effectId, timestamp);
      rule.lastTriggered = timestamp;
    }
  });
}