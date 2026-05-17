"""
Coastal TV — MP4 Transcription Script
======================================
Transcribes Fante/English MP4 files using faster-whisper.
Runs entirely on your Mac — no internet needed after install.

SETUP (run these once in Terminal):
    pip install faster-whisper
    brew install ffmpeg

USAGE:
    python3 transcribe.py

Then follow the prompts.
"""

from faster_whisper import WhisperModel
import os
from datetime import datetime

def transcribe_file(filepath, model):
    """Transcribe a single MP4 file."""
    print(f"\n⏳ Transcribing: {os.path.basename(filepath)}")
    print("   (This may take a few minutes for large files...)")

    segments, info = model.transcribe(
        filepath,
        task="transcribe",
        beam_size=5,
	language="en"
    )

    print(f"   Detected language: {info.language} (confidence: {info.language_probability:.0%})")

    # Collect all segments
    all_segments = list(segments)
    full_text = " ".join([seg.text.strip() for seg in all_segments])

    return {
        'text': full_text,
        'language': info.language,
        'segments': all_segments
    }

def save_transcript(filepath, result):
    """Save transcript to a text file next to the video."""
    base = os.path.splitext(filepath)[0]
    out_path = base + "_transcript.txt"

    with open(out_path, 'w', encoding='utf-8') as f:
        f.write("=" * 60 + "\n")
        f.write("COASTAL TV TRANSCRIPT\n")
        f.write(f"File: {os.path.basename(filepath)}\n")
        f.write(f"Date processed: {datetime.now().strftime('%Y-%m-%d %H:%M')}\n")
        f.write(f"Detected language: {result.get('language', 'unknown')}\n")
        f.write("=" * 60 + "\n\n")

        # Full text
        f.write("FULL TRANSCRIPT:\n")
        f.write("-" * 40 + "\n")
        f.write(result['text'].strip())
        f.write("\n\n")

        # Timestamped segments
        f.write("TIMESTAMPED SEGMENTS:\n")
        f.write("-" * 40 + "\n")
        for seg in result.get('segments', []):
            start = int(seg.start)
            mins = start // 60
            secs = start % 60
            f.write(f"[{mins:02d}:{secs:02d}] {seg.text.strip()}\n")

    print(f"✅ Transcript saved: {out_path}")
    return out_path

def main():
    print("\n" + "=" * 60)
    print("🇬🇭 COASTAL TV TRANSCRIPTION TOOL")
    print("   Mmara Hunu — Audacity Labs")
    print("=" * 60)

    # ── STEP 1: Find MP4 files ──
    print("\nSTEP 1: Where are your MP4 files?")
    print("Press ENTER to use the current folder, or paste a folder path:")
    folder = input("Folder path: ").strip()

    if not folder:
        folder = os.getcwd()

    folder = os.path.expanduser(folder)

    if not os.path.exists(folder):
        print(f"❌ Folder not found: {folder}")
        return

    # Find all MP4s
    mp4_files = [
        os.path.join(folder, f)
        for f in os.listdir(folder)
        if f.lower().endswith('.mp4')
    ]

    if not mp4_files:
        print(f"❌ No MP4 files found in: {folder}")
        print("   Make sure your Coastal TV MP4 files are in that folder.")
        return

    print(f"\n✅ Found {len(mp4_files)} MP4 file(s):")
    for i, f in enumerate(mp4_files, 1):
        size_mb = os.path.getsize(f) / (1024 * 1024)
        print(f"   {i}. {os.path.basename(f)} ({size_mb:.1f} MB)")

    # ── STEP 2: Choose model ──
    print("\nSTEP 2: Choose transcription quality")
    print("   1. small    — faster, good for clear speech (recommended to start)")
    print("   2. medium   — slower, better for Fante/mixed language")
    print("   3. large-v2 — slowest, most accurate (best for final transcripts)")

    choice = input("\nEnter 1, 2, or 3 (press ENTER for 1): ").strip()

    model_map = {'1': 'small', '2': 'medium', '3': 'large-v2', '': 'small'}
    model_name = model_map.get(choice, 'small')

    print(f"\n⏳ Loading {model_name} model (downloads once)...")
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    print(f"✅ Model ready")

    # ── STEP 3: Transcribe ──
    print(f"\nSTEP 3: Transcribing {len(mp4_files)} file(s)...")

    transcripts = []

    for filepath in mp4_files:
        try:
            result = transcribe_file(filepath, model)
            out_path = save_transcript(filepath, result)

            transcripts.append({
                'file': os.path.basename(filepath),
                'language': result.get('language', 'unknown'),
                'text': result['text'].strip(),
                'transcript_file': out_path
            })

            # Print first 300 chars as preview
            preview = result['text'].strip()[:300]
            print(f"\n📄 Preview:\n   {preview}...")

        except Exception as e:
            print(f"❌ Error transcribing {os.path.basename(filepath)}: {e}")
            print("   Make sure ffmpeg is installed: brew install ffmpeg")

    # ── STEP 4: Summary ──
    print("\n" + "=" * 60)
    print("✅ TRANSCRIPTION COMPLETE")
    print("=" * 60)
    print(f"\n{len(transcripts)} file(s) transcribed successfully.")
    print("\nTranscript files saved next to your videos:")
    for t in transcripts:
        print(f"   📄 {t['file']} → {os.path.basename(t['transcript_file'])}")

    print("\n" + "=" * 60)
    print("NEXT STEP:")
    print("=" * 60)
    print("""
Open each _transcript.txt file and copy the text.
Paste it into your conversation with Claude.

Claude will then:
  • Extract the key civic topics
  • Identify Fante phrases and vocabulary
  • Add the content to your Mmara Hunu demo
  • Build it into the knowledge base
""")

if __name__ == "__main__":
    main()
