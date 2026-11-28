import os
from PIL import Image, ImageEnhance
from concurrent.futures import ThreadPoolExecutor

TARGET_WIDTH = 3840
TARGET_HEIGHT = 2160

def process_image(src_path, dest_path):
    if not os.path.exists(src_path):
        return
    
    try:
        with Image.open(src_path) as img:
            # 1. Resize to 4K using high-quality Lanczos resampling
            img_resized = img.resize((TARGET_WIDTH, TARGET_HEIGHT), Image.Resampling.LANCZOS)
            
            # 2. Enhance Sharpness
            enhancer_sharp = ImageEnhance.Sharpness(img_resized)
            img_sharp = enhancer_sharp.enhance(1.5)
            
            # 3. Enhance Contrast
            enhancer_contrast = ImageEnhance.Contrast(img_sharp)
            img_final = enhancer_contrast.enhance(1.1)
            
            # Save
            img_final.save(dest_path, "JPEG", quality=95)
            print(f"Processed {dest_path}")
    except Exception as e:
        print(f"Error processing {src_path}: {e}")

def process_folder(src_folder, dest_folder):
    os.makedirs(dest_folder, exist_ok=True)
    
    tasks = []
    for i in range(1, 301):
        filename = f"ezgif-frame-{i:03d}.jpg"
        src_path = os.path.join(src_folder, filename)
        dest_path = os.path.join(dest_folder, filename)
        tasks.append((src_path, dest_path))
        
    with ThreadPoolExecutor(max_workers=8) as executor:
        for src, dest in tasks:
            executor.submit(process_image, src, dest)

if __name__ == "__main__":
    print("Processing raw-part1-frames to upscaled-4k-part1...")
    process_folder("raw-part1-frames", "upscaled-4k-part1")
    print("Processing raw-part2-frames to upscaled-4k-part2...")
    process_folder("raw-part2-frames", "upscaled-4k-part2")
    print("Done processing 600 images!")
