import pandas as pd
import random

def generate_datasets():
    # 1. GENERATE LEAKY DATA (100 Entries)
    leaky_data = []
    for i in range(100):
        # Create a leak every 10 rows
        if i % 10 == 0 or i % 10 == 1:
            # FORCE FLOAT: Low Pressure, High Flow, High Vibration
            row = {
                "pressure": float(random.uniform(5.0, 15.0)),
                "flow": float(random.uniform(180.0, 250.0)),
                "vibration": float(random.uniform(8.0, 15.0)),
                "acoustic": float(random.uniform(85.0, 120.0)),
                "temp": float(random.uniform(14.0, 16.0))
            }
        else:
            # FORCE FLOAT: Normal conditions
            row = {
                "pressure": float(random.uniform(38.0, 42.0)),
                "flow": float(random.uniform(98.0, 102.0)),
                "vibration": float(random.uniform(1.0, 2.0)),
                "acoustic": float(random.uniform(20.0, 30.0)),
                "temp": float(random.uniform(18.0, 19.5))
            }
        leaky_data.append(row)
    
    df = pd.DataFrame(leaky_data)
    
    # Rounding to 2 decimal places but keeping as float
    df = df.round(2)
    
    # Save as CSV (float_format ensures numbers are saved as 40.20, not "40.20")
    df.to_csv("critical_leak_audit.csv", index=False, float_format='%.2f')
    print("🚨 'critical_leak_audit.csv' created with 100 FLOAT entries.")

if __name__ == "__main__":
    generate_datasets()