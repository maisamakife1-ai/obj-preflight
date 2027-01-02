import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from preflight import check


class RelativeUsageTests(unittest.TestCase):
    def test_relative_indices_use_vertex_count_at_each_face(self):
        with TemporaryDirectory() as folder:
            mesh = Path(folder) / "strip.obj"
            mesh.write_text(
                "v 0 0 0\nv 1 0 0\nv 0 1 0\n"
                "f -3 -2 -1\n"
                "v 1 1 0\nf -3 -2 -1\n"
                "v 5 5 5\n",
                encoding="utf-8",
            )
            report = check(mesh, None, budget=2, report_unused=True)
            self.assertEqual(report["issues"], [])
            self.assertEqual(report["estimated_triangles"], 2)
            self.assertEqual(report["unused_vertices"], 1)
