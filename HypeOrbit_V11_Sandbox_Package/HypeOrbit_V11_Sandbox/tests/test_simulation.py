import tempfile, unittest
from pathlib import Path
from src.hypeorbit_sim import run_simulation

class V11SimulationTests(unittest.TestCase):
    def test_all_seven_scenarios(self):
        with tempfile.TemporaryDirectory() as d:
            report = run_simulation(Path(d))
            self.assertEqual(report['pass_count'], 7)
            self.assertEqual(report['fail_count'], 0)
            self.assertTrue(report['audit_chain_valid'])
            self.assertFalse(report['live_roots_written'])

if __name__ == '__main__': unittest.main()
