import 'dotenv/config'
import express from 'express'
import cors from 'cors'

// ─── Anthropic client (activated when API key is provided) ─────────────────
// import Anthropic from '@anthropic-ai/sdk'
// const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const app = express()
app.use(cors())
app.use(express.json())

// ─── Prompt builder ────────────────────────────────────────────────────────

function buildPrompt({ role, company, ask, context, platform }) {
  const platformRules = {
    LINKEDIN: 'Max 300 characters. Professional but human. No corporate jargon.',
    EMAIL: 'Format EXACTLY as: "Subject: [subject line]\\n\\n[body]". Body max 5 sentences.',
    X: 'Max 250 characters. Punchy. Hook-first. No @ mentions needed.',
  }

  return `Generate 3 cold outreach message variants for the following target:

- Their role: ${role}
- Their company: ${company}
- My ask: ${ask}
- My context: ${context || 'not provided'}
- Platform: ${platform}
- Platform rules: ${platformRules[platform]}

Return ONLY valid JSON, no markdown, no explanation:
{
  "direct": "...",
  "warm": "...",
  "punchy": "..."
}

Tone definitions:
- direct: Zero fluff. State who you are in 1 clause, make the ask by sentence 2. No pleasantries.
- warm: Open with a genuine, specific observation about their work before the ask. Human, not salesy.
- punchy: Hook-first. Pattern interrupt. The first line must make them stop scrolling. Ask at the end.

Rules for all variants:
- No emojis
- No "I hope this message finds you well" or any variant of it
- No "I wanted to reach out" — just reach out
- Be specific. Vague is a lie you tell yourself.
- Sound like a founder talking to a founder, not a sales rep hitting quota`
}

// ─── Mock response (used until API key is provided) ─────────────────────────

function mockGenerate({ role, company, ask, platform }) {
  const isEmail = platform === 'EMAIL'

  if (isEmail) {
    return {
      direct: `Subject: Quick ask — ${ask.slice(0, 40)}

Hi,

I'm building [your company] and I'd like [restate ask briefly]. 15-min call this week?

—[Your name]`,
      warm: `Subject: Loved your work on [specific thing] at ${company}

Hi,

I've been following what you've been building at ${company} — the way you've approached [specific thing] is genuinely impressive.

I'm working on something adjacent and would love your perspective. Would 15 mins this week work?

—[Your name]`,
      punchy: `Subject: Most cold emails die in the preview. This one shouldn't.

${ask}. That's the ask. If it's relevant, 15 mins is all I need.

[Your name]`,
    }
  }

  return {
    direct: `Hi — I'm [name], building [product]. I'd like ${ask.toLowerCase().slice(0, 80)}. Open to a 15-min call this week?`,
    warm: `Your work on [specific thing] at ${company} caught my attention — the way you've approached [X] is rare. I'm building something in the same space and would value your perspective. 15 mins?`,
    punchy: `Most ${role.split(' ')[0].toLowerCase()}s ignore cold DMs. You should ignore this one too — unless ${ask.toLowerCase().slice(0, 60)} is actually on your radar. Is it?`,
  }
}

// ─── Route ─────────────────────────────────────────────────────────────────

app.post('/api/generate', async (req, res) => {
  const { role, company, ask, context, platform } = req.body

  if (!role?.trim() || !company?.trim() || !ask?.trim()) {
    return res.status(400).json({ error: 'role, company, and ask are required fields.' })
  }

  if (!['LINKEDIN', 'EMAIL', 'X'].includes(platform)) {
    return res.status(400).json({ error: 'invalid platform. use LINKEDIN, EMAIL, or X.' })
  }

  // ── MOCK MODE (no API key yet) ─────────────────────────────────────────
  if (!process.env.ANTHROPIC_API_KEY) {
    const mock = mockGenerate({ role, company, ask, context, platform })
    return res.json(mock)
  }

  // ── LIVE MODE (API key provided) ───────────────────────────────────────
  try {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: 'You are an expert cold outreach copywriter for founders and operators. You write messages that are concise, credible, and human — never corporate or desperate. You always return valid JSON with exactly the keys requested.',
      messages: [
        { role: 'user', content: buildPrompt({ role, company, ask, context, platform }) },
      ],
    })

    const raw = response.content[0].text.trim()
    const parsed = JSON.parse(raw)

    if (!parsed.direct || !parsed.warm || !parsed.punchy) {
      throw new Error('incomplete response from model')
    }

    res.json(parsed)
  } catch (err) {
    console.error('[generate error]', err.message)
    res.status(500).json({ error: err.message || 'generation failed. try again.' })
  }
})

// ─── Start ─────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  const mode = process.env.ANTHROPIC_API_KEY ? 'LIVE (Claude API)' : 'MOCK (no API key)'
  console.log(`> COLDDM SERVER :: PORT ${PORT} :: MODE ${mode}`)
})
