"""Replace the stock SameButWow Blender stage with the Solstice coffee set."""
from pathlib import Path
import sys

scene = Path(sys.argv[1]) / "scene_builder.py"
source = scene.read_text(encoding="utf-8")
stage = Path(__file__).with_name("solstice.py").read_text(encoding="utf-8")
scene.write_text(source[:source.index("def build_studio_stage(")] + stage +
                 "\n\n" + source[source.index("def main():"):], encoding="utf-8")
