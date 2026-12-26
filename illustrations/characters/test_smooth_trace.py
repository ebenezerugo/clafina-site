import unittest
from smooth_trace import contours, smooth_path


class ContourCleanupTests(unittest.TestCase):
    def test_preserves_sharp_square_corners_without_overshoot(self):
        square = 'M0 0C0 0 100 0 100 0C100 0 100 100 100 100C100 100 0 100 0 100C0 100 0 0 0 0Z'
        points = next(contours(smooth_path(square)))
        self.assertEqual(set(points), {(0, 0), (100, 0), (100, 100), (0, 100)})

    def test_preserves_tiny_highlight(self):
        highlight = 'M0 0C0 0 2 0 2 0C2 0 1 2 1 2C1 2 0 0 0 0Z'
        points = next(contours(smooth_path(highlight)))
        self.assertEqual(len(points), 3)
        self.assertEqual(max(p[1] for p in points), 2)

    def test_keeps_separate_closed_contours(self):
        triangle = 'M0 0C0 0 20 0 20 0C20 0 10 20 10 20C10 20 0 0 0 0Z'
        self.assertEqual(len(list(contours(smooth_path(triangle + triangle)))), 2)


if __name__ == '__main__':
    unittest.main()
