"use strict";
// Standalone, offline-ready: no libraries or external API calls.
    const toKatakana = text => [...text].map(char => {
      const code = char.codePointAt(0);
      return code >= 0x3041 && code <= 0x3096 ? String.fromCodePoint(code + 0x60) : char;
    }).join('');

    const coreRows = [
      [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']],
      [['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']],
      [['さ','sa'],['し','shi','si'],['す','su'],['せ','se'],['そ','so']],
      [['た','ta'],['ち','chi','ti'],['つ','tsu','tu'],['て','te'],['と','to']],
      [['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']],
      [['は','ha'],['ひ','hi'],['ふ','fu','hu'],['へ','he'],['ほ','ho']],
      [['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']],
      [['や','ya'],['ゆ','yu'],['よ','yo']],
      [['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']],
      [['わ','wa'],['を','wo','o'],['ん','n','nn']]
    ];
    const voicedRows = [
      [['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']],
      [['ざ','za'],['じ','ji','zi'],['ず','zu'],['ぜ','ze'],['ぞ','zo']],
      [['だ','da'],['ぢ','ji','di','dji'],['づ','zu','du'],['で','de'],['ど','do']],
      [['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']],
      [['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']]
    ];
    const combinations = [
      ['き',['kya','kyu','kyo']],
      ['し',['sha|sya','shu|syu','sho|syo']],
      ['ち',['cha|tya','chu|tyu','cho|tyo']],
      ['に',['nya','nyu','nyo']],
      ['ひ',['hya','hyu','hyo']],
      ['み',['mya','myu','myo']],
      ['り',['rya','ryu','ryo']],
      ['ぎ',['gya','gyu','gyo']],
      ['じ',['ja|jya|zya','ju|jyu|zyu','jo|jyo|zyo']],
      ['ぢ',['dya|dja','dyu|dju','dyo|djo']],
      ['び',['bya','byu','byo']],
      ['ぴ',['pya','pyu','pyo']]
    ];
    const katakanaExtras = [
      ['ファ','fa'],['フィ','fi'],['フェ','fe'],['フォ','fo'],
      ['ウィ','wi'],['ウェ','we'],['ウォ','wo'],
      ['ティ','ti'],['トゥ','tu'],['ディ','di'],['ドゥ','du'],
      ['シェ','she'],['チェ','che'],['ジェ','je'],
      ['ヴ','vu'],['ヴァ','va'],['ヴィ','vi'],['ヴェ','ve'],['ヴォ','vo'],
      ['ツァ','tsa'],['ツィ','tsi'],['ツェ','tse'],['ツォ','tso'],
      ['クァ','kwa'],['グァ','gwa'],['イェ','ye']
    ];

    const byCategory = {
      basic: coreRows.flat(),
      voiced: voicedRows.flat(),
      combo: combinations.flatMap(([stem, forms]) => ['ゃ','ゅ','ょ'].map((ending,i) => [stem + ending, ...forms[i].split('|')])),
      historical: [['ゐ','wi'],['ゑ','we']],
      extra: katakanaExtras
    };
    const labels = {
      basic: ['Basic kana', 'The essential sounds'],
      voiced: ['Voiced sounds', 'Sounds like ga, za, ba, and pa'],
      combo: ['Combinations', 'Sounds like kya, sha, and cho'],
      historical: ['Historical', 'Rarely used in modern Japanese'],
      extra: ['Extended katakana', 'Often used in loanwords']
    };
    const makeEntries = script => Object.entries(byCategory)
      .filter(([category]) => category !== 'extra' || script === 'katakana')
      .flatMap(([category, rows]) => rows.map(([hira, ...answers]) => ({
        kana: script === 'katakana' ? (category === 'extra' ? hira : toKatakana(hira)) : hira,
        answer: answers[0],
        answers,
        category
      })));

// Beginner-friendly kanji sampler. Multiple valid romaji readings are accepted.
// Extend this table to add more kanji: character | readings (comma-separated) | meaning | category.
const kanjiRows = `
一|ichi|one|Numbers
二|ni|two|Numbers
三|san|three|Numbers
四|yon,shi|four|Numbers
五|go|five|Numbers
六|roku|six|Numbers
七|nana,shichi|seven|Numbers
八|hachi|eight|Numbers
九|kyuu,ku|nine|Numbers
十|juu|ten|Numbers
百|hyaku|hundred|Numbers
千|sen|thousand|Numbers
万|man|ten thousand|Numbers
円|en|yen|Numbers
半|han|half|Numbers
人|hito,jin,nin|person|People & learning
男|otoko,dan|man|People & learning
女|onna,jo|woman|People & learning
子|ko,shi|child|People & learning
父|chichi,fuu|father|People & learning
母|haha,bo|mother|People & learning
友|tomo,yuu|friend|People & learning
名|na,mei|name|People & learning
私|watashi,shi|I; me|People & learning
先|saki,sen|before; ahead|People & learning
生|sei,shou,ikiru|life; birth|People & learning
学|gaku,manabu|study|People & learning
校|kou|school|People & learning
本|hon,moto|book; origin|People & learning
語|go,kataru|language; word|People & learning
字|ji|character|People & learning
文|bun,fumi|sentence; writing|People & learning
達|tachi,tatsu|plural suffix; reach|People & learning
家|ie,ka|house; home|People & learning
族|zoku|family; tribe|People & learning
日|hi,nichi,jitsu|sun; day|Time & calendar
月|tsuki,getsu,gatsu|moon; month|Time & calendar
火|hi,ka|fire|Nature
水|mizu,sui|water|Nature
木|ki,moku,boku|tree; wood|Nature
金|kane,kin|gold; money|Nature
土|tsuchi,do|earth; soil|Nature
山|yama,san|mountain|Nature
川|kawa,sen|river|Nature
田|ta,den|rice field|Nature
空|sora,kuu|sky; empty|Nature
雨|ame,u|rain|Nature
花|hana,ka|flower|Nature
草|kusa,sou|grass|Nature
石|ishi,seki|stone|Nature
海|umi,kai|sea|Nature
天|ten,ama|sky; heaven|Nature
気|ki,ke|spirit; air|Nature
今|ima,kon|now|Time & calendar
昨|saku|previous|Time & calendar
明|aka,mei,myou|bright|Time & calendar
年|toshi,nen|year|Time & calendar
時|toki,ji|time; hour|Time & calendar
分|fun,bun,wakaru|minute; part|Time & calendar
間|aida,kan,ma|interval|Time & calendar
午|go|noon|Time & calendar
前|mae,zen|before; front|Time & calendar
後|ato,go,ushiro|after; behind|Time & calendar
朝|asa,chou|morning|Time & calendar
昼|hiru,chuu|daytime; noon|Time & calendar
夜|yoru,ya|night|Time & calendar
週|shuu|week|Time & calendar
曜|you|weekday|Time & calendar
春|haru,shun|spring|Time & calendar
夏|natsu,ka|summer|Time & calendar
秋|aki,shuu|autumn|Time & calendar
冬|fuyu,tou|winter|Time & calendar
上|ue,jou|up; above|Places & directions
下|shita,ka,ge|down; below|Places & directions
中|naka,chuu|inside; middle|Places & directions
外|soto,gai|outside|Places & directions
左|hidari,sa|left|Places & directions
右|migi,u|right|Places & directions
東|higashi,tou|east|Places & directions
西|nishi,sei,sai|west|Places & directions
南|minami,nan|south|Places & directions
北|kita,hoku|north|Places & directions
国|kuni,koku|country|Places & directions
道|michi,dou|road; way|Places & directions
駅|eki|station|Places & directions
店|mise,ten|shop|Places & directions
町|machi,chou|town|Places & directions
大|oo,dai,tai|big|Everyday life
小|chii,shou|small|Everyday life
高|taka,kou|high; tall|Everyday life
安|yasu,an|cheap; peaceful|Everyday life
新|atara,shin|new|Everyday life
古|furu,ko|old|Everyday life
長|naga,chou|long|Everyday life
白|shiro,haku|white|Everyday life
黒|kuro,koku|black|Everyday life
赤|aka,seki|red|Everyday life
青|ao,sei|blue|Everyday life
車|kuruma,sha|vehicle; car|Everyday life
電|den|electricity|Everyday life
食|ta,shoku|eat; food|Everyday life
飲|no,in|drink|Everyday life
見|mi,ken|see|Everyday life
行|i,kou,gyou|go|Everyday life
来|ku,rai|come|Everyday life
帰|kae,ki|return|Everyday life
読|yo,doku|read|Everyday life
書|ka,sho|write|Everyday life
話|hana,wa|speak; story|Everyday life
聞|ki,bun|hear; ask|Everyday life
買|ka,bai|buy|Everyday life
休|yasu,kyuu|rest|Everyday life
入|hai,nyuu,i|enter|Everyday life
出|de,shu,da|exit; leave|Everyday life
手|te,shu|hand|Everyday life
目|me,moku|eye|Everyday life
耳|mimi,ji|ear|Everyday life
口|kuchi,kou|mouth|Everyday life
足|ashi,soku|foot; leg|Everyday life
力|chikara,ryoku,riki|strength|Everyday life
好|su,kou|like|Everyday life
何|nani,nan,ka|what|Everyday life
線|sen|line|Travel: transport
乗|no,jou|ride; board|Travel: transport
降|o,kou,fu|get off; descend|Travel: transport
切|ki,setsu,sai|cut|Travel: transport
改|kai,arata|revise; inspect|Travel: transport
札|fuda,satsu|ticket; card; banknote|Travel: transport
港|minato,kou|port; harbor|Travel: transport
鉄|tetsu|iron; railway|Travel: transport
幹|kan,miki|trunk; main line|Travel: transport
符|fu|ticket; token|Travel: transport
換|ka,kan|exchange; transfer|Travel: transport
片|kata,hen|one side; piece|Travel: transport
往|ou|going|Travel: transport
復|fuku|return; restore|Travel: transport
発|hatsu,hotsu|depart; emit|Travel: transport
着|tsu,chaku,ki|arrive; wear|Travel: transport
便|bin,ben,tayo|flight; convenience|Travel: transport
飛|to,hi|fly|Travel: transport
機|ki,hata|machine; aircraft|Travel: transport
船|fune,sen|ship; boat|Travel: transport
旅|tabi,ryo|trip; travel|Travel: transport
荷|ni,ka|luggage; load|Travel: transport
号|gou|number; issue|Travel: transport
席|seki|seat|Travel: transport
指|yubi,sa,shi|finger; point|Travel: transport
定|sada,tei,jou|fixed; set|Travel: transport
路|ro,ji|road; route|Travel: transport
橋|hashi,kyou|bridge|Travel: transport
通|too,tsuu,kayo|pass through; commute|Travel: transport
送|oku,sou|send|Travel: transport
迎|muka,gei|welcome; pick up|Travel: transport
遅|oso,chi|late; slow|Travel: transport
早|haya,sou|early; fast|Travel: transport
予|yo|beforehand|Travel: transport
約|yaku|promise; approximately|Travel: transport
止|to,shi|stop; halt|Travel: signs & services
禁|kin|prohibition|Travel: signs & services
危|abu,ki|danger|Travel: signs & services
険|ken,kewa|steep; risky|Travel: signs & services
急|iso,kyuu|hurry; urgent|Travel: signs & services
非|hi|not; non-|Travel: signs & services
常|tsune,jou|usual; normal|Travel: signs & services
注|chuu,soso|pour; attention|Travel: signs & services
意|i|mind; intention|Travel: signs & services
押|o,ou|push|Travel: signs & services
引|hi,in|pull|Travel: signs & services
開|a,hira,kai|open|Travel: signs & services
閉|shi,to,hei|shut; closed|Travel: signs & services
使|tsuka,shi|use|Travel: signs & services
用|you,mochi|use; business|Travel: signs & services
煙|kemuri,en|smoke|Travel: signs & services
案|an|plan; guide|Travel: signs & services
内|uchi,nai|inside; within|Travel: signs & services
受|u,ju|receive|Travel: signs & services
付|tsu,fu|attach|Travel: signs & services
係|kakari,kei|person in charge|Travel: signs & services
員|in|member; staff|Travel: signs & services
所|tokoro,sho,jo|place|Travel: signs & services
室|shitsu,muro|room|Travel: signs & services
階|kai|floor; storey|Travel: signs & services
段|dan|step; stairs|Travel: signs & services
地|chi,ji|ground; earth|Travel: signs & services
番|ban|number; turn|Travel: signs & services
交|kou,ma,ka|mix; exchange|Travel: signs & services
警|kei|warn; police|Travel: signs & services
察|satsu|inspect; observe|Travel: signs & services
洗|ara,sen|wash|Travel: signs & services
公|kou,ooyake|public|Travel: signs & services
園|en,sono|park; garden|Travel: signs & services
寺|tera,ji|temple|Travel: signs & services
神|kami,shin,jin|god; spirit|Travel: signs & services
社|yashiro,sha|shrine; company|Travel: signs & services
宿|yado,shuku|lodging|Travel: signs & services
館|kan,yakata|building; hall|Travel: signs & services
部|bu,he|part; section|Travel: signs & services
屋|ya,oku|shop; roof|Travel: signs & services
島|shima,tou|island|Travel: signs & services
都|to,tsu,miyako|capital; metropolis|Travel: signs & services
県|ken|prefecture|Travel: signs & services
市|shi,ichi|city; market|Travel: signs & services
区|ku|ward; district|Travel: signs & services
京|kyou,kei|capital city|Travel: signs & services
近|chika,kin|near|Travel: signs & services
遠|too,en|far|Travel: signs & services
方|kata,hou|direction; way|Travel: signs & services
向|mu,kou|face toward|Travel: signs & services
待|ma,tai|wait|Travel: signs & services
合|a,gou,ai|fit; meet|Travel: signs & services
願|nega,gan|request; wish|Travel: signs & services
丈|jou,take|length; sturdy|Travel: signs & services
夫|otto,fu,fuu|husband; man|Travel: signs & services
英|ei|English; excellent|Travel: signs & services
売|u,bai|sell|Travel: shopping & money
値|ne,atai,chi|price; value|Travel: shopping & money
税|zei|tax|Travel: shopping & money
料|ryou|fee; material|Travel: shopping & money
無|na,mu,bu|nothing; without|Travel: shopping & money
有|a,yuu,u|have; exist|Travel: shopping & money
現|gen,arawa|present; actual|Travel: shopping & money
会|a,kai,e|meet; meeting|Travel: shopping & money
計|kei,haka|measure; total|Travel: shopping & money
免|men,manuga|exemption|Travel: shopping & money
営|ei,itona|operate; commerce|Travel: shopping & money
業|gyou,gou,waza|industry; work|Travel: shopping & money
準|jun|standard; level|Travel: shopping & money
備|bi,sona|prepare; equip|Travel: shopping & money
割|wa,wari,katsu|divide; discount|Travel: shopping & money
払|hara,futsu|pay|Travel: shopping & money
両|ryou|both|Travel: shopping & money
替|ka,tai|exchange; replace|Travel: shopping & money
品|shina,hin|goods; item|Travel: shopping & money
袋|fukuro,tai|bag|Travel: shopping & money
箱|hako|box|Travel: shopping & money
銀|gin|silver|Travel: shopping & money
枚|mai|sheet (counter)|Travel: shopping & money
個|ko|piece (counter)|Travel: shopping & money
肉|niku|meat|Travel: food & health
魚|sakana,uo,gyo|fish|Travel: food & health
米|kome,bei,mai|rice|Travel: food & health
茶|cha,sa|tea|Travel: food & health
酒|sake,shu|alcohol; sake|Travel: food & health
飯|meshi,han|meal; cooked rice|Travel: food & health
菜|na,sai|vegetable; greens|Travel: food & health
野|no,ya|field|Travel: food & health
牛|ushi,gyuu|cow; beef|Travel: food & health
豚|buta,ton|pig; pork|Travel: food & health
鳥|tori,chou|bird|Travel: food & health
卵|tamago,ran|egg|Travel: food & health
麺|men|noodles|Travel: food & health
味|aji,mi|taste; flavor|Travel: food & health
甘|ama,kan|sweet|Travel: food & health
辛|kara,shin|spicy; hot|Travel: food & health
氷|koori,hyou|ice|Travel: food & health
塩|shio,en|salt|Travel: food & health
油|abura,yu|oil|Travel: food & health
皿|sara|plate; dish|Travel: food & health
箸|hashi|chopsticks|Travel: food & health
冷|tsume,hi,rei|cold; chill|Travel: food & health
温|atata,on|warm|Travel: food & health
薬|kusuri,yaku|medicine|Travel: food & health
病|yamai,byou|illness|Travel: food & health
院|in|institution|Travel: food & health
医|i|doctor; healing|Travel: food & health
者|mono,sha|someone; person|Travel: food & health
痛|ita,tsuu|pain|Travel: food & health
熱|atsu,netsu|heat; fever|Travel: food & health
局|kyoku|bureau; office|Travel: food & health
`.trim();
const kanjiEntries = kanjiRows.split('\n').map(line => {
  const [kana, readings, meaning, category] = line.split('|');
  return { kana, answer: readings.split(',')[0], answers: readings.split(','), meaning, category, id: `kanji:${kana}`, kind: 'character', script: 'kanji' };
});
const catalog = {
  hiragana: makeEntries('hiragana').map(item => ({ ...item, id: `hiragana:${item.kana}`, kind: 'character', script: 'hiragana' })),
  katakana: makeEntries('katakana').map(item => ({ ...item, id: `katakana:${item.kana}`, kind: 'character', script: 'katakana' })),
  kanji: kanjiEntries
};
const catalogMap = Object.fromEntries(Object.entries(catalog).map(([script, list]) => [script, new Map(list.map(item => [item.kana, item]))]));
const LABELS_KANJI = {
  'Numbers': ['Numbers', 'Counting and quantities'],
  'People & learning': ['People & learning', 'Everyday people, study, and family'],
  'Nature': ['Nature', 'The world around you'],
  'Time & calendar': ['Time & calendar', 'Days, seasons, and hours'],
  'Places & directions': ['Places & directions', 'Finding your way'],
  'Everyday life': ['Everyday life', 'Common nouns, verbs, and adjectives'],
  'Travel: transport': ['Travel: transport', 'Stations, airports, tickets, and trips'],
  'Travel: signs & services': ['Travel: signs & services', 'Public signs, places, and help'],
  'Travel: shopping & money': ['Travel: shopping & money', 'Prices, payments, and shops'],
  'Travel: food & health': ['Travel: food & health', 'Restaurants, menus, and pharmacies']
};

// Curated offline word bank; Japanese | romaji | accepted English meanings, separated by semicolons.
// Words unlock only when every written Japanese character is covered by the user's selections.
const wordRows = `
あい|ai|love
あお|ao|blue
あか|aka|red
いえ|ie|house;home
いぬ|inu|dog
うえ|ue|above;up;top
うし|ushi|cow
うた|uta|song
うみ|umi|sea;ocean
えき|eki|station
おかし|okashi|snack;sweets;candy
おかね|okane|money
おちゃ|ocha|tea
かお|kao|face
かさ|kasa|umbrella
かぜ|kaze|wind
かみ|kami|paper
かわ|kawa|river
きく|kiku|listen;hear
くつ|kutsu|shoes
くも|kumo|cloud
こえ|koe|voice
ここ|koko|here
さかな|sakana|fish
さくら|sakura|cherry blossom
しお|shio|salt
した|shita|below;under
しま|shima|island
しろ|shiro|white
すし|sushi|sushi
すな|suna|sand
そら|sora|sky
たこ|tako|octopus
たまご|tamago|egg
ちかい|chikai|near;close
つき|tsuki|moon
つくえ|tsukue|desk
て|te|hand
てがみ|tegami|letter
とけい|tokei|clock;watch
とり|tori|bird
なつ|natsu|summer
なまえ|namae|name
にく|niku|meat
ねこ|neko|cat
はこ|hako|box
はな|hana|flower;nose
はる|haru|spring
ひと|hito|person
ひる|hiru|noon;daytime
ふね|fune|boat;ship
ふゆ|fuyu|winter
へや|heya|room
ほし|hoshi|star
ほん|hon|book
まち|machi|town
みず|mizu|water
みせ|mise|shop;store
みち|michi|road;path
むし|mushi|insect;bug
め|me|eye
もも|momo|peach
やま|yama|mountain
ゆき|yuki|snow
ゆめ|yume|dream
よる|yoru|night
りんご|ringo|apple
わたし|watashi|i;me
ありがとう|arigatou|thank you;thanks
おはよう|ohayou|good morning
おやすみ|oyasumi|good night
こんにちは|konnichiwa|hello;good afternoon
さようなら|sayounara|goodbye;bye
ラーメン|raamen|ramen
カメラ|kamera|camera
テレビ|terebi|television;tv
バス|basu|bus
タクシー|takushii|taxi
ホテル|hoteru|hotel
コーヒー|koohii|coffee
パン|pan|bread
ケーキ|keeki|cake
アイス|aisu|ice cream
ロボット|robotto|robot
トマト|tomato|tomato
スープ|suupu|soup
スマホ|sumaho|smartphone;mobile phone;cell phone
ゲーム|geemu|game
アニメ|anime|anime
マンガ|manga|manga;comic
ラジオ|rajio|radio
レストラン|resutoran|restaurant
スーパー|suupaa|supermarket
日本|nihon,nippon|japan
日本語|nihongo|japanese language;japanese
学生|gakusei|student
学校|gakkou|school
先生|sensei|teacher
友達|tomodachi|friend
家族|kazoku|family
今日|kyou|today
明日|ashita,asu|tomorrow
昨日|kinou|yesterday
時間|jikan|time
午前|gozen|morning;am
午後|gogo|afternoon;pm
名前|namae|name
大人|otona|adult
女の子|onnanoko|girl
男の子|otokonoko|boy
お金|okane|money
電車|densha|train
火山|kazan|volcano
山|yama|mountain
川|kawa|river
水|mizu|water
海|umi|sea;ocean
空|sora|sky
花|hana|flower
本|hon|book
車|kuruma|car
家|ie|house;home
私|watashi|i;me
男|otoko|man
女|onna|woman
人|hito|person
月|tsuki|moon
日|hi|sun;day
雨|ame|rain
春|haru|spring
夏|natsu|summer
秋|aki|autumn;fall
冬|fuyu|winter
右|migi|right
左|hidari|left
上|ue|up;above
下|shita|down;below
中|naka|inside;middle
外|soto|outside
駅|eki|station
店|mise|shop;store
`.trim();
// Additional mixed-script vocabulary and short, natural expressions.
// Japanese | accepted romaji readings | English answers | Spanish answers.
// These are still gated by ALL of the written characters the user selects,
// across every tab simultaneously (not just the tab currently visible).
const mixedWordRows = `
このケーキ|kono keeki|this cake|esta torta
そのケーキ|sono keeki|that cake|esa torta
あのバス|ano basu|that bus|ese colectivo
このゲーム|kono geemu|this game|este juego
このアニメ|kono anime|this anime|este anime
わたしのカメラ|watashi no kamera|my camera|mi cámara
わたしのスマホ|watashi no sumaho|my smartphone|mi celular
しろいネコ|shiroi neko|white cat|gato blanco
あおいバス|aoi basu|blue bus|colectivo azul
あたらしいスマホ|atarashii sumaho|new smartphone|celular nuevo
おいしいケーキ|oishii keeki|delicious cake|torta deliciosa
あついコーヒー|atsui koohii|hot coffee|café caliente
ちいさいカメラ|chiisai kamera|small camera|cámara pequeña
パンをたべる|pan o taberu|eat bread|comer pan
ケーキをたべる|keeki o taberu|eat cake|comer torta
ラーメンをたべる|raamen o taberu|eat ramen|comer ramen
コーヒーをのむ|koohii o nomu|drink coffee|beber café
テレビをみる|terebi o miru|watch television;watch tv|mirar televisión;ver televisión
アニメをみる|anime o miru|watch anime|ver anime
マンガをよむ|manga o yomu|read manga|leer manga
ゲームをする|geemu o suru|play games|jugar videojuegos
ホテルにいく|hoteru ni iku|go to the hotel|ir al hotel
レストランにいく|resutoran ni iku|go to a restaurant|ir a un restaurante
スープがすき|suupu ga suki|like soup|me gusta la sopa
パンがすき|pan ga suki|like bread|me gusta el pan
コーヒーがすき|koohii ga suki|like coffee|me gusta el café
おちゃとケーキ|ocha to keeki|tea and cake|té y torta
おちゃとコーヒー|ocha to koohii|tea and coffee|té y café
日本のアニメ|nihon no anime|japanese anime|anime japonés
日本のマンガ|nihon no manga|japanese manga|manga japonés
日本のラーメン|nihon no raamen|japanese ramen|ramen japonés
日本語のゲーム|nihongo no geemu|japanese-language game|videojuego en japonés
日本語のマンガ|nihongo no manga|manga in japanese|manga en japonés
学校のバス|gakkou no basu|school bus|colectivo escolar
新しいスマホ|atarashii sumaho|new smartphone|celular nuevo
大きいカメラ|ookii kamera|big camera|cámara grande
古いテレビ|furui terebi|old television;old tv|televisión vieja
私のカメラ|watashi no kamera|my camera|mi cámara
私のスマホ|watashi no sumaho|my smartphone|mi celular
日本語の先生|nihongo no sensei|japanese language teacher|profesor de japonés
日本語の本|nihongo no hon|japanese-language book|libro en japonés
パンを買う|pan o kau|buy bread|comprar pan
ケーキを買う|keeki o kau|buy cake|comprar torta
スーパーで買う|suupaa de kau|buy at a supermarket|comprar en un supermercado
日本語を話す|nihongo o hanasu|speak japanese|hablar japonés
日本語を学ぶ|nihongo o manabu|study japanese;learn japanese|estudiar japonés;aprender japonés
学校に行く|gakkou ni iku|go to school|ir a la escuela
学校の先生|gakkou no sensei|school teacher|maestro de escuela
本を読む|hon o yomu|read a book|leer un libro
名前を書く|namae o kaku|write a name|escribir un nombre
水を飲む|mizu o nomu|drink water|beber agua
花を見る|hana o miru|look at flowers|mirar flores
電車にのる|densha ni noru|ride the train;take the train|viajar en tren;tomar el tren
今日の天気|kyou no tenki|today's weather|el clima de hoy
明日の朝|ashita no asa|tomorrow morning|mañana a la mañana
雨の日|ame no hi|rainy day|día de lluvia
私の家|watashi no ie|my house|mi casa
私は学生|watashi wa gakusei|i am a student|soy estudiante
私は先生|watashi wa sensei|i am a teacher|soy profesor
友達と話す|tomodachi to hanasu|talk with a friend|hablar con un amigo
山に行く|yama ni iku|go to the mountains|ir a las montañas
海に行く|umi ni iku|go to the sea|ir al mar
今日は休み|kyou wa yasumi|today is a day off|hoy es día libre
お金がない|okane ga nai|have no money;no money|no tengo dinero;sin dinero
空を見る|sora o miru|look at the sky|mirar el cielo
店に入る|mise ni hairu|enter a shop|entrar a una tienda
家に帰る|ie ni kaeru|go home;return home|volver a casa
好きなアニメ|suki na anime|favorite anime;anime i like|anime favorito;anime que me gusta
コーヒー店|koohii ten|coffee shop|cafetería
ラーメン店|raamen ten|ramen restaurant;ramen shop|restaurante de ramen
カメラ店|kamera ten|camera store|tienda de cámaras
私はパンを食べる|watashi wa pan o taberu|i eat bread|yo como pan
私はコーヒーを飲む|watashi wa koohii o nomu|i drink coffee|yo bebo café
私はアニメが好き|watashi wa anime ga suki|i like anime|me gusta el anime
私はコーヒーが好き|watashi wa koohii ga suki|i like coffee|me gusta el café
私の好きなゲーム|watashi no suki na geemu|my favorite game|mi videojuego favorito
日本のアニメを見る|nihon no anime o miru|watch japanese anime|ver anime japonés
友達とゲームをする|tomodachi to geemu o suru|play games with a friend|jugar videojuegos con un amigo
今日はパンを食べる|kyou wa pan o taberu|eat bread today|comer pan hoy
この人は先生|kono hito wa sensei|this person is a teacher|esta persona es profesora
`.trim();
const travelWordRows = `
地下鉄|chikatetsu|subway;metro|metro;subte
新幹線|shinkansen|bullet train;shinkansen|tren bala;shinkansen
空港|kuukou|airport|aeropuerto
切符|kippu|ticket|boleto;billete
改札口|kaisatsuguchi|ticket gate|acceso a los andenes;molinete
入口|iriguchi|entrance|entrada
出口|deguchi|exit|salida
非常口|hijouguchi|emergency exit|salida de emergencia
乗り換え|norikae|transfer;change trains|transbordo;combinación
片道|katamichi|one way;one-way|ida;solo ida
往復|oufuku|round trip|ida y vuelta
いくらですか|ikura desu ka|how much is it;how much does it cost|cuánto cuesta;cuánto es
無料|muryou|free;free of charge|gratis
有料|yuuryou|paid;fee required|de pago;pago
現金|genkin|cash|efectivo
会計|kaikei|bill;check;payment|cuenta;pago
免税|menzei|tax free;duty free|libre de impuestos
営業中|eigyouchuu|open;open for business|abierto
準備中|junbichuu|in preparation;temporarily closed|en preparación;cerrado temporalmente
定休日|teikyuubi|regular closing day;regular holiday|día habitual de cierre;día de cierre
お手洗い|otearai|restroom;toilet|baño
禁煙|kinen|no smoking|prohibido fumar
病院|byouin|hospital|hospital
薬局|yakkyoku|pharmacy|farmacia
交番|kouban|police box|puesto policial;puesto de policía
お願いします|onegai shimasu|please|por favor
どこですか|doko desu ka|where is it|dónde está
これをください|kore o kudasai,kore wo kudasai|this please;I would like this|quiero esto por favor;esto por favor
大丈夫です|daijoubu desu|it is okay;I am fine|está bien;estoy bien
英語|eigo|english;english language|inglés;idioma inglés
`.trim();
// More everyday katakana vocabulary: travel, food, clothing, devices, and more.
// Each entry has its own Spanish meaning; all spellings remain selectable/offline.
const extraKatakanaRows = `
アパート|apaato|apartment|departamento
エアコン|eakon|air conditioner|aire acondicionado
エレベーター|erebeetaa|elevator|ascensor
エスカレーター|esukareetaa|escalator|escalera mecánica
オフィス|ofisu|office|oficina
コンビニ|konbini|convenience store|tienda de conveniencia
デパート|depaato|department store|tienda departamental
ベッド|beddo|bed|cama
ソファ|sofa|sofa;couch|sofá
テーブル|teeburu|table|mesa
チェア|chea|chair|silla
ドア|doa|door|puerta
カーテン|kaaten|curtain|cortina
カーペット|kaapetto|carpet|alfombra
ライト|raito|light|luz
ランプ|ranpu|lamp|lámpara
スイッチ|suicchi|switch|interruptor
リモコン|rimokon|remote control|control remoto
シャワー|shawaa|shower|ducha
トイレ|toire|toilet;restroom|baño
バスタブ|basutabu|bathtub|bañera
タオル|taoru|towel|toalla
シャンプー|shanpuu|shampoo|champú
ドライヤー|doraiyaa|hair dryer|secador de pelo
ブラシ|burashi|brush|cepillo
スリッパ|surippa|slippers|pantuflas
パジャマ|pajama|pajamas|pijama
セーター|seetaa|sweater|suéter
シャツ|shatsu|shirt|camisa
ティーシャツ|tiishatsu|t-shirt|remera
ジーンズ|jiinzu|jeans|jeans
ジャケット|jaketto|jacket|campera
コート|kooto|coat|abrigo
スカート|sukaato|skirt|falda
ドレス|doresu|dress|vestido
ネクタイ|nekutai|tie;necktie|corbata
ベルト|beruto|belt|cinturón
サンダル|sandaru|sandals|sandalias
ブーツ|buutsu|boots|botas
スニーカー|suniikaa|sneakers|zapatillas
バッグ|baggu|bag|bolso
リュック|ryukku|backpack|mochila
ポケット|poketto|pocket|bolsillo
ボタン|botan|button|botón
ファッション|fasshon|fashion|moda
ジュース|juusu|juice|jugo
ミルク|miruku|milk|leche
チーズ|chiizu|cheese|queso
バター|bataa|butter|manteca
ヨーグルト|yooguruto|yogurt;yoghurt|yogur
サラダ|sarada|salad|ensalada
サンドイッチ|sandoicchi|sandwich|sándwich
ハンバーガー|hanbaagaa|hamburger;burger|hamburguesa
ホットドッグ|hottodoggu|hot dog|pancho
ピザ|piza|pizza|pizza
パスタ|pasuta|pasta|pasta
ステーキ|suteeki|steak|bife
カレー|karee|curry|curry
ポテト|poteto|potato|papa
フライドポテト|furaido poteto|french fries;fries|papas fritas
チョコレート|chokoreeto|chocolate|chocolate
クッキー|kukkii|cookie;biscuit|galletita
ドーナツ|doonatsu|donut;doughnut|dona
プリン|purin|custard pudding;pudding|flan
ゼリー|zerii|jelly;gelatin|gelatina
バナナ|banana|banana|banana
オレンジ|orenji|orange|naranja
レモン|remon|lemon|limón
メロン|meron|melon|melón
パイナップル|painappuru|pineapple|ananá
ストロベリー|sutoroberii|strawberry|frutilla
コーラ|koora|cola|gaseosa cola
ワイン|wain|wine|vino
ビール|biiru|beer|cerveza
カフェ|kafe|cafe;coffee shop|cafetería
メニュー|menyuu|menu|menú
フォーク|fooku|fork|tenedor
ナイフ|naifu|knife|cuchillo
スプーン|supuun|spoon|cuchara
グラス|gurasu|drinking glass|vaso
コップ|koppu|cup;glass|vaso
プレート|pureeto|plate|plato
ボウル|bouru|bowl|bol
ストロー|sutoroo|straw|sorbete
ペットボトル|pettobotoru|plastic bottle|botella de plástico
テイクアウト|teikuauto|takeout;takeaway|para llevar
チケット|chiketto|ticket|entrada
パスポート|pasupooto|passport|pasaporte
スーツケース|suutsukeesu|suitcase|valija
マップ|mappu|map|mapa
ガイド|gaido|guide|guía
ガイドブック|gaidobukku|guidebook|guía de viaje
ツアー|tsuaa|tour|excursión
ビザ|biza|visa|visa
プラットフォーム|purattofoomu|platform|plataforma
バイク|baiku|motorcycle;motorbike|moto
トラック|torakku|truck|camión
ヘリコプター|herikoputaa|helicopter|helicóptero
ボート|booto|boat|bote
フェリー|ferii|ferry|ferry
モノレール|monoreeru|monorail|monorriel
スタジアム|sutajiamu|stadium|estadio
プール|puuru|swimming pool;pool|pileta
スポーツ|supootsu|sports|deportes
サッカー|sakkaa|soccer;football|fútbol
テニス|tenisu|tennis|tenis
バスケット|basuketto|basketball|básquet
バレーボール|bareebooru|volleyball|vóley
ゴルフ|gorufu|golf|golf
スキー|sukii|skiing|esquí
スノーボード|sunooboodo|snowboarding|snowboard
ランニング|ranningu|running|correr
ジョギング|jogingu|jogging|trote
ダンス|dansu|dance|baile
ギター|gitaa|guitar|guitarra
ピアノ|piano|piano|piano
ドラム|doramu|drums|batería
バイオリン|baiorin|violin|violín
コンサート|konsaato|concert|concierto
ライブ|raibu|live concert;live show|recital
ミュージック|myuujikku|music|música
ポップ|poppu|pop music|música pop
ロック|rokku|rock music|música rock
ジャズ|jazu|jazz|jazz
パーティー|paatii|party|fiesta
プレゼント|purezento|present;gift|regalo
イベント|ibento|event|evento
フェス|fesu|festival|festival
コンピューター|konpyuutaa|computer|computadora
パソコン|pasokon|computer;pc|computadora
ノートパソコン|nootopasokon|laptop|notebook
キーボード|kiiboodo|keyboard|teclado
マウス|mausu|computer mouse;mouse|mouse
モニター|monitaa|monitor|monitor
スクリーン|sukuriin|screen|pantalla
プリンター|purintaa|printer|impresora
メール|meeru|email|correo electrónico
インターネット|intaanetto|internet|internet
ウェブサイト|webusaito|website|sitio web
ブラウザ|burauza|browser|navegador
アプリ|apuri|app;application|aplicación
データ|deeta|data|datos
ファイル|fairu|file|archivo
フォルダー|forudaa|folder|carpeta
パスワード|pasuwaado|password|contraseña
アカウント|akaunto|account|cuenta
ログイン|roguin|login|inicio de sesión
ダウンロード|daunroodo|download|descarga
アップロード|appuroodo|upload|subida
オンライン|onrain|online|en línea
オフライン|ofurain|offline|sin conexión
ビデオ|bideo|video|video
コントローラー|kontorooraa|controller|control
ヘッドホン|heddohon|headphones|auriculares
イヤホン|iyahon|earbuds;earphones|auriculares
マイク|maiku|microphone|micrófono
スピーカー|supiikaa|speaker|parlante
バッテリー|batterii|battery|batería
ケーブル|keeburu|cable|cable
カレンダー|karendaa|calendar|calendario
ペン|pen|pen|lapicera
ノート|nooto|notebook|cuaderno
ボールペン|boorupen|ballpoint pen|birome
テスト|tesuto|test;exam|examen
クラス|kurasu|class|clase
レッスン|ressun|lesson|lección
アルバイト|arubaito|part-time job|trabajo a tiempo parcial
プロジェクト|purojekuto|project|proyecto
ミーティング|miitingu|meeting|reunión
リスト|risuto|list|lista
メモ|memo|memo;note|nota
ニュース|nyuusu|news|noticias
メッセージ|messeeji|message|mensaje
プレイヤー|pureiyaa|player|jugador
レベル|reberu|level|nivel
キャラクター|kyarakutaa|character|personaje
アイテム|aitemu|item|objeto
モンスター|monsutaa|monster|monstruo
ドラゴン|doragon|dragon|dragón
クエスト|kuesuto|quest|misión
ダンジョン|danjon|dungeon|mazmorra
カード|kaado|card|carta
パズル|pazuru|puzzle|rompecabezas
ボーナス|boonasu|bonus|bono
`.trim();
// Additional hiragana-only vocabulary, including beginner hiragana spellings of
// words often written with kanji in everyday Japanese.
// Japanese | romaji (comma-separated alternatives) | English | Spanish.
const extraHiraganaRows = `
あかちゃん|akachan|baby|bebé
あに|ani|older brother|hermano mayor
あね|ane|older sister|hermana mayor
おとうさん|otousan|father;dad|papá;padre
おかあさん|okaasan|mother;mom|mamá;madre
おにいさん|oniisan|older brother|hermano mayor
おねえさん|oneesan|older sister|hermana mayor
おじいさん|ojiisan|grandfather|abuelo
おばあさん|obaasan|grandmother|abuela
おじさん|ojisan|uncle|tío
おばさん|obasan|aunt|tía
こども|kodomo|child;children|niño;niña
むすこ|musuko|son|hijo
むすめ|musume|daughter|hija
おとこ|otoko|man|hombre
おんな|onna|woman|mujer
ともだち|tomodachi|friend|amigo;amiga
みんな|minna|everyone;everybody|todos;todas
だれ|dare|who|quién
ぼく|boku|I;me|yo
あなた|anata|you|vos;tú
かれ|kare|he;him|él
かのじょ|kanojo|she;her|ella
うま|uma|horse|caballo
ぶた|buta|pig|cerdo
ひつじ|hitsuji|sheep|oveja
やぎ|yagi|goat|cabra
さる|saru|monkey|mono
くま|kuma|bear|oso
きつね|kitsune|fox|zorro
たぬき|tanuki|raccoon dog|tanuki
しか|shika|deer|ciervo
うさぎ|usagi|rabbit|conejo
ねずみ|nezumi|mouse;rat|ratón;rata
とら|tora|tiger|tigre
へび|hebi|snake|serpiente
かえる|kaeru|frog|rana
かめ|kame|turtle|tortuga
くじら|kujira|whale|ballena
いるか|iruka|dolphin|delfín
えび|ebi|shrimp;prawn|camarón;langostino
かに|kani|crab|cangrejo
いか|ika|squid|calamar
くらげ|kurage|jellyfish|medusa
あり|ari|ant|hormiga
はち|hachi|bee|abeja
ちょう|chou|butterfly|mariposa
とんぼ|tonbo|dragonfly|libélula
せみ|semi|cicada|cigarra
かぶとむし|kabutomushi|rhinoceros beetle|escarabajo rinoceronte
ほたる|hotaru|firefly|luciérnaga
ごはん|gohan|cooked rice;meal|arroz cocido;comida
おにぎり|onigiri|rice ball|bola de arroz
おべんとう|obentou|boxed lunch;bento|vianda;bento
みそ|miso|miso|miso
みそしる|misoshiru|miso soup|sopa de miso
とうふ|toufu|tofu|tofu
うどん|udon|udon noodles|fideos udon
そば|soba|buckwheat noodles;soba|fideos soba
すきやき|sukiyaki|sukiyaki|sukiyaki
てんぷら|tenpura|tempura|tempura
さしみ|sashimi|sashimi|sashimi
さとう|satou|sugar|azúcar
しょうゆ|shouyu|soy sauce|salsa de soja
こしょう|koshou|pepper|pimienta
ぎゅうにゅう|gyuunyuu|milk|leche
みかん|mikan|mandarin orange;tangerine|mandarina
いちご|ichigo|strawberry|frutilla;fresa
ぶどう|budou|grapes|uvas
なし|nashi|pear|pera
かき|kaki|persimmon|caqui
すいか|suika|watermelon|sandía
やさい|yasai|vegetables|verduras
くだもの|kudamono|fruit|fruta
にんじん|ninjin|carrot|zanahoria
だいこん|daikon|daikon radish|rábano daikon
きゅうり|kyuuri|cucumber|pepino
たまねぎ|tamanegi|onion|cebolla
なす|nasu|eggplant|berenjena
じゃがいも|jagaimo|potato|papa;patata
きのこ|kinoko|mushroom|hongo;champiñón
もち|mochi|mochi;rice cake|mochi;pastel de arroz
あめ|ame|candy;sweet|caramelo;golosina
たべもの|tabemono|food|comida
のみもの|nomimono|drink;beverage|bebida
たいよう|taiyou|sun|sol
ひかり|hikari|light|luz
かげ|kage|shadow|sombra
かみなり|kaminari|thunder|trueno
いなずま|inazuma|lightning|relámpago
ゆきだるま|yukidaruma|snowman|muñeco de nieve
こおり|koori|ice|hielo
きり|kiri|fog;mist|niebla
にじ|niji|rainbow|arcoíris
たいふう|taifuu|typhoon|tifón
じしん|jishin|earthquake|terremoto
もり|mori|forest|bosque
はやし|hayashi|grove;woods|arboleda;bosquecillo
いけ|ike|pond|estanque
みずうみ|mizuumi|lake|lago
たき|taki|waterfall|cascada
たに|tani|valley|valle
すなはま|sunahama|sandy beach|playa de arena
うみべ|umibe|seaside;seashore|costa;orilla del mar
さばく|sabaku|desert|desierto
くさ|kusa|grass|pasto;hierba
はっぱ|happa|leaf|hoja
えだ|eda|branch|rama
たね|tane|seed|semilla
つぼみ|tsubomi|flower bud|capullo floral
ばら|bara|rose|rosa
ひまわり|himawari|sunflower|girasol
さくらんぼ|sakuranbo|cherry|cereza
どんぐり|donguri|acorn|bellota
まど|mado|window|ventana
とびら|tobira|door|puerta
かぎ|kagi|key;lock|llave;cerradura
かべ|kabe|wall|pared
やね|yane|roof|techo
ゆか|yuka|floor|suelo;piso
たたみ|tatami|tatami mat|tatami
ふとん|futon|futon;bedding|futón;colchón japonés
まくら|makura|pillow|almohada
もうふ|moufu|blanket|manta;frazada
いす|isu|chair|silla
かがみ|kagami|mirror|espejo
でんき|denki|electricity;electric light|electricidad;luz eléctrica
せんたく|sentaku|laundry;washing clothes|lavado de ropa
せっけん|sekken|soap|jabón
ほうき|houki|broom|escoba
ぞうきん|zoukin|cleaning cloth;rag|trapo de limpieza
さら|sara|plate;dish|plato
はし|hashi|chopsticks;bridge|palillos;puente
ちゃわん|chawan|rice bowl|cuenco para arroz
なべ|nabe|pot;cooking pot|olla
やかん|yakan|kettle|pava;hervidor
ふく|fuku|clothes|ropa
ぼうし|boushi|hat;cap|sombrero;gorra
くつした|kutsushita|socks|medias;calcetines
かばん|kaban|bag|bolso;mochila
さいふ|saifu|wallet|billetera
えんぴつ|enpitsu|pencil|lápiz
けしごむ|keshigomu|eraser|goma de borrar
ほんだな|hondana|bookshelf|biblioteca;estantería
きょう|kyou|today|hoy
あした|ashita|tomorrow|mañana
きのう|kinou|yesterday|ayer
あさ|asa|morning|mañana
ゆうがた|yuugata|evening;late afternoon|atardecer;última hora de la tarde
よなか|yonaka|midnight;middle of the night|medianoche
まいにち|mainichi|every day|todos los días
まいあさ|maiasa|every morning|todas las mañanas
まいばん|maiban|every night|todas las noches
こんや|konya|tonight|esta noche
いま|ima|now|ahora
さっき|sakki|a moment ago;just now|hace un momento
あと|ato|later;after|después;más tarde
まえ|mae|before;in front|antes;delante
ひだり|hidari|left|izquierda
みぎ|migi|right|derecha
まっすぐ|massugu|straight ahead|derecho;recto
となり|tonari|next to;beside|al lado
ちかく|chikaku|nearby;vicinity|cerca;alrededores
とおく|tooku|far away|lejos
こうえん|kouen|park|parque
がっこう|gakkou|school|escuela
びょういん|byouin|hospital|hospital
としょかん|toshokan|library|biblioteca
ゆうびんきょく|yuubinkyoku|post office|correo;oficina de correos
ぎんこう|ginkou|bank|banco
きっさてん|kissaten|coffee shop;cafe|cafetería
りょかん|ryokan|Japanese inn|posada japonesa;ryokan
おてら|otera|Buddhist temple|templo budista
じんじゃ|jinja|Shinto shrine|santuario sintoísta
いりぐち|iriguchi|entrance|entrada
でぐち|deguchi|exit|salida
かいだん|kaidan|stairs|escaleras
こうさてん|kousaten|intersection|intersección;cruce
くうこう|kuukou|airport|aeropuerto
ちかてつ|chikatetsu|subway;metro|subte;metro
でんしゃ|densha|train|tren
たべる|taberu|eat|comer
のむ|nomu|drink|beber;tomar
みる|miru|see;watch|ver;mirar
よむ|yomu|read|leer
かく|kaku|write;draw|escribir;dibujar
はなす|hanasu|speak;talk|hablar
いう|iu|say|decir
いく|iku|go|ir
くる|kuru|come|venir
ねる|neru|sleep;go to bed|dormir;acostarse
おきる|okiru|wake up;get up|despertarse;levantarse
はたらく|hataraku|work|trabajar
あそぶ|asobu|play;have fun|jugar;divertirse
あるく|aruku|walk|caminar
はしる|hashiru|run|correr
およぐ|oyogu|swim|nadar
うたう|utau|sing|cantar
おどる|odoru|dance|bailar
わらう|warau|laugh;smile|reír;sonreír
なく|naku|cry|llorar
まつ|matsu|wait|esperar
つかう|tsukau|use|usar
つくる|tsukuru|make;create|hacer;crear
あける|akeru|open|abrir
しめる|shimeru|close|cerrar
はいる|hairu|enter;go in|entrar
でる|deru|go out;leave|salir
あらう|arau|wash|lavar
そうじする|souji suru,soujisuru|clean|limpiar
べんきょうする|benkyou suru,benkyousuru|study|estudiar
やすむ|yasumu|rest;take a break|descansar
すわる|suwaru|sit|sentarse
たつ|tatsu|stand up|pararse;levantarse
しる|shiru|know|saber;conocer
かんがえる|kangaeru|think;consider|pensar;considerar
おぼえる|oboeru|memorize;remember|memorizar;recordar
わすれる|wasureru|forget|olvidar
さがす|sagasu|search for;look for|buscar
みつける|mitsukeru|find;discover|encontrar;descubrir
なくす|nakusu|lose;misplace|perder;extraviar
もつ|motsu|hold;carry|sostener;llevar
かう|kau|buy|comprar
うる|uru|sell|vender
はらう|harau|pay|pagar
まがる|magaru|turn|doblar;girar
とまる|tomaru|stop|parar;detenerse
のる|noru|ride;get on|subir;viajar en
おりる|oriru|get off;descend|bajarse;descender
つける|tsukeru|turn on;attach|encender;colocar
けす|kesu|turn off;erase|apagar;borrar
おおきい|ookii|big;large|grande
ちいさい|chiisai|small;little|pequeño;chico
あたらしい|atarashii|new|nuevo
ふるい|furui|old|viejo;antiguo
たかい|takai|tall;expensive|alto;caro
やすい|yasui|cheap;inexpensive|barato;económico
はやい|hayai|fast;early|rápido;temprano
おそい|osoi|slow;late|lento;tarde
あつい|atsui|hot;warm weather|caluroso;hace calor
さむい|samui|cold weather|frío;hace frío
つめたい|tsumetai|cold to touch|frío al tacto
あたたかい|atatakai|warm|cálido;tibio
すずしい|suzushii|cool weather|fresco
あかるい|akarui|bright;cheerful|luminoso;alegre
くらい|kurai|dark;gloomy|oscuro;sombrío
おもしろい|omoshiroi|interesting;funny|interesante;gracioso
つまらない|tsumaranai|boring|aburrido
むずかしい|muzukashii|difficult;hard|difícil
やさしい|yasashii|kind;easy|amable;fácil
かわいい|kawaii|cute;adorable|tierno;lindo
かっこいい|kakkoii|cool;stylish|genial;con estilo
おいしい|oishii|delicious;tasty|rico;delicioso
まずい|mazui|bad tasting;unappetizing|feo de sabor;desagradable
あまい|amai|sweet|dulce
からい|karai|spicy;hot|picante
にがい|nigai|bitter|amargo
すっぱい|suppai|sour|ácido;agrio
しょっぱい|shoppai|salty|salado
たのしい|tanoshii|fun;enjoyable|divertido
かなしい|kanashii|sad|triste
うれしい|ureshii|happy;glad|feliz;contento
こわい|kowai|scary;frightening|aterrador;da miedo
ねむい|nemui|sleepy|con sueño
いそがしい|isogashii|busy|ocupado
ひま|hima|free time;not busy|tiempo libre;desocupado
げんき|genki|energetic;well|con energía;bien de salud
しずか|shizuka|quiet|silencioso;tranquilo
にぎやか|nigiyaka|lively;bustling|animado;bullicioso
きれい|kirei|beautiful;clean|hermoso;limpio
きたない|kitanai|dirty|sucio
つよい|tsuyoi|strong|fuerte
よわい|yowai|weak|débil
おもい|omoi|heavy|pesado
かるい|karui|light;not heavy|liviano;ligero
ながい|nagai|long|largo
みじかい|mijikai|short;brief|corto;breve
ひろい|hiroi|wide;spacious|amplio;espacioso
せまい|semai|narrow;cramped|estrecho;angosto
すみません|sumimasen|excuse me;sorry|disculpá;perdón
ごめんなさい|gomennasai|sorry;I am sorry|perdón;lo siento
おねがいします|onegaishimasu|please|por favor
はい|hai|yes|sí
いいえ|iie|no|no
どうも|doumo|thanks;thank you|gracias
どうぞ|douzo|please;go ahead|por favor;adelante
いただきます|itadakimasu|said before eating|expresión antes de comer
ごちそうさま|gochisousama|thanks for the meal|gracias por la comida
おかえり|okaeri|welcome home|bienvenido a casa
ただいま|tadaima|I am home|ya llegué;estoy en casa
いってきます|ittekimasu|I am leaving;see you later|ya me voy;hasta luego
いってらっしゃい|itterasshai|take care;see you|que te vaya bien;nos vemos
はじめまして|hajimemashite|nice to meet you|mucho gusto
おつかれさま|otsukaresama|good work;thanks for your hard work|buen trabajo;gracias por tu esfuerzo
わかりました|wakarimashita|understood;I understand|entendido;entendí
わかりません|wakarimasen|I do not understand|no entiendo
だいじょうぶ|daijoubu|okay;all right|está bien;no pasa nada
もちろん|mochiron|of course|por supuesto
たすけて|tasukete|help me|ayudame
ちょっと|chotto|a little;a moment|un poco;un momento
もういちど|mou ichido,mouichido|one more time;again|una vez más;de nuevo
ゆっくり|yukkuri|slowly;take your time|despacio;con calma
いくら|ikura|how much|cuánto cuesta
どこ|doko|where|dónde
いつ|itsu|when|cuándo
なに|nani|what|qué
どうして|doushite|why|por qué
どうやって|dou yatte,douyatte|how;in what way|cómo;de qué manera
これ|kore|this|esto
それ|sore|that|eso
あれ|are|that over there|aquello
こちら|kochira|this way;here|por aquí;aquí
どちら|dochira|which way;which one|por dónde;cuál
ひらがな|hiragana|hiragana|hiragana
かたかな|katakana|katakana|katakana
かんじ|kanji|kanji;Chinese character|kanji;carácter chino
もじ|moji|character;letter|carácter;letra
ことば|kotoba|word;language|palabra;idioma
いみ|imi|meaning|significado
れんしゅう|renshuu|practice;training|práctica;entrenamiento
べんきょう|benkyou|study|estudio
しつもん|shitsumon|question|pregunta
こたえ|kotae|answer|respuesta
はつおん|hatsuon|pronunciation|pronunciación
あいさつ|aisatsu|greeting|saludo
じしょ|jisho|dictionary|diccionario
きょうかしょ|kyoukasho|textbook|libro de texto
きょうしつ|kyoushitsu|classroom|aula
せいと|seito|pupil;student|alumno;estudiante
だいがく|daigaku|university|universidad
しゅくだい|shukudai|homework|tarea;deberes
しけん|shiken|exam;test|examen;prueba
ただしい|tadashii|correct;right|correcto
まちがい|machigai|mistake;error|error;equivocación
`.trim();
const extraHiraganaWords = extraHiraganaRows.split('\n').map((line, i) => {
  const [kana, readings, meanings, meaningsEs] = line.split('|');
  return { id: `word:hiragana:${i}`, kana, answer: meanings.split(';')[0],
    meanings: meanings.split(';'), meaningsEs: meaningsEs.split(';'), readings: readings.split(','), kind: 'word' };
});
const extraKatakanaWords = extraKatakanaRows.split('\n').map((line, i) => {
  const [kana, readings, meanings, meaningsEs] = line.split('|');
  return { id: `word:katakana:${i}`, kana, answer: meanings.split(';')[0],
    meanings: meanings.split(';'), meaningsEs: meaningsEs.split(';'), readings: readings.split(','), kind: 'word' };
});
const words = [
  ...extraHiraganaWords,
  ...extraKatakanaWords,
  ...wordRows.split('\n').map((line, i) => {
    const [kana, readings, meanings] = line.split('|');
    return { id: `word:${i}`, kana, answer: meanings.split(';')[0], meanings: meanings.split(';'), readings: readings.split(','), kind: 'word' };
  }),
  ...mixedWordRows.split('\n').map((line, i) => {
    const [kana, readings, meanings, meaningsEs] = line.split('|');
    return { id: `word:mixed:${i}`, kana, answer: meanings.split(';')[0],
      meanings: meanings.split(';'), meaningsEs: meaningsEs.split(';'), readings: readings.split(','), kind: 'word' };
  }),
  ...travelWordRows.split('\n').map((line, i) => {
    const [kana, readings, meanings, meaningsEs] = line.split('|');
    return { id: `word:travel:${i}`, kana, answer: meanings.split(';')[0],
      meanings: meanings.split(';'), meaningsEs: meaningsEs.split(';'), readings: readings.split(','), kind: 'word', travel: true };
  })
];
const TRAVEL_KANJI_CATEGORIES = new Set(['Travel: transport','Travel: signs & services','Travel: shopping & money','Travel: food & health']);
const TRAVEL_CORE_KANJI = ['駅','新','大','電','車','空','入','出','口','東','西','南','北','左','右','上','下','道','円','金','高','安','買','店','食','飲','水','男','女','日','本','語','中','休','手'];
const TRAVEL_EXISTING_WORDS = new Set(['駅','電車','コンビニ','すみません','わかりません','日本語']);
const travelKanji = () => catalog.kanji.filter(item => TRAVEL_KANJI_CATEGORIES.has(item.category) || TRAVEL_CORE_KANJI.includes(item.kana)).map(item => item.kana);
const travelWords = () => words.filter(word => word.travel || TRAVEL_EXISTING_WORDS.has(word.kana));

const KANJI_COMPOUNDS = {
  '日本語': {parts:[['日','ni'],['本','hon'],['語','go']]},
  '日本': {parts:[['日','ni'],['本','hon']]},
  '学生': {parts:[['学','gaku'],['生','sei']]},
  '学校': {parts:[['学','gak (gaku)'],['校','kou']],note:'smallTsu'},
  '先生': {parts:[['先','sen'],['生','sei']]},
  '友達': {parts:[['友','tomo'],['達','dachi']],note:'rendaku'},
  '家族': {parts:[['家','ka'],['族','zoku']]},
  '今日': {parts:[['今日','kyou']],note:'irregular'},
  '明日': {parts:[['明日','ashita']],note:'irregular'},
  '昨日': {parts:[['昨日','kinou']],note:'irregular'},
  '大人': {parts:[['大人','otona']],note:'irregular'},
  '時間': {parts:[['時','ji'],['間','kan']]},
  '午前': {parts:[['午','go'],['前','zen']]},
  '午後': {parts:[['午','go'],['後','go']]},
  '名前': {parts:[['名','na'],['前','mae']]},
  '電車': {parts:[['電','den'],['車','sha']]},
  '火山': {parts:[['火','ka'],['山','zan']],note:'rendaku'},
  '天気': {parts:[['天','ten'],['気','ki']]},
  '新しい': {parts:[['新','atara']]},
  '大きい': {parts:[['大','oo']]},
  '古い': {parts:[['古','furu']]},
  '買う': {parts:[['買','ka']]},
  '話す': {parts:[['話','hana']]},
  '学ぶ': {parts:[['学','mana']]},
  '行く': {parts:[['行','i']]},
  '読む': {parts:[['読','yo']]},
  '書く': {parts:[['書','ka']]},
  '飲む': {parts:[['飲','no']]},
  '見る': {parts:[['見','mi']]},
  '休み': {parts:[['休','yasu']]},
  '入る': {parts:[['入','hai']]},
  '帰る': {parts:[['帰','kae']]},
  '食べる': {parts:[['食','ta']]},
  '好き': {parts:[['好','su']]},
  '地下鉄': {parts:[['地','chi'],['下','ka'],['鉄','tetsu']]},
  '新幹線': {parts:[['新','shin'],['幹','kan'],['線','sen']]},
  '空港': {parts:[['空','kuu'],['港','kou']]},
  '切符': {parts:[['切','kip'],['符','pu']]},
  '改札口': {parts:[['改','kai'],['札','satsu'],['口','guchi']],note:'rendaku'},
  '入口': {parts:[['入','iri'],['口','guchi']],note:'rendaku'},
  '出口': {parts:[['出','de'],['口','guchi']],note:'rendaku'},
  '非常口': {parts:[['非','hi'],['常','jou'],['口','guchi']],note:'rendaku'},
  '乗り換え': {parts:[['乗','no'],['換','ka']]},
  '片道': {parts:[['片','kata'],['道','michi']]},
  '往復': {parts:[['往','ou'],['復','fuku']]},
  '無料': {parts:[['無','mu'],['料','ryou']]},
  '有料': {parts:[['有','yuu'],['料','ryou']]},
  '現金': {parts:[['現','gen'],['金','kin']]},
  '会計': {parts:[['会','kai'],['計','kei']]},
  '免税': {parts:[['免','men'],['税','zei']]},
  '営業中': {parts:[['営','ei'],['業','gyou'],['中','chuu']]},
  '準備中': {parts:[['準','jun'],['備','bi'],['中','chuu']]},
  '定休日': {parts:[['定','tei'],['休','kyuu'],['日','bi']],note:'rendaku'},
  'お手洗い': {parts:[['手','te'],['洗','ara']]},
  '禁煙': {parts:[['禁','kin'],['煙','en']]},
  '病院': {parts:[['病','byou'],['院','in']]},
  '薬局': {parts:[['薬','yak'],['局','kyoku']]},
  '交番': {parts:[['交','kou'],['番','ban']]},
  'お願いします': {parts:[['願','nega']]},
  '大丈夫です': {parts:[['大','dai'],['丈','jou'],['夫','bu']],note:'rendaku'},
  '英語': {parts:[['英','ei'],['語','go']]}
};
const KANJI_CONTEXT = {店:'mise',私:'watashi',山:'yama',川:'kawa',水:'mizu',海:'umi',空:'sora',花:'hana',本:'hon',車:'kuruma',家:'ie',男:'otoko',女:'onna',人:'hito',月:'tsuki',日:'hi',雨:'ame',春:'haru',夏:'natsu',秋:'aki',冬:'fuyu',右:'migi',左:'hidari',上:'ue',下:'shita',中:'naka',外:'soto',駅:'eki',朝:'asa',天:'ten',気:'ki',金:'kane',子:'ko'};
const KANJI_COMPOUND_KEYS = Object.keys(KANJI_COMPOUNDS).sort((a,b)=>b.length-a.length);
function breakdownFor(word) {
  if (!scriptsInWord(word).has('kanji')) return null;
  const segments=[];
  const notes=new Set();
  for(let i=0;i<word.kana.length;) {
    const compound=KANJI_COMPOUND_KEYS.find(key=>word.kana.startsWith(key,i));
    if(compound){
      const data=KANJI_COMPOUNDS[compound];
      segments.push(...data.parts.map(([glyph,reading])=>({glyph,reading,special:data.note==='irregular'})));
      if(data.note)notes.add(data.note);
      i+=compound.length;
      continue;
    }
    const glyph=word.kana[i];
    if(catalogMap.kanji.has(glyph)) {
      const reading=glyph==='店' && /[ァ-ヶー]店/.test(word.kana.slice(0,i+1)) ? 'ten' : (KANJI_CONTEXT[glyph]||catalogMap.kanji.get(glyph).answer);
      segments.push({glyph,reading,special:false});
    }
    i++;
  }
  return {segments,notes:[...notes]};
}
function renderKanjiBreakdown(word) {
  const breakdown=breakdownFor(word);
  if(!breakdown?.segments.length)return null;
  const es=state.language==='es';
  const wrap=document.createElement('section');
  wrap.className='kanji-breakdown';
  const title=document.createElement('div');
  title.className='kanji-breakdown-title';
  title.textContent=es?'Desglose de kanji':'Kanji breakdown';
  wrap.append(title);
  const list=document.createElement('div');
  list.className='kanji-breakdown-list';
  for(const part of breakdown.segments){
    const entry=part.glyph.length===1?catalogMap.kanji.get(part.glyph):null;
    const tile=document.createElement('div');
    tile.className='kanji-breakdown-part';
    const glyph=document.createElement('span');
    glyph.className='kanji-breakdown-glyph';
    glyph.lang='ja';
    glyph.textContent=part.glyph;
    const details=document.createElement('span');
    details.className='kanji-breakdown-detail';
    const reading=document.createElement('strong');
    reading.textContent=part.reading;
    details.append(reading);
    const gloss=document.createElement('small');
    gloss.textContent=entry ? itemMeaning(entry).split(';')[0] : wordMeanings(word)[0];
    details.append(gloss);
    const base=entry?.answer;
    if(part.special){
      const hint=document.createElement('small');
      hint.textContent=es?'Lectura especial de la palabra completa':'Special whole-word reading';
      details.append(hint);
    }else if(base && normalized(base)!==normalized(part.reading)){
      const hint=document.createElement('small');
      hint.textContent=(es?'En caracteres: ':'Character drill: ')+base;
      details.append(hint);
    }
    tile.append(glyph,details);
    list.append(tile);
  }
  wrap.append(list);
  const noteMessages={
    irregular:es?'Algunas palabras tienen una lectura propia: no se pueden separar con precisión kanji por kanji.':'Some words have a special reading that cannot be split reliably by kanji.',
    rendaku:es?'El sonido inicial puede cambiar al combinar kanji (rendaku).':'The initial consonant can change in a compound (rendaku).',
    smallTsu:es?'En 学校, gaku + kou se convierte en gakkou, con una consonante doble.':'In 学校, gaku + kou becomes gakkou, with a doubled consonant.'
  };
  for(const id of breakdown.notes){
    const note=document.createElement('p');
    note.className='kanji-breakdown-note';
    note.textContent=noteMessages[id];
    wrap.append(note);
  }
  return wrap;
}
// First visit: use the browser's main language (Spanish or English fallback).
// An explicit language choice is saved and always takes precedence.
function detectBrowserLanguage() {
  const preferred = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  return /^es(?:-|$)/i.test(preferred) ? 'es' : 'en';
}
// Interface translations live alongside the English source strings.
const ES_STATIC = {
  'WORD CHALLENGE':'DESAFÍO DE PALABRAS',
  'Practice words unlocked by your current character selection.':'Practicá las palabras disponibles con los caracteres que seleccionaste.',
  'Made for curious minds · Works offline':'Para mentes curiosas · Funciona sin conexión',
  '⌁ kana-training-facility / study-room':'⌁ kana-training-facility / sala-de-estudio',
  'your little Japanese study space':'tu rinconcito para estudiar japonés',
  'In a regular font':'Con una fuente normal', 'Check ↵':'Comprobar ↵', "I don't know":'No sé',
  'Finish lesson & view results':'Terminar y ver resultados',
  'Select all':'Seleccionar todo', 'Clear all':'Borrar todo','Random 10':'10 al azar',
  'Close':'Cerrar', 'Hide clock':'Ocultar reloj','Show clock':'Mostrar reloj',
  'One tiny study session at a time.':'Una sesión cortita a la vez.',
  'LOCAL SETTINGS · OFFLINE READY':'AJUSTES LOCALES · SIN CONEXIÓN',
  'Theme:':'Tema:', '● ready':'● listo', 'CHOOSE A THEME':'ELEGÍ UN TEMA',
  'Lavender':'Lavanda', 'Mint':'Menta', 'Peach':'Durazno', 'Sky':'Cielo',
  'Burgundy':'Bordó', 'Midnight':'Medianoche', 'Trans Pride':'Orgullo trans', 'Bi Pride':'Orgullo bi',
  'Nonbinary Pride':'Orgullo no binario', 'Lesbian Pride':'Orgullo lésbico', 'Language':'Idioma',
  'Word Challenge':'Desafío de palabras',
  'Tap a character to select it. With a mouse, drag across tiles to select or deselect several.':'Tocá un carácter para marcarlo. Con el mouse, arrastrá sobre varios para marcarlos o desmarcarlos.',
  'Select all':'Seleccionar todo', 'Clear all':'Borrar todo', 'Random 10':'10 al azar',
  'characters on this tab':'caracteres en esta pestaña',
  'YOUR SELECTION':'TU SELECCIÓN', 'YOUR LITTLE STUDY TIMER':'TU TEMPORIZADOR',
  'Focus time':'Tiempo de estudio', 'No limit':'Sin límite', 'Timer':'Temporizador',
  'Guess limit':'Límite de respuestas', 'Number of guesses':'Cantidad de respuestas',
  'Please enter between 1 and 10,000 guesses.':'Ingresá un número entre 1 y 10.000 respuestas.', 'Guess limit configuration':'Configuración del límite de respuestas',
  'Hours':'Horas', 'Minutes':'Minutos', 'Please choose between 00:01 and 99:59.':'Elegí un tiempo entre 00:01 y 99:59.',
  'Countdowns end your lesson at zero. Pause anytime.':'Al llegar a cero, la lección termina. Podés pausar cuando quieras.',
  'Choose how many answers to practice. Wrong answers and “I don’t know” count too.':'Elegí cuántas respuestas querés practicar. Los errores y «No sé» también cuentan.',
  'Rapid Fire':'Ráfaga', 'A little challenge for quick thinking!':'¡Un desafío para pensar rápido!',
  'Seconds per answer':'Segundos por respuesta', 'If time runs out, it counts as a mistake and the next question appears.':'Si se acaba el tiempo, cuenta como error y aparece la próxima pregunta.',
  'Choose between 1 and 300 seconds.':'Elegí entre 1 y 300 segundos.',
  'sec':'seg', 'Rapid Fire countdown':'Cuenta regresiva de Ráfaga', 'Time left for this answer':'Tiempo restante para esta respuesta',
  'Learn my selection →':'Aprender mi selección →',
  '3 guided passes showing the answer, followed by 3 memory-test passes.':'3 vueltas guiadas con las respuestas y 3 vueltas para practicar de memoria.',
  'Infinite character practice →':'Práctica infinita de caracteres →',
  'One Pass · Daily review →':'Una pasada · Repaso diario →',
  'Each selected character from all three tabs appears once, then your results.':'Cada carácter marcado de las tres pestañas aparece una sola vez. Después ves los resultados.',
  'Shuffled questions until you decide to finish.':'Preguntas mezcladas hasta que decidas terminar.',
  '← Finish lesson':'← Terminar lección', 'Pause':'Pausar',
  'Answered':'Respondidas', 'Correct':'Correctas', 'Accuracy':'Precisión',
  'In a regular font':'Con una fuente normal', 'Your answer in romaji':'Tu respuesta en romaji',
  'Check ↵':'Comprobar ↵', "I don't know":'No sé',
  'Finish lesson & view results':'Terminar y ver resultados',
  "Here's how you did.":'Así te fue.',
  'Your trickiest items':'Los que más te costaron',
  'Ranked by mistakes and “I don\'t know” answers.':'Ordenados por errores y respuestas «No sé».',
  'Back to selection':'Volver a la selección', 'Try again →':'Volver a intentar →',
  'Practice my toughest items →':'Practicar los que más me costaron →',
  'Made for curious minds · No tracking · Works offline':'Para mentes curiosas · Sin seguimiento · Funciona sin conexión',
  'VOCABULARY PRACTICE':'PRÁCTICA DE VOCABULARIO',
  'words unlocked':'palabras disponibles',
  'What would you like to guess?':'¿Qué querés adivinar?',
  'English meaning':'Significado en inglés', 'Romaji reading':'Lectura en romaji',
  'Only vocabulary using your selected characters will appear. Your current timer setting also applies.':'Solo aparecen palabras que usan tus caracteres seleccionados. Se aplica el temporizador actual.',
  'Cancel':'Cancelar', 'Start word practice →':'Empezar con palabras →',
  'A LITTLE EXTRA PRACTICE':'UN POCO MÁS DE PRÁCTICA',
  'Review your toughest items':'Repasá lo que más te costó',
  "Uncheck anything you don't want to practice right now. Your regular selections won't change.":'Desmarcá lo que no quieras practicar ahora. Tu selección habitual no cambia.',
  'Select all':'Seleccionar todo', 'Clear':'Borrar', 'Start review →':'Empezar repaso →',
  'Guided learning':'Aprendizaje guiado', 'Say the reading out loud.':'Decí la lectura en voz alta.',
  'Enter to check / continue · Esc to finish':'Enter para comprobar / continuar · Esc para terminar',
  'Search character, reading, or meaning…':'Buscar carácter, lectura o significado…',
  'Decorative browser bar':'Barra de navegador decorativa',
  'Timer':'Temporizador',
  'Cancel':'Cancelar',
  'Choose your hiragana':'Elegí tus hiragana',
  'Your answer in romaji':'Tu respuesta en romaji',
  'Read the character and its sound out loud.':'Leé el carácter y pronunciá su sonido en voz alta.',
  'Filter characters':'Filtrar caracteres',
  'Change color theme':'Cambiar tema de color',
  'Color theme':'Tema de color',
  'Writing system':'Sistema de escritura',
  'Choose study material':'Elegir qué estudiar',
  'Session options':'Opciones de sesión',
  'Study session':'Sesión de estudio',
  'Session results':'Resultados de la sesión',
  'Close Word Challenge':'Cerrar desafío de palabras',
  'Close review dialog':'Cerrar ventana de repaso',
  'Timer duration':'Duración del temporizador',
  'Timer mode':'Modo del temporizador',
  'Lesson progress':'Progreso de la lección',
  'Kana Training Facility, go to selection':'Kana Training Facility, ir a selección',
  'Replace the current selection with up to 10 random visible characters':'Reemplazar la selección por hasta 10 caracteres visibles al azar',
};
const UI_EN = {

  dailyHelp:'One shuffled pass through {count} selected characters across all three tabs.', dailyTitle:'One Pass', dailyProgress:'One Pass · {item} of {total}', dailyFinished:'Daily review complete!', dailySummaryHelp:'One attempt per selected character, across Hiragana, Katakana and Kanji.', dailySummaryProgress:'Reviewed {done} of {total} selected characters{timing}.',
  selectedDesc:'{count} selected · ready to study.', emptySelection:'Pick at least one character to begin.',
  wordReady:'Ready to practice {count} {word} from your selections across all three tabs.',
  wordLocked:'No words unlocked yet. Select characters from any tab to unlock words, including mixed-script words.',
  choose:'Choose your {script}', chooseVisible:'Select visible', clearVisible:'Clear visible',
  noneFound:'No characters match this search.', groupSelect:'Select', groupClear:'Clear', selected:'selected', notSelected:'not selected',
  timerGuess:'✧ Little steps, big progress!', toastBadGuesses:'Please enter a number of guesses between 1 and 10,000.',
  rapidFireIndicatorTitle:'Rapid Fire',rapidFireTimeout:'Time’s up! This counts as a mistake.',rapidFireWaiting:'Time stopped. Press Next when ready.',rapidFirePaused:'Take your time — paused.',rapidFireBonus:'{count} timed out',toastBadRapidFire:'Choose a Rapid Fire limit between 1 and 300 seconds.',
  guessProgress:'{done} / {total} guesses', guessReached:'Guess goal reached!',
  summaryGuessGoal:'Finished {attempts} of {goal} guesses{timing}.',
  timerNone:'✧ Infinite Practice shows an optional study clock.', timerUp:'✧ Every little minute counts.', timerReady:'✧ You’ve got this!',
  toastSelect:'{count} randomly chosen characters selected.', toastEmpty:'Please select at least one eligible item first.',
  toastBadTimer:'Please enter a valid timer duration.', toastBadTimerBefore:'Please enter a valid timer duration before starting.',
  themeAria:'Change color theme, current {name}',
  quizItems:'{label} · {count} {item}{mode}', words:'Vocabulary', learnSuffix:' · Learn', reviewSuffix:' · Review',
  learnPass:'{stage} · Pass {pass} of 3 · Item {item} of {total}', round:'Round {round} · Item {item} of {total}',
  guided:'Guided learning', memory:'Memory practice', headGuided:'Look closely and learn this character',
  headWordsMeaning:'What does this word mean in English?', headWordsReading:'How do you read this word?',
  headCharacter:'How do you read this character?', hintGuided:'Enter to continue · Esc to finish', hintQuiz:'Enter to check / continue · Esc to finish',
  progressGuided:'Stage 1/2 · Guided learning', progressMemory:'Stage 2/2 · Memory practice',
  passCount:'Pass {pass} of 6', guideCaption:'Reading / meaning',
  guideTip1:'Read the character and its sound out loud.',guideTip2:'Try to recall the sound before looking below.',guideTip3:'Say the reading from memory, then double-check it.',
  guideNext:'Got it, next →', guideMemory:'Start memory practice →',
  answerWordsMeaning:'Your answer in English', answerRomaji:'Your answer in romaji',
  answerWordsExample:'e.g. cat, mountain, hello…', answerRomajiWordExample:'e.g. neko, yama…',answerRomajiExample:'e.g. ka, shi, tsu…',
  seeResults:'View results →',next:'Next →',alsoAccepted:' Also accepted: {answers}.',
  correctFeedback:'Correct! {kana} = {answer}{extra}.{alt}',wrongFeedback:'The answer was {answer} ({kana}){extra}.{alt}',
  pause:'Pause', resume:'Resume', timeUp:'Time is up!',lessonComplete:'Lesson complete!',sessionFinished:'Session finished',
  summaryLearn:'Only your memory-test answers count toward accuracy; the three guided passes are for learning.',
  summaryOther:'These results include answers from the session you just finished.',
  timing:' · Time: {time} elapsed',completed:'Completed',reached:'Reached',
  summaryLearning:'{progress} pass {round} of 6{timing}.',summaryReview:'Focused review of {count} item(s){timing}.',summaryDuration:'Session duration{timing}.',
  attemptsCorrect:'{attempts} {attemptLabel} · {correct} correct',errors:'{count} {label}',
  showingSome:'Showing 10 of {count} missed items. All are available in the review dialog.',
  flawless:'Amazing! You had no mistakes this time.',emptySummary:'No answers yet. Try a round to discover what needs practice.',
  repeatLesson:'Repeat lesson →',repeatPractice:'Practice again →',reviewLine:'{errors} {errorLabel} · {attempts} attempts',
  selectedCount:'{count} selected',clockHide:'Hide clock',clockShow:'Show clock',wordSingular:'word',wordPlural:'words',
  itemSingular:'item',itemPlural:'items',attemptSingular:'attempt',attemptPlural:'attempts',mistakeSingular:'mistake',mistakePlural:'mistakes',
};
const UI_ES = {
  dailyHelp:'Una vuelta mezclada por {count} caracteres marcados en las tres pestañas.', dailyTitle:'Una pasada', dailyProgress:'Una pasada · {item} de {total}', dailyFinished:'¡Repaso diario completado!', dailySummaryHelp:'Un intento por cada carácter marcado, de Hiragana, Katakana y Kanji.', dailySummaryProgress:'Repasaste {done} de {total} caracteres seleccionados{timing}.',

  selectedDesc:'{count} seleccionados · listos para estudiar.', emptySelection:'Elegí al menos un carácter para empezar.',
  wordReady:'Tenés {count} {word} disponibles, usando lo seleccionado en las tres pestañas.',
  wordLocked:'Todavía no hay palabras disponibles. Seleccioná caracteres de cualquier pestaña para desbloquear palabras, incluso combinadas.',
  choose:'Elegí tus caracteres de {script}', chooseVisible:'Seleccionar visibles', clearVisible:'Borrar visibles',
  noneFound:'No hay caracteres que coincidan con la búsqueda.', groupSelect:'Seleccionar', groupClear:'Borrar', selected:'seleccionado', notSelected:'sin seleccionar',
  timerGuess:'✧ ¡De a poquito, llegás lejos!', toastBadGuesses:'Ingresá una cantidad de respuestas entre 1 y 10.000.',
  rapidFireIndicatorTitle:'Ráfaga',rapidFireTimeout:'¡Se acabó el tiempo! Cuenta como error.',rapidFireWaiting:'Tiempo detenido. Tocá Siguiente cuando quieras continuar.',rapidFirePaused:'Pausa activada.',rapidFireBonus:'{count} sin responder a tiempo',toastBadRapidFire:'Elegí un límite de Ráfaga entre 1 y 300 segundos.',
  guessProgress:'{done} / {total} respuestas', guessReached:'¡Objetivo de respuestas cumplido!',
  summaryGuessGoal:'Completaste {attempts} de {goal} respuestas{timing}.',
  timerNone:'✧ En práctica infinita aparece un reloj opcional.', timerUp:'✧ Cada minutito cuenta.', timerReady:'✧ ¡Vos podés!',
  toastSelect:'Seleccionaste {count} caracteres al azar.',toastEmpty:'Primero seleccioná al menos un elemento.',
  toastBadTimer:'Ingresá un tiempo válido para la cuenta regresiva.',toastBadTimerBefore:'Ingresá un tiempo válido antes de empezar.',
  themeAria:'Cambiar tema de color, actual: {name}',
  quizItems:'{label} · {count} {item}{mode}', words:'Vocabulario',learnSuffix:' · Aprender',reviewSuffix:' · Repaso',
  learnPass:'{stage} · Vuelta {pass} de 3 · Elemento {item} de {total}',round:'Vuelta {round} · Elemento {item} de {total}',
  guided:'Aprendizaje guiado',memory:'Práctica de memoria',headGuided:'Observá y aprendé este carácter',
  headWordsMeaning:'¿Qué significa esta palabra en español?',headWordsReading:'¿Cómo se lee esta palabra?',
  headCharacter:'¿Cómo se lee este carácter?',hintGuided:'Enter para continuar · Esc para terminar',hintQuiz:'Enter para comprobar / continuar · Esc para terminar',
  progressGuided:'Etapa 1/2 · Aprendizaje guiado',progressMemory:'Etapa 2/2 · Práctica de memoria',
  passCount:'Vuelta {pass} de 6',guideCaption:'Lectura / significado',
  guideTip1:'Leé el carácter y pronunciá su sonido en voz alta.',guideTip2:'Intentá recordar el sonido antes de mirar la respuesta.',guideTip3:'Decí la lectura de memoria y después comprobala.',
  guideNext:'Entendido, siguiente →',guideMemory:'Empezar práctica de memoria →',
  answerWordsMeaning:'Tu respuesta en español',answerRomaji:'Tu respuesta en romaji',
  answerWordsExample:'Ej.: gato, montaña, hola…',answerRomajiWordExample:'Ej.: neko, yama…',answerRomajiExample:'Ej.: ka, shi, tsu…',
  seeResults:'Ver resultados →',next:'Siguiente →',alsoAccepted:' También se acepta: {answers}.',
  correctFeedback:'¡Correcto! {kana} = {answer}{extra}.{alt}',wrongFeedback:'La respuesta era {answer} ({kana}){extra}.{alt}',
  pause:'Pausar',resume:'Reanudar',timeUp:'¡Se terminó el tiempo!',lessonComplete:'¡Lección completada!',sessionFinished:'Sesión terminada',
  summaryLearn:'Solo cuentan las respuestas de memoria para la precisión; las tres primeras vueltas son guiadas.',
  summaryOther:'Estos resultados corresponden a la sesión que acabás de terminar.',
  timing:' · Tiempo transcurrido: {time}',completed:'Completaste',reached:'Llegaste a',
  summaryLearning:'{progress} la vuelta {round} de 6{timing}.',summaryReview:'Repaso de {count} elementos{timing}.',summaryDuration:'Duración de la sesión{timing}.',
  attemptsCorrect:'{attempts} {attemptLabel} · {correct} correctas',errors:'{count} {label}',
  showingSome:'Se muestran 10 de {count} elementos con errores. Podés repasarlos todos en la ventana de repaso.',
  flawless:'¡Genial! No tuviste errores esta vez.',emptySummary:'Todavía no respondiste. Probá una vuelta para descubrir qué necesitás practicar.',
  repeatLesson:'Repetir lección →',repeatPractice:'Practicar otra vez →',reviewLine:'{errors} {errorLabel} · {attempts} intentos',
  selectedCount:'{count} seleccionados',clockHide:'Ocultar reloj',clockShow:'Mostrar reloj',wordSingular:'palabra',wordPlural:'palabras',
  itemSingular:'elemento',itemPlural:'elementos',attemptSingular:'intento',attemptPlural:'intentos',mistakeSingular:'error',mistakePlural:'errores',
};
function t(key, args={}) {
  const pattern = (state.language === 'es' ? UI_ES[key] : UI_EN[key]) ?? UI_EN[key] ?? key;
  return String(pattern).replace(/\{([a-zA-Z]+)\}/g, (_, name) => String(args[name] ?? ''));
}
const glossTable = `
I|yo
above|arriba
adult|adulto
after|después
afternoon|tarde
ahead|adelante
air|aire
am|a. m.
anime|anime
apple|manzana
ask|preguntar
autumn|otoño
before|antes
behind|atrás
below|abajo
big|grande
bird|pájaro
birth|nacimiento
black|negro
blue|azul
boat|bote
book|libro
box|caja
boy|chico
bread|pan
bright|brillante
bug|bicho
bus|colectivo
buy|comprar
bye|chau
cake|torta
camera|cámara
candy|caramelo
car|auto
cat|gato
cell phone|celular
character|carácter
cheap|barato
cherry blossom|flor de cerezo
child|niño
clock|reloj
close|cerca
cloud|nube
coffee|café
come|venir
comic|historieta
country|país
cow|vaca
day|día
daytime|día
desk|escritorio
dog|perro
down|abajo
dream|sueño
drink|beber
ear|oreja
earth|tierra
east|este
eat|comer
egg|huevo
eight|ocho
electricity|electricidad
empty|vacío
enter|entrar
exit|salir
eye|ojo
face|cara
fall|otoño
family|familia
father|padre
fire|fuego
fish|pescado
five|cinco
flower|flor
food|comida
foot|pie
four|cuatro
friend|amigo
front|frente
game|juego
girl|chica
go|ir
gold|oro
good afternoon|buenas tardes
good morning|buen día
good night|buenas noches
goodbye|adiós
grass|pasto
half|mitad
hand|mano
hear|oír
heaven|cielo
hello|hola
here|acá
high|alto
home|hogar
hotel|hotel
hour|hora
house|casa
hundred|cien
i|yo
ice cream|helado
insect|insecto
inside|adentro
interval|intervalo
island|isla
japan|Japón
japanese|japonés
japanese language|idioma japonés
language|idioma
leave|irse
left|izquierda
leg|pierna
letter|carta
life|vida
like|gustar
listen|escuchar
long|largo
love|amor
man|hombre
manga|manga
me|mí
meat|carne
middle|medio
minute|minuto
mobile phone|celular
money|dinero
month|mes
moon|luna
morning|mañana
mother|madre
mountain|montaña
mouth|boca
name|nombre
near|cerca
new|nuevo
night|noche
nine|nueve
noon|mediodía
north|norte
nose|nariz
now|ahora
ocean|océano
octopus|pulpo
old|viejo
one|uno
origin|origen
outside|afuera
paper|papel
part|parte
path|camino
peaceful|tranquilo
peach|durazno
person|persona
plural suffix|sufijo plural
pm|p. m.
previous|anterior
radio|radio
rain|lluvia
ramen|ramen
reach|alcanzar
read|leer
red|rojo
rest|descansar
restaurant|restaurante
return|volver
rice field|campo de arroz
right|derecha
river|río
road|camino
robot|robot
room|habitación
salt|sal
sand|arena
school|escuela
sea|mar
see|ver
sentence|oración
seven|siete
ship|barco
shoes|zapatos
shop|tienda
six|seis
sky|cielo
small|pequeño
smartphone|celular
snack|merienda
snow|nieve
soil|suelo
song|canción
soup|sopa
south|sur
speak|hablar
spirit|espíritu
spring|primavera
star|estrella
station|estación
stone|piedra
store|negocio
story|historia
strength|fuerza
student|estudiante
study|estudiar
summer|verano
sun|sol
supermarket|supermercado
sushi|sushi
sweets|dulces
tall|alto
taxi|taxi
tea|té
teacher|profesor
television|televisión
ten|diez
ten thousand|diez mil
thank you|gracias
thanks|gracias
thousand|mil
three|tres
time|tiempo
today|hoy
tomato|tomate
tomorrow|mañana
top|parte superior
town|pueblo
train|tren
tree|árbol
tribe|tribu
tv|televisión
two|dos
umbrella|paraguas
under|debajo
up|arriba
vehicle|vehículo
voice|voz
volcano|volcán
watch|reloj
water|agua
way|camino
week|semana
weekday|día de la semana
west|oeste
what|qué
white|blanco
wind|viento
winter|invierno
woman|mujer
wood|madera
word|palabra
write|escribir
writing|escritura
year|año
yen|yen
yesterday|ayer
line|línea
ride|subir
board|abordar
get off|bajar
descend|descender
cut|cortar
revise|modificar
inspect|revisar
ticket|boleto
card|tarjeta
banknote|billete
port|puerto
harbor|muelle
iron|hierro
railway|ferrocarril
trunk|tronco
main line|línea principal
token|ficha
exchange|intercambiar
transfer|transbordar
one side|un lado
piece|trozo
going|ida
restore|restaurar
depart|partir
emit|emitir
arrive|llegar
wear|vestir
flight|vuelo
convenience|conveniencia
fly|volar
machine|máquina
aircraft|avión
trip|viaje
travel|viajar
luggage|equipaje
load|carga
number|número
issue|edición
seat|asiento
finger|dedo
point|señalar
fixed|fijo
set|establecido
route|recorrido
bridge|puente
pass through|pasar
commute|ir y venir
send|enviar
welcome|recibir
pick up|ir a buscar
late|tarde
slow|lento
early|temprano
fast|rápido
beforehand|de antemano
promise|promesa
approximately|aproximadamente
stop|detenerse
halt|parar
prohibition|prohibición
danger|peligro
steep|empinado
risky|riesgoso
hurry|apurarse
urgent|urgente
not|no
non-|sin
usual|habitual
normal|normal
pour|verter
attention|atención
mind|mente
intention|intención
push|empujar
pull|tirar
open|abrir
shut|cerrar
closed|cerrado
use|usar
business|asunto
smoke|humo
plan|plan
guide|guía
within|interior
receive|recibir
attach|adjuntar
person in charge|encargado
member|miembro
staff|personal
place|sitio
floor|piso
storey|planta
step|escalón
stairs|escaleras
ground|suelo
turn|turno
mix|mezclar
warn|advertir
police|policía
observe|observar
wash|lavar
public|público
park|parque
garden|jardín
temple|templo
god|dios
shrine|santuario
company|empresa
lodging|alojamiento
building|edificio
hall|salón
section|sección
roof|techo
capital|capital
metropolis|metrópolis
prefecture|prefectura
city|ciudad
market|mercado
ward|barrio
district|distrito
capital city|ciudad capital
far|lejos
direction|dirección
face toward|orientarse hacia
wait|esperar
fit|encajar
meet|reunirse
request|pedido
wish|deseo
length|longitud
sturdy|resistente
husband|esposo
English|inglés
excellent|excelente
sell|vender
price|precio
value|valor
tax|impuesto
fee|tarifa
material|material
nothing|nada
without|sin costo
have|tener
exist|existir
present|presente
actual|real
meeting|reunión
measure|medir
total|total
exemption|exención
operate|operar
commerce|comercio
industry|industria
work|trabajo
standard|estándar
level|nivel
prepare|preparar
equip|equipar
divide|dividir
discount|descuento
pay|pagar
both|ambos
replace|reemplazar
goods|mercadería
item|artículo
bag|bolsa
silver|plata
sheet (counter)|hoja (contador)
piece (counter)|unidad (contador)
rice|arroz
alcohol|alcohol
sake|sake
meal|comida
cooked rice|arroz cocido
vegetable|verdura
greens|hojas verdes
field|campo
beef|carne vacuna
pig|cerdo
pork|carne de cerdo
noodles|fideos
taste|gusto
flavor|sabor
sweet|dulce
spicy|picante
hot|picoso
ice|hielo
oil|aceite
plate|plato
dish|fuente
chopsticks|palillos
cold|frío
chill|enfriar
warm|cálido
medicine|medicamento
illness|enfermedad
institution|institución
doctor|médico
healing|curación
someone|alguien
pain|dolor
heat|calor
fever|fiebre
bureau|oficina pública
office|despacho
`.trim();
const ES_GLOSS = Object.fromEntries(glossTable.split('\n').map(s => s.split('|')));
const toSpanish = english => english.split(';').map(term => ES_GLOSS[term.trim()] || term.trim()).join('; ');
const itemMeaning = item => !item.meaning ? '' : (state.language === 'es' ? toSpanish(item.meaning) : item.meaning);
const wordMeanings = item => state.language === 'es' ? (item.meaningsEs || item.meanings.map(term => ES_GLOSS[term] || term)) : item.meanings;
const localCategory = {basic:['Kana básicos','Los sonidos esenciales'],voiced:['Sonidos sonoros','Sonidos como ga, za, ba y pa'],
  combo:['Combinaciones','Sonidos como kya, sha y cho'],historical:['Históricos','Poco usados en japonés moderno'],
  extra:['Katakana extendido','Frecuentes en palabras extranjeras']};
const localKanjiCategory = {
  'Numbers':['Números','Cantidades y números'],
  'People & learning':['Personas y aprendizaje','Familia, estudio y personas'],
  'Nature':['Naturaleza','El mundo que te rodea'],
  'Time & calendar':['Tiempo y calendario','Días, estaciones y horas'],
  'Places & directions':['Lugares y direcciones','Para orientarte'],
  'Everyday life':['Vida cotidiana','Sustantivos, verbos y adjetivos frecuentes'],
  'Travel: transport':['Viaje: transporte','Estaciones, aeropuertos, boletos y trayectos'],
  'Travel: signs & services':['Viaje: carteles y servicios','Carteles públicos, lugares y ayuda'],
  'Travel: shopping & money':['Viaje: compras y dinero','Precios, pagos y tiendas'],
  'Travel: food & health':['Viaje: comida y salud','Restaurantes, menús y farmacias']
};
const STATIC_SELECTOR = [
  '#brandSubtitle','#themeCaption','#browserReady','.theme-menu-label','.palette-name','#languageCaption',
  '#wordsLaunchText','#wordChallengeHelp','.browser-url','#dragHint','#randomTen','#selectedUnit','.side-label','.timer-card-title',
  '#rapidFireTitle','#rapidFireSubtitle','#rapidFireSecondsLabel','#rapidFireSecondsUnit','#rapidFireHelp','#rapidFireError',
  '#printedLabel','#checkButton','#skipButton','#guidedCaption','#finishLessonButton',
  '#timerSetting option','.time-caption','#customTimerError','#guessLimitError','#countdownHelp','#learnButton','#learnHelp','#startButton','#practiceHelp','#onePassButton','#onePassHelp',
  '.stat-answered','.stat-correct','.stat-accuracy','#finishLessonButton','#summaryTitle','#hardestHeading','#hardestHelp',
  '#backToSelection','#reviewMistakesButton','#footerText','#wordsDialog .eyebrow','#wordsDialogTitle','#wordsUnlockedUnit',
  '#wordsDialog .small-label','#wordAnswerMode option','#wordsDialogHelp','#cancelWordsDialog','#wordsButton',
  '#reviewDialog .eyebrow','#reviewTitle','#reviewDialogHelp','#reviewSelectAll','#reviewClearAll','#cancelReview','#beginReview'
].join(',');
const STATIC_ATTRIBUTES = [
  ['#search','placeholder'], ['#search','aria-label'], ['#themeMenu','aria-label'],
  ['.tabs','aria-label'], ['#setupScreen','aria-label'], ['#sidePanel','aria-label'], ['.side-panel','aria-label'],
  ['#quizScreen','aria-label'], ['#summaryScreen','aria-label'], ['#homeLink','aria-label'],
  ['#randomTen','title'],['#closeWordsDialog','aria-label'],['#closeReview','aria-label'],
  ['#customTimerFields','aria-label'], ['#guessLimitFields','aria-label'], ['#timerSetting','aria-label'],['#progressTrack','aria-label'],
  ['#timerDisplay','aria-label'], ['#rapidFireIndicator','aria-label'], ['#rapidFireProgress','aria-label'], ['.retro-browser','aria-label']
];
const originalText = new WeakMap();
const originalAttrs = new WeakMap();
function translateStatic() {
  document.querySelectorAll(STATIC_SELECTOR).forEach(el => {
    if (!originalText.has(el)) originalText.set(el, el.textContent);
    const source = originalText.get(el);
    el.textContent = state.language === 'es' ? (ES_STATIC[source] || source) : source;
  });
  for (const [selector,attribute] of STATIC_ATTRIBUTES) document.querySelectorAll(selector).forEach(el => {
    let originals = originalAttrs.get(el);
    if (!originals) { originals = {}; originalAttrs.set(el,originals); }
    if (!(attribute in originals)) originals[attribute] = el.getAttribute(attribute);
    const source=originals[attribute];
    if (source !== null) el.setAttribute(attribute,state.language === 'es' ? (ES_STATIC[source] || source) : source);
  });
}
function localThemeName(name) { return state.language === 'es' ? (ES_STATIC[name] || name) : name; }
function changeLanguage(language, persist=true) {
  if (!['en','es'].includes(language)) return;
  state.language = language;
  document.documentElement.lang = language;
  $('languageSelect').value = language;
  translateStatic();
  updateWordLibraryLanguage();
  applyTheme(state.theme);
  updateCustomTimerVisibility();
  updateRapidFireSettings();
  if (state.quiz) updateRapidFireDisplay(state.quiz);
  render();
  if (state.quiz) refreshQuizLanguage();
  if (state.lastSummary && !$('summaryScreen').hidden) renderSummary(state.lastSummary);
  document.dispatchEvent(new Event('ktf:languagechange'));
  if (persist) {
    state.languagePreference = 'manual';
    save();
  }
}

const STORAGE_KEY = 'kana-training-facility-v2';
const OLD_STORAGE_KEY = 'kana-lab-selection-v1';
const PALETTES = ['pastel', 'mint', 'peach', 'blue', 'burgundy', 'night', 'trans', 'bi', 'nonbinary', 'lesbian'];
const THEME_NAMES = { pastel: 'Lavender', mint: 'Mint', peach: 'Peach', blue: 'Sky', burgundy: 'Burgundy', night: 'Midnight', trans: 'Trans Pride', bi: 'Bi Pride', nonbinary: 'Nonbinary Pride', lesbian: 'Lesbian Pride' };
const SCRIPTS = ['hiragana', 'katakana', 'kanji'];
const $ = id => document.getElementById(id);
const state = {
  script: 'hiragana', selected: { hiragana: new Set(), katakana: new Set(), kanji: new Set() },
  theme: 'pastel', timerSetting: 'off', customHours: 0, customMinutes: 5, guessLimit: 200, rapidFireEnabled: false, rapidFireSeconds: 10, wordAnswerMode: 'meaning',
  language: detectBrowserLanguage(), languagePreference: 'auto', showElapsedClock: true,
  storageOk: true, quiz: null, lastSummary: null, reviewSelection: new Set()
};
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const normalized = value => String(value || '').normalize('NFKC').toLowerCase().trim().replace(/[\s\-_'’.,!?¿¡。]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const shuffle = input => {
  const result = [...input];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
function toast(message) {
  const el = $('toast'); el.textContent = message; el.hidden = false;
  clearTimeout(toast.timeout); toast.timeout = setTimeout(() => { el.hidden = true; }, 3400);
}
function applyTheme(theme) {
  if (!PALETTES.includes(theme)) return;
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = ({night:'#25283f',burgundy:'#712b4b',trans:'#5bcefa',bi:'#9b4f96',nonbinary:'#fcf434',lesbian:'#d52d00'})[theme] || '#d9cae9';
  document.querySelectorAll('[data-palette]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.palette === theme)));
  $('currentThemeName').textContent = localThemeName(THEME_NAMES[theme]);
  $('themeToggle').setAttribute('aria-label', t('themeAria',{name: localThemeName(THEME_NAMES[theme])}));
}
function setThemeMenu(open) {
  $('themeMenu').hidden = !open;
  $('themeToggle').setAttribute('aria-expanded', String(open));
}
function payload() {
  return { version: 3, script: state.script, theme: state.theme, timerSetting: state.timerSetting,
    customHours: state.customHours, customMinutes: state.customMinutes, guessLimit: state.guessLimit, rapidFireEnabled: state.rapidFireEnabled, rapidFireSeconds: state.rapidFireSeconds, language: state.language, languagePreference: state.languagePreference, showElapsedClock: state.showElapsedClock,
    wordAnswerMode: state.wordAnswerMode, selected: Object.fromEntries(SCRIPTS.map(script => [script, [...state.selected[script]]])) };
}
function applySavedData(data) {
  if (!data || typeof data !== 'object' || !data.selected || typeof data.selected !== 'object') throw Error('Invalid settings');
  for (const script of ['hiragana','katakana']) {
    if (!Array.isArray(data.selected[script])) throw Error('Missing character list');
  }
  const imported = Object.fromEntries(SCRIPTS.map(script => [script, new Set(
    (Array.isArray(data.selected[script]) ? data.selected[script] : [])
      .filter(ch => typeof ch === 'string' && catalogMap[script].has(ch))
  )]));
  state.selected = imported;
  unlockedWordsCache = null;
  state.script = SCRIPTS.includes(data.script) ? data.script : 'hiragana';
  applyTheme(PALETTES.includes(data.theme) ? data.theme : 'pastel');
  // Keep legacy values readable for backups, but the home timer was retired.
  // Saved limits must not silently stop a practice with no visible controls.
  const isLegacy = Number(data.version || 1) < 3;
  const oldMode = String(data.timerSetting || 'off');
  const oldPresetMinutes = {'300':5, '600':10, '900':15}[oldMode];
  state.timerSetting = 'off';
  if (isLegacy) {
    const oldMinutes = Number(data.customMinutes);
    const oldSeconds = Number(data.customSeconds);
    const total = (Number.isInteger(oldMinutes) && oldMinutes >= 0 ? oldMinutes * 60 : 300)
      + (Number.isInteger(oldSeconds) && oldSeconds >= 0 && oldSeconds <= 59 ? oldSeconds : 0);
    const totalMins = Math.min(99 * 60 + 59, Math.max(1, Math.ceil(total / 60)));
    state.customHours = Math.floor(totalMins / 60);
    state.customMinutes = totalMins % 60;
  } else {
    state.customHours = Number.isInteger(Number(data.customHours)) && data.customHours !== '' && Number(data.customHours) >= 0 && Number(data.customHours) <= 99 ? Number(data.customHours) : 0;
    state.customMinutes = Number.isInteger(Number(data.customMinutes)) && data.customMinutes !== '' && Number(data.customMinutes) >= 0 && Number(data.customMinutes) <= 59 ? Number(data.customMinutes) : 5;
  }
  if (oldPresetMinutes) {
    state.customHours = 0;
    state.customMinutes = oldPresetMinutes;
  }
  state.guessLimit = Number.isInteger(Number(data.guessLimit)) && data.guessLimit !== '' && Number(data.guessLimit) >= 1 && Number(data.guessLimit) <= 10000 ? Number(data.guessLimit) : 200;
  state.rapidFireEnabled = data.rapidFireEnabled === true;
  state.rapidFireSeconds = Number.isSafeInteger(Number(data.rapidFireSeconds)) && Number(data.rapidFireSeconds) >= 1 && Number(data.rapidFireSeconds) <= 300 ? Number(data.rapidFireSeconds) : 10;
  state.wordAnswerMode = ['meaning','reading'].includes(data.wordAnswerMode) ? data.wordAnswerMode : 'meaning';
  // Preserve a previously chosen language when migrating older saves.
  // New visitors use the device's preferred language until they choose manually.
  state.languagePreference = data.languagePreference === 'auto' ? 'auto' : 'manual';
  state.language = state.languagePreference === 'auto'
    ? detectBrowserLanguage()
    : (['en','es'].includes(data.language) ? data.language : detectBrowserLanguage());
  state.showElapsedClock = data.showElapsedClock !== false;
  $('timerSetting').value = state.timerSetting;
  $('customHours').value = state.customHours;
  $('customMinutes').value = state.customMinutes;
  $('guessLimit').value = state.guessLimit;
  $('rapidFireEnabled').checked = state.rapidFireEnabled;
  $('rapidFireSeconds').value = state.rapidFireSeconds;
  updateRapidFireSettings();
  updateCustomTimerVisibility();
  $('wordAnswerMode').value = state.wordAnswerMode;
}
function updateCustomTimerVisibility() {
  $('customTimerFields').hidden = state.timerSetting !== 'custom';
  $('guessLimitFields').hidden = state.timerSetting !== 'guesses';
  $('customTimerError').hidden = true;
  $('guessLimitError').hidden = true;
  $('countdownHelp').textContent = state.timerSetting === 'guesses'
    ? (state.language === 'es' ? ES_STATIC['Choose how many answers to practice. Wrong answers and “I don’t know” count too.'] : 'Choose how many answers to practice. Wrong answers and “I don’t know” count too.')
    : state.timerSetting === 'off' || state.timerSetting === 'up'
      ? (state.language === 'es' ? 'Practicá sin límite. Podés mostrar u ocultar el reloj durante la práctica infinita.' : 'Practice with no limit. Show or hide your elapsed clock during Infinite Practice.')
      : (state.language === 'es' ? ES_STATIC['Countdowns end your lesson at zero. Pause anytime.'] : 'Countdowns end your lesson at zero. Pause anytime.');
  $('timerFootnote').textContent = state.timerSetting === 'guesses' ? t('timerGuess')
    : state.timerSetting === 'off' ? t('timerNone')
    : t('timerReady');
}
function updateRapidFireSettings() {
  $('rapidFireSettings').hidden = !state.rapidFireEnabled;
  $('rapidFireCard').classList.toggle('is-active', state.rapidFireEnabled);
  $('rapidFireEnabled').setAttribute('aria-expanded', String(state.rapidFireEnabled));
  if (!state.rapidFireEnabled) $('rapidFireError').hidden = true;
}
function configuredRapidFireSeconds() {
  if (!state.rapidFireEnabled) return null;
  const raw = $('rapidFireSeconds').value.trim();
  const secs = Number(raw);
  const valid = /^\d+$/.test(raw) && Number.isSafeInteger(secs) && secs >= 1 && secs <= 300;
  $('rapidFireError').hidden = valid;
  return valid ? secs : null;
}
function customTimerSeconds() {
  const hourString = $('customHours').value;
  const minString = $('customMinutes').value;
  const hours = Number(hourString);
  const minutes = Number(minString);
  const valid = /^\d+$/.test(hourString) && /^\d+$/.test(minString)
    && Number.isInteger(hours) && Number.isInteger(minutes)
    && hours >= 0 && hours <= 99 && minutes >= 0 && minutes <= 59
    && hours * 60 + minutes > 0;
  $('customTimerError').hidden = valid;
  if (!valid) return null;
  return (hours * 60 + minutes) * 60;
}
function configuredGuessLimit() {
  const raw = $('guessLimit').value.trim();
  const value = Number(raw);
  const valid = /^\d+$/.test(raw) && Number.isSafeInteger(value) && value >= 1 && value <= 10000;
  $('guessLimitError').hidden = valid;
  return valid ? value : null;
}
function restore() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_STORAGE_KEY);
    if (saved) applySavedData(JSON.parse(saved));
  } catch (_) { state.storageOk = false; }
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload())); state.storageOk = true; }
  catch (_) { state.storageOk = false; }
  document.dispatchEvent(new Event("ktf:settingschange"));
}

