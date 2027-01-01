"""Text clean-up before Kokoro: years and numbers said the way a narrator says them, plus respellings
for names the voice gets wrong. python3 -I normalize.py "text"  -> prints the spoken form."""
import re, sys

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def two(n):  # 0-99
    if n < 20: return ONES[n]
    t, o = divmod(n, 10); return TENS[t] + ('-' + ONES[o] if o else '')


def three(n):  # 0-999
    h, r = divmod(n, 100)
    if not h: return two(r)
    return ONES[h] + ' hundred' + (' and ' + two(r) if r else '')


def cardinal(n):
    if n == 0: return 'zero'
    out = []
    for div, word in ((10 ** 9, 'billion'), (10 ** 6, 'million'), (1000, 'thousand')):
        q, n = divmod(n, div)
        if q: out.append(three(q) + ' ' + word)
    if n: out.append(('and ' if out and n < 100 else '') + three(n))
    return ' '.join(out).replace(' ,', ',')


def year(n):
    if 2000 <= n <= 2009: return 'two thousand' + (' and ' + ONES[n - 2000] if n > 2000 else '')
    hi, lo = divmod(n, 100)
    if lo == 0: return two(hi) + ' hundred'
    return two(hi) + ' ' + ('oh-' + ONES[lo] if lo < 10 else two(lo))


def decade(n):  # 1920s -> nineteen twenties; 1000s -> ten-hundreds
    hi, lo = divmod(n, 100)
    if lo == 0: return two(hi) + '-hundreds'
    w = two(lo); w = w[:-1] + 'ies' if w.endswith('y') else w + 's'
    return two(hi) + ' ' + w


RESPELL = [  # whole-word replacements, applied before numbers; from the recording sheets' pronunciation guides
    (r"\bExecutive Order 6102\b", 'Executive Order sixty-one oh two'), (r"\b401\(k\)", 'four-oh-one-k'), (r"\bS&P 500\b", 'S and P five hundred'),
    (r"\bCroesus\b", 'Kreesus'), (r"\bCroesus's\b", "Kreesus's"), (r"\bAtahualpa\b", 'Ah-tah-wahl-pah'), (r"\bPactolus\b", 'Pak-toe-lus'),
    (r"\bha'penny\b", 'haypnee'), (r"\bMorgenthau\b", 'Morgen-thaw'), (r"\bWitwatersrand\b", 'Vit-vah-ters-rant'),
    (r"\b2140\b", 'twenty-one forty'), (r"\bMt\. Gox\b", 'Mount Gox'), (r"\bHanyecz\b", 'Han-yets'), (r"\bUlbricht\b", 'Ull-brikt'), (r"\bICOs?\b", lambda m: 'I-C-O' + m.group(0)[3:]),
    (r"\bETFs?\b", lambda m: 'E-T-F' + m.group(0)[3:]), (r"\bFTX's\b", "F-T-X's"), (r"\bFTX\b", 'F-T-X'), (r"\bALS\b", 'A-L-S'), (r"\beXchange\b", 'Exchange'),
    (r"\bDogecoin\b", 'Dohj-coin'), (r"\bBankman-Fried\b", 'Bankman-Freed'), (r"\bYap\b", 'Yahp'), (r"\bLehman\b", 'Leeman'),
    (r"\bDiocletian's\b", "Dye-oh-klee-shun's"), (r"\bDiocletian\b", 'Dye-oh-klee-shun'), (r"\bLactantius\b", 'Lak-tan-shus'), (r"\bdenarii\b", 'deh-nah-ree-eye'),
    (r"\bassignats\b", 'ass-ig-nats'), (r"\bassignat\b", 'ass-ig-nat'), (r"\bpengő\b", 'peng-guh'), (r"\bRentenmark\b", 'Ren-ten-mark'),
    (r"\bVolcker's\b", "Voll-ker's"), (r"\bVolcker\b", 'Voll-ker'), (r"\bRuhr\b", 'Roor'),
    (r"\bSection 338\b", 'Section three thirty-eight'), (r"\bUSMCA\b", 'U-S-M-C-A'), (r"\bCUSMA\b", 'Kuzma'),
    (r"\bguilders\b", 'gilders'), (r"\bQuincampoix\b", 'Kan-kom-pwah'), (r"\bKalgoorlie\b", 'Kal-goor-lee'), (r"\bWindarra\b", 'Win-darr-ah'),
]


# Names eSpeak says wrong, fixed in its own phoneme output (checked with Tokenizer.phonemize): (what it says, what it should say)
IPA = [(r'[ˈˌ]?æɹuːst[ˈˌ]?ʊk', 'əɹˈuːstʊk'),        # Aroostook: uh-ROO-stook
       (r't[ˈˌ]?ɛkəms[ˈˌ]?eɪ', 'təkˈʌmsə'),          # Tecumseh: tuh-KUM-suh
       (r'kw[ˈˌ]iːnstən', 'kwˈiːnztən'),             # Queenston: KWEENZ-tun
       (r'ʃ[ˈˌ]ɜːdaʊn', 'ʃˈɪɹdaʊn'),                 # Sheardown: SHEER-down
       (r'b[ˈˌ]ɑːmɑːɹk', 'bˈoʊmɑːɹk'),               # Bomarc: BOH-mark
       (r'l[ˈˌ]ɔːɹiɚ', 'lˈɔːɹiˌeɪ'),                 # Laurier: LOR-ee-ay
       (r'tʃ[ˈˌ]æmpleɪn', 'ʃæmplˈeɪn'),              # Champlain: sham-PLAIN
       (r't[ˈˌ]?ɹ[ˈˌ]?uːdoʊ', 'tɹuːdˈoʊ'),           # Trudeau: troo-DOH
       (r's[ˈˌ]ɛkɔːɹd', 'sˈiːkɔːɹd')]                # Secord: SEE-cord


def fix_ipa(ph):
    out = ph
    for a, b in IPA: out = re.sub(a, b, out)
    return out if out != ph else None


def money(m):
    cur, num, unit = m.group(1), m.group(2).replace(',', ''), (m.group(3) or '').strip()
    name = {'$': 'dollars', '£': 'pounds', '€': 'euros'}[cur]
    if '.' in num:
        a, b = num.split('.'); s = cardinal(int(a)) + ' point ' + ' '.join(ONES[int(d)] for d in b)
    else: s = cardinal(int(num))
    return f'{s} {unit + " " if unit else ""}{name}'.replace('  ', ' ')


def normalize(t):
    for a, b in RESPELL: t = re.sub(a, b, t)
    t = re.sub(r'([$£€])(\d[\d,]*(?:\.\d+)?)(\s?(?:billion|million|thousand|trillion))?', money, t)
    t = re.sub(r'\b(1\d\d0|20[0-9]0)s\b', lambda m: decade(int(m.group(1))), t)
    t = re.sub(r'\b(1[0-9]\d\d|20\d\d)\b', lambda m: year(int(m.group(1))), t)   # four-digit years 1000-2099
    t = re.sub(r'\b(\d+)%', lambda m: cardinal(int(m.group(1))) + ' percent', t)
    t = re.sub(r'\b\d{1,3}(?:,\d{3})+\b|\b\d+\b', lambda m: cardinal(int(m.group(0).replace(',', ''))), t)
    return t


if __name__ == '__main__':
    print(normalize(' '.join(sys.argv[1:])))
