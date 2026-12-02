# Talk Time voice clips

The `.mp3` clips in this folder were generated on Dec 2, 2026 with the **Kokoro-82M** text-to-speech model (voice `af_heart`, slowed to ~0.8x for a toddler).

- Model and voices: Kokoro-82M by hexgrad, **Apache License 2.0**: https://huggingface.co/hexgrad/Kokoro-82M
- Runtime: kokoro-onnx, **MIT License**: https://github.com/thewh1teagle/kokoro-onnx
- No recorded human voice, no third-party sound files. Sound effects in Talk Time are synthesized in `game.js`.

To change a line: edit the double-quoted spoken string in `../game.js`, then run `python3 build.py --kokoro kokoro-v1.0.onnx --voices voices-v1.0.bin` here. It rebuilds the clips and `clips.js`. Any sentence without a clip falls back to the device voice.
