import os

FOUNDING_LIMIT = 100
EARLY_ACCESS_HOURS = int(os.getenv("EARLY_ACCESS_HOURS", "48"))
if EARLY_ACCESS_HOURS < 0:
    raise ValueError("EARLY_ACCESS_HOURS must be zero or greater.")
