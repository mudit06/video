"""Turn vo/alignment.json + the scene list below into engine/timeline.js.
Each scene starts on a spoken phrase; cues inside a scene are also phrases.
Run: python3 -I build_timeline.py"""
import json, re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
A = json.load(open(os.path.join(HERE, '..', 'vo', 'alignment.json')))
W = A['words']
WORDS = [w['w'] for w in W]

def norm(p):
    out = []
    for tok in p.lower().replace('-', ' ').split():
        q = re.sub(r"[^a-z']", '', tok)
        if q: out.append(q)
    return out

def find(phrase, start=0):
    ph = norm(phrase)
    for i in range(start, len(WORDS) - len(ph) + 1):
        if WORDS[i:i + len(ph)] == ph:
            return i
    sys.exit(f'phrase not found after word {start}: {phrase!r}')

# (scene type, look, start phrase, {cue: phrase}, params)
S = [
 # ---------- 01 cold open
 ('coin35','paper',"On January thirtieth nineteen thirty four",{'signed':'signed a law','stamp':'thirty five dollars an ounce'},{}),
 ('dates','black',"Ninety two years later",{'d2':'on the very same date','worst':'worst days'},{}),
 ('chart','paper',"The day before",{'peak':'five thousand five hundred','ath':'all time high','name':'Then one name','drop':'by the close','tenth':'a tenth','today':'Today it trades','now':'three thousand seven hundred'},{'scene':'open'}),
 ('third','paper',"That's a third of its value",{'gone':'Gone in under a year'},{}),
 ('thesis','paper',"The easy explanation",{'nope':"I don't buy it",'metal':'shiny metal','fed':'against the Federal Reserve'},{}),
 ('frames','paper',"And for more than fifty years",{'crowded':'got crowded','ended':'ended it'},{}),
 ('title','black',"To see the pattern",{'prison':'send you to prison'},{}),
 # ---------- 02 the price Washington set (intaglio)
 ('datecard','intaglio',"April nineteen thirty three",{'sub':'banking system','first':'no American leader'},{'big':'APRIL 1933','small':'The banking system is collapsing'}),
 ('eo6102','intaglio',"Executive Order sixty one oh two",{'fine':'ten thousand dollar fine','prison':'ten years in prison'},{}),
 ('paid','intaglio',"The government paid",{'num':'twenty dollars and sixty seven','century':'about a century'},{}),
 ('revalue','intaglio',"Nine months later",{'act':'Gold Reserve Act','to35':'the new price was thirty five','pct':'seventy percent','gov':'belonged to the government'},{}),
 ('devalue','intaglio',"Put the other way around",{'voted':'Nobody voted','decided':'It was decided'},{}),
 ('bretton','intaglio',"For the next thirty seven years",{'bw':'At Bretton Woods','tie':'the dollar to gold','walk':'walk away with gold'},{}),
 ('stockpile','intaglio',"That promise only holds",{'war':'a war in Vietnam','cash':'started cashing in','start':'twenty thousand tonnes','half':'by more than half'},{}),
 ('tv','riso',"On a Sunday night that August",{'nixon':'Richard Nixon','stop':'stop exchanging dollars','temp':'He called it temporary'},{}),
 ('release','paper',"It was never reversed",{'set':'the government set','grade':'used to grade the government'},{}),
 # ---------- 03 eight hundred and fifty (riso)
 ('chart','riso',"Through the nineteen seventies",{'own':'last day of nineteen seventy four','infl':'worst inflation','oil':'Oil shocks','fifteen':'almost fifteen percent'},{'scene':'seventies'}),
 ('blink','riso',"And the Fed kept losing its nerve",{'blink':'would always blink','print':"couldn't print"},{}),
 ('headlines','riso',"Then came the winter",{'h1':'American hostages','h2':'Soviet troops'},{'items':['HOSTAGES HELD IN TEHRAN','SOVIET TROOPS ENTER AFGHANISTAN']}),
 ('chart','riso',"On January twenty first nineteen eighty",{'peak':'eight hundred and fifty dollars','x24':'twenty four times'},{'scene':'peak80'}),
 ('volcker','riso',"But the man who would end",{'name':'Paul Volcker','sat':'Saturday meeting','rates':'let interest rates go'},{}),
 ('rates','riso',"They went very high",{'twenty':'touched twenty percent','mort':'past eighteen'},{}),
 ('lumber','riso',"Homebuilders mailed blocks of lumber",{},{}),
 ('chart','riso',"It worked",{'broke':'Inflation broke','three':'around three hundred','third':'two thirds'},{'scene':'crash80'}),
 ('chart','riso',"It took gold twenty eight years",{},{'scene':'flat'}),
 ('infladj','riso',"And here's the detail",{'adj':'Adjust that nineteen eighty peak','now':'Almost exactly where'},{}),
 # ---------- 04 the same film twice more (newsprint)
 ('chart','news',"Those twenty eight years weren't",{'brown':'Gordon Brown','avg':'two hundred and seventy five','bottom':"Brown's Bottom"},{'scene':'brown'}),
 ('chart','news',"Then the cycle turned",{'zero':'near zero interest rates','qe':'bond buying by the Fed','never':'would never tighten','peak':'one thousand nine hundred and twenty one'},{'scene':'qe'}),
 ('words','news',"And once again the Fed broke it",{'words':'With words','minutes':'In April twenty thirteen','slow':'slow their bond purchases'},{}),
 ('chart','news',"Add a rumour",{'cyprus':'Cyprus','drop':'about thirteen percent','low':'one thousand and fifty','half':'almost half'},{'scene':'taper'}),
 ('chart','news',"Two records",{'trigger':'the trigger was','bowl':'punch bowl'},{'scene':'two'}),
 ('strange','vault',"Which brings us to the strangest",{'spec':"weren't speculators"},{}),
 # ---------- 05 the buyers who never sell (vault)
 ('frozen','vault',"February twenty twenty two",{'froze':'froze roughly','usable':'stopped being usable'},{}),
 ('lesson','vault',"Every reserve manager",{'off':'can be switched off','vault':'in your own vault'},{}),
 ('buying','vault',"What followed had no precedent",{'y22':'in twenty twenty two','y23':'again in twenty twenty three','y24':'again in twenty twenty four','dbl':'Roughly double'},{}),
 ('buyers','vault',"China Poland Turkey and India",{},{}),
 ('floor','vault',"That gave gold a floor",{'five':'five thousand dollars','fear':'the old fear','stop':'stop fighting inflation'},{}),
 ('pressure','vault',"In twenty twenty five it came back loudly",{'attack':'White House attacked','cook':'Lisa Cook','courts':'the courts','q':'the question changed','no':'allowed to say no'},{}),
 ('chart','vault',"Gold gave its answer",{'k4':'crossed four thousand','k5':'crossed five thousand','peak':'five thousand five hundred and ninety five'},{'scene':'run'}),
 ('careful','vault',"Every reason to own gold",{'careful':'moment to be careful'},{}),
 # ---------- 06 the afternoon it broke (terminal)
 ('warsh','terminal',"On January thirtieth the President",{'name':'Kevin Warsh'},{}),
 ('record','terminal',"The market had been braced",{'loyal':'a loyalist','diff':'a different record','gov':'As a Fed governor','left':'left the board'},{}),
 ('terminal','terminal',"To traders it read as a signal",{'blink':'might not blink','dollar':'The dollar jumped','spot':'Spot gold fell','fut':'Gold futures','silver':'Silver futures'},{}),
 ('matchcut','terminal',"By most measures",{'volcker':'The Volcker years'},{}),
 ('plumbing','terminal',"Some of it was plumbing",{'month':'last trading day','borrow':'had borrowed','margin':'margin calls','sell':'forced them to sell'},{}),
 ('slide','terminal',"But plumbing only explains",{'never':'never really stopped'},{}),
 # ---------- 07 the slow part (partial)
 ('chart','paper',"Gold bounced",{'leak':'kept leaking lower','four':'around four thousand'},{'scene':'leak'}),
 ('diverge','paper',"Here's what makes this crash different",{'never':'never stopped buying','t321':'three hundred and twenty one','china':"China's central bank",'m25':'twenty five months'},{}),
 ('still','paper',"And still the price fell",{},{}),
]

out = []
pos = 0
LEAD = 0.18  # cut lands just before the word, inside the breath
for typ, look, ph, cues, params in S:
    i = find(ph, pos)
    t = W[i]['s'] - LEAD
    c = {}
    for k, cp in cues.items():
        j = find(cp, i)
        c[k] = round(W[j]['s'] - t, 3)
    out.append({'type': typ, 'look': look, 's': round(max(0, t), 3), 'c': c, 'p': params})
    pos = i + 1
out[0]['s'] = 0.0
END = round(A['duration'] + 3.0, 2)  # hold the last frame under the tail
for k in range(len(out)):
    out[k]['e'] = out[k + 1]['s'] if k + 1 < len(out) else END
# chapter markers (for SFX/music)
open(os.path.join(HERE, 'timeline.js'), 'w').write(
    'window.TL=' + json.dumps(out) + ';window.DUR=' + str(END) + ';')
for o in out:
    print(f"{o['s']:7.2f}  {o['e']-o['s']:5.1f}s  {o['type']:10s} {o['look']}")
print('scenes', len(out), 'duration', END)
