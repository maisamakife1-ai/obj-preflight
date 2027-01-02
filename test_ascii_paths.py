import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


class OutputEncodingTest(unittest.TestCase):
    def test_unicode_filename_on_redirected_stdout(self):
        tool = Path(__file__).resolve().with_name('preflight.py')
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'café.obj'
            path.write_bytes(tool.with_name('tile.obj').read_bytes())
            for encoding, name in [('ascii', r'caf\xe9.obj'), ('utf-8', 'café.obj')]:
                with self.subTest(encoding=encoding):
                    result = subprocess.run(
                        [sys.executable, tool, path], capture_output=True,
                        env=dict(os.environ, PYTHONIOENCODING=encoding))
                    self.assertEqual(result.returncode, 0, result.stderr)
                    self.assertIn(name, result.stdout.decode(encoding))
