"""Word packs for looking around in German, Spanish, French and Italian (3 Dec 2026: "in my selected language").

One row per learnable word id (WbwVocab WORDS, PLACE_WORDS and EARLIER_WORDS) and per table number (n_2 …): de | es | fr | it, nouns with their
article as a learner would meet them. The conversation with the person at the counter stays Hungarian.

Usage:
  python lang_packs.py clips [lang ...]   MP3 clips (Microsoft neural voices) into Assets/Audio/<lang>/<id>.mp3
  python lang_packs.py code               Assets/Scripts/WbwLangPacks.ts (words) and WbwLangAudio.ts (clips)
"""
import asyncio
import os
import sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LANGS = ["de", "es", "fr", "it"]
VOICES = {"de": "de-DE-KatjaNeural", "es": "es-ES-ElviraNeural", "fr": "fr-FR-DeniseNeural", "it": "it-IT-ElsaNeural"}
RATE = "-8%"

ROWS = """
sonka | der Schinken | el jamón | le jambon | il prosciutto
sajt | der Käse | el queso | le fromage | il formaggio
csirke | das Brathähnchen | el pollo asado | le poulet rôti | il pollo arrosto
szalami | die Salami | el salami | le salami | il salame
husgomboc | das Fleischbällchen | la albóndiga | la boulette de viande | la polpetta
mustar | der Senf | la mostaza | la moutarde | la senape
salata | der Kopfsalat | la lechuga | la laitue | la lattuga
spenot | der Spinat | las espinacas | les épinards | gli spinaci
paradicsom | die Tomate | el tomate | la tomate | il pomodoro
paprika | die Paprika | el pimiento | le poivron | il peperone
uborka_friss | die Gurke | el pepino | le concombre | il cetriolo
olivabogyo | die Oliven | las aceitunas | les olives | le olive
uborka | die Essiggurke | el pepinillo | le cornichon | il cetriolino
hagyma | die Zwiebel | la cebolla | l'oignon | la cipolla
majonez | die Mayonnaise | la mayonesa | la mayonnaise | la maionese
nyitva | geöffnet | abierto | ouvert | aperto
zarva | geschlossen | cerrado | fermé | chiuso
repatorta | der Karottenkuchen | la tarta de zanahoria | le gâteau aux carottes | la torta di carote
perec | die Brezel | el pretzel | le bretzel | il pretzel
kakaos_csiga | die Kakaoschnecke | el rollo de cacao | le roulé au cacao | la girella al cacao
pogacsa | das herzhafte Gebäck | el bollito salado | le petit pain salé | il panino salato
szendvics | das Sandwich | el bocadillo | le sandwich | il panino
kenyer | das Brot | el pan | le pain | il pane
kave | der Kaffee | el café | le café | il caffè
tej | die Milch | la leche | le lait | il latte
viz | das Wasser | el agua | l'eau | l'acqua
kicsi | klein | pequeño | petit | piccolo
nagy | groß | grande | grand | grande
tejeskave | der Milchkaffee | el café con leche | le café au lait | il caffellatte
presszo | der Espresso | el café solo | l'expresso | l'espresso
forro_csoki | die heiße Schokolade | el chocolate caliente | le chocolat chaud | la cioccolata calda
zabtej | die Hafermilch | la leche de avena | le lait d'avoine | il latte d'avena
mandulatej | die Mandelmilch | la leche de almendras | le lait d'amande | il latte di mandorla
kavedaralo | die Kaffeemühle | el molinillo de café | le moulin à café | il macinacaffè
csesze | die Tasse | la taza | la tasse | la tazza
asztal | der Tisch | la mesa | la table | il tavolo
szek | der Stuhl | la silla | la chaise | la sedia
barszek | der Barhocker | el taburete | le tabouret de bar | lo sgabello
kanape | das Sofa | el sofá | le canapé | il divano
szonyeg | der Teppich | la alfombra | le tapis | il tappeto
noveny | die Pflanze | la planta | la plante | la pianta
olajfa | der Olivenbaum | el olivo | l'olivier | l'ulivo
lampa_benti | die Lampe | la lámpara | la lampe | la lampada
ablak | das Fenster | la ventana | la fenêtre | la finestra
ajto | die Tür | la puerta | la porte | la porta
polc | das Regal | el estante | l'étagère | lo scaffale
kavegep | die Kaffeemaschine | la cafetera | la machine à café | la macchina del caffè
pult | die Theke | el mostrador | le comptoir | il bancone
vitrin | die Vitrine | la vitrina | la vitrine | la vetrina
croissant | das Croissant | el cruasán | le croissant | il cornetto
etlap | die Speisekarte | la carta | la carte | il menù
csipesz | die Zange | las pinzas | la pince | la pinza
vagodeszka | das Schneidebrett | la tabla de cortar | la planche à découper | il tagliere
konyharuha | das Geschirrtuch | el paño de cocina | le torchon | lo strofinaccio
papirpohar | der Pappbecher | el vaso de papel | le gobelet en papier | il bicchiere di carta
tanyer | der Teller | el plato | l'assiette | il piatto
kosar | der Korb | la cesta | le panier | il cestino
kancso | das Kännchen | la jarra | le pichet | la brocca
kep | das Bild | el cuadro | le tableau | il quadro
kavezo | das Café | la cafetería | le café | il caffè
labtorlo | die Fußmatte | el felpudo | le paillasson | lo zerbino
barista | der Barista | el barista | le barista | il barista
vendeg | der Gast | el cliente | le client | il cliente
neonfelirat | das Neonschild | el letrero de neón | l'enseigne au néon | l'insegna al neon
plakat | das Plakat | el cartel | l'affiche | il poster
villanykorte | die Glühbirne | la bombilla | l'ampoule | la lampadina
dohanyzoasztal | der Couchtisch | la mesa de centro | la table basse | il tavolino
bokor | der Busch | el arbusto | le buisson | il cespuglio
haz | das Haus | la casa | la maison | la casa
zebra | der Zebrastreifen | el paso de cebra | le passage piéton | le strisce pedonali
utca | die Straße | la calle | la rue | la via
jarda | der Gehweg | la acera | le trottoir | il marciapiede
bolt | das Geschäft | la tienda | le magasin | il negozio
busz | der Bus | el autobús | le bus | l'autobus
villamos | die Straßenbahn | el tranvía | le tramway | il tram
megallo | die Haltestelle | la parada | l'arrêt | la fermata
lampa | die Ampel | el semáforo | le feu | il semaforo
auto | das Auto | el coche | la voiture | la macchina
bicikli | das Fahrrad | la bicicleta | le vélo | la bicicletta
taxi | das Taxi | el taxi | le taxi | il taxi
posta | die Post | la oficina de correos | la poste | l'ufficio postale
gyogyszertar | die Apotheke | la farmacia | la pharmacie | la farmacia
fa | der Baum | el árbol | l'arbre | l'albero
virag | die Blume | la flor | la fleur | il fiore
fu | das Gras | la hierba | l'herbe | l'erba
pad | die Bank | el banco | le banc | la panchina
szokokut | der Springbrunnen | la fuente | la fontaine | la fontana
kutya | der Hund | el perro | le chien | il cane
madar | der Vogel | el pájaro | l'oiseau | l'uccello
to | der See | el lago | le lac | il lago
jatszoter | der Spielplatz | el parque infantil | l'aire de jeux | il parco giochi
hinta | die Schaukel | el columpio | la balançoire | l'altalena
labda | der Ball | la pelota | le ballon | la palla
osveny | der Weg | el sendero | le sentier | il sentiero
n_2 | zwei | dos | deux | due
n_4 | vier | cuatro | quatre | quattro
n_5 | fünf | cinco | cinq | cinque
n_7 | sieben | siete | sept | sette
n_8 | acht | ocho | huit | otto
n_10 | zehn | diez | dix | dieci
n_12 | zwölf | doce | douze | dodici
"""


