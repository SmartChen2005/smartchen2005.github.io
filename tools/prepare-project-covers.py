from io import BytesIO
from pathlib import Path

from PIL import Image


PROJECTS = Path(__file__).resolve().parents[1] / 'dist' / 'projects'
COVERS = {
    'assets/gran-turismo-atlas-cover.webp': ((640, 960, 1200), 80),
    'assets/vr-shelf-screenshot.webp': ((560, 960), 82),
    'assets/vr-shelf-screenshot-compact.webp': ((420, 720), 82),
    'assets/vr-shelf-screenshot-wide.webp': ((560, 960), 82),
    'ai-game-design/media/projects-cover.webp': ((480, 768), 82),
    'driveframe/media/dashboard.webp': ((480, 768), 84),
    'world-sensing-music-station/assets/prototype-in-hand-1800.webp': ((420, 640, 1120), 81),
}

output = PROJECTS / 'assets' / 'project-covers'
output.mkdir(parents=True, exist_ok=True)

for source, (widths, quality) in COVERS.items():
    original = PROJECTS / source
    with Image.open(original) as image:
        options = {'icc_profile': image.info['icc_profile']} if image.info.get('icc_profile') else {}
        for width in widths:
            assert width < image.width, source
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.Resampling.LANCZOS)
            encoded = BytesIO()
            resized.save(encoded, 'WEBP', quality=quality, method=6, **options)
            data = encoded.getvalue()
            assert len(data) < original.stat().st_size, (source, width, len(data))
            (output / f'{original.stem}-{width}.webp').write_bytes(data)
