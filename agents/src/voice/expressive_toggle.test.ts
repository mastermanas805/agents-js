// SPDX-FileCopyrightText: 2026 LiveKit, Inc.
//
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from 'vitest';
import { TTS as InferenceTTS } from '../inference/tts.js';
import { Agent } from './agent.js';
import { AgentActivity } from './agent_activity.js';
import { AgentSession, type ExpressiveOptions } from './agent_session.js';

describe('expressive dynamic updates', () => {
  it('updates AgentSession expressive options', () => {
    const session = new AgentSession({ expressive: true });
    expect(session._expressive).toBe(true);

    session.updateOptions({ expressive: false });
    expect(session._expressive).toBe(false);

    const options: ExpressiveOptions = { ttsInstructionsAppend: 'Stay upbeat.' };
    session.updateOptions({ expressive: options });
    expect(session._expressive).toBe(options);

    session.updateOptions();
    expect(session._expressive).toBe(options);
  });

  it('updates Agent expressive options', async () => {
    expect(new Agent({ instructions: 'test' }).expressive).toBeUndefined();

    const agent = new Agent({ instructions: 'test', expressive: true });
    expect(agent.expressive).toBe(true);

    await agent.updateOptions({ expressive: false });
    expect(agent.expressive).toBe(false);

    const options: ExpressiveOptions = { ttsInstructionsAppend: 'Stay upbeat.' };
    await agent.updateOptions({ expressive: options });
    expect(agent.expressive).toBe(options);

    await agent.updateOptions();
    expect(agent.expressive).toBe(options);
  });

  it('prefers Agent expressive options over AgentSession options', async () => {
    const tts = new InferenceTTS({
      model: 'fishaudio/s2.1-pro',
      apiKey: 'fake',
      apiSecret: 'fake',
    });
    const sessionOn = new AgentSession({ expressive: true, tts });
    const sessionOff = new AgentSession({ tts });

    const resolves = (agent: Agent, session: AgentSession) =>
      new AgentActivity(agent, session)._resolveExpressiveOptions() !== undefined;

    expect(resolves(new Agent({ instructions: 'test' }), sessionOn)).toBe(true);
    expect(resolves(new Agent({ instructions: 'test' }), sessionOff)).toBe(false);
    expect(resolves(new Agent({ instructions: 'test', expressive: false }), sessionOn)).toBe(false);
    expect(resolves(new Agent({ instructions: 'test', expressive: true }), sessionOff)).toBe(true);

    await Promise.all([sessionOn.close(), sessionOff.close()]);
  });
});