def table():
    out = []
    for line in ROWS.strip().splitlines():
        c = [x.strip() for x in line.split("|")]
        assert len(c) == 5 and all(c), line
        out.append((c[0], dict(zip(LANGS, c[1:]))))
    assert len({i for i, _ in out}) == len(out)
    return out


async def clips(langs):
    import edge_tts
    sem = asyncio.Semaphore(6)

    async def one(lang, key, word):
        path = os.path.join(ROOT, "Assets", "Audio", lang, key + ".mp3")
        if os.path.exists(path) and os.path.getsize(path) > 0:
            return
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(word + ("" if word[-1] in ".!?" else "."), VOICES[lang], rate=RATE).save(path)
                    return
                except Exception as e:  # the service drops a connection now and then
                    if attempt == 3:
                        raise RuntimeError(f"{lang}/{key}: {e}")
                    await asyncio.sleep(1.5 * (attempt + 1))

    for lang in langs:
        os.makedirs(os.path.join(ROOT, "Assets", "Audio", lang), exist_ok=True)
    await asyncio.gather(*[one(lang, k, w[lang]) for lang in langs for k, w in table()])
    for lang in langs:
        d = os.path.join(ROOT, "Assets", "Audio", lang)
        fs = [f for f in os.listdir(d) if f.endswith(".mp3")]
        print(lang, len(fs), "clips", sum(os.path.getsize(os.path.join(d, f)) for f in fs) // 1024, "KB")


def code():
    q = lambda s: '"' + s.replace('"', '\\"') + '"'
    rows = table()
    a = ["// WbwLangPacks.ts — the words in the other languages (generated by agent/tts/lang_packs.py code; edit there).",
         "// Hungarian lives in WbwVocab; a pack only renames the same things, so every word works in every language.",
         "// Must NOT: hold phrases (the conversation at the counter is Hungarian), audio assets or state.", "",
         "export const LANG_PACKS: {[lang: string]: {[id: string]: string}} = {"]
    for lang in LANGS:
        a.append(f"  {lang}: {{")
        a += [f"    {k}: {q(w[lang])}," for k, w in rows]
        a.append("  },")
    a.append("}")
    open(os.path.join(ROOT, "Assets", "Scripts", "WbwLangPacks.ts"), "w", encoding="utf-8", newline="\n").write("\n".join(a) + "\n")
    b = ["// WbwLangAudio.ts — the pronunciation clips of the other languages (generated by agent/tts/lang_packs.py code).",
         "// Keys are \"<lang>:<word id>\", e.g. \"de:szek\". Must NOT: play audio (see WbwAudioController.ts).", "",
         "export const LANG_AUDIO: {[key: string]: AudioTrackAsset} = {"]
    for lang in LANGS:
        b += [f'  "{lang}:{k}": requireAsset("../Audio/{lang}/{k}.mp3") as AudioTrackAsset,' for k, _ in rows]
    b.append("}")
    open(os.path.join(ROOT, "Assets", "Scripts", "WbwLangAudio.ts"), "w", encoding="utf-8", newline="\n").write("\n".join(b) + "\n")
    print(len(rows), "words x", len(LANGS))


if __name__ == "__main__":
    if sys.argv[1] == "clips":
        asyncio.run(clips(sys.argv[2:] or LANGS))
    else:
        code()