// Identify the scripts that appear in a given piece of vocabulary.
function scriptsInWord(word) {
  const used = new Set();
  for (const char of word.kana) {
    const cp = char.codePointAt(0);
    if (cp >= 0x4e00 && cp <= 0x9fff) used.add('kanji');
    else if (cp >= 0x3040 && cp <= 0x309f) used.add('hiragana');
    else if (cp >= 0x30a0 && cp <= 0x30ff && char !== 'ー' && char !== '・') used.add('katakana');
  }
  return used;
}

// Small kana count as their full-size counterparts for word eligibility.
// Long vowel marks in katakana are orthography, not separately selectable characters.
const SMALL_TO_BIG = { 'ぁ':'あ','ぃ':'い','ぅ':'う','ぇ':'え','ぉ':'お','ゃ':'や','ゅ':'ゆ','ょ':'よ','っ':'つ','ゎ':'わ',
  'ァ':'ア','ィ':'イ','ゥ':'ウ','ェ':'エ','ォ':'オ','ャ':'ヤ','ュ':'ユ','ョ':'ヨ','ッ':'ツ','ヮ':'ワ' };
function wordIsUnlocked(word) {
  const spelling = [...word.kana];
  for (let i = 0; i < spelling.length; i++) {
    const char = spelling[i];
    if (char === 'ー' || char === '・' || char === '々') continue;
    const cp = char.codePointAt(0);
    const script = cp >= 0x4e00 && cp <= 0x9fff ? 'kanji'
      : cp >= 0x3040 && cp <= 0x309f ? 'hiragana'
      : cp >= 0x30a0 && cp <= 0x30ff ? 'katakana' : null;
    if (!script) return false;
    if (script !== 'kanji' && i + 1 < spelling.length && state.selected[script].has(char + spelling[i+1])) { i++; continue; }
    if (!state.selected[script].has(char) && !state.selected[script].has(SMALL_TO_BIG[char])) return false;
  }
  return true;
}
let unlockedWordsCache = null;
const eligibleWords = () => unlockedWordsCache || (unlockedWordsCache = words.filter(wordIsUnlocked));
function wordLibraryI18n(key) {
  const en={eyebrow:'YOUR STUDY DICTIONARY',title:'Unlocked vocabulary',intro:'Every word unlocked by the characters selected across all three tabs. Review the readings and English meanings before practicing.',search:'Find a word',placeholder:'Japanese, romaji or English...',system:'Writing system',all:'All words',mixed:'Mixed scripts',back:'← Back to Word Challenge',browse:'Browse unlocked vocabulary',empty:'No matching unlocked words. Select more characters or change your search.',counter:'{shown} of {total} unlocked words',english:'ENGLISH MEANING',hiragana:'Hiragana',katakana:'Katakana',kanji:'Kanji',countLabel:'words unlocked'};
  const es={eyebrow:'TU DICCIONARIO DE ESTUDIO',title:'Vocabulario disponible',intro:'Todas las palabras que desbloqueaste con los caracteres seleccionados en las tres pestañas. Repasá las lecturas y los significados en inglés antes de practicar.',search:'Buscar una palabra',placeholder:'Japonés, romaji o inglés...',system:'Sistema de escritura',all:'Todas',mixed:'Escrituras combinadas',back:'← Volver a Desafío de palabras',browse:'Ver palabras disponibles',empty:'No hay palabras que coincidan. Seleccioná más caracteres o cambiá la búsqueda.',counter:'{shown} de {total} palabras disponibles',english:'SIGNIFICADO EN INGLÉS',hiragana:'Hiragana',katakana:'Katakana',kanji:'Kanji',countLabel:'palabras disponibles'};
  return (state.language==='es'?es:en)[key] || key;
}
function updateWordLibraryLanguage() {
  const mapping={wordLibraryEyebrow:'eyebrow',wordLibraryTitle:'title',wordLibraryIntro:'intro',wordLibrarySearchLabel:'search',wordLibraryFilterLabel:'system',wordLibraryBack:'back',browseWordsLabel:'browse'};
  for(const [id,key] of Object.entries(mapping))$(id).textContent=wordLibraryI18n(key);
  $('wordLibrarySearch').placeholder=wordLibraryI18n('placeholder');
  $('closeWordLibrary').setAttribute('aria-label',state.language==='es'?'Cerrar lista de palabras':'Close vocabulary list');
  for(const option of $('wordLibraryFilter').options)option.textContent=wordLibraryI18n(option.value);
  if($('wordLibraryDialog').open)renderWordLibrary();
}
function renderWordLibrary() {
  const all=eligibleWords();
  const filter=$('wordLibraryFilter').value;
  const query=normalized($('wordLibrarySearch').value);
  const filtered=all.filter(word=>{
    const scripts=scriptsInWord(word);
    const type=scripts.size>1?'mixed':[...scripts][0]||'all';
    if(filter!=='all'&&type!==filter)return false;
    return !query||[word.kana,...word.readings,...word.meanings,...(word.meaningsEs||[])].some(item=>normalized(item).includes(query));
  }).sort((a,b)=>a.readings[0].localeCompare(b.readings[0],'en')||a.kana.localeCompare(b.kana,'ja'));
  $('wordLibraryCount').textContent=wordLibraryI18n('counter').replace('{shown}',filtered.length).replace('{total}',all.length);
  const list=$('wordLibraryList');
  if(!filtered.length){list.innerHTML='<p class="word-library-empty">'+escapeHtml(wordLibraryI18n('empty'))+'</p>';return;}
  list.innerHTML=filtered.map(word=>{
    const scripts=scriptsInWord(word);
    const type=scripts.size>1?'mixed':[...scripts][0]||'all';
    return '<article class="word-library-row"><div><div class="word-library-japanese" lang="ja">'+escapeHtml(word.kana)+'</div><span class="word-library-badge">'+escapeHtml(wordLibraryI18n(type))+'</span></div><div class="word-library-romaji">'+escapeHtml(word.readings.join(' / '))+'</div><div class="word-library-meaning"><span class="word-library-meaning-label">'+escapeHtml(wordLibraryI18n('english'))+'</span>'+escapeHtml(word.meanings.join(' / '))+'</div></article>';
  }).join('');
}
function currentVisible() {
  const query = normalized($('search').value);
  return catalog[state.script].filter(item => !query || [item.kana, item.answer, ...(item.answers || []), item.meaning || ''].some(x => normalized(x).includes(query)));
}
function refreshSelectionSummary() {
  const script = state.script;
  const selected = state.selected[script];
  for (const s of SCRIPTS) {
    $(({hiragana:'hCount',katakana:'kCount',kanji:'jCount'})[s]).textContent = state.selected[s].size;
  }
  $('selectedCount').textContent = selected.size;
  $('selectedDescription').textContent = selected.size ? t('selectedDesc',{count:selected.size}) : t('emptySelection');
  $('learnButton').disabled = !selected.size;
  $('startButton').disabled = !selected.size;
  const allSelectedCount = SCRIPTS.reduce((total, s) => total + state.selected[s].size, 0);
  $('onePassButton').disabled = allSelectedCount === 0;
  $('onePassHelp').textContent = t('dailyHelp', {count:allSelectedCount});
  const unlocked = eligibleWords();
  $('wordsButton').disabled = !unlocked.length;
  $('wordAvailableCount').textContent = unlocked.length;
  $('wordDialogCount').textContent = unlocked.length;
  const multi = unlocked.filter(word => scriptsInWord(word).size > 1);
  const triple = multi.filter(word => scriptsInWord(word).size === 3);
  $('mixedWordCount').textContent = state.language === 'es'
    ? `${multi.length} combinadas · ${triple.length} con los tres sistemas`
    : `${multi.length} mixed-script · ${triple.length} using all three scripts`;
  $('mixedWordExamples').textContent = multi.length
    ? (state.language === 'es' ? 'Ej.: ' : 'e.g. ') + multi.slice(0, 3).map(word => word.kana).join(' · ')
    : (state.language === 'es' ? 'Seleccioná caracteres de otras pestañas para desbloquear palabras mixtas.' : 'Select characters from other tabs to unlock mixed-script words.');
  $('travelWordsCount').textContent = travelWords().length;
  $('travelWordsLabel').textContent = state.language === 'es' ? 'Practicar Travel Essentials' : 'Practice Travel Essentials';
  $('wordCountDescription').textContent = unlocked.length
    ? t('wordReady',{count:unlocked.length,word:unlocked.length===1?t('wordSingular'):t('wordPlural')})
    : t('wordLocked');
}
function refreshCategoryCounters() {
  const selected = state.selected[state.script];
  const counts = new Map();
  for (const item of currentVisible()) {
    const current = counts.get(item.category) || 0;
    counts.set(item.category,current + (selected.has(item.kana) ? 1 : 0));
  }
  for (const label of $('categories').querySelectorAll('[data-category-count]')) {
    const count = counts.get(label.dataset.categoryCount) || 0;
    label.textContent = `${count}/${label.dataset.categoryTotal} · ${label.dataset.categoryDescription}`;
  }
}
function updateTileState(tile) {
  const kana = tile.dataset.kana;
  const selected = state.selected[state.script].has(kana);
  tile.setAttribute('aria-pressed',String(selected));
  const item = catalogMap[state.script].get(kana);
  if (item) tile.setAttribute('aria-label',`${kana}, ${item.answer}${item.meaning ? ', ' + itemMeaning(item) : ''}, ${t(selected ? 'selected' : 'notSelected')}`);
}
function refreshVisibleSelectionTiles() {
  for (const tile of $('categories').querySelectorAll('button[data-action="toggle"]')) updateTileState(tile);
}
function selectionChanged(refreshTiles=false) {
  unlockedWordsCache = null;
  if (refreshTiles) refreshVisibleSelectionTiles();
  refreshCategoryCounters();
  refreshSelectionSummary();
  save();
  document.dispatchEvent(new Event('ktf:selectionchange'));
}
function render() {
  const script = state.script;
  const selected = state.selected[script];
  SCRIPTS.forEach(s => {
    const tab = $(`tab${s[0].toUpperCase()}${s.slice(1)}`);
    const active=s===script&&!$('setupScreen').hidden&&!window.KTFNavigation?.isCustomSelected();
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  $('characterPanel').setAttribute('aria-labelledby', `tab${script[0].toUpperCase()}${script.slice(1)}`);
  $('selectionHeading').textContent = t('choose',{script:script[0].toUpperCase()+script.slice(1)});
  refreshSelectionSummary();
  const visible = currentVisible();
  const filtered = !!$('search').value.trim();
  $('selectAll').textContent = filtered ? t('chooseVisible') : (state.language==='es'?'Seleccionar todo':'Select all');
  $('clearAll').textContent = filtered ? t('clearVisible') : (state.language==='es'?'Borrar todo':'Clear all');
  $('randomTen').disabled = !visible.length;
  $('travelPreset').hidden = script !== 'kanji';
  $('travelPreset').title = state.language === 'es' ? 'Agregar a tu selección los kanjis útiles para viajar a Japón' : 'Add the kanji you will see on a trip to Japan to your selection';
  const categoryNames = script === 'kanji' ? LABELS_KANJI : Object.fromEntries(Object.entries(labels).filter(([key]) => key !== 'extra' || script === 'katakana'));
  let html = '';
  for (const [category, [title, description]] of Object.entries(categoryNames)) {
    const entries = visible.filter(item => item.category === category);
    if (!entries.length) continue;
    const count = entries.filter(item => selected.has(item.kana)).length;
    const [heading, desc] = state.language === 'es' ? (script === 'kanji' ? localKanjiCategory[category] : localCategory[category]) || [title,description] : [title,description];
    html += `<section class="category" aria-label="${escapeHtml(heading)}"><div class="category-heading"><div><h3>${escapeHtml(heading)} <small data-category-count="${escapeHtml(category)}" data-category-total="${entries.length}" data-category-description="${escapeHtml(desc)}">${count}/${entries.length} · ${escapeHtml(desc)}</small></h3></div><div class="category-actions"><button class="ghost-button" type="button" data-action="add-group" data-category="${escapeHtml(category)}">${t('groupSelect')}</button><button class="ghost-button" type="button" data-action="clear-group" data-category="${escapeHtml(category)}">${t('groupClear')}</button></div></div><div class="kana-grid">`;
    html += entries.map(item => `<button type="button" class="kana-tile ${script === 'kanji' ? 'kanji-tile' : ''}" data-action="toggle" data-kana="${escapeHtml(item.kana)}" aria-pressed="${selected.has(item.kana)}" aria-label="${escapeHtml(item.kana+', '+item.answer+(item.meaning ? ', '+itemMeaning(item) : '')+', '+(selected.has(item.kana) ? t('selected') : t('notSelected')))}"><span class="glyph" aria-hidden="true">${escapeHtml(item.kana)}</span><span class="roman" aria-hidden="true">${escapeHtml(item.answer)}</span>${item.meaning ? `<span class="tile-meaning" aria-hidden="true">${escapeHtml(itemMeaning(item).split(';')[0])}</span>` : ''}</button>`).join('');
    html += '</div></section>';
  }
  $('categories').innerHTML = html || `<p class="empty">${t('noneFound')}</p>`;
}
function selectScript(script) {
  if (!SCRIPTS.includes(script)) return;
  state.script = script;
  $('search').value = '';
  save(); render();
}
function updateSelection(characters, mode) {
  const selected = state.selected[state.script];
  let changed = false;
  for (const ch of characters) {
    const before = selected.has(ch);
    if (mode === 'add') selected.add(ch);
    else if (mode === 'remove') selected.delete(ch);
    else if (before) selected.delete(ch);
    else selected.add(ch);
    if (before !== selected.has(ch)) changed = true;
  }
  if (changed) selectionChanged(true);
}

function answersFor(quiz, item) {
  if (quiz.kind === 'words') return quiz.wordAnswerMode === 'reading' ? item.readings : wordMeanings(item);
  return item.answers;
}
function displayAnswer(quiz, item) {
  if (quiz.kind === 'words') return quiz.wordAnswerMode === 'reading' ? item.readings[0] : wordMeanings(item)[0];
  return item.answer;
}
function itemDetail(item, wordMode) {
  if (item.kind === 'word') return `${item.readings[0]} · ${wordMeanings(item)[0]}`;
  return `${item.answer}${item.meaning ? ' · '+itemMeaning(item) : ''}`;
}
// Center the active exercise when a session opens, without scrolling to the page header.
// For tall cards (especially on phones), show the top of the card rather than
// cropping the prompt just to center it. Honor reduced-motion preferences.
function centerActiveExercise(quiz) {
  requestAnimationFrame(() => {
    if (state.quiz !== quiz || $('quizScreen').hidden) return;
    const bounds = $('quizPanel').getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    // The session toolbar is sticky; leave room for it so the prompt
    // and Rapid Fire bar are never hidden underneath on phones.
    const padding = Math.max(20, $('quizScreen').querySelector('.quiz-top').getBoundingClientRect().height + 14);
    const desiredTop = bounds.height <= viewportHeight - padding - 20
      ? Math.max(padding, (viewportHeight - bounds.height) / 2)
      : padding;
    const target = window.scrollY + bounds.top - desiredTop;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: Math.max(0, Math.min(target, maxScroll)),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  });
}

function startQuiz(mode = 'practice', suppliedPool = null, kindOverride = null, wordModeOverride = null) {
  const kind = kindOverride || (mode === 'words' ? 'words' : 'characters');
  const pool = suppliedPool ? [...suppliedPool] : (mode === 'daily'
    ? SCRIPTS.flatMap(script => catalog[script].filter(item => state.selected[script].has(item.kana)))
    : (kind === 'words' ? eligibleWords() : catalog[state.script].filter(e => state.selected[state.script].has(e.kana))));
  if (!pool.length) { toast(t('toastEmpty')); return; }
  const timerMode = mode === 'daily' ? 'off' : state.timerSetting === 'custom' ? customTimerSeconds() : state.timerSetting;
  if (timerMode === null) { toast(t('toastBadTimer')); $('customMinutes').focus(); return; }
  const guessLimit = mode !== 'daily' && state.timerSetting === 'guesses' ? configuredGuessLimit() : null;
  if (mode !== 'daily' && state.timerSetting === 'guesses' && guessLimit === null) { toast(t('toastBadGuesses')); $('guessLimit').focus(); return; }
  const rapidLimit = configuredRapidFireSeconds();
  if (state.rapidFireEnabled && rapidLimit === null) { toast(t('toastBadRapidFire')); $('rapidFireSeconds').focus(); return; }
  if (state.quiz) { clearQuizTimers(state.quiz); }
  const quiz = { mode, kind, script: state.script, pool, deck: [], current: null, last: null,
    attempts: 0, correct: 0, round: 0, seenInRound: 0, phase: 'question', perItem: new Map(),
    wordAnswerMode: wordModeOverride || state.wordAnswerMode, transitionTimeout: null,
    timerInterval: null, timerMode: String(timerMode === 'off' && (mode === 'practice' || mode === 'daily') && kind === 'characters' ? 'elapsed' : timerMode),
    elapsedMs: 0, lastTick: performance.now(), paused: false, lastCorrect: null,
    guessLimit, guessLimitReached: false, limitEndTimeout: null,
    rapidFireSeconds: rapidLimit, rapidElapsedMs: 0, rapidTimeouts: 0, rapidAdvanceTimeout: null, rapidExpired: false };
  state.quiz = quiz;
  window.KTFNavigation?.track('quizScreen');
  window.KTFStudyClock?.onQuizStart({kind, mode});
  $('setupScreen').hidden = true;
  $('summaryScreen').hidden = true;
  $('quizScreen').hidden = false;
  $('kanaDisplay').classList.remove('is-exiting', 'is-entering');
  $('quizPanel').classList.remove('is-paused');
  $('quizPoolLabel').textContent = mode === 'daily' ? t('dailyTitle')+' · '+pool.length : t('quizItems',{label:kind==='words'?t('words'):quiz.script[0].toUpperCase()+quiz.script.slice(1),count:pool.length,item:pool.length===1?t('itemSingular'):t('itemPlural'),mode:mode==='learn'?t('learnSuffix'):mode==='review'?t('reviewSuffix'):''});
  $('stopButton').textContent = state.language === 'es' ? '← Terminar lección' : '← Finish lesson';
  $('learningProgress').hidden = mode !== 'learn';
  initTimer(quiz);
  nextQuestion();
  centerActiveExercise(quiz);
}
function syncElapsedClock(quiz) {
  const toggle = $('elapsedToggle');
  const canToggle = ['practice','daily'].includes(quiz.mode) && quiz.kind === 'characters' && ['elapsed','up','guesses'].includes(quiz.timerMode);
  toggle.hidden = !canToggle;
  toggle.textContent = state.showElapsedClock ? t('clockHide') : t('clockShow');
  toggle.setAttribute('aria-pressed',String(state.showElapsedClock));
  $('timerArea').hidden = quiz.timerMode === 'off' || (canToggle && !state.showElapsedClock);
}
function rapidFireActive(quiz) {
  // Guided passes show the reading, so only memory questions are timed.
  return quiz.rapidFireSeconds !== null && quiz.phase === 'question';
}
function updateRapidFireDisplay(quiz) {
  const active = rapidFireActive(quiz) || (quiz.rapidFireSeconds !== null && quiz.phase === 'result');
  const container = $('rapidFireIndicator');
  container.hidden = !active;
  if (!active) return;
  const remaining = Math.max(0, quiz.rapidFireSeconds - quiz.rapidElapsedMs / 1000);
  const percent = Math.max(0, Math.min(100, remaining / quiz.rapidFireSeconds * 100));
  container.classList.toggle('is-urgent', remaining <= Math.min(5, quiz.rapidFireSeconds * .3) && quiz.phase === 'question');
  container.classList.toggle('is-expired', quiz.rapidExpired);
  $('rapidFireIndicatorTitle').textContent = t('rapidFireIndicatorTitle');
  $('rapidFireRemaining').textContent = `${Math.ceil(remaining)}${state.language === 'es' ? ' seg' : 's'}`;
  $('rapidFireBar').style.width = `${percent}%`;
  $('rapidFireProgress').setAttribute('aria-valuenow',String(Math.round(percent)));
  $('rapidFirePause').textContent = quiz.paused ? t('resume') : t('pause');
  // Both controls pause the same timers; don't duplicate them when a global timer is visible.
  $('rapidFirePause').hidden = quiz.timerMode !== 'off';
  $('rapidFireStatus').textContent = quiz.rapidExpired ? t('rapidFireTimeout') : (quiz.phase === 'result' ? t('rapidFireWaiting') : (quiz.paused ? t('rapidFirePaused') : ''));
}
function expireRapidFire(quiz) {
  if (state.quiz !== quiz || !rapidFireActive(quiz) || quiz.paused || quiz.rapidExpired) return;
  quiz.rapidElapsedMs = quiz.rapidFireSeconds * 1000;
  quiz.rapidExpired = true;
  quiz.rapidTimeouts++;
  // Timeout is a real incorrect answer and counts toward Guess limit.
  reveal(true);
  if (state.quiz !== quiz) return;
  updateRapidFireDisplay(quiz);
}
function tickQuizTimers(quiz) {
  if (state.quiz !== quiz || quiz.paused) return;
  const now = performance.now();
  const delta = Math.max(0, now - quiz.lastTick);
  quiz.lastTick = now;
  if (quiz.timerMode !== 'off') {
    quiz.elapsedMs += delta;
    updateTimer(quiz);
    if (!['up','elapsed','guesses'].includes(quiz.timerMode) && quiz.elapsedMs >= Number(quiz.timerMode) * 1000) {
      stopQuiz(false, true);return;
    }
  } else {
    // Still track duration for results even if only Rapid Fire is active.
    quiz.elapsedMs += delta;
  }
  if (rapidFireActive(quiz) && !quiz.rapidExpired) {
    quiz.rapidElapsedMs += delta;
    if (quiz.rapidElapsedMs >= quiz.rapidFireSeconds * 1000) { expireRapidFire(quiz);return; }
    updateRapidFireDisplay(quiz);
  }
}
function initTimer(quiz) {
  const enabled = quiz.timerMode !== 'off' || quiz.rapidFireSeconds !== null;
  $('pauseTimerButton').textContent = t('pause');
  $('pauseTimerButton').setAttribute('aria-pressed', 'false');
  syncElapsedClock(quiz);
  if (!enabled) return;
  updateTimer(quiz);
  quiz.lastTick = performance.now();
  quiz.timerInterval = setInterval(() => tickQuizTimers(quiz), 80);
}
function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.ceil(totalSeconds));
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = secs % 60;
  return hours > 0 ? `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`
    : `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
}
function updateTimer(quiz) {
  if (quiz.timerMode === 'off') return;
  const seconds = ['up','elapsed','guesses'].includes(quiz.timerMode) ? Math.floor(quiz.elapsedMs/1000)
    : Math.max(0, Number(quiz.timerMode) - quiz.elapsedMs/1000);
  $('timerDisplay').textContent = formatDuration(seconds);
  $('timerArea').classList.toggle('timer-urgent', !['up','elapsed','guesses'].includes(quiz.timerMode) && seconds <= 30);
}
function toggleTimerPause() {
  const quiz = state.quiz;
  if (!quiz || (quiz.timerMode === 'off' && quiz.rapidFireSeconds === null)) return;
  if (!quiz.paused) {
    const now = performance.now();
    quiz.elapsedMs += Math.max(0, now - quiz.lastTick);
    quiz.paused = true;
  } else {
    quiz.lastTick = performance.now();
    quiz.paused = false;
  }
  $('pauseTimerButton').textContent = quiz.paused ? t('resume') : t('pause');
  $('pauseTimerButton').setAttribute('aria-pressed', String(quiz.paused));
  $('quizPanel').classList.toggle('is-paused', quiz.paused);
  updateTimer(quiz);
  updateRapidFireDisplay(quiz);
  if (!quiz.paused && quiz.phase === 'question') $('answerInput').focus();
}
function clearQuizTimers(quiz) {
  clearInterval(quiz.timerInterval);
  clearTimeout(quiz.transitionTimeout);
  clearTimeout(quiz.limitEndTimeout);
  clearTimeout(quiz.rapidAdvanceTimeout);
}
function nextQuestion() {
  const quiz = state.quiz;
  if (!quiz) return;
  if (!quiz.deck.length) {
    if ((quiz.mode === 'learn' && quiz.round === 6) || (quiz.mode === 'daily' && quiz.round === 1)) { stopQuiz(true); return; }
    quiz.deck = shuffle(quiz.pool);
    if (quiz.deck.length > 1 && quiz.last && quiz.deck[0].id === quiz.last.id) {
      const other = quiz.deck.findIndex(item => item.id !== quiz.last.id);
      [quiz.deck[0], quiz.deck[other]] = [quiz.deck[other], quiz.deck[0]];
    }
    quiz.round++;
    quiz.seenInRound = 0;
  }
  quiz.current = quiz.deck.shift();
  quiz.last = quiz.current;
  quiz.seenInRound++;
  const guided = quiz.mode === 'learn' && quiz.round <= 3;
  quiz.phase = guided ? 'guided' : 'question';
  quiz.rapidElapsedMs = 0;
  quiz.rapidExpired = false;
  updateRapidFireDisplay(quiz);
  $('quizSymbol').textContent = quiz.current.kana;
  $('printedKana').textContent = quiz.current.kana;
  $('printedLabel').textContent = state.language === 'es' ? 'Con una fuente normal' : 'In a regular font';
  $('guidedBlock').hidden = !guided;
  $('answerArea').hidden = guided;
  $('quizStats').hidden = guided;
  updateQuestionLanguage(quiz);
  if (quiz.mode === 'learn') {
    const progress = Math.round(((quiz.round-1)*quiz.pool.length + quiz.seenInRound-1) / (6*quiz.pool.length)*100);
    $('progressFill').style.width = progress+'%';
    $('progressTrack').setAttribute('aria-valuenow', String(progress));
  }
  if (guided) window.KTFStudyClock?.onGuided(quiz.current);
  if (guided) {
    $('guidedReading').textContent = `${quiz.current.answer}${quiz.current.meaning ? ' · '+itemMeaning(quiz.current) : ''}`;
    $('guidedCaption').textContent = t('guideCaption');
    $('guidedTip').textContent = t('guideTip'+quiz.round);
    $('guidedNext').textContent = t(quiz.round === 3 && !quiz.deck.length ? 'guideMemory' : 'guideNext');
    $('guidedNext').disabled = false;
    if (!quiz.paused) $('guidedNext').focus({preventScroll:true});
  } else {
    setAnswerLabels(quiz);
    $('answerInput').value = '';
    $('answerInput').disabled = false;
    $('feedback').hidden = true;
    $('feedback').className = 'feedback';
    $('checkButton').textContent = state.language === 'es' ? 'Comprobar ↵' : 'Check ↵';
    $('checkButton').classList.remove('result-correct', 'result-wrong');
    $('checkButton').disabled = false;
    $('skipButton').hidden = false;
    if (!quiz.paused) $('answerInput').focus({preventScroll:true});
  }
  updateStats();
}
function advanceQuestion() {
  const quiz = state.quiz;
  if (quiz?.guessLimitReached && quiz.phase === 'result') { stopQuiz(false,false,true); return; }
  if (quiz?.mode === 'daily' && quiz.phase === 'result' && !quiz.deck.length) { stopQuiz(true); return; }
  if (!quiz || quiz.paused || !['result','guided'].includes(quiz.phase)) return;
  clearTimeout(quiz.rapidAdvanceTimeout);
  quiz.rapidAdvanceTimeout = null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { nextQuestion(); return; }
  quiz.phase = 'transition';
  $('checkButton').disabled = true;
  $('guidedNext').disabled = true;
  $('kanaDisplay').classList.add('is-exiting');
  const completeTransition = () => {
    if (state.quiz !== quiz) return;
    if (quiz.paused) { quiz.transitionTimeout = setTimeout(completeTransition,125); return; }
    $('kanaDisplay').classList.remove('is-exiting');
    $('kanaDisplay').classList.add('is-entering');
    nextQuestion();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (state.quiz === quiz) $('kanaDisplay').classList.remove('is-entering');
    }));
  };
  quiz.transitionTimeout = setTimeout(completeTransition,165);
}
function updateGuessProgress(quiz) {
  const pill = $('guessProgress');
  pill.hidden = quiz.guessLimit === null;
  if (!pill.hidden) pill.textContent = t('guessProgress',{done:quiz.attempts,total:quiz.guessLimit});
}
function updateStats() {
  if (!state.quiz) return;
  const {attempts,correct} = state.quiz;
  $('attemptsStat').textContent = attempts;
  $('correctStat').textContent = correct;
  $('accuracyStat').textContent = attempts ? Math.round(correct/attempts*100)+'%' : '—';
  updateGuessProgress(state.quiz);
}
function reveal(skipped = false) {
  const quiz = state.quiz;
  if (!quiz || quiz.paused || quiz.phase !== 'question') return;
  // Check the exact remaining time at submission, not just at the last animation frame.
  // expireRapidFire sets rapidExpired before invoking reveal so this cannot recurse.
  if (!quiz.rapidExpired && rapidFireActive(quiz) && performance.now() - quiz.lastTick + quiz.rapidElapsedMs >= quiz.rapidFireSeconds * 1000) {
    expireRapidFire(quiz); return;
  }
  const entered = normalized($('answerInput').value);
  if (!skipped && !entered) { $('answerInput').focus(); return; }
  const correct = !skipped && answersFor(quiz, quiz.current).some(answer => quiz.kind !== 'words' || quiz.wordAnswerMode === 'reading' ? window.KTFRomaji.matches($('answerInput').value, answer) : normalized(answer) === entered);
  quiz.attempts++;
  if (correct) quiz.correct++;
  const item = quiz.current;
  const stats = quiz.perItem.get(item.id) || {item, attempts:0, correct:0, errors:0};
  stats.attempts++;
  if (correct) stats.correct++; else stats.errors++;
  quiz.perItem.set(item.id,stats);
  window.KTFStudyClock?.onAnswer({item, kind:quiz.kind, correct, skipped, timedOut:quiz.rapidExpired});
  window.KTFReview?.recordMain(item,quiz.kind==='words'&&quiz.wordAnswerMode!=='reading'?'meaning':'romaji',correct);
  quiz.phase = 'result';
  updateRapidFireDisplay(quiz);
  $('answerInput').disabled = true;
  $('feedback').hidden = false;
  $('feedback').className = 'feedback '+(correct ? 'correct':'wrong');
  quiz.lastCorrect = correct;
  showFeedback(quiz);
  $('checkButton').classList.add(correct ? 'result-correct' : 'result-wrong');
  $('skipButton').hidden = true;
  updateStats();
  if (quiz.mode === 'daily' && !quiz.deck.length) {
    $('checkButton').textContent = t('seeResults');
  }
  if (quiz.guessLimit !== null && quiz.attempts >= quiz.guessLimit) {
    quiz.guessLimitReached = true;
    $('checkButton').textContent = t('seeResults');
  }
  $('checkButton').focus({preventScroll:true});
}
function stopQuiz(completed = false, timedOut = false, reachedGuessGoal = false) {
  const quiz = state.quiz;
  if (!quiz) return;
  clearQuizTimers(quiz);
  window.KTFStudyClock?.onQuizFinish({kind:quiz.kind, mode:quiz.mode, completed});
  $('kanaDisplay').classList.remove('is-exiting','is-entering');
  const hardest = [...quiz.perItem.values()].filter(x => x.errors > 0)
    .sort((a,b) => b.errors-a.errors || a.correct/a.attempts-b.correct/b.attempts || b.attempts-a.attempts);
  state.lastSummary = { hardest, kind:quiz.kind, mode:quiz.mode, pool:[...quiz.pool], script:quiz.script,
    wordAnswerMode:quiz.wordAnswerMode, timedOut, completed, guessLimitReached:reachedGuessGoal, guessLimit:quiz.guessLimit, round:quiz.round,
    attempts:quiz.attempts, correct:quiz.correct, rapidTimeouts:quiz.rapidTimeouts, timerMode:quiz.timerMode,
    elapsedMs:quiz.elapsedMs };
  renderSummary(state.lastSummary);
  state.quiz = null;
  $('quizScreen').hidden = true;
  $('setupScreen').hidden = true;
  $('summaryScreen').hidden = false;
  window.scrollTo({top:0,behavior:'instant'});
}
function setAnswerLabels(quiz) {
  $('answerLabel').textContent = quiz.kind === 'words' && quiz.wordAnswerMode === 'meaning' ? t('answerWordsMeaning') : t('answerRomaji');
  $('answerInput').placeholder = quiz.kind === 'words'
    ? (quiz.wordAnswerMode === 'meaning' ? t('answerWordsExample') : t('answerRomajiWordExample')) : t('answerRomajiExample');
}
function updateQuestionLanguage(quiz) {
  if (!quiz.current) return;
  const guided = quiz.mode === 'learn' && quiz.round <= 3;
  $('printedLabel').textContent = state.language === 'es' ? 'Con una fuente normal' : 'In a regular font';
  $('roundLabel').textContent = quiz.mode === 'daily'
    ? t('dailyProgress',{item:quiz.seenInRound,total:quiz.pool.length})
    : quiz.mode === 'learn'
      ? t('learnPass',{stage:t(guided?'guided':'memory'),pass:guided?quiz.round:quiz.round-3,item:quiz.seenInRound,total:quiz.pool.length})
      : t('round',{round:quiz.round,item:quiz.seenInRound,total:quiz.pool.length});
  $('quizHead').textContent = guided ? t('headGuided')
    : quiz.kind === 'words' ? t(quiz.wordAnswerMode === 'meaning'?'headWordsMeaning':'headWordsReading') : t('headCharacter');
  $('quizHint').textContent = t(guided?'hintGuided':'hintQuiz');
  $('learningStage').textContent = t(guided?'progressGuided':'progressMemory');
  $('learningCount').textContent = t('passCount',{pass:quiz.round});
  $('guidedCaption').textContent = t('guideCaption');
  if (guided) {
    $('guidedReading').textContent = `${quiz.current.answer}${quiz.current.meaning ? ' · '+itemMeaning(quiz.current) : ''}`;
    $('guidedTip').textContent = t('guideTip'+quiz.round);
    $('guidedNext').textContent = t(quiz.round === 3 && !quiz.deck.length ? 'guideMemory' : 'guideNext');
  }
  setAnswerLabels(quiz);
}
function showFeedback(quiz) {
  if (!quiz.current || quiz.phase !== 'result') return;
  const item = quiz.current;
  const correct = quiz.lastCorrect;
  const answer = displayAnswer(quiz,item);
  const alt = quiz.kind === 'characters' && item.answers.length > 1 ? t('alsoAccepted',{answers:item.answers.slice(1).join(', ')}) : '';
  const isWordReading = quiz.kind === 'words' && quiz.wordAnswerMode === 'reading';
  const extra = isWordReading ? '' : quiz.kind === 'words'
    ? ` · ${item.readings[0]} · ${wordMeanings(item)[0]}` : (item.meaning ? ` · ${itemMeaning(item)}` : '');
  $('feedback').textContent = correct
    ? t('correctFeedback',{kana:item.kana,answer,extra:quiz.kind==='words' && !isWordReading ? ` (${item.readings[0]})` : '',alt})
    : t('wrongFeedback',{kana:item.kana,answer,extra,alt});
  // In Word Challenge / Romaji Reading, reveal the English definition for
  // both correct and incorrect answers, regardless of the UI language.
  if (quiz.rapidExpired) {
    const timeNotice = document.createElement('strong');
    timeNotice.className = 'rapid-expired-message';
    timeNotice.textContent = t('rapidFireTimeout');
    $('feedback').prepend(timeNotice);
  }
  if (isWordReading) {
    const meaning = document.createElement('div');
    meaning.className = 'word-reading-meaning';
    const label = document.createElement('span');
    label.className = 'word-reading-meaning-label';
    label.textContent = state.language === 'es' ? 'Significado en inglés' : 'English meaning';
    const value = document.createElement('strong');
    value.textContent = item.meanings.join(' / ');
    meaning.append(label, value);
    $('feedback').appendChild(meaning);
  }
  if (quiz.kind === 'words') {
    const breakdown=renderKanjiBreakdown(item);
    if(breakdown)$('feedback').append(breakdown);
  }
  $('checkButton').textContent = ((quiz.mode === 'learn' && quiz.round === 6) || quiz.mode === 'daily') && quiz.deck.length === 0 ? t('seeResults') : t('next');
}
function refreshQuizLanguage() {
  const quiz = state.quiz;
  if (!quiz) return;
  $('quizPoolLabel').textContent = quiz.mode === 'daily' ? t('dailyTitle')+' · '+quiz.pool.length : t('quizItems',{label:quiz.kind==='words'?t('words'):quiz.script[0].toUpperCase()+quiz.script.slice(1),count:quiz.pool.length,item:quiz.pool.length===1?t('itemSingular'):t('itemPlural'),mode:quiz.mode==='learn'?t('learnSuffix'):quiz.mode==='review'?t('reviewSuffix'):''});
  $('stopButton').textContent = state.language === 'es' ? '← Terminar lección' : '← Finish lesson';
  updateGuessProgress(quiz);
  $('pauseTimerButton').textContent = quiz.paused ? t('resume') : t('pause');
  syncElapsedClock(quiz);
  updateQuestionLanguage(quiz);
  if (quiz.phase === 'question') $('checkButton').textContent = state.language==='es'?'Comprobar ↵':'Check ↵';
  updateRapidFireDisplay(quiz);
  if (quiz.phase === 'result') {
    showFeedback(quiz);
    if (quiz.guessLimitReached) $('checkButton').textContent = t('seeResults');
  }
}
function renderSummary(s) {
  $('summaryEyebrow').textContent = t(s.mode==='daily' && s.completed ? 'dailyFinished' : s.guessLimitReached?'guessReached':s.timedOut?'timeUp':s.completed?'lessonComplete':'sessionFinished');
  $('summaryDescription').textContent = t(s.mode==='daily'?'dailySummaryHelp':s.mode==='learn'?'summaryLearn':'summaryOther');
  if (s.rapidTimeouts) $('summaryDescription').textContent += ' · ' + t('rapidFireBonus',{count:s.rapidTimeouts});
  const timing = s.timerMode === 'off' ? '' : t('timing',{time:formatDuration(Math.floor(s.elapsedMs/1000))});
  $('summaryProgress').hidden = !(s.guessLimitReached || s.mode==='learn' || s.mode==='daily' || timing || s.mode==='review');
  $('summaryProgress').textContent = s.guessLimitReached ? t('summaryGuessGoal',{attempts:s.attempts,goal:s.guessLimit,timing}) : s.mode==='learn'
    ? t('summaryLearning',{progress:t(s.completed?'completed':'reached'),round:s.round,timing})
    : s.mode==='daily' ? t('dailySummaryProgress',{done:s.attempts,total:s.pool.length,timing})
    : s.mode==='review' ? t('summaryReview',{count:s.pool.length,timing}) : timing ? t('summaryDuration',{timing}) : '';
  $('summaryAttempts').textContent = s.attempts;
  $('summaryCorrect').textContent = s.correct;
  $('summaryAccuracy').textContent = s.attempts ? Math.round(s.correct/s.attempts*100)+'%' : '—';
  $('hardestResults').innerHTML = s.hardest.length
    ? `<ol class="hardest-list">${s.hardest.slice(0,10).map(x => `<li class="hardest-item"><span class="hardest-glyph" aria-hidden="true">${escapeHtml(x.item.kana)}</span><div class="hardest-info"><strong>${escapeHtml(itemDetail(x.item,s.wordAnswerMode))}</strong><span>${escapeHtml(t('attemptsCorrect',{attempts:x.attempts,attemptLabel:x.attempts===1?t('attemptSingular'):t('attemptPlural'),correct:x.correct}))}</span></div><span class="hardest-count">${escapeHtml(t('errors',{count:x.errors,label:x.errors===1?t('mistakeSingular'):t('mistakePlural')}))}</span></li>`).join('')}</ol>${s.hardest.length>10?`<p class="note">${escapeHtml(t('showingSome',{count:s.hardest.length}))}</p>`:''}`
    : `<p class="summary-empty">${t(s.attempts?'flawless':'emptySummary')}</p>`;
  $('reviewMistakesButton').hidden = s.hardest.length === 0;
  $('practiceAgain').textContent = t(s.mode==='learn'?'repeatLesson':'repeatPractice');
}
function backToSelection() {
  window.KTFNavigation?.remember();
  window.KTFStudyClock?.onViewChange(false);
  if (state.quiz) clearQuizTimers(state.quiz);
  state.quiz = null;
  $('kanaDisplay').classList.remove('is-exiting','is-entering');
  $('quizScreen').hidden = true;
  $('summaryScreen').hidden = true;
  $('setupScreen').hidden = false;
  render();
  window.KTFNavigation?.reveal('setupScreen',{restore:true});
}
function openReviewDialog() {
  if (!state.lastSummary || !state.lastSummary.hardest.length) return;
  state.reviewSelection = new Set(state.lastSummary.hardest.map(x => x.item.id));
  $('reviewItems').innerHTML = state.lastSummary.hardest.map(x => `<label class="review-item"><input type="checkbox" data-review-id="${escapeHtml(x.item.id)}" checked><span class="review-glyph">${escapeHtml(x.item.kana)}</span><span class="review-item-text"><strong>${escapeHtml(itemDetail(x.item,state.lastSummary.wordAnswerMode))}</strong><span>${escapeHtml(t('reviewLine',{errors:x.errors,errorLabel:x.errors===1?t('mistakeSingular'):t('mistakePlural'),attempts:x.attempts}))}</span></span></label>`).join('');
  updateReviewCount();
  $('reviewDialog').showModal();
}
function updateReviewCount() {
  const count = state.reviewSelection.size;
  $('reviewCount').textContent = t('selectedCount',{count});
  $('beginReview').disabled = count === 0;
}
function beginReview() {
  const summary = state.lastSummary;
  if (!summary) return;
  const pool = summary.hardest.filter(x => state.reviewSelection.has(x.item.id)).map(x => x.item);
  if (!pool.length) return;
  $('reviewDialog').close();
  state.script = summary.script;
  startQuiz('review',pool,summary.kind,summary.wordAnswerMode);
}

// Theme + settings
$('themeToggle').addEventListener('click', () => setThemeMenu($('themeMenu').hidden));
for (const button of document.querySelectorAll('[data-palette]')) button.addEventListener('click', () => {
  applyTheme(button.dataset.palette); save(); setThemeMenu(false); $('themeToggle').focus();
});
document.addEventListener('pointerdown', event => {
  if (!$('themePicker').contains(event.target)) setThemeMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('themeMenu').hidden) {
    setThemeMenu(false);
    $('themeToggle').focus();
    event.preventDefault();
    event.stopPropagation();
  }
}, true);
$('languageSelect').addEventListener('change', e => changeLanguage(e.target.value));
window.addEventListener('languagechange', () => {
  if (state.languagePreference === 'auto') {
    changeLanguage(detectBrowserLanguage(), false);
    save();
    refreshUpdateUi();
  }
});
$('elapsedToggle').addEventListener('click', () => {
  state.showElapsedClock = !state.showElapsedClock;
  if (state.quiz) syncElapsedClock(state.quiz);
  save();
});
$('timerSetting').addEventListener('change', e => { state.timerSetting = e.target.value; updateCustomTimerVisibility(); save(); });
$('rapidFireEnabled').addEventListener('change', e => {
  state.rapidFireEnabled = e.target.checked;
  updateRapidFireSettings();
  if (state.rapidFireEnabled) configuredRapidFireSeconds();
  save();
});
$('rapidFireSeconds').addEventListener('input', e => {
  state.rapidFireSeconds = e.target.value;
  if (state.rapidFireEnabled) configuredRapidFireSeconds();
  save();
});
$('rapidFirePause').addEventListener('click', toggleTimerPause);
$('guessLimit').addEventListener('input', () => {
  state.guessLimit = $('guessLimit').value;
  if (state.timerSetting === 'guesses') configuredGuessLimit();
  save();
});
for (const id of ['customHours','customMinutes']) $(id).addEventListener('input', () => {
  state.customHours = $('customHours').value;
  state.customMinutes = $('customMinutes').value;
  if (state.timerSetting === 'custom') customTimerSeconds();
  save();
});
$('wordAnswerMode').addEventListener('change', e => { state.wordAnswerMode = e.target.value; save(); });
for (const script of SCRIPTS) $('tab'+script[0].toUpperCase()+script.slice(1)).addEventListener('click', () => selectScript(script));
document.querySelector('.tabs').addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const direction = e.key === 'ArrowRight' ? 1 : -1;
  selectScript(SCRIPTS[(SCRIPTS.indexOf(state.script)+direction+SCRIPTS.length)%SCRIPTS.length]);
  $('tab'+state.script[0].toUpperCase()+state.script.slice(1)).focus();
});
$('search').addEventListener('input',render);
// Click-and-drag selection, like painting across cells. The first tile decides
// whether this stroke selects or clears. Each tile is visited at most once.
// We update tile styling in place while dragging so re-rendering cannot interrupt
// the active pointer, then save / update counters once the stroke finishes.
let selectionStroke = null;
let lastConsumedClick = null;
const categoriesEl = $('categories');
const intentionalTileTap = window.KTFTapGuard(categoriesEl);
function paintSelectionTile(tile) {
  const stroke = selectionStroke;
  if (!stroke || !tile || !categoriesEl.contains(tile) || !tile.classList.contains('kana-tile')) return;
  const kana = tile.dataset.kana;
  if (stroke.seen.has(kana)) return;
  stroke.seen.add(kana);
  const selected = state.selected[stroke.script];
  if (stroke.selecting) selected.add(kana);
  else selected.delete(kana);
  tile.setAttribute('aria-pressed', String(stroke.selecting));
  const item = catalogMap[stroke.script].get(kana);
  if (item) tile.setAttribute('aria-label', `${kana}, ${item.answer}${item.meaning ? ', '+item.meaning : ''}, ${stroke.selecting ? 'selected' : 'not selected'}`);
}
function paintAcrossPointer(from, to) {
  // Sample between move events so fast swipes don't miss tiles in the middle.
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(1, Math.ceil(distance / 10));
  for (let i = 1; i <= steps; i++) {
    const x = from.x + (to.x - from.x) * (i / steps);
    const y = from.y + (to.y - from.y) * (i / steps);
    const target = document.elementFromPoint(x, y);
    paintSelectionTile(target?.closest('.kana-tile'));
  }
}
function endSelectionStroke(event) {
  if (!selectionStroke || (event && event.pointerId !== selectionStroke.pointerId)) return;
  const oldStroke = selectionStroke;
  selectionStroke = null;
  // Pointer-generated click after a paint stroke must not toggle the first tile again.
  lastConsumedClick = {pointerId:oldStroke.pointerId, kana:oldStroke.firstKana, when:performance.now()};
  if (categoriesEl.hasPointerCapture?.(oldStroke.pointerId)) {
    categoriesEl.releasePointerCapture(oldStroke.pointerId);
  }
  if (oldStroke.seen.size) selectionChanged();
}
categoriesEl.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.pointerType !== 'mouse') return;
  const tile = event.target.closest('.kana-tile');
  if (!tile || !categoriesEl.contains(tile)) return;
  event.preventDefault();
  selectionStroke = {
    pointerId: event.pointerId, script: state.script, pointerType: event.pointerType,
    firstKana: tile.dataset.kana,
    selecting: !state.selected[state.script].has(tile.dataset.kana),
    seen: new Set(), last: { x: event.clientX, y: event.clientY }
  };
  paintSelectionTile(tile);
  categoriesEl.setPointerCapture(event.pointerId);
});
categoriesEl.addEventListener('pointermove', event => {
  if (!selectionStroke || selectionStroke.pointerId !== event.pointerId) return;
  const next = { x: event.clientX, y: event.clientY };
  paintAcrossPointer(selectionStroke.last, next);
  selectionStroke.last = next;
});
categoriesEl.addEventListener('pointerup', event => {
  if (!selectionStroke || selectionStroke.pointerId !== event.pointerId) return;
  paintAcrossPointer(selectionStroke.last, { x: event.clientX, y: event.clientY });
  endSelectionStroke(event);
});
categoriesEl.addEventListener('pointercancel', endSelectionStroke);
categoriesEl.addEventListener('lostpointercapture', endSelectionStroke);
categoriesEl.addEventListener('dragstart', event => {
  if (event.target.closest('.kana-tile')) event.preventDefault();
});
categoriesEl.addEventListener('click',e => {
  const button = e.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'toggle') {
    if (!intentionalTileTap(e)) return;
    // Pointer interactions (including taps) were processed at pointerdown.
    // Keep keyboard / accessibility clicks working (detail === 0).
    if (e.detail !== 0 && lastConsumedClick && performance.now() - lastConsumedClick.when < 1200 &&
        (typeof e.pointerId === 'number' ? e.pointerId === lastConsumedClick.pointerId : e.target.closest('.kana-tile')?.dataset.kana === lastConsumedClick.kana)) {
      lastConsumedClick = null;
      return;
    }
    updateSelection([button.dataset.kana], 'toggle');
  } else {
    updateSelection(currentVisible().filter(item => item.category === button.dataset.category).map(item => item.kana), button.dataset.action === 'add-group' ? 'add' : 'remove');
  }
});
$('selectAll').addEventListener('click', () => updateSelection(currentVisible().map(item => item.kana), 'add'));
$('clearAll').addEventListener('click', () => updateSelection(currentVisible().map(item => item.kana), 'remove'));
$('randomTen').addEventListener('click', () => {
  const subset = shuffle(currentVisible()).slice(0,10);
  state.selected[state.script] = new Set(subset.map(x => x.kana));
  selectionChanged(true);toast(t('toastSelect',{count:subset.length}));
});
$('learnButton').addEventListener('click', () => startQuiz('learn'));
$('startButton').addEventListener('click', () => startQuiz('practice'));
$('onePassButton').addEventListener('click', () => startQuiz('daily'));
$('openWordsButton').addEventListener('click', () => { render(); $('wordsDialog').showModal(); });
$('browseWordsButton').addEventListener('click',()=>{
  $('wordsDialog').close();
  $('wordLibrarySearch').value='';
  $('wordLibraryFilter').value='all';
  updateWordLibraryLanguage();
  renderWordLibrary();
  $('wordLibraryDialog').showModal();
  $('wordLibrarySearch').focus();
});
$('closeWordLibrary').addEventListener('click',()=>$('wordLibraryDialog').close());
$('wordLibraryBack').addEventListener('click',()=>{
  $('wordLibraryDialog').close();
  render();
  $('wordsDialog').showModal();
  $('browseWordsButton').focus();
});
$('wordLibrarySearch').addEventListener('input',renderWordLibrary);
$('wordLibraryFilter').addEventListener('change',renderWordLibrary);
$('wordLibraryDialog').addEventListener('click',event=>{if(event.target===$('wordLibraryDialog'))$('wordLibraryDialog').close();});
$('closeWordsDialog').addEventListener('click', () => $('wordsDialog').close());
$('cancelWordsDialog').addEventListener('click', () => $('wordsDialog').close());
$('wordsDialog').addEventListener('click', e => { if (e.target === $('wordsDialog')) $('wordsDialog').close(); });
function wordSessionSettingsValid() {
  if (state.timerSetting === 'guesses' && configuredGuessLimit() === null) {
    $('wordsDialog').close();
    toast(t('toastBadGuesses'));
    $('guessLimit').focus();
    return;
  }
  if (state.timerSetting === 'custom' && customTimerSeconds() === null) {
    $('wordsDialog').close();
    toast(t('toastBadTimerBefore'));
    $('customMinutes').focus();
    return;
  }
  if (state.rapidFireEnabled && configuredRapidFireSeconds() === null) {
    $('wordsDialog').close(); toast(t('toastBadRapidFire')); $('rapidFireSeconds').focus(); return false;
  }
  return true;
}
$('wordsButton').addEventListener('click', () => {
  if (!wordSessionSettingsValid()) return;
  $('wordsDialog').close();
  startQuiz('words');
});
$('travelWordsButton').addEventListener('click', () => {
  if (!wordSessionSettingsValid()) return;
  $('wordsDialog').close();
  startQuiz('words', travelWords(), 'words');
});
$('travelPreset').addEventListener('click', () => {
  if (state.script !== 'kanji') return;
  const list = travelKanji();
  const added = list.filter(kana => !state.selected.kanji.has(kana)).length;
  updateSelection(list, 'add');
  toast(state.language === 'es' ? `Travel Essentials: ${list.length} kanjis seleccionados (${added} nuevos)` : `Travel Essentials: ${list.length} kanji selected (${added} new)`);
});
$('guidedNext').addEventListener('click', advanceQuestion);
$('stopButton').addEventListener('click', () => stopQuiz());
$('finishLessonButton').addEventListener('click', () => stopQuiz());
$('pauseTimerButton').addEventListener('click', toggleTimerPause);
$('backToSelection').addEventListener('click', backToSelection);
$('practiceAgain').addEventListener('click', () => {
  const last = state.lastSummary;
  if (!last) return;
  state.script = last.script;
  startQuiz(last.mode, last.pool, last.kind, last.wordAnswerMode);
});
$('reviewMistakesButton').addEventListener('click',openReviewDialog);
$('homeLink').addEventListener('click', e => {e.preventDefault(); backToSelection();});
$('answerForm').addEventListener('submit', e => {
  e.preventDefault();
  if (state.quiz?.phase === 'result') advanceQuestion();
  else if (state.quiz?.phase === 'question') reveal(false);
});
$('skipButton').addEventListener('click', () => reveal(true));
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && state.quiz) { e.preventDefault();stopQuiz(); }
  if (e.key === 'Enter' && state.quiz?.phase === 'guided' && !e.repeat && e.target !== $('guidedNext')) {
    e.preventDefault();advanceQuestion();
  }
});
$('closeReview').addEventListener('click', () => $('reviewDialog').close());
$('cancelReview').addEventListener('click', () => $('reviewDialog').close());
$('reviewItems').addEventListener('change', e => {
  const input = e.target.closest('[data-review-id]');
  if (!input) return;
  if (input.checked) state.reviewSelection.add(input.dataset.reviewId);
  else state.reviewSelection.delete(input.dataset.reviewId);
  updateReviewCount();
});
function setReviewSelection(checked) {
  state.reviewSelection = new Set(checked ? state.lastSummary.hardest.map(x => x.item.id) : []);
  $('reviewItems').querySelectorAll('input').forEach(input => { input.checked = checked; });
  updateReviewCount();
}
$('reviewSelectAll').addEventListener('click', () => setReviewSelection(true));
$('reviewClearAll').addEventListener('click', () => setReviewSelection(false));
$('beginReview').addEventListener('click',beginReview);
window.KTFBridge = {
  catalog,
  words,
  travelKanji,
  travelWords,
  renderKanjiBreakdown,
  eligibleWords,
  wordMeanings,
  itemMeaning,
  getSettings: () => structuredClone(payload()),
  getLanguage: () => state.language,
  getCharacterSelection: () => Object.fromEntries(SCRIPTS.map(script => [script,[...state.selected[script]]])),
  applyCharacterSelection: selection => {
    if (!selection || state.quiz) return false;
    for (const script of SCRIPTS) {
      const values = Array.isArray(selection[script]) ? selection[script] : [];
      state.selected[script] = new Set(values.filter(value => typeof value === 'string' && catalogMap[script].has(value)));
    }
    unlockedWordsCache = null;
    render();
    save();
    document.dispatchEvent(new Event('ktf:selectionchange'));
    return true;
  },
  isQuizActive: () => Boolean(state.quiz),
  isSelectionActive: () => Boolean(selectionStroke),
  applySettings: settings => {
    if (!settings || state.quiz) return false;
    applySavedData(settings);
    changeLanguage(state.language, false);
    render();
    save();
    return true;
  }
};
restore();
changeLanguage(state.language,false);
save();


/* Installable PWA: progressive enhancement for GitHub Pages and its subpaths. */
let deferredInstallPrompt = null;
const isInstalledPwa = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const installTranslations = {
  en: {
    button: 'Install', buttonTitle:'Install Kana Training Facility', eyebrow:'YOUR POCKET STUDY ROOM',
    title:'Install Kana Training Facility', intro:'Add this study app to your home screen for quick access. After your first visit, it also works offline.',
    androidTitle:'On Android / Chrome', android:'Use Chrome’s menu (⋮) and choose “Install app” or “Add to Home screen”.',
    iphoneTitle:'On iPhone / iPad', iphone:'Tap Share in Safari (or Chrome), then “Add to Home Screen”. In Safari, enable “Open as Web App” when available.',
    desktopTitle:'On desktop / Chrome', desktop:'Use the Install icon in the address bar, or find Install in the Chrome menu.',
    localTitle:'Publish it first', local:'Install from your HTTPS GitHub Pages URL, not by double-clicking the HTML file.',
    done:'Got it!', close:'Close installation help', installed:'Installed successfully!', notAvailable:'If the install prompt is not offered yet, use your browser’s menu.'
  },
  es: {
    button:'Instalar',buttonTitle:'Instalar Kana Training Facility',eyebrow:'TU ESPACIO DE ESTUDIO PORTÁTIL',
    title:'Instalar Kana Training Facility',intro:'Agregá esta aplicación a tu pantalla de inicio para abrirla directamente. Después de la primera visita también funciona sin conexión.',
    androidTitle:'En Android / Chrome', android:'Abrí el menú de Chrome (⋮) y elegí «Instalar aplicación» o «Agregar a pantalla principal».',
    iphoneTitle:'En iPhone / iPad', iphone:'Tocá Compartir en Safari (o Chrome) y después «Agregar a inicio». En Safari, activá «Abrir como app web» si aparece.',
    desktopTitle:'En computadora / Chrome', desktop:'Usá el ícono de instalación de la barra de direcciones o la opción Instalar del menú de Chrome.',
    localTitle:'Primero publicala',local:'La instalación funciona desde tu URL HTTPS de GitHub Pages, no abriendo el HTML con doble clic.',
    done:'¡Entendido!',close:'Cerrar instrucciones',installed:'¡Aplicación instalada!',notAvailable:'Si todavía no aparece la instalación, usá el menú del navegador.'
  }
};
function refreshInstallUi() {
  const i = installTranslations[state.language] || installTranslations.en;
  const installButton = $('installAppButton');
  installButton.hidden = isInstalledPwa();
  $('installAppLabel').textContent = i.button;
  installButton.title = i.buttonTitle;
  installButton.setAttribute('aria-label',i.buttonTitle);
  $('installEyebrow').textContent = i.eyebrow;
  $('installDialogTitle').textContent = i.title;
  $('installDialogDescription').textContent = i.intro;
  $('dismissInstallDialog').textContent = i.done;
  $('closeInstallDialog').setAttribute('aria-label', i.close);
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(navigator.userAgent);
  const hint = location.protocol === 'file:' ? [i.localTitle, i.local] : isIOS ? [i.iphoneTitle, i.iphone] : isAndroid ? [i.androidTitle, i.android] : [i.desktopTitle, i.desktop];
  const tips = $('installPlatformTips');
  tips.replaceChildren();
  const strong = document.createElement('strong'); strong.textContent = hint[0];
  const paragraph = document.createElement('p'); paragraph.textContent = hint[1];
  tips.append(strong, paragraph);
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  refreshInstallUi();
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  $('installDialog').close();
  refreshInstallUi();
  toast(installTranslations[state.language].installed);
});
$('installAppButton').addEventListener('click', async () => {
  if (deferredInstallPrompt) {
    const prompt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    await prompt.prompt();
    // Some browsers return the chosen outcome asynchronously.
    if (prompt.userChoice) await prompt.userChoice;
  } else {
    refreshInstallUi();
    $('installDialog').showModal();
  }
});
$('closeInstallDialog').addEventListener('click', () => $('installDialog').close());
$('dismissInstallDialog').addEventListener('click', () => $('installDialog').close());
$('installDialog').addEventListener('click', e => { if (e.target === $('installDialog')) $('installDialog').close(); });
$('languageSelect').addEventListener('change', refreshInstallUi);
$('languageSelect').addEventListener('change', refreshUpdateUi);
refreshInstallUi();
/* PWA updates: do not interrupt studying. When a new version is waiting,
   ask in the user's language and activate it only after they choose Update. */
let pendingUpdateWorker = null;
let updateWasDismissed = false;
let updateReloadRequested = false;
const UPDATE_STRINGS = {
  en: {
    title: 'Update available!',
    text: 'A new version of Kana Training Facility is ready.',
    apply: 'Update now', dismiss: 'Later',
    confirm: 'Updating reloads the app and ends your current practice. Update now?'
  },
  es: {
    title: '¡Actualización disponible!',
    text: 'Hay una nueva versión de Kana Training Facility lista para instalar.',
    apply: 'Actualizar ahora', dismiss: 'Más tarde',
    confirm: 'La actualización recarga la app y termina tu práctica actual. ¿Actualizar ahora?'
  }
};
function refreshUpdateUi() {
  const strings = UPDATE_STRINGS[state.language] || UPDATE_STRINGS.en;
  $('updateNoticeTitle').textContent = strings.title;
  $('updateNoticeText').textContent = strings.text;
  $('applyUpdateButton').textContent = strings.apply;
  $('dismissUpdateButton').textContent = strings.dismiss;
  $('updateNotice').hidden = !pendingUpdateWorker || updateWasDismissed;
}
function offerPwaUpdate(worker) {
  if (!worker || worker.state === 'redundant') return;
  if (pendingUpdateWorker !== worker) updateWasDismissed = false;
  pendingUpdateWorker = worker;
  refreshUpdateUi();
}
$('dismissUpdateButton').addEventListener('click', () => {
  updateWasDismissed = true;
  refreshUpdateUi();
});
$('applyUpdateButton').addEventListener('click', () => {
  if (!pendingUpdateWorker) return;
  if (state.quiz && !$('quizScreen').hidden && !window.confirm(UPDATE_STRINGS[state.language].confirm)) return;
  updateReloadRequested = true;
  $('applyUpdateButton').disabled = true;
  // The waiting worker will take control and only then will the app reload.
  pendingUpdateWorker.postMessage({type: 'SKIP_WAITING'});
});
if ('serviceWorker' in navigator && ['https:','http:'].includes(location.protocol)) {
  let updateRegistration = null;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // A first-time install can also take control; only reload when requested.
    if (updateReloadRequested) window.location.reload();
  });
  const watchRegistration = registration => {
    updateRegistration = registration;
    if (registration.waiting && navigator.serviceWorker.controller) offerPwaUpdate(registration.waiting);
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          offerPwaUpdate(registration.waiting || installing);
        }
      });
    });
    // Ask for fresh updates when the user comes back online / foregrounds the app.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && navigator.onLine) registration.update().catch(() => {});
    });
    window.addEventListener('online', () => registration.update().catch(() => {}));
    // Browsers also check periodically by themselves, but this helps an app
    // that's kept open for a long time.
    setInterval(() => {
      if (!document.hidden && navigator.onLine) registration.update().catch(() => {});
    }, 60 * 60 * 1000);
  };
  refreshUpdateUi();
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', {scope: './', updateViaCache: 'none'})
      .then(registration => {
        watchRegistration(registration);
        registration.update().catch(() => {});
      })
      .catch(error => console.warn('Offline cache could not be enabled:', error));
  });
}

// Mobile: the collection tabs become a horizontally scrollable strip.
// Keep the active tab visible inside it (no effect when nothing overflows).
(() => {
  const strip = document.getElementById('studyTabs');
  if (!strip || typeof MutationObserver !== 'function') return;
  const reveal = () => {
    if (strip.scrollWidth <= strip.clientWidth + 1) return;
    const active = strip.querySelector('[aria-selected="true"]');
    if (!active) return;
    const left = active.offsetLeft - strip.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollTo({left: Math.max(0, left - 12), behavior: 'smooth'});
    else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollTo({left: right - strip.clientWidth + 12, behavior: 'smooth'});
  };
  new MutationObserver(reveal).observe(strip, {subtree: true, attributes: true, attributeFilter: ['aria-selected']});
  window.addEventListener('resize', reveal);
  reveal();
})();
