"""Build the bundled Core spell catalog from the authoritative user-supplied v1.2 Core Rulebook PDF.

Optional development tool; requires pypdf. The app itself uses spell-cards.js.
Only whitespace/font-spacing repairs, layout hyphenation, enum storage values and the explicitly
approved Lay On Hands distance are transformed. Rule wording is retained.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path
from pypdf import PdfReader

LABELS = {
    'Principle': 'principle', 'Distance': 'distance', 'Materials': 'material',
    'Duration': 'duration', 'Effect': 'effect',
    'Crit Success': 'crit_success', 'Crit Failure': 'crit_fail',
}
FIELD_ORDER = ['name', 'principle', 'wellspring', 'thread', 'distance',
               'duration', 'material', 'effect', 'crit_success', 'crit_fail']


def normalize(text):
    # Keep lexical hyphens when a typeset compound wraps onto another line.
    text = re.sub(r'(?<=\w)-\s*\n\s*(?=\w)', '-', text)
    text = re.sub(r'\s+', ' ', text).strip()
    text = re.sub(r'\bA\s+P\s*\.', 'AP.', text)
    return re.sub(r'\bAP\s+\.', 'AP.', text)


def build_catalog(pdf_path):
    pages = PdfReader(pdf_path).pages
    pattern = re.compile(r'^(' + '|'.join(LABELS) + r'):\s*', re.M)
    header_pattern = re.compile(r'^([^\n]+)\n((?:Folk|Arcane|Divine|Chaos) Magic\s*\([^)]*\))\s*\nPrinciple:', re.M)
    name_repairs_path = Path(__file__).with_name('spell-name-normalization.json')
    name_repairs = json.loads(name_repairs_path.read_text(encoding='utf-8'))
    entries, source_pages, names, ids = [], {}, set(), set()
    for index in range(307, 369):
        page_text = pages[index].extract_text() or ''
        headers = list(header_pattern.finditer(page_text))
        if len(headers) != 4:
            raise ValueError(f'Expected four spells on PDF page {index + 1}, found {len(headers)}')
        for card_index, header in enumerate(headers):
            end = headers[card_index + 1].start() if card_index + 1 < len(headers) else len(page_text)
            text = page_text[header.start():end]
            marks = list(pattern.finditer(text))
            match = re.fullmatch(r'(.+?)\s+((?:Folk|Arcane|Divine|Chaos) Magic)\s*\((.+)\)', normalize(text[:marks[0].start()]))
            if not match:
                raise ValueError(f'Unrecognized card header on page {index + 1}')
            raw_name = match[1]
            name = name_repairs.get(raw_name, raw_name)
            if re.sub(r'\s+', '', name) != re.sub(r'\s+', '', raw_name):
                raise ValueError(f'Name spacing repair changes letters: {raw_name}')
            values = {'name': name, 'wellspring': match[2],
                      'thread': re.sub(r'^Thread of\s+', '', match[3])}
            for field_index, mark in enumerate(marks):
                key = LABELS[mark[1]]
                if key in values:
                    raise ValueError(f'Repeated {key} on page {index + 1}')
                end = marks[field_index + 1].start() if field_index + 1 < len(marks) else len(text)
                values[key] = normalize(text[mark.end():end])
            missing = [key for key in LABELS.values() if key not in values]
            if values['name'] == 'Lay On Hands' and missing == ['distance']:
                values['distance'] = 'Close'  # Existing explicit user instruction; the Core book also omits it.
            elif missing:
                raise ValueError(f'Missing fields on page {index + 1}: {missing}')
            values['principle'] = {'Petty Spell': 'Petty', 'Lesser Spell': 'Lesser',
                                   'Greater Spell': 'Greater'}[values['principle']]
            values['distance'] = {'Self': 'Self', 'Close': 'Close', 'Close/Near': 'CloseNear',
                                  'Near/Far': 'NearFar', 'Close/Near/Far': 'CloseNearFar'}[values['distance']]
            values['duration'] = {'Focus': 'Focus', 'Instantaneous': 'Instant',
                                  'Forever': 'Forever', 'Special': 'Special'}[values['duration']]
            values = {key: values[key] for key in FIELD_ORDER}
            name = values['name'].casefold()
            entry_id = 'core-spell-card-' + re.sub(r'[^a-z0-9]+', '-', name).strip('-')
            if name in names or entry_id in ids:
                raise ValueError(f'Duplicate card name or ID: {values["name"]}')
            names.add(name)
            ids.add(entry_id)
            entries.append({'id': entry_id, 'kind': 'spell', 'library': 'Core',
                            'locked': True, 'values': values})
            source_pages[entry_id] = index + 1
    if len(entries) != 248:
        raise ValueError(f'Expected the reviewed 248 spells, found {len(entries)}')
    return {
        'importId': 'core-rulebook-v1-2-spells-2026-12-03',
        'authoritative': True,
        'source': {
            'filename': pdf_path.name, 'version': '1.2', 'author': 'Zweihander Reforged',
            'sha256': hashlib.sha256(pdf_path.read_bytes()).hexdigest(),
            'pages': len(pages), 'pdfPageRange': [308, 369], 'printedPageRange': [303, 364],
            'cardCount': len(entries), 'nameSpacingRepairs': len(name_repairs),
            'normalizationMapSha256': hashlib.sha256(name_repairs_path.read_bytes()).hexdigest(),
            'supersedes': 'ZWEIHANDER_Reforged_SpellCards_v1_0.pdf',
            'normalization': 'Repeated whitespace collapsed; wrapped lexical hyphens joined; PDF title and AP font-spacing artifacts repaired. No rule words rewritten.',
            'overrides': [{'name': 'Lay On Hands', 'field': 'distance', 'value': 'Close',
                           'reason': 'Approved by user; the Core Rulebook omits Distance.'}],
            'cardPages': source_pages,
        },
        'entries': entries,
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=Path)
    parser.add_argument('--output', type=Path, default=Path('spell-cards.js'))
    args = parser.parse_args()
    catalog = build_catalog(args.pdf)
    args.output.write_text('// Authoritative Core Rulebook v1.2 spells; imported once. Supersedes the v1.0 spell cards.\n'
                          + 'const BUNDLED_SPELL_CARDS = ' + json.dumps(catalog, ensure_ascii=False, indent=2)
                          + ';\n', encoding='utf-8')
    print(f'Prepared {len(catalog["entries"])} Core spell cards from {catalog["source"]["pages"]} pages.')
