import { validateLearnConfigs } from './learn-config-validation';

describe('learn config integrity', () => {
  it('design challenges, capstones, and prerequisites reference only real topic slugs (and the prerequisite graph is acyclic)', () => {
    const issues = validateLearnConfigs();
    // Every entry here is a silently-broken piece of the Learn → Design loop:
    // a suggestion that never fires, a capstone that can't unlock, or a topic
    // locked forever. Fix the config, don't relax the test.
    expect(issues).toEqual([]);
  });
});
