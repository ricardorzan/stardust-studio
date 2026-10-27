import numpy as np
from PIL import Image
import os
import sys

def smoothstep(edge0, edge1, x):
    x = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return x * x * (3.0 - 2.0 * x)

def process_chroma_green(input_path, output_path):
    print(f"Opening {input_path}")
    img = Image.open(input_path).convert('RGB')
    arr = np.array(img, dtype=np.float32) / 255.0
    
    R = arr[:, :, 0]
    G = arr[:, :, 1]
    B = arr[:, :, 2]
    
    max_rb = np.maximum(R, B)
    # Avoid divide-by-zero
    denom = np.maximum(G, 1e-5)
    greenness = (G - max_rb) / denom
    
    # alpha = 1 - smoothstep(0.10, 0.30, (G - max(R,B)) / G)
    alpha = 1.0 - smoothstep(0.10, 0.30, greenness)
    
    # Despill: clamp G down to max(R, B) wherever green dominates
    G_despilled = np.where(G > max_rb, max_rb, G)
    
    # Reassemble RGB + A
    out_arr = np.zeros((arr.shape[0], arr.shape[1], 4), dtype=np.float32)
    out_arr[:, :, 0] = R
    out_arr[:, :, 1] = G_despilled
    out_arr[:, :, 2] = B
    out_arr[:, :, 3] = alpha
    
    # Convert to uint8
    out_uint8 = (np.clip(out_arr, 0.0, 1.0) * 255.0).astype(np.uint8)
    out_img = Image.fromarray(out_uint8, mode='RGBA')
    
    # Trim to alpha bounding box
    bbox = out_img.getbbox()
    if bbox:
        print(f"Bounding box: {bbox}")
        out_img = out_img.crop(bbox)
    else:
        print("Warning: empty bbox!")
        
    print(f"Saving final cutout {out_img.size} to {output_path}")
    out_img.save(output_path, 'PNG')
    print("Done!")

if __name__ == '__main__':
    in_file = r"C:\Users\ricar\.gemini\antigravity\brain\fbbe9824-1176-4510-bb6c-bac9ef57e902\turntable_tonearm_chroma_green_1793119891280.jpg"
    out_file = r"c:\Users\ricar\Documents\GitHub\stardust-studio\public\turntable_tonearm_subject.png"
    process_chroma_green(in_file, out_file)
