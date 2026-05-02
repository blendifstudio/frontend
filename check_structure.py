#!/usr/bin/env python3
import re

with open('src/pages/ProfilePage.jsx', 'r') as f:
    lines = f.readlines()

# Track tag matching from line 124 (return statement)
stack = []
errors = []

for i in range(123, len(lines)):  # Start from line 124 (0-indexed: 123)
    line = lines[i]
    line_num = i + 1
    
    # Count opening tags
    div_opens = len(re.findall(r'<div\b', line))
    frag_opens = line.count('<>')
    
    # Count closing tags
    div_closes = line.count('</div>')
    frag_closes = line.count('</>')
    
    # Add opens to stack
    for _ in range(div_opens):
        stack.append(('div', line_num))
    for _ in range(frag_opens):
        stack.append(('fragment', line_num))
    
    # Process closes
    for _ in range(div_closes):
        if not stack:
            errors.append(f"Line {line_num}: Extra </div> with no matching open")
        elif stack[-1][0] != 'div':
            errors.append(f"Line {line_num}: </div> but stack top is {stack[-1][0]} from line {stack[-1][1]}")
        else:
            stack.pop()
    
    for _ in range(frag_closes):
        if not stack:
            errors.append(f"Line {line_num}: Extra </> with no matching open")
        elif stack[-1][0] != 'fragment':
            errors.append(f"Line {line_num}: </> but stack top is {stack[-1][0]} from line {stack[-1][1]}")
        else:
            stack.pop()

print("Tag Matching Analysis")
print("=" * 60)

if errors:
    print(f"\n❌ Found {len(errors)} error(s):")
    for error in errors[:10]:
        print(f"  {error}")
else:
    print("\n✅ No tag mismatches found")

print(f"\n📊 Remaining unclosed tags: {len(stack)}")
if stack:
    print("Last 5 unclosed:")
    for tag, line_num in stack[-5:]:
        print(f"  {tag} opened at line {line_num}: {lines[line_num-1].strip()[:60]}")
