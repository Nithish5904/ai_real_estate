"""Synthetic real-estate dataset.

We generate a realistic, reproducible dataset of property listings across a set
of well-known city neighborhoods. Each location has its own base price/sq ft;
final listing price depends on area, BHK, bathrooms, and a small noise term.

Currency: INR (Indian Rupees). The base price/sq ft figures below are
reasonable, illustrative numbers — not market data.
"""

from __future__ import annotations

import numpy as np
import pandas as pd


# Location -> base price per sq ft (INR). Higher = more premium neighborhood.
LOCATION_BASE_PSF: dict[str, float] = {
    # Bangalore
    "Indiranagar":      14000,
    "Koramangala":      13000,
    "Whitefield":        7500,
    "Marathahalli":      6500,
    "Hebbal":            8500,
    "Electronic City":   5500,
    "Jayanagar":        11000,
    "HSR Layout":       10500,
    "Sarjapur Road":     7000,
    "Yelahanka":         6000,
    # Mumbai
    "Bandra West":      45000,
    "Andheri West":     22000,
    "Powai":            21000,
    "Thane":            12000,
    # Delhi NCR
    "Gurgaon Sector 56": 9500,
    "Noida Sector 62":   8000,
    "Dwarka":            9000,
    # Pune
    "Hinjewadi":         7500,
    "Kothrud":           9500,
    "Wakad":             7000,
}


LOCATIONS = list(LOCATION_BASE_PSF.keys())
RANDOM_STATE = 42


def generate_dataset(n_per_location: int = 250, random_state: int = RANDOM_STATE) -> pd.DataFrame:
    """Generate a synthetic dataset.

    Returns a DataFrame with columns: location, area_sqft, bedrooms, bathrooms, price.
    """
    rng = np.random.default_rng(random_state)
    rows = []

    for loc, base_psf in LOCATION_BASE_PSF.items():
        for _ in range(n_per_location):
            # Area is correlated with BHK
            bedrooms = int(rng.choice([1, 2, 3, 4, 5], p=[0.10, 0.35, 0.35, 0.15, 0.05]))
            base_area = {1: 600, 2: 950, 3: 1400, 4: 2100, 5: 3000}[bedrooms]
            area_sqft = float(np.clip(rng.normal(base_area, base_area * 0.18), 300, 6000))

            # Bathrooms tend to follow bedrooms
            bathrooms = int(np.clip(bedrooms + rng.choice([-1, 0, 0, 1]), 1, 6))

            # Pricing: base + bedroom premium + bathroom premium + multiplicative noise
            psf = base_psf * float(rng.normal(1.0, 0.07))
            bedroom_bonus = (bedrooms - 2) * 0.05  # +/- 5% per bedroom from baseline
            bathroom_bonus = (bathrooms - 2) * 0.02
            price = area_sqft * psf * (1 + bedroom_bonus + bathroom_bonus)
            price *= float(rng.normal(1.0, 0.05))  # listing-level noise
            price = max(price, area_sqft * base_psf * 0.4)  # never absurdly low

            rows.append(
                {
                    "location": loc,
                    "area_sqft": round(area_sqft, 1),
                    "bedrooms": bedrooms,
                    "bathrooms": bathrooms,
                    "price": round(price, 2),
                }
            )

    df = pd.DataFrame(rows)
    return df.sample(frac=1.0, random_state=random_state).reset_index(drop=True)
