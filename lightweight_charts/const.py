from enum import IntEnum

class LineStyle(IntEnum):
    SOLID = 0
    DOTTED = 1
    DASHED = 2
    LARGE_DASHED = 3
    SPARSE_DOTTED = 4 # Added based on library specifics 