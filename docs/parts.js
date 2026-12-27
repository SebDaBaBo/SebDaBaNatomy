/* What the app teaches. One line per part:
   id | group | level (1 basics, 2 more) | s = surface only, i = deep only, f = only the woman, m = only the man;
   brain: 0 lobes, 1 folds, 2 deep = the layers it shows in, h = best seen with the brain cut in half | English | German | m f n p(lural) | Latin | English synonyms | German synonyms | fact EN | fact DE */
const GROUPS = {
  nerve: ["organ", "Brain and senses", "Gehirn und Sinne"],
  breath: ["organ", "Breathing", "Atmung"],
  circ: ["organ", "Circulation and immune system", "Kreislauf und Immunsystem"],
  digest: ["organ", "Digestion", "Verdauung"],
  uro: ["organ", "Urinary, hormonal, reproductive", "Harn-, Hormon- und Geschlechtsorgane"],
  skull: ["bone", "Skull", "Schädel"],
  spine: ["bone", "Spine", "Wirbelsäule"],
  thorax: ["bone", "Chest and shoulder", "Brustkorb und Schulter"],
  hand: ["bone", "Arm and hand", "Arm und Hand"],
  pelvis: ["bone", "Hip and leg", "Becken und Bein"],
  foot: ["bone", "Foot", "Fuß"],
  face: ["muscle", "Head and neck", "Kopf und Hals"],
  trunk: ["muscle", "Chest and abdomen", "Brust und Bauch"],
  back: ["muscle", "Back and shoulder", "Rücken und Schulter"],
  arm: ["muscle", "Arm", "Arm"],
  thigh: ["muscle", "Hip and thigh", "Hüfte und Oberschenkel"],
  calf: ["muscle", "Lower leg", "Unterschenkel"],
  lobe: ["brain", "Lobes", "Hirnlappen"],
  gyrfront: ["brain", "Folds of the frontal lobe", "Windungen des Stirnlappens"],
  gyrpar: ["brain", "Folds of the parietal lobe", "Windungen des Scheitellappens"],
  gyrtemp: ["brain", "Folds of the temporal and limbic lobes", "Windungen von Schläfen- und limbischem Lappen"],
  core: ["brain", "Deep in the cerebrum", "Tief im Großhirn"],
  between: ["brain", "Around the thalamus", "Zwischenhirn"],
  stem: ["brain", "Brainstem and cerebellum", "Hirnstamm und Kleinhirn"],
  fluid: ["brain", "Fluid chambers", "Hirnkammern"],
};
/* lobes have no mesh of their own: the viewer joins them from their folds */
const LOBES = {
  lobefrontal: ["gyrusprecentral", "gyrussupfrontal", "gyrusmidfrontal", "gyrusinffrontal", "gyrusorbital"], lobeparietal: ["gyruspostcentral", "gyrussupparietal", "gyrussupramarginal", "gyrusangular"],
  lobetemporal: ["gyrussuptemporal", "gyrusmidtemporal", "gyrusinftemporal", "gyrusfusiform"], lobelimbic: ["gyruscingulate", "gyrusparahippo"],
};

const PARTS = `
cerebrum|nerve|1||Cerebrum|Großhirn|n|Cerebrum|brain|Gehirn;Hirn|The largest part of the brain: thinking, language, movement and perception.|Der größte Teil des Gehirns: Denken, Sprache, Bewegung und Wahrnehmung.
cerebellum|nerve|1||Cerebellum|Kleinhirn|n|Cerebellum|little brain||Fine-tunes movement, balance and posture.|Stimmt Bewegungen, Gleichgewicht und Haltung fein ab.
brainstem|nerve|2||Brainstem|Hirnstamm|m|Truncus encephali|brain stem|Stammhirn|Links brain and spinal cord and controls breathing and heartbeat.|Verbindet Gehirn und Rückenmark und steuert Atmung und Herzschlag.
eye|nerve|1||Eye|Auge|n|Oculus|eyeball|Augapfel|Bundles light onto the retina, which turns it into nerve signals.|Bündelt Licht auf der Netzhaut, die daraus Nervensignale macht.
larynx|breath|2||Larynx|Kehlkopf|m|Larynx|voice box;voicebox|Larynx|Holds the vocal folds. Its largest part is the thyroid cartilage, the Adam's apple.|Trägt die Stimmlippen. Sein größter Teil ist der Schildknorpel, der Adamsapfel.
trachea|breath|1||Trachea|Luftröhre|f|Trachea|windpipe||Carries air from the larynx to the bronchi. Rings of cartilage keep it open.|Leitet Luft vom Kehlkopf zu den Bronchien. Knorpelspangen halten sie offen.
bronchi|breath|2|i|Bronchi|Bronchien|p|Bronchi|bronchus;bronchial tubes|Bronchus;Bronchie|Branch out like a tree and spread the air through the lungs.|Verzweigen sich wie ein Baum und verteilen die Luft in der Lunge.
lung|breath|1|s|Lung|Lunge|f|Pulmo|lungs|Lungen;Lungenflügel|Takes up oxygen and gives off carbon dioxide. Three lobes on the right, two on the left.|Nimmt Sauerstoff auf und gibt Kohlendioxid ab. Rechts drei Lappen, links zwei.
heart|circ|1||Heart|Herz|n|Cor|||A hollow muscle that pumps blood through the lungs and the body.|Ein Hohlmuskel, der das Blut durch Lunge und Körper pumpt.
aorta|circ|2||Aorta|Aorta|f|Aorta|main artery|Hauptschlagader|The largest artery. It carries oxygen-rich blood away from the heart.|Die größte Arterie. Sie führt sauerstoffreiches Blut vom Herzen weg.
venacava|circ|2||Vena cava|Hohlvene|f|Vena cava|venae cavae;caval vein|Hohlvenen;Vena cava|Two large veins, superior and inferior, that return blood to the right side of the heart.|Zwei große Venen, obere und untere, die das Blut zur rechten Herzhälfte zurückführen.
thymus|circ|2||Thymus|Thymus|m|Thymus|thymus gland|Thymusdrüse;Bries|Trains the T cells of the immune system. It shrinks after puberty.|Hier reifen die T-Zellen des Immunsystems. Er bildet sich nach der Pubertät zurück.
spleen|circ|1||Spleen|Milz|f|Splen (Lien)|||Filters the blood, removes old red blood cells and supports the immune system.|Filtert das Blut, baut alte rote Blutkörperchen ab und unterstützt die Abwehr.
esophagus|digest|1||Esophagus|Speiseröhre|f|Oesophagus|oesophagus;gullet;food pipe|Ösophagus|A muscular tube that pushes food from the throat to the stomach.|Ein Muskelschlauch, der die Nahrung vom Rachen in den Magen befördert.
stomach|digest|1|s|Stomach|Magen|m|Gaster (Ventriculus)|||Stores food, mixes it with acid and starts to digest protein.|Speichert die Nahrung, mischt sie mit Säure und beginnt, Eiweiß zu verdauen.
liver|digest|1|s|Liver|Leber|f|Hepar|||The largest gland: it processes nutrients, breaks down toxins and makes bile.|Die größte Drüse: Sie verarbeitet Nährstoffe, baut Gifte ab und bildet Galle.
gallbladder|digest|1||Gallbladder|Gallenblase|f|Vesica biliaris|gall bladder|Galle|Stores bile from the liver and releases it to digest fat.|Speichert Galle aus der Leber und gibt sie zur Fettverdauung ab.
pancreas|digest|1||Pancreas|Bauchspeicheldrüse|f|Pancreas||Pankreas|Makes digestive juices and the hormones insulin and glucagon.|Bildet Verdauungssäfte und die Hormone Insulin und Glukagon.
duodenum|digest|2||Duodenum|Zwölffingerdarm|m|Duodenum||Duodenum|The first section of the small intestine, where bile and pancreatic juice flow in.|Der erste Abschnitt des Dünndarms. Hier münden Galle und Bauchspeichel.
smallintestine|digest|1|s|Small intestine|Dünndarm|m|Intestinum tenue|small bowel||Several metres long. Most nutrients enter the blood here.|Mehrere Meter lang. Hier gelangen die meisten Nährstoffe ins Blut.
colon|digest|1|s|Large intestine|Dickdarm|m|Intestinum crassum|colon;large bowel|Kolon;Grimmdarm|Frames the small intestine, absorbs water and houses gut bacteria.|Umrahmt den Dünndarm, entzieht Wasser und beherbergt Darmbakterien.
appendix|digest|2||Appendix|Wurmfortsatz|m|Appendix vermiformis|vermiform appendix|Appendix;Blinddarm|A narrow pouch at the start of the large intestine. Germans often call it Blinddarm.|Ein dünner Fortsatz am Beginn des Dickdarms, umgangssprachlich oft Blinddarm genannt.
rectum|digest|2||Rectum|Mastdarm|m|Rectum||Rektum;Enddarm|The last section of the large intestine. It holds stool until it is passed.|Der letzte Abschnitt des Dickdarms. Er speichert den Stuhl bis zur Entleerung.
kidney|uro|1||Kidney|Niere|f|Ren|kidneys|Nieren|Filters the blood, makes urine and regulates water and salt.|Filtert das Blut, bildet Urin und regelt den Wasser- und Salzhaushalt.
adrenal|uro|2||Adrenal gland|Nebenniere|f|Glandula suprarenalis|adrenal;adrenals;suprarenal gland|Nebennieren|Sits on top of the kidney and makes adrenaline and cortisol.|Sitzt auf der Niere und bildet Adrenalin und Cortisol.
ureter|uro|2||Ureter|Harnleiter|m|Ureter|ureters|Ureter|A thin tube that moves urine from the kidney to the bladder.|Ein dünner Schlauch, der den Urin von der Niere zur Harnblase leitet.
bladder|uro|1||Bladder|Harnblase|f|Vesica urinaria|urinary bladder|Blase|Stores urine. It stretches as it fills.|Speichert den Urin und dehnt sich beim Füllen aus.
prostate|uro|2|m|Prostate|Prostata|f|Prostata|prostate gland|Vorsteherdrüse|A gland below the male bladder that adds fluid to semen.|Eine Drüse unter der männlichen Harnblase, die einen Teil der Samenflüssigkeit bildet.
uterus|uro|1|f|Uterus|Gebärmutter|f|Uterus|womb|Uterus|A hollow muscle the size of a pear, where a baby grows during pregnancy.|Ein Hohlmuskel, etwa so groß wie eine Birne. Hier wächst in der Schwangerschaft das Kind.
ovary|uro|1|f|Ovary|Eierstock|m|Ovarium|ovaries|Eierstöcke;Ovar|Stores the egg cells and makes the hormones oestrogen and progesterone.|Enthält die Eizellen und bildet die Hormone Östrogen und Progesteron.
tube|uro|2|f|Fallopian tube|Eileiter|m|Tuba uterina|uterine tube;fallopian tubes;oviduct|Tube|Carries the egg cell from the ovary to the uterus. Fertilisation usually happens here.|Leitet die Eizelle vom Eierstock zur Gebärmutter. Hier findet meist die Befruchtung statt.
cervix|uro|2|f|Cervix|Gebärmutterhals|m|Cervix uteri|neck of the uterus|Zervix;Muttermund|The narrow lower end of the uterus. It opens during birth.|Das enge untere Ende der Gebärmutter. Bei der Geburt öffnet es sich.
breast|uro|1|sf|Mammary gland|Brustdrüse|f|Glandula mammaria|breast;milk gland;mammary glands|Brust;Milchdrüse|Its lobes make milk after birth, and ducts carry it to the nipple.|Ihre Lappen bilden nach der Geburt Milch, die durch Gänge zur Brustwarze fließt.
testis|uro|2|m|Testicle|Hoden|m|Testis|testis;testes;testicles||Makes sperm and the hormone testosterone.|Bildet Spermien und das Hormon Testosteron.

frontal|skull|1||Frontal bone|Stirnbein|n|Os frontale|forehead bone||Forms the forehead and the roof of the eye sockets.|Bildet die Stirn und das Dach der Augenhöhlen.
parietal|skull|2||Parietal bone|Scheitelbein|n|Os parietale||Scheitelbeine|A pair of bones forming the top and sides of the skull.|Ein Knochenpaar, das Dach und Seiten des Schädels bildet.
temporal|skull|2||Temporal bone|Schläfenbein|n|Os temporale|temple bone||Surrounds the ear and houses the organs of hearing and balance.|Umgibt das Ohr und enthält das Hör- und Gleichgewichtsorgan.
occipital|skull|2||Occipital bone|Hinterhauptbein|n|Os occipitale||Hinterhauptsbein|The back of the skull. The spinal cord passes through its large opening.|Der hintere Teil des Schädels. Durch seine große Öffnung zieht das Rückenmark.
sphenoid|skull|2||Sphenoid bone|Keilbein|n|Os sphenoidale|sphenoid||Shaped like a butterfly, it sits deep in the middle of the skull. You can see it at the temple.|Sitzt wie ein Schmetterling tief in der Schädelmitte. An der Schläfe ist es sichtbar.
nasal|skull|1||Nasal bone|Nasenbein|n|Os nasale|nose bone||Two small bones that form the bridge of the nose.|Zwei kleine Knochen, die den Nasenrücken bilden.
zygomatic|skull|1||Cheekbone|Jochbein|n|Os zygomaticum|zygomatic bone;cheek bone|Wangenbein;Wangenknochen|Shapes the cheek and the outer edge of the eye socket.|Formt die Wange und den äußeren Rand der Augenhöhle.
maxilla|skull|1||Upper jaw|Oberkiefer|m|Maxilla|maxilla;upper jaw bone|Oberkieferknochen|Holds the upper teeth and forms part of the hard palate.|Trägt die oberen Zähne und bildet einen Teil des harten Gaumens.
mandible|skull|1||Lower jaw|Unterkiefer|m|Mandibula|mandible;jawbone;lower jaw bone|Unterkieferknochen|The only freely movable bone of the skull.|Der einzige frei bewegliche Knochen des Schädels.
teeth|skull|1||Teeth|Zähne|p|Dentes|tooth|Zahn|An adult has 32, wisdom teeth included. This model shows 28.|Erwachsene haben mit Weisheitszähnen 32. Dieses Modell zeigt 28.
hyoid|skull|2||Hyoid bone|Zungenbein|n|Os hyoideum|hyoid||A small horseshoe in the throat, held only by muscles and ligaments.|Ein kleines Hufeisen im Hals, nur von Muskeln und Bändern gehalten.
cervical|spine|1||Cervical vertebrae|Halswirbel|p|Vertebrae cervicales|cervical spine;neck vertebrae;cervical vertebra|Halswirbelsäule;HWS|Seven vertebrae in the neck. The top two, atlas and axis, let the head nod and turn.|Sieben Wirbel im Hals. Die obersten, Atlas und Axis, lassen den Kopf nicken und drehen.
thoracic|spine|1||Thoracic vertebrae|Brustwirbel|p|Vertebrae thoracicae|thoracic spine;thoracic vertebra|Brustwirbelsäule;BWS|Twelve vertebrae. Each one carries a pair of ribs.|Zwölf Wirbel. Jeder trägt ein Rippenpaar.
lumbar|spine|1||Lumbar vertebrae|Lendenwirbel|p|Vertebrae lumbales|lumbar spine;lumbar vertebra|Lendenwirbelsäule;LWS|Five strong vertebrae in the lower back that bear most of the load.|Fünf kräftige Wirbel im unteren Rücken, die die größte Last tragen.
disc|spine|2||Intervertebral discs|Bandscheiben|p|Disci intervertebrales|discs;disks;intervertebral disks;spinal discs;intervertebral disc|Bandscheibe|Cartilage cushions between the vertebrae with a soft core.|Knorpelige Polster zwischen den Wirbeln mit weichem Kern.
sacrum|spine|1||Sacrum|Kreuzbein|n|Os sacrum|||Five fused vertebrae that join the spine to the pelvis.|Fünf verschmolzene Wirbel, die die Wirbelsäule mit dem Becken verbinden.
clavicle|thorax|1||Collarbone|Schlüsselbein|n|Clavicula|clavicle;collar bone||Links the breastbone to the shoulder blade. It breaks often in falls.|Verbindet Brustbein und Schulterblatt. Bei Stürzen bricht es häufig.
scapula|thorax|1||Shoulder blade|Schulterblatt|n|Scapula|scapula||A flat triangle on the back of the ribcage with the socket of the shoulder joint.|Ein flaches Dreieck hinten am Brustkorb mit der Pfanne des Schultergelenks.
sternum|thorax|1||Breastbone|Brustbein|n|Sternum|sternum;breast bone|Sternum|A flat bone at the front of the ribcage, in front of the heart.|Ein flacher Knochen vorn am Brustkorb, direkt vor dem Herzen.
ribs|thorax|1||Ribs|Rippen|p|Costae|rib|Rippe|Twelve pairs that protect heart and lungs and move with every breath.|Zwölf Paare, die Herz und Lunge schützen und sich bei jedem Atemzug bewegen.
costal|thorax|2||Costal cartilage|Rippenknorpel|m|Cartilago costalis|rib cartilage||Elastic links between the ribs and the breastbone that let the chest expand.|Elastische Verbindung von Rippen und Brustbein, damit sich der Brustkorb weiten kann.
humerus|hand|1||Humerus|Oberarmknochen|m|Humerus|upper arm bone|Humerus|The bone of the upper arm, from shoulder to elbow.|Der Knochen des Oberarms, von der Schulter bis zum Ellenbogen.
radius|hand|1||Radius|Speiche|f|Radius||Radius|The forearm bone on the thumb side. It turns around the ulna.|Der Unterarmknochen auf der Daumenseite. Er dreht sich um die Elle.
ulna|hand|1||Ulna|Elle|f|Ulna||Ulna|The forearm bone on the little-finger side. Its upper end is the tip of the elbow.|Der Unterarmknochen auf der Kleinfingerseite. Sein oberes Ende ist die Ellenbogenspitze.
carpals|hand|2||Carpal bones|Handwurzelknochen|p|Ossa carpi|carpals;wrist bones|Handwurzel|Eight small bones in two rows that form the wrist.|Acht kleine Knochen in zwei Reihen, die die Handwurzel bilden.
metacarpals|hand|2||Metacarpal bones|Mittelhandknochen|p|Ossa metacarpi|metacarpals|Mittelhand|Five long bones in the palm, one for each finger.|Fünf Röhrenknochen in der Handfläche, einer pro Finger.
fingers|hand|1||Finger bones|Fingerknochen|p|Phalanges manus|phalanges of the hand;finger phalanges;phalanges|Fingerglieder;Phalangen|Fourteen in each hand: two in the thumb, three in every other finger.|Vierzehn pro Hand: zwei im Daumen, drei in jedem anderen Finger.
hip|pelvis|1||Hip bone|Hüftbein|n|Os coxae|pelvis;pelvic bone;hipbone|Hüftknochen;Beckenknochen;Becken|Ilium, ischium and pubis fused into one bone. It holds the hip socket.|Darmbein, Sitzbein und Schambein zu einem Knochen verschmolzen. Hier liegt die Hüftpfanne.
femur|pelvis|1||Femur|Oberschenkelknochen|m|Femur|thigh bone;thighbone|Femur|The longest and strongest bone in the body.|Der längste und stärkste Knochen des Körpers.
patella|pelvis|1||Kneecap|Kniescheibe|f|Patella|patella;knee cap|Patella|A bone set in the tendon of the thigh muscle. It protects the knee.|Ein Knochen in der Sehne des Oberschenkelmuskels. Er schützt das Knie.
tibia|pelvis|1||Shinbone|Schienbein|n|Tibia|tibia;shin bone|Tibia|The thick lower-leg bone. It carries the body weight.|Der kräftige Unterschenkelknochen. Er trägt das Körpergewicht.
fibula|pelvis|1||Fibula|Wadenbein|n|Fibula|calf bone|Fibula|The slim lower-leg bone. Its lower end is the outer ankle.|Der schlanke Unterschenkelknochen. Sein unteres Ende ist der Außenknöchel.
talus|foot|2||Talus|Sprungbein|n|Talus|ankle bone|Talus|Joins the lower leg to the foot in the ankle joint.|Verbindet im Sprunggelenk Unterschenkel und Fuß.
calcaneus|foot|1||Heel bone|Fersenbein|n|Calcaneus|calcaneus|Kalkaneus|The largest bone of the foot. The Achilles tendon attaches here.|Der größte Knochen des Fußes. Hier setzt die Achillessehne an.
tarsals|foot|2||Tarsal bones|Fußwurzelknochen|p|Ossa tarsi|tarsals;tarsus|Fußwurzel|Seven per foot. Marked here are five; talus and heel bone have their own entries.|Sieben pro Fuß. Hier sind fünf markiert; Sprungbein und Fersenbein stehen einzeln.
metatarsals|foot|2||Metatarsal bones|Mittelfußknochen|p|Ossa metatarsi|metatarsals|Mittelfuß|Five long bones that form the arch of the foot.|Fünf Röhrenknochen, die das Fußgewölbe mitbilden.
toes|foot|1||Toe bones|Zehenknochen|p|Phalanges pedis|phalanges of the foot;toe phalanges;phalanges|Zehenglieder;Phalangen|Fourteen in each foot: two in the big toe, three in every other toe.|Vierzehn pro Fuß: zwei in der Großzehe, drei in jeder anderen Zehe.

frontalis|face|1|s|Frontalis|Stirnmuskel|m|Venter frontalis|forehead muscle||Raises the eyebrows and wrinkles the forehead.|Hebt die Augenbrauen und legt die Stirn in Falten.
orbicularisoculi|face|2|s|Orbicularis oculi|Augenringmuskel|m|M. orbicularis oculi|eye ring muscle|Ringmuskel des Auges|Closes the eyelids and makes you blink.|Schließt die Augenlider und lässt dich blinzeln.
orbicularisoris|face|2|s|Orbicularis oris|Mundringmuskel|m|M. orbicularis oris|kissing muscle|Ringmuskel des Mundes|Closes and purses the lips.|Schließt und spitzt die Lippen.
zygomaticus|face|2|s|Zygomaticus|Jochbeinmuskel|m|M. zygomaticus major, minor|zygomaticus major;smiling muscle;smile muscle|Großer Jochbeinmuskel;Lachmuskel|Pulls the corners of the mouth up when you smile.|Zieht beim Lächeln die Mundwinkel nach oben.
temporalis|face|2||Temporalis|Schläfenmuskel|m|M. temporalis|temporal muscle||Closes the jaw. You feel it at the temple when you bite.|Schließt den Kiefer. Beim Zubeißen spürst du ihn an der Schläfe.
masseter|face|1|s|Masseter|Kaumuskel|m|M. masseter|chewing muscle|Großer Kaumuskel;Masseter|The main chewing muscle, on the outside of the jaw.|Der wichtigste Muskel zum Kauen, außen am Kiefer.
scm|face|2|s|Sternocleidomastoid|Kopfwender|m|M. sternocleidomastoideus|scm|Großer Kopfwender;Kopfnicker|Turns and tilts the head. It stands out at the side of the neck.|Dreht und neigt den Kopf. Er tritt seitlich am Hals hervor.
pectoralismajor|trunk|1|s|Pectoralis major|Großer Brustmuskel|m|M. pectoralis major|chest muscle;pecs|Brustmuskel|Pulls the arm forward and across the chest, as in a push-up.|Zieht den Arm nach vorn und zur Brust, etwa beim Liegestütz.
pectoralisminor|trunk|2||Pectoralis minor|Kleiner Brustmuskel|m|M. pectoralis minor|||Lies under the large chest muscle and pulls the shoulder blade forward and down.|Liegt unter dem großen Brustmuskel und zieht das Schulterblatt nach vorn unten.
serratus|trunk|2||Serratus anterior|Vorderer Sägemuskel|m|M. serratus anterior||Vorderer Sägezahnmuskel;Sägemuskel|Its teeth grip the ribs. It holds the shoulder blade against the chest.|Seine Zacken greifen an die Rippen. Er hält das Schulterblatt am Brustkorb.
intercostals|trunk|2||Intercostal muscles|Zwischenrippenmuskeln|p|Mm. intercostales|intercostals|Zwischenrippenmuskel;Interkostalmuskeln|Fill the gaps between the ribs and move them as you breathe.|Füllen die Lücken zwischen den Rippen und bewegen sie beim Atmen.
diaphragm|trunk|1||Diaphragm|Zwerchfell|n|Diaphragma||Diaphragma|The main breathing muscle: a dome between chest and abdomen.|Der wichtigste Atemmuskel: eine Kuppel zwischen Brust- und Bauchraum.
rectusabdominis|trunk|1||Rectus abdominis|Gerader Bauchmuskel|m|M. rectus abdominis|abs;six-pack;six pack;abdominal muscle|Bauchmuskel;Sixpack|Bends the trunk forward. When trained, it shows as a six-pack.|Beugt den Rumpf nach vorn. Trainiert zeigt er sich als Sixpack.
externaloblique|trunk|2|s|External oblique|Äußerer schräger Bauchmuskel|m|M. obliquus externus abdominis|obliques;external abdominal oblique|Schräger Bauchmuskel|Turns the trunk and bends it to the side.|Dreht den Rumpf und neigt ihn zur Seite.
trapezius|back|1|s|Trapezius|Trapezmuskel|m|M. trapezius|traps|Kapuzenmuskel;Trapezius|Raises, lowers and pulls back the shoulder blades.|Hebt, senkt und zieht die Schulterblätter nach hinten.
deltoid|back|1|s|Deltoid|Deltamuskel|m|M. deltoideus|shoulder muscle;delts|Schultermuskel;Deltoideus|Caps the shoulder and lifts the arm to the side.|Umhüllt die Schulter und hebt den Arm zur Seite.
latissimus|back|1|s|Latissimus dorsi|Breiter Rückenmuskel|m|M. latissimus dorsi|lats;latissimus|Latissimus;Großer Rückenmuskel|Pulls the arm down and back, as in a pull-up.|Zieht den Arm nach unten und hinten, etwa beim Klimmzug.
rhomboids|back|2||Rhomboids|Rautenmuskeln|p|Mm. rhomboidei|rhomboid;rhomboid muscles|Rautenmuskel;Rhomboiden|Pull the shoulder blades towards the spine.|Ziehen die Schulterblätter zur Wirbelsäule.
supraspinatus|back|2||Supraspinatus|Obergrätenmuskel|m|M. supraspinatus||Supraspinatus|Starts lifting the arm. Part of the rotator cuff.|Leitet das Heben des Arms ein. Teil der Rotatorenmanschette.
infraspinatus|back|2||Infraspinatus|Untergrätenmuskel|m|M. infraspinatus||Infraspinatus|Turns the arm outwards. Part of the rotator cuff.|Dreht den Arm nach außen. Teil der Rotatorenmanschette.
teresmajor|back|2||Teres major|Großer Rundmuskel|m|M. teres major||Teres major|Runs from the shoulder blade to the upper arm and turns the arm inwards.|Zieht vom Schulterblatt zum Oberarm und dreht den Arm nach innen.
erector|back|1||Erector spinae|Rückenstrecker|m|M. erector spinae|back extensor;spinal erectors|Rückenaufrichter|Long strands beside the spine that keep you upright.|Lange Stränge neben der Wirbelsäule, die dich aufrecht halten.
biceps|arm|1|s|Biceps|Bizeps|m|M. biceps brachii|biceps brachii|Armbeuger;Zweiköpfiger Oberarmmuskel|Bends the elbow and turns the palm up.|Beugt den Ellenbogen und dreht die Handfläche nach oben.
brachialis|arm|2||Brachialis|Oberarmmuskel|m|M. brachialis||Brachialis;Armbeuger|Lies under the biceps and is the strongest elbow flexor.|Liegt unter dem Bizeps und ist der stärkste Beuger des Ellenbogens.
triceps|arm|1|s|Triceps|Trizeps|m|M. triceps brachii|triceps brachii|Armstrecker;Dreiköpfiger Oberarmmuskel|Straightens the elbow. It forms the back of the upper arm.|Streckt den Ellenbogen. Er bildet die Rückseite des Oberarms.
brachioradialis|arm|2|s|Brachioradialis|Oberarmspeichenmuskel|m|M. brachioradialis||Brachioradialis|Bends the elbow, especially with the thumb pointing up.|Beugt den Ellenbogen, besonders wenn der Daumen nach oben zeigt.
forearmflexors|arm|1||Forearm flexors|Unterarmbeuger|p|Mm. flexores antebrachii|flexors of the forearm;wrist flexors|Beuger des Unterarms;Fingerbeuger|A group on the palm side that bends the wrist and fingers.|Eine Gruppe auf der Handflächenseite, die Handgelenk und Finger beugt.
forearmextensors|arm|1||Forearm extensors|Unterarmstrecker|p|Mm. extensores antebrachii|extensors of the forearm;wrist extensors|Strecker des Unterarms;Fingerstrecker|A group on the back of the forearm that straightens the wrist and fingers.|Eine Gruppe auf der Unterarmrückseite, die Handgelenk und Finger streckt.
iliopsoas|thigh|2||Iliopsoas|Lenden-Darmbein-Muskel|m|M. iliopsoas|hip flexor|Hüftbeuger;Iliopsoas;Lendendarmbeinmuskel|The strongest hip flexor. It lifts the thigh when you walk.|Der stärkste Hüftbeuger. Er hebt beim Gehen den Oberschenkel.
gluteusmaximus|thigh|1|s|Gluteus maximus|Großer Gesäßmuskel|m|M. gluteus maximus|buttock muscle;glutes|Gesäßmuskel;Pomuskel|The largest muscle by volume. It straightens the hip on stairs and when standing up.|Der Muskel mit dem größten Volumen. Er streckt die Hüfte beim Treppensteigen und Aufstehen.
gluteusmedius|thigh|2||Gluteus medius|Mittlerer Gesäßmuskel|m|M. gluteus medius|||Keeps the pelvis level when you stand on one leg.|Hält das Becken gerade, wenn du auf einem Bein stehst.
tensor|thigh|2|s|Tensor fasciae latae|Schenkelbindenspanner|m|M. tensor fasciae latae|tfl|Oberschenkelbindenspanner|Tightens the long band on the outside of the thigh and steadies hip and knee.|Spannt das lange Band an der Außenseite des Oberschenkels und stabilisiert Hüfte und Knie.
sartorius|thigh|2|s|Sartorius|Schneidermuskel|m|M. sartorius|tailor's muscle;tailors muscle|Sartorius|The longest muscle. It crosses the thigh and helps you sit cross-legged.|Der längste Muskel. Er quert den Oberschenkel und hilft beim Schneidersitz.
rectusfemoris|thigh|1|s|Rectus femoris|Gerader Oberschenkelmuskel|m|M. rectus femoris||Gerader Schenkelmuskel|The front head of the quadriceps. It straightens the knee and bends the hip.|Der vordere Kopf des Quadrizeps. Er streckt das Knie und beugt die Hüfte.
vastuslateralis|thigh|2||Vastus lateralis|Äußerer Oberschenkelmuskel|m|M. vastus lateralis|outer thigh muscle|Äußerer Schenkelmuskel|The outer head of the quadriceps. It straightens the knee.|Der äußere Kopf des Quadrizeps. Er streckt das Knie.
vastusmedialis|thigh|2|s|Vastus medialis|Innerer Oberschenkelmuskel|m|M. vastus medialis|inner thigh muscle|Innerer Schenkelmuskel|The inner head of the quadriceps. It guides the kneecap.|Der innere Kopf des Quadrizeps. Er führt die Kniescheibe.
adductors|thigh|1||Adductors|Adduktoren|p|Mm. adductores|adductor muscles|Schenkelanzieher;Adduktor|A group on the inner thigh that pulls the legs together.|Eine Gruppe an der Innenseite des Oberschenkels, die die Beine zusammenzieht.
gracilis|thigh|2|s|Gracilis|Schlankmuskel|m|M. gracilis||Schlanker Muskel;Gracilis|A thin strap along the inner thigh, down to below the knee.|Ein schmales Band an der Innenseite des Oberschenkels bis unter das Knie.
bicepsfemoris|thigh|2|s|Biceps femoris|Zweiköpfiger Oberschenkelmuskel|m|M. biceps femoris|leg biceps|Beinbizeps;Beinbeuger|The outer hamstring. It bends the knee.|Der äußere Muskel der Oberschenkelrückseite. Er beugt das Knie.
semitendinosus|thigh|2|s|Semitendinosus|Halbsehnenmuskel|m|M. semitendinosus||Halbsehniger Muskel;Semitendinosus|An inner hamstring with a long, cord-like tendon.|Ein innerer Kniebeuger mit langer, strangartiger Sehne.
semimembranosus|thigh|2||Semimembranosus|Plattsehnenmuskel|m|M. semimembranosus||Halbmembranöser Muskel;Semimembranosus|The deepest inner hamstring, with a flat, broad tendon.|Der tiefste innere Kniebeuger mit flacher, breiter Sehne.
gastrocnemius|calf|1|s|Gastrocnemius|Zwillingswadenmuskel|m|M. gastrocnemius|calf muscle;calf|Wadenmuskel|The two-headed calf muscle. It lifts the heel when you jump.|Der zweiköpfige Wadenmuskel. Er hebt beim Springen die Ferse.
soleus|calf|2||Soleus|Schollenmuskel|m|M. soleus||Soleus|A flat muscle under the gastrocnemius that works while you stand.|Ein flacher Muskel unter dem Zwillingswadenmuskel, der beim Stehen arbeitet.
achilles|calf|1||Achilles tendon|Achillessehne|f|Tendo calcaneus|calcaneal tendon|Achilles-Sehne|The strongest tendon in the body. It joins the calf muscles to the heel bone.|Die stärkste Sehne des Körpers. Sie verbindet Wadenmuskeln und Fersenbein.
tibialisanterior|calf|1||Tibialis anterior|Vorderer Schienbeinmuskel|m|M. tibialis anterior|shin muscle|Schienbeinmuskel|Lifts the foot so the toes do not drag when you walk.|Hebt den Fuß, damit die Zehen beim Gehen nicht schleifen.
fibularis|calf|2||Fibularis muscles|Wadenbeinmuskeln|p|Mm. fibulares|fibularis;peroneal muscles;peroneals;fibularis longus|Wadenbeinmuskel;Peroneusmuskeln|Two muscles on the outer calf that lift the outer edge of the foot.|Zwei Muskeln an der Außenseite der Wade, die den äußeren Fußrand heben.
toeextensors|calf|2||Toe extensors|Zehenstrecker|p|Mm. extensores digitorum et hallucis longi|extensor digitorum longus;extensors of the toes||Lift the toes. Their tendons show on the top of the foot.|Heben die Zehen. Ihre Sehnen sieht man auf dem Fußrücken.
lobefrontal|lobe|1|0|Frontal lobe|Stirnlappen|m|Lobus frontalis||Frontallappen|Plans, decides and starts movements. It also shapes personality.|Plant, entscheidet und startet Bewegungen. Er prägt auch die Persönlichkeit.
lobeparietal|lobe|1|0|Parietal lobe|Scheitellappen|m|Lobus parietalis||Parietallappen|Processes touch and the sense of where your body is in space.|Verarbeitet Berührung und das Gefühl dafür, wo sich der Körper im Raum befindet.
lobetemporal|lobe|1|0|Temporal lobe|Schläfenlappen|m|Lobus temporalis||Temporallappen|Handles hearing, language and memory.|Zuständig für Hören, Sprache und Gedächtnis.
lobeoccipital|lobe|1|01|Occipital lobe|Hinterhauptslappen|m|Lobus occipitalis|visual cortex|Hinterhauptlappen;Okzipitallappen;Sehrinde|Works out what the eyes see.|Wertet aus, was die Augen sehen.
lobelimbic|lobe|2|0h|Limbic lobe|Limbischer Lappen|m|Lobus limbicus|||A ring of cortex around the middle of the brain, involved in emotion and memory.|Ein Ring aus Hirnrinde um die Mitte des Gehirns, beteiligt an Gefühlen und Gedächtnis.
insula|lobe|2|012|Insula|Inselrinde|f|Lobus insularis|insular cortex;insular lobe|Insel;Insellappen|Lies hidden in the fold between the frontal and temporal lobes. It senses taste, pain and the state of the body.|Liegt verborgen in der Furche zwischen Stirn- und Schläfenlappen. Sie verarbeitet Geschmack, Schmerz und den Zustand des Körpers.
gyrusprecentral|gyrfront|1|1|Precentral gyrus|Vordere Zentralwindung|f|Gyrus precentralis|primary motor cortex;motor cortex|Gyrus praecentralis;Motorkortex;motorische Rinde|Sends the commands for movement to the muscles of the opposite side.|Sendet die Bewegungsbefehle an die Muskeln der Gegenseite.
gyrussupfrontal|gyrfront|2|1|Superior frontal gyrus|Obere Stirnwindung|f|Gyrus frontalis superior|||Runs along the top of the frontal lobe. It helps plan movements and keep things in mind.|Verläuft oben am Stirnlappen. Sie hilft, Bewegungen zu planen und sich Dinge kurz zu merken.
gyrusmidfrontal|gyrfront|2|1|Middle frontal gyrus|Mittlere Stirnwindung|f|Gyrus frontalis medius|||Keeps attention on a goal and juggles information.|Hält die Aufmerksamkeit auf einem Ziel und jongliert mit Informationen.
gyrusinffrontal|gyrfront|1|1|Inferior frontal gyrus|Untere Stirnwindung|f|Gyrus frontalis inferior|Broca's area|Broca-Areal|On the left side it usually holds Broca's area, which is needed to speak.|Links liegt hier meist das Broca-Areal, das zum Sprechen gebraucht wird.
gyrusorbital|gyrfront|2|1|Orbital gyri|Augenhöhlenwindungen|p|Gyri orbitales|orbitofrontal cortex|Orbitalwindungen;orbitofrontaler Kortex|Lie just above the eye sockets. They weigh rewards against risks.|Liegen direkt über den Augenhöhlen. Sie wägen Belohnung und Risiko ab.
gyruspostcentral|gyrpar|1|1|Postcentral gyrus|Hintere Zentralwindung|f|Gyrus postcentralis|primary somatosensory cortex;somatosensory cortex|somatosensorische Rinde|Receives touch, temperature and pain from the opposite side of the body.|Empfängt Berührung, Temperatur und Schmerz von der Gegenseite des Körpers.
gyrussupparietal|gyrpar|2|1|Superior parietal lobule|Oberes Scheitelläppchen|n|Lobulus parietalis superior||Oberer Parietallappen|Combines sight and touch to guide the hands. Its inner side is called the precuneus.|Verbindet Sehen und Fühlen, um die Hände zu lenken. Seine Innenseite heißt Precuneus.
gyrussupramarginal|gyrpar|2|1|Supramarginal gyrus|Gyrus supramarginalis|m|Gyrus supramarginalis|||Helps link sounds to words and understand gestures.|Hilft, Laute mit Wörtern zu verbinden und Gesten zu verstehen.
gyrusangular|gyrpar|2|1|Angular gyrus|Gyrus angularis|m|Gyrus angularis|||Links words, numbers and meaning when you read or count.|Verknüpft Wörter, Zahlen und Bedeutung beim Lesen und Rechnen.
gyrussuptemporal|gyrtemp|1|1|Superior temporal gyrus|Obere Schläfenwindung|f|Gyrus temporalis superior|Wernicke's area;auditory cortex|Wernicke-Areal;Hörrinde|Processes sound. On the left its rear part usually holds Wernicke's area, which understands speech.|Verarbeitet Geräusche. Links liegt hinten meist das Wernicke-Areal, das Sprache versteht.
gyrusmidtemporal|gyrtemp|2|1|Middle temporal gyrus|Mittlere Schläfenwindung|f|Gyrus temporalis medius|||Helps to grasp the meaning of words and to follow moving things.|Hilft, die Bedeutung von Wörtern zu erfassen und Bewegungen zu verfolgen.
gyrusinftemporal|gyrtemp|2|1|Inferior temporal gyrus|Untere Schläfenwindung|f|Gyrus temporalis inferior|||Recognises objects by their shape and colour.|Erkennt Gegenstände an Form und Farbe.
gyrusfusiform|gyrtemp|2|1|Fusiform gyrus|Spindelwindung|f|Gyrus fusiformis|||Recognises faces and written words. It lies on the underside of the brain.|Erkennt Gesichter und geschriebene Wörter. Sie liegt an der Unterseite des Gehirns.
gyrusparahippo|gyrtemp|2|1h|Parahippocampal gyrus|Gyrus parahippocampalis|m|Gyrus parahippocampalis|||Lies next to the hippocampus and helps you remember places.|Liegt neben dem Hippocampus und hilft, sich Orte zu merken.
gyruscingulate|gyrtemp|2|1h|Cingulate gyrus|Gürtelwindung|f|Gyrus cinguli|cingulate cortex|cingulärer Kortex|Curves over the corpus callosum. It takes part in emotion, pain and attention.|Zieht sich über den Balken. Sie ist an Gefühlen, Schmerz und Aufmerksamkeit beteiligt.
callosum|core|1|012h|Corpus callosum|Balken|m|Corpus callosum||Hirnbalken|About 200 million nerve fibres that connect the two halves of the brain.|Rund 200 Millionen Nervenfasern, die beide Hirnhälften verbinden.
caudate|core|2|012|Caudate nucleus|Schweifkern|m|Nucleus caudatus||Schwanzkern|A curved core deep in the brain. It helps to start and learn movements.|Ein gebogener Kern tief im Gehirn. Er hilft, Bewegungen zu starten und zu lernen.
putamen|core|2|012|Putamen|Schalenkern|m|Putamen|||Wraps around the globus pallidus and smooths practised movements.|Umgibt das Pallidum und macht geübte Bewegungen flüssig.
pallidum|core|2|012|Globus pallidus|Pallidum|n|Globus pallidus|pallidum|Bleicher Kern;Blasser Kern|Holds back unwanted movements. Its name means pale globe.|Bremst ungewollte Bewegungen. Der lateinische Name bedeutet blasse Kugel.
hippocampus|core|1|012|Hippocampus|Hippocampus|m|Hippocampus||Hippokampus|Forms new memories. It is named after the seahorse because of its shape.|Bildet neue Erinnerungen. Er ist wegen seiner Form nach dem Seepferdchen benannt.
amygdala|core|1|012|Amygdala|Mandelkern|m|Corpus amygdaloideum|amygdaloid body|Mandelkörper;Amygdala|Reacts to danger and links events with fear.|Reagiert auf Gefahr und verknüpft Erlebnisse mit Angst.
fornix|core|2|012h|Fornix|Hirngewölbe|n|Fornix|||An arch of nerve fibres that carries signals from the hippocampus.|Ein Bogen aus Nervenfasern, der Signale aus dem Hippocampus weiterleitet.
thalamus|between|1|012|Thalamus|Thalamus|m|Thalamus||Sehhügel|The relay station. Nearly all senses pass through it on the way to the cortex.|Die Schaltstelle. Fast alle Sinne laufen auf dem Weg zur Hirnrinde hier durch.
hypothalamus|between|1|012h|Hypothalamus|Hypothalamus|m|Hypothalamus|||Controls body temperature, hunger, thirst and many hormones.|Steuert Körpertemperatur, Hunger, Durst und viele Hormone.
pituitary|between|1|012h|Pituitary gland|Hirnanhangsdrüse|f|Hypophysis|pituitary;hypophysis|Hirnanhangdrüse;Hypophyse|A gland the size of a pea that directs other hormone glands.|Eine erbsengroße Drüse, die andere Hormondrüsen steuert.
pineal|between|2|012h|Pineal gland|Zirbeldrüse|f|Glandula pinealis|pineal body|Epiphyse|Makes melatonin in the dark, the hormone that makes you sleepy.|Bildet im Dunkeln Melatonin, das Hormon, das müde macht.
opticnerve|between|1|012|Optic nerve|Sehnerv|m|Nervus opticus|optic nerves;optic chiasm|Sehnerven;Sehnervenkreuzung|Carries the image from the eye. Behind the eyes the two nerves partly cross.|Leitet das Bild vom Auge weiter. Hinter den Augen kreuzen sich die beiden Nerven teilweise.
midbrain|stem|1|012|Midbrain|Mittelhirn|n|Mesencephalon||Mesenzephalon|The top of the brainstem. It steers eye movements and reflexes to light and sound.|Der oberste Teil des Hirnstamms. Es steuert Augenbewegungen und Reflexe auf Licht und Geräusche.
pons|stem|1|012|Pons|Brücke|f|Pons||Hirnbrücke|Connects the cerebrum with the cerebellum and helps to control breathing.|Verbindet Großhirn und Kleinhirn und hilft, die Atmung zu steuern.
medulla|stem|1|012|Medulla oblongata|Verlängertes Mark|n|Medulla oblongata|medulla||Controls breathing, heartbeat and swallowing. Below it the spinal cord begins.|Steuert Atmung, Herzschlag und Schlucken. Darunter beginnt das Rückenmark.
bcerebellum|stem|1|012|Cerebellum|Kleinhirn|n|Cerebellum|little brain||Fine-tunes balance, posture and movement.|Stimmt Gleichgewicht, Haltung und Bewegung fein ab.
latventricle|fluid|2|012|Lateral ventricles|Seitenventrikel|p|Ventriculi laterales|lateral ventricle||Two curved chambers. Their fluid cushions the brain.|Zwei gebogene Kammern. Ihre Flüssigkeit polstert das Gehirn.
thirdventricle|fluid|2|012h|Third ventricle|Dritter Ventrikel|m|Ventriculus tertius|||A narrow gap filled with fluid between the left and right thalamus.|Ein schmaler, mit Flüssigkeit gefüllter Spalt zwischen linkem und rechtem Thalamus.
fourthventricle|fluid|2|012h|Fourth ventricle|Vierter Ventrikel|m|Ventriculus quartus|||Lies between brainstem and cerebellum. From here fluid flows out around the brain.|Liegt zwischen Hirnstamm und Kleinhirn. Von hier fließt die Flüssigkeit nach außen um das Gehirn.
`.trim().split("\n").filter(Boolean).map((line) => {
  const [id, grp, lvl, sup, en, de, g, la, enAlt, deAlt, factEn, factDe] = line.split("|");
  const sys = GROUPS[grp][0], digits = [...sup].filter((c) => /\d/.test(c)).map(Number), lv = sys === "brain" ? digits : sys === "bone" || sup.includes("s") ? [0] : sup.includes("i") ? [1] : [0, 1];
  const list = (s) => s.split(";").filter(Boolean);
  return { id, grp, sys, lvl: +lvl, lv, half: sup.includes("h"), of: LOBES[id] || null, sex: /[fm]/.exec(sup)?.[0] || "", g, la, name: { en, de }, alt: { en: list(enAlt), de: list(deAlt) }, fact: { en: factEn, de: factDe } };
});

if (typeof module !== "undefined") module.exports = { PARTS, GROUPS, LOBES };
