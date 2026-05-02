#!/usr/bin/env python3
"""Fix indentation issues in ProfilePage.jsx"""

with open('src/pages/ProfilePage.jsx', 'r') as f:
    lines = f.readlines()

# Fix all conditional blocks that have wrong indentation
# Pattern: {something && ( at X spaces, content should be at X+2 spaces

fixes = []

# Check deficiencies section (line 349, 0-indexed: 348)
if 'deficiencies.length > 0 && (' in lines[348]:
    # Fix lines 350-402 (0-indexed: 349-401)
    for i in range(349, 402):
        if lines[i].strip():  # Only non-empty lines
            spaces = len(lines[i]) - len(lines[i].lstrip())
            if spaces == 10:  # These need to become 14
                lines[i] = '    ' + lines[i]
                fixes.append(i+1)

print(f"Fixed {len(fixes)} lines in deficiencies section")

# Check for other similar patterns
other_fixes = 0
for i in range(len(lines)):
    if ('.length > 0 && (' in lines[i] or 
        'allScores.length === 0' in lines[i] or
        'mistakePatterns.summary' in lines[i]) and i < len(lines) - 1:
        
        curr_spaces = len(lines[i]) - len(lines[i].lstrip())
        next_line = lines[i+1]
        next_spaces = len(next_line) - len(next_line.lstrip())
        
        # Check if next line needs fixing
        if next_line.strip().startswith('<') and next_spaces == curr_spaces - 2:
            # Find the closing for this block
            j = i + 1
            depth = 1
            while j < len(lines) and depth > 0:
                if ')' in lines[j]:
                    if '})' in lines[j] or ')}' in lines[j]:
                        depth -= 1
                if ' && (' in lines[j]:
                    depth += 1
                    
                # Fix this line
                if depth > 0 and lines[j].strip():
                    line_spaces = len(lines[j]) - len(lines[j].lstrip())
                    if line_spaces < curr_spaces + 2:
                        needed = (curr_spaces + 2) - line_spaces
                        lines[j] = ' ' * needed + lines[j]
                        other_fixes += 1
                        
                j += 1

print(f"Fixed {other_fixes} other indentation issues")

# Write the corrected file
with open('src/pages/ProfilePage.jsx', 'w') as f:
    f.writelines(lines)

print(f"✅ Total fixes applied: {len(fixes) + other_fixes}")
