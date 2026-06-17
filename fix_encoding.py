import re

with open(r'C:\Users\RYAN\.gemini\antigravity\scratch\battleskate\index.html', 'rb') as f:
    raw = f.read()

# The file was saved as UTF-8 but read as latin-1, causing double-encoding.
# Decode as latin-1 then re-encode to fix.
try:
    # Try to fix by treating the bytes as latin-1-encoded UTF-8
    content = raw.decode('latin-1')
    # Re-encode to bytes as latin-1, then decode as UTF-8 to recover originals
    fixed = content.encode('latin-1').decode('utf-8', errors='replace')
except Exception as e:
    print(f"Error: {e}")
    fixed = raw.decode('utf-8', errors='replace')

# Now replace all Unicode emojis / special chars with safe HTML entities or plain text
replacements = [
    # Stars - replace with text-based stars
    ('\u2605\u2605\u2605\u2605\u2605', '&#9733;&#9733;&#9733;&#9733;&#9733;'),
    ('\u2605\u2605\u2605\u2605\u2606', '&#9733;&#9733;&#9733;&#9733;&#9734;'),
    # Hearts
    ('\u2661', '&#9825;'),
    ('\u2665', '&#9829;'),
    # Emojis -> plain text alternatives
    ('\u26a1', 'LIGHTNING'),   # ⚡
    ('\U0001f3c6', 'TROPHY'),  # trophy
    ('\U0001f525', 'FIRE'),    # fire
    ('\U0001f3c1', 'FLAG'),    # checkered flag
    ('\U0001f480', 'SKULL'),   # skull
    ('\U0001f52c', 'LAB'),     # microscope
    ('\U0001f6e1\ufe0f', 'SHIELD'),  # shield
    ('\U0001f6e1', 'SHIELD'),
    ('\U0001f300', 'VORTEX'),  # cyclone
    ('\U0001f3c1', 'FINISH'),
    # Em dash
    ('\u2014', '--'),
    # Middle dot
    ('\u00b7', '.'),
    # Non-breaking space
    ('\u00a0', ' '),
    # Fancy quote
    ('\u201c', '"'),
    ('\u201d', '"'),
    ('\u2019', "'"),
    ('\u2018', "'"),
]

for orig, replacement in replacements:
    fixed = fixed.replace(orig, replacement)

with open(r'C:\Users\RYAN\.gemini\antigravity\scratch\battleskate\index.html', 'w', encoding='utf-8') as f:
    f.write(fixed)

print('Done - file fixed!')

# Quick check: look for remaining non-ASCII (potential corruption)
problems = [(i+1, line) for i, line in enumerate(fixed.splitlines()) 
            if any(ord(c) > 127 and ord(c) < 160 for c in line)]
if problems:
    print(f"Remaining potential issues on lines: {[p[0] for p in problems[:10]]}")
else:
    print("No remaining encoding issues found.")
