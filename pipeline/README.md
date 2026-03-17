# Mmara Hunu — Technical Pipeline
## Audacity Labs × Coastal TV

---

## Architecture Overview

Mmara Hunu uses a **RAG (Retrieval Augmented Generation)** architecture. This means rather than fine-tuning a base model, we inject structured civic knowledge into the context of a large language model at query time. This approach was chosen for the prototype because it allows rapid iteration on the knowledge base without retraining costs.

The current prototype is a **static RAG demo**. The funded production system will replace the static knowledge base with a live, continuously updated pipeline fed by community radio transcriptions.

```
PROTOTYPE (current)                    PRODUCTION (funded)
─────────────────────                  ──────────────────────────────
Static knowledge base (.md)     →      Live radio archive pipeline
        ↓                                       ↓
Injected into LLM context        →      Vector database (embeddings)
        ↓                                       ↓
Answer generated in English      →      Answer in Fante + English
        ↓                                       ↓
WhatsApp interface               →      WhatsApp + community radio broadcast
```

---

## Component 1 — Transcription Pipeline

**File:** `transcribe.py`

Converts community radio MP4 archives into timestamped text transcripts.

**Technology:** faster-whisper (open source, runs locally on standard hardware)

**Status:** Operational — successfully tested on Coastal TV broadcast content

```bash
# Setup
pip install faster-whisper
brew install ffmpeg

# Run
python3 transcribe.py
```

**Output:** Timestamped `.txt` transcript alongside each video file

**Language detection:** Automatic — detects Fante, English, and mixed-language broadcasts. For best results on Fante content, language is set to `ak` (Akan).

---

## Component 2 — Knowledge Base

**Directory:** `knowledge_base/`

Structured civic knowledge compiled from public sources and community radio content.

| File | Contents |
|------|----------|
| `galamsey.md` | Full galamsey civic knowledge base — 10 topic areas |
| `sources.md` | All sources documented with attribution |

**Current status:** Static — manually compiled from public sources for prototype demo

**Production plan:** Knowledge base populated automatically from transcription pipeline output, processed and structured by an extraction layer, stored in a vector database for semantic retrieval

---

## Component 3 — Civic Assistant Interface

**File:** `mmara_hunu_galamsey_demo.html`

WhatsApp-simulation interface demonstrating the citizen-facing product.

**Features:**
- Voice input via Web Speech API (Chrome)
- Text input — any question, not limited to suggestions
- Answers with cited sources
- Works offline with built-in demo answers
- Works live with Anthropic API key connected

**Technology:** Vanilla HTML/CSS/JS — no framework dependencies, runs in any browser

---

## Component 4 — WhatsApp Bot Backend

**File:** `whatsapp_bot.py`

Production-ready WhatsApp delivery layer using Twilio.

**Technology:** Flask + Twilio WhatsApp API + Anthropic Claude API

**Status:** Built, not yet deployed to production

```bash
pip install flask twilio anthropic gtts
export ANTHROPIC_API_KEY="your-key"
python whatsapp_bot.py
```

---

## Component 5 — Translation Layer (Planned)

**Status:** Prototyped in `english_to_twi_demo.ipynb`

**Technology:** Meta NLLB-200 (No Language Left Behind) — open source, supports 200 languages including Akan/Fante

**Production plan:** Fine-tune NLLB on Coastal TV archive content to improve accuracy for Fante civic vocabulary. This is the primary technical work the grant funds.

---

## Open Source Commitment

The following are published openly under Creative Commons CC-BY 4.0:
- Galamsey civic knowledge base (`knowledge_base/galamsey.md`)
- Full source documentation (`knowledge_base/sources.md`)
- Transcription pipeline (`transcribe.py`)
- Pipeline architecture documentation (this file)

The methodology for converting community radio archives into civic knowledge bases is fully documented and replicable by any community radio station.

---

## Replication Model

The pipeline is designed so any community radio station in Africa can replicate it:

1. **Archive** — digitise broadcast recordings
2. **Transcribe** — run `transcribe.py` on archive files
3. **Structure** — extract civic topics into knowledge base format
4. **Deploy** — connect to WhatsApp delivery layer
5. **Own** — station retains full ownership of their language model
6. **Earn** — license model commercially, earn royalty per use

---

*Audacity Labs — Accra, Ghana*
*github.com/iolaaloa/audacitylabs*
