import unittest
from pose import angle

class Geometry(unittest.TestCase):
    def test_angles(self):
        for p,expected in [((8,0),0),((8,8),45),((0,8),90),((-8,8),135),((-8,0),180)]:
            self.assertEqual(angle((5,0),(0,0),p),expected)

    def test_missing(self):
        self.assertEqual(angle(None,(0,0),(0,5)),'')
        self.assertEqual(angle((0,0),(0,0),(0,5)),'')
