"""Builds the Strudel files and the Max js file from engine.js."""
import base64
from pathlib import Path

SYNTH_DIR = Path(__file__).resolve().parent.parent
STRUDEL_DIR = SYNTH_DIR / 'strudel'
EXAMPLES_DIR = SYNTH_DIR / 'examples'
DEVICE_DIR = SYNTH_DIR.parent / 'strudel-ableton'

# Max cannot send very long messages, so the code is sent in pieces
PIECE_LENGTH = 1000


def read_synth():
    engine = (SYNTH_DIR / 'engine.js').read_text()
    install = (STRUDEL_DIR / 'install.js').read_text()
    return engine + '\n' + install


def build_strudel_file(example_name, output_name):
    example = (EXAMPLES_DIR / example_name).read_text()
    content = '// rat synth, 165 bpm. paste all of this, the pattern is at the bottom\n\n'
    content += read_synth()
    content += '\ninstallRat({createParam, registerSound, getAudioContext})\n'
    content += example
    (STRUDEL_DIR / output_name).write_text(content)


def build_device_file():
    page = (DEVICE_DIR / 'site-page.js').read_text()
    code = '(() => {\nif (window.ratAdded) return\nwindow.ratAdded = true\n'
    code += read_synth() + '\n' + page + '\n})()'
    encoded = base64.b64encode(code.encode()).decode()

    lines = []
    for start in range(0, len(encoded), PIECE_LENGTH):
        piece = encoded[start:start + PIECE_LENGTH]
        lines.append(' "' + piece + '"')

    path = DEVICE_DIR / 'strudel-site.js'
    header = path.read_text().split('var RAT = [')[0]
    path.write_text(header + 'var RAT = [\n' + ',\n'.join(lines) + '\n]\n')


if __name__ == '__main__':
    build_strudel_file('live.txt', 'rat_live.txt')
    build_strudel_file('sliders.txt', 'rat_sliders.txt')
    build_device_file()
