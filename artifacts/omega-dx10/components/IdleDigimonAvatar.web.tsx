import type { ModelViewerElement } from '@google/model-viewer';
import { createElement, useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import { getDigimonModelKey } from '@/constants/digimonModelKeys';
import type { IdleDigimonAvatarProps, StaticAssetModelProps } from './IdleDigimonAvatar';
import { BANCO_AUTO_ORBIT, BANCO_AUTO_ORBIT_LIMIT, BANCO_FIELD_OF_VIEW, getBancoModelScale, getDigimonPreviewScale } from './bancoAvatarSizing';

const MODELS = new Map<string, number>([
  ['sunmon', require('../assets/models/sunmon.glb')],
  ['moonmon', require('../assets/models/moonmon.glb')],
  ['agumonx', require('../assets/models/agumon-x.glb')],
  ['blackagumonx', require('../assets/models/black-agumon-x.glb')],
  ['piyomon', require('../assets/models/piyomon.glb')],
]);

const FRAMED_MODELS = new Map<string, number>([
  ['conomon', require('../assets/models/conomon.glb')],
  ['cherubimonx', require('../assets/models/cherubimonx.glb')],
  ['evilcherubimonx', require('../assets/models/evilcherubimonx.glb')],
  ['armadillomon', require('../assets/models/armadillomon.glb')],
  ['armageddemon', require('../assets/models/armageddemon.glb')],
  ['bancholeomon', require('../assets/models/bancholeomon.glb')],
  ['barbamon', require('../assets/models/barbamon.glb')],
  ['beelzemon', require('../assets/models/beelzemon.glb')],
  ['beelzemonblastmode', require('../assets/models/beelzemonblastmode.glb')],
  ['belphemonragemode', require('../assets/models/belphemonragemode.glb')],
  ['belphemonsleepmode', require('../assets/models/belphemonsleepmode.glb')],
  ['blackgreymon', require('../assets/models/blackgreymon.glb')],
  ['blackkingnumemon', require('../assets/models/blackkingnumemon.glb')],
  ['blackmetalgreymon', require('../assets/models/blackmetalgreymon.glb')],
  ['bluemeramon', require('../assets/models/bluemeramon.glb')],
  ['chaosdromon', require('../assets/models/chaosdromon.glb')],
  ['chaosgallantmon', require('../assets/models/chaosgallantmon.glb')],
  ['coredramonblue', require('../assets/models/coredramonblue.glb')],
  ['coredramongreen', require('../assets/models/coredramongreen.glb')],
  ['crusadermon', require('../assets/models/crusadermon.glb')],
  ['cyclonemon', require('../assets/models/cyclonemon.glb')],
  ['daemon', require('../assets/models/daemon.glb')],
  ['dracomon', require('../assets/models/dracomon.glb')],
  ['duramon', require('../assets/models/duramon.glb')],
  ['durandamon', require('../assets/models/durandamon.glb')],
  ['ebemon', require('../assets/models/ebemon.glb')],
  ['etemon', require('../assets/models/etemon.glb')],
  ['gankoomon', require('../assets/models/gankoomon.glb')],
  ['gazimon', require('../assets/models/gazimon.glb')],
  ['gigadramon', require('../assets/models/gigadramon.glb')],
  ['goblimon', require('../assets/models/goblimon.glb')],
  ['goldnumemon', require('../assets/models/goldnumemon.glb')],
  ['grankuwagamon', require('../assets/models/grankuwagamon.glb')],
  ['granlocomon', require('../assets/models/granlocomon.glb')],
  ['grapleomon', require('../assets/models/grapleomon.glb')],
  ['groundramon', require('../assets/models/groundramon.glb')],
  ['herculeskabuterimon', require('../assets/models/herculeskabuterimon.glb')],
  ['icedevimon', require('../assets/models/icedevimon.glb')],
  ['iceleomon', require('../assets/models/iceleomon.glb')],
  ['jijimon', require('../assets/models/jijimon.glb')],
  ['kentaurosmonx', require('../assets/models/kentaurosmonx.glb')],
  ['kingetemon', require('../assets/models/kingetemon.glb')],
  ['kudamon', require('../assets/models/kudamon.glb')],
  ['kuramon', require('../assets/models/kuramon.glb')],
  ['ladydevimon', require('../assets/models/ladydevimon.glb')],
  ['leomon', require('../assets/models/leomon.glb')],
  ['leopardmonleopardmode', require('../assets/models/leopardmonleopardmode.glb')],
  ['leopardmonx', require('../assets/models/leopardmonx.glb')],
  ['leviamon', require('../assets/models/leviamon.glb')],
  ['lilithmon', require('../assets/models/lilithmon.glb')],
  ['lopmon', require('../assets/models/lopmon.glb')],
  ['mamemon', require('../assets/models/mamemon.glb')],
  ['marineangemon', require('../assets/models/marineangemon.glb')],
  ['meramon', require('../assets/models/meramon.glb')],
  ['metaletemon', require('../assets/models/metaletemon.glb')],
  ['metalmamemon', require('../assets/models/metalmamemon.glb')],
  ['metaltyrannomon', require('../assets/models/metaltyrannomon.glb')],
  ['minervamon', require('../assets/models/minervamon.glb')],
  ['monzaemon', require('../assets/models/monzaemon.glb')],
  ['motimon', require('../assets/models/motimon.glb')],
  ['nanimon', require('../assets/models/nanimon.glb')],
  ['okuwamon', require('../assets/models/okuwamon.glb')],
  ['omnimonzwart', require('../assets/models/omnimonzwart.glb')],
  ['pabumon', require('../assets/models/pabumon.glb')],
  ['pagumon', require('../assets/models/pagumon.glb')],
  ['pandamon', require('../assets/models/pandamon.glb')],
  ['platinumnumemon', require('../assets/models/platinumnumemon.glb')],
  ['platinumsukamon', require('../assets/models/platinumsukamon.glb')],
  ['princemamemon', require('../assets/models/princemamemon.glb')],
  ['puppetmon', require('../assets/models/puppetmon.glb')],
  ['rusttyranomon', require('../assets/models/rusttyranomon.glb')],
  ['shellnumemon', require('../assets/models/shellnumemon.glb')],
  ['shoutmon', require('../assets/models/shoutmon.glb')],
  ['slayerdramon', require('../assets/models/slayerdramon.glb')],
  ['sorcermon', require('../assets/models/sorcermon.glb')],
  ['superstarmon', require('../assets/models/superstarmon.glb')],
  ['susanoomon', require('../assets/models/susanoomon.glb')],
  ['syakomon', require('../assets/models/syakomon.glb')],
  ['vademon', require('../assets/models/vademon.glb')],
  ['wanyamon', require('../assets/models/wanyamon.glb')],
  ['waspmon', require('../assets/models/waspmon.glb')],
  ['wingdramon', require('../assets/models/wingdramon.glb')],
  ['zubaeagermon', require('../assets/models/zubaeagermon.glb')],
  ['zubamon', require('../assets/models/zubamon.glb')],
  ['akatorimon', require('../assets/models/akatorimon.glb')],
  ['algomonultimate', require('../assets/models/algomonultimate.glb')],
  ['ancientgarurumon', require('../assets/models/ancientgarurumon.glb')],
  ['ancientgreymon', require('../assets/models/ancientgreymon.glb')],
  ['argomonmega', require('../assets/models/argomonmega.glb')],
  ['arresterdramon', require('../assets/models/arresterdramon.glb')],
  ['azulongmon', require('../assets/models/azulongmon.glb')],
  ['baihumon', require('../assets/models/baihumon.glb')],
  ['bakemon', require('../assets/models/bakemon.glb')],
  ['banchogolemon', require('../assets/models/banchogolemon.glb')],
  ['bancholillymon', require('../assets/models/bancholillymon.glb')],
  ['banchostingmon', require('../assets/models/banchostingmon.glb')],
  ['beelzemonx', require('../assets/models/beelzemonx.glb')],
  ['blackagumon', require('../assets/models/blackagumon.glb')],
  ['blackwargreymon', require('../assets/models/blackwargreymon.glb')],
  ['blackwargrowlmon', require('../assets/models/blackwargrowlmon.glb')],
  ['blitzgreymon', require('../assets/models/blitzgreymon.glb')],
  ['boarmon', require('../assets/models/boarmon.glb')],
  ['boltmon', require('../assets/models/boltmon.glb')],
  ['bombernanimon', require('../assets/models/bombernanimon.glb')],
  ['breakdramon', require('../assets/models/breakdramon.glb')],
  ['bullmon', require('../assets/models/bullmon.glb')],
  ['caturamon', require('../assets/models/caturamon.glb')],
  ['cherrymon', require('../assets/models/cherrymon.glb')],
  ['clockmon', require('../assets/models/clockmon.glb')],
  ['craniummonx', require('../assets/models/craniummonx.glb')],
  ['cresgarurumon', require('../assets/models/cresgarurumon.glb')],
  ['diaboromon', require('../assets/models/diaboromon.glb')],
  ['doumon', require('../assets/models/doumon.glb')],
  ['dynasmonx', require('../assets/models/dynasmonx.glb')],
  ['ebonwumon', require('../assets/models/ebonwumon.glb')],
  ['elecmon', require('../assets/models/elecmon.glb')],
  ['elecmonviolet', require('../assets/models/elecmonviolet.glb')],
  ['filmon', require('../assets/models/filmon.glb')],
  ['fugamon', require('../assets/models/fugamon.glb')],
  ['gabumonbondoffriendship', require('../assets/models/gabumonbondoffriendship.glb')],
  ['geremon', require('../assets/models/geremon.glb')],
  ['goldveedramon', require('../assets/models/goldveedramon.glb')],
  ['gotsumon', require('../assets/models/gotsumon.glb')],
  ['gulfmon', require('../assets/models/gulfmon.glb')],
  ['gumdramon', require('../assets/models/gumdramon.glb')],
  ['heavyleomon', require('../assets/models/heavyleomon.glb')],
  ['herissmon', require('../assets/models/herissmon.glb')],
  ['huanglongmon', require('../assets/models/huanglongmon.glb')],
  ['indramon', require('../assets/models/indramon.glb')],
  ['infermon', require('../assets/models/infermon.glb')],
  ['jazamon', require('../assets/models/jazamon.glb')],
  ['jazardmon', require('../assets/models/jazardmon.glb')],
  ['jazarichmon', require('../assets/models/jazarichmon.glb')],
  ['jesmon', require('../assets/models/jesmon.glb')],
  ['jesmonx', require('../assets/models/jesmonx.glb')],
  ['keramon', require('../assets/models/keramon.glb')],
  ['kokomon', require('../assets/models/kokomon.glb')],
  ['kumbhiramon', require('../assets/models/kumbhiramon.glb')],
  ['kuwagamon', require('../assets/models/kuwagamon.glb')],
  ['kuzuhamon', require('../assets/models/kuzuhamon.glb')],
  ['kuzuhamonmikomode', require('../assets/models/kuzuhamonmikomode.glb')],
  ['lavogaritamon', require('../assets/models/lavogaritamon.glb')],
  ['lavorvomon', require('../assets/models/lavorvomon.glb')],
  ['loaderliomon', require('../assets/models/loaderliomon.glb')],
  ['lynxmon', require('../assets/models/lynxmon.glb')],
  ['majiramon', require('../assets/models/majiramon.glb')],
  ['makuramon', require('../assets/models/makuramon.glb')],
  ['megakabuterimon', require('../assets/models/megakabuterimon.glb')],
  ['megakabuterimonblue', require('../assets/models/megakabuterimonblue.glb')],
  ['meicoomon', require('../assets/models/meicoomon.glb')],
  ['meicrackmon', require('../assets/models/meicrackmon.glb')],
  ['meicrackmonviciousmode', require('../assets/models/meicrackmonviciousmode.glb')],
  ['mephistomon', require('../assets/models/mephistomon.glb')],
  ['metabee', require('../assets/models/metabee.glb')],
  ['metallicdramon', require('../assets/models/metallicdramon.glb')],
  ['mihiramon', require('../assets/models/mihiramon.glb')],
  ['mitamamon', require('../assets/models/mitamamon.glb')],
  ['muchomon', require('../assets/models/muchomon.glb')],
  ['noblepumpkinmon', require('../assets/models/noblepumpkinmon.glb')],
  ['numemon', require('../assets/models/numemon.glb')],
  ['omedamon', require('../assets/models/omedamon.glb')],
  ['omekamon', require('../assets/models/omekamon.glb')],
  ['omnimonmercifulmode', require('../assets/models/omnimonmercifulmode.glb')],
  ['opossummon', require('../assets/models/opossummon.glb')],
  ['orochimon', require('../assets/models/orochimon.glb')],
  ['pajiramon', require('../assets/models/pajiramon.glb')],
  ['prairiemon', require('../assets/models/prairiemon.glb')],
  ['pusumon', require('../assets/models/pusumon.glb')],
  ['pusurimon', require('../assets/models/pusurimon.glb')],
  ['quetzalmon', require('../assets/models/quetzalmon.glb')],
  ['rabbitmon', require('../assets/models/rabbitmon.glb')],
  ['raguelmon', require('../assets/models/raguelmon.glb')],
  ['rasenmon', require('../assets/models/rasenmon.glb')],
  ['rasenmonfurymode', require('../assets/models/rasenmonfurymode.glb')],
  ['rasielmon', require('../assets/models/rasielmon.glb')],
  ['rokusho', require('../assets/models/rokusho.glb')],
  ['saberleomon', require('../assets/models/saberleomon.glb')],
  ['sagittarimon', require('../assets/models/sagittarimon.glb')],
  ['samudramonfierceblademode', require('../assets/models/samudramonfierceblademode.glb')],
  ['sandiramon', require('../assets/models/sandiramon.glb')],
  ['shadowtoyagumon', require('../assets/models/shadowtoyagumon.glb')],
  ['sheepmon', require('../assets/models/sheepmon.glb')],
  ['skullmeramon', require('../assets/models/skullmeramon.glb')],
  ['skullsatamon', require('../assets/models/skullsatamon.glb')],
  ['snowagumon', require('../assets/models/snowagumon.glb')],
  ['stefilmon', require('../assets/models/stefilmon.glb')],
  ['sukamon', require('../assets/models/sukamon.glb')],
  ['swanmon', require('../assets/models/swanmon.glb')],
  ['tapirmon', require('../assets/models/tapirmon.glb')],
  ['titamon', require('../assets/models/titamon.glb')],
  ['tsumemon', require('../assets/models/tsumemon.glb')],
  ['turuiemon', require('../assets/models/turuiemon.glb')],
  ['tuskmon', require('../assets/models/tuskmon.glb')],
  ['vajramon', require('../assets/models/vajramon.glb')],
  ['vegiemon', require('../assets/models/vegiemon.glb')],
  ['vikaralamon', require('../assets/models/vikaralamon.glb')],
  ['volcanicdramon', require('../assets/models/volcanicdramon.glb')],
  ['vorvomon', require('../assets/models/vorvomon.glb')],
  ['waruseadramon', require('../assets/models/waruseadramon.glb')],
  ['whamon', require('../assets/models/whamon.glb')],
  ['wizardmon', require('../assets/models/wizardmon.glb')],
  ['yggdrasill7d6', require('../assets/models/yggdrasill7d6.glb')],
  ['zhuqiaomon', require('../assets/models/zhuqiaomon.glb')],
  ['andromon', require('../assets/models/andromon.glb')],
  ['bearmon', require('../assets/models/bearmon.glb')],
  ['crowmon', require('../assets/models/crowmon.glb')],
  ['falcomon', require('../assets/models/falcomon.glb')],
  ['frigimon', require('../assets/models/frigimon.glb')],
  ['gekomon', require('../assets/models/gekomon.glb')],
  ['grizzmon', require('../assets/models/grizzmon.glb')],
  ['guardromon', require('../assets/models/guardromon.glb')],
  ['hagurumon', require('../assets/models/hagurumon.glb')],
  ['hiandromon', require('../assets/models/hiandromon.glb')],
  ['kamemon', require('../assets/models/kamemon.glb')],
  ['lalamon', require('../assets/models/lalamon.glb')],
  ['lilamon', require('../assets/models/lilamon.glb')],
  ['lotusmon', require('../assets/models/lotusmon.glb')],
  ['otamamon', require('../assets/models/otamamon.glb')],
  ['peckmon', require('../assets/models/peckmon.glb')],
  ['ravemon', require('../assets/models/ravemon.glb')],
  ['ravemonburstmode', require('../assets/models/ravemonburstmode.glb')],
  ['shakkoumon', require('../assets/models/shakkoumon.glb')],
  ['shogungekomon', require('../assets/models/shogungekomon.glb')],
  ['stingmon', require('../assets/models/stingmon.glb')],
  ['sunflowmon', require('../assets/models/sunflowmon.glb')],
  ['wormmon', require('../assets/models/wormmon.glb')],
  ['agumonbondofbravery', require('../assets/models/agumonbondofbravery.glb')],
  ['agumonsaver', require('../assets/models/agumonsaver.glb')],
  ['airdramon', require('../assets/models/airdramon.glb')],
  ['allomon', require('../assets/models/allomon.glb')],
  ['apocalymon', require('../assets/models/apocalymon.glb')],
  ['blackgabumon', require('../assets/models/blackgabumon.glb')],
  ['blackgarurumon', require('../assets/models/blackgarurumon.glb')],
  ['blackimperialdramonfm', require('../assets/models/blackimperialdramonfm.glb')],
  ['blackmetalgarurumon', require('../assets/models/blackmetalgarurumon.glb')],
  ['blackwargreymonx', require('../assets/models/blackwargreymonx.glb')],
  ['candlemon', require('../assets/models/candlemon.glb')],
  ['craniummon', require('../assets/models/craniummon.glb')],
  ['cyberdramon', require('../assets/models/cyberdramon.glb')],
  ['darktyranomon', require('../assets/models/darktyranomon.glb')],
  ['devidramon', require('../assets/models/devidramon.glb')],
  ['dinohumon', require('../assets/models/dinohumon.glb')],
  ['geogreymon', require('../assets/models/geogreymon.glb')],
  ['goldrapidmon', require('../assets/models/goldrapidmon.glb')],
  ['gulusgammamon', require('../assets/models/gulusgammamon.glb')],
  ['gummymon', require('../assets/models/gummymon.glb')],
  ['hououmonx', require('../assets/models/hououmonx.glb')],
  ['junomon', require('../assets/models/junomon.glb')],
  ['junomonhystericmode', require('../assets/models/junomonhystericmode.glb')],
  ['jupitermon', require('../assets/models/jupitermon.glb')],
  ['jupitermonwrapmode', require('../assets/models/jupitermonwrapmode.glb')],
  ['justimon', require('../assets/models/justimon.glb')],
  ['kimeramon', require('../assets/models/kimeramon.glb')],
  ['lovelyangemon', require('../assets/models/lovelyangemon.glb')],
  ['lucemon', require('../assets/models/lucemon.glb')],
  ['lucemonchaosmode', require('../assets/models/lucemonchaosmode.glb')],
  ['lucemonsatanmode', require('../assets/models/lucemonsatanmode.glb')],
  ['machinedramon', require('../assets/models/machinedramon.glb')],
  ['mastemon', require('../assets/models/mastemon.glb')],
  ['megadramon', require('../assets/models/megadramon.glb')],
  ['metalgarurumonx', require('../assets/models/metalgarurumonx.glb')],
  ['meteormon', require('../assets/models/meteormon.glb')],
  ['millenniummon', require('../assets/models/millenniummon.glb')],
  ['miragegaogamonburstmode', require('../assets/models/miragegaogamonburstmode.glb')],
  ['monodramon', require('../assets/models/monodramon.glb')],
  ['moonmillenniummon', require('../assets/models/moonmillenniummon.glb')],
  ['nyokimon', require('../assets/models/nyokimon.glb')],
  ['ogremon', require('../assets/models/ogremon.glb')],
  ['omegamonx', require('../assets/models/omegamonx.glb')],
  ['omnimonalterb', require('../assets/models/omnimonalterb.glb')],
  ['omnimonalters', require('../assets/models/omnimonalters.glb')],
  ['omnimonzwartdefeat', require('../assets/models/omnimonzwartdefeat.glb')],
  ['penguinmon', require('../assets/models/penguinmon.glb')],
  ['phantomon', require('../assets/models/phantomon.glb')],
  ['piedmon', require('../assets/models/piedmon.glb')],
  ['reppamon', require('../assets/models/reppamon.glb')],
  ['rizegreymon', require('../assets/models/rizegreymon.glb')],
  ['sakuyamonmaidmode', require('../assets/models/sakuyamonmaidmode.glb')],
  ['samudramon', require('../assets/models/samudramon.glb')],
  ['shadowweregarurumon', require('../assets/models/shadowweregarurumon.glb')],
  ['shinegreymon', require('../assets/models/shinegreymon.glb')],
  ['shinegreymonburstmode', require('../assets/models/shinegreymonburstmode.glb')],
  ['shinegreymonruinmode', require('../assets/models/shinegreymonruinmode.glb')],
  ['sinduramon', require('../assets/models/sinduramon.glb')],
  ['skullgreymon', require('../assets/models/skullgreymon.glb')],
  ['solarmon', require('../assets/models/solarmon.glb')],
  ['starmon', require('../assets/models/starmon.glb')],
  ['strikedramon', require('../assets/models/strikedramon.glb')],
  ['tankmon', require('../assets/models/tankmon.glb')],
  ['tigervespamon', require('../assets/models/tigervespamon.glb')],
  ['toyagumon', require('../assets/models/toyagumon.glb')],
  ['tsukaimon', require('../assets/models/tsukaimon.glb')],
  ['tyranomon', require('../assets/models/tyranomon.glb')],
  ['valdurmon', require('../assets/models/valdurmon.glb')],
  ['wargreymonx', require('../assets/models/wargreymonx.glb')],
  ['woodmon', require('../assets/models/woodmon.glb')],
  ['zeedmillenniummon', require('../assets/models/zeedmillenniummon.glb')],
  ['zerimon', require('../assets/models/zerimon.glb')],
  ['piddomon', require('../assets/models/piddomon.glb')],
  ['aquilamon', require('../assets/models/aquilamon.glb')],
  ['betamon', require('../assets/models/betamon.glb')],
  ['demidevimon', require('../assets/models/demidevimon.glb')],
  ['devimon', require('../assets/models/devimon.glb')],
  ['gaogamon', require('../assets/models/gaogamon.glb')],
  ['gaomon', require('../assets/models/gaomon.glb')],
  ['gargomon', require('../assets/models/gargomon.glb')],
  ['hawkmon', require('../assets/models/hawkmon.glb')],
  ['kyubimon', require('../assets/models/kyubimon.glb')],
  ['machgaogamon', require('../assets/models/machgaogamon.glb')],
  ['malomyotismon', require('../assets/models/malomyotismon.glb')],
  ['megagargomon', require('../assets/models/megagargomon.glb')],
  ['megaseadramon', require('../assets/models/megaseadramon.glb')],
  ['metalseadramon', require('../assets/models/metalseadramon.glb')],
  ['miragegaogamon', require('../assets/models/miragegaogamon.glb')],
  ['myotismon', require('../assets/models/myotismon.glb')],
  ['rapidmon', require('../assets/models/rapidmon.glb')],
  ['renamon', require('../assets/models/renamon.glb')],
  ['sakuyamon', require('../assets/models/sakuyamon.glb')],
  ['seadramon', require('../assets/models/seadramon.glb')],
  ['silphymon', require('../assets/models/silphymon.glb')],
  ['taomon', require('../assets/models/taomon.glb')],
  ['tentomon', require('../assets/models/tentomon.glb')],
  ['terriermon', require('../assets/models/terriermon.glb')],
  ['valkyrimon', require('../assets/models/valkyrimon.glb')],
  ['venommyotismon', require('../assets/models/venommyotismon.glb')],
  ['dodomon', require('../assets/models/dodomon.glb')],
  ['dorugreymon', require('../assets/models/dorugreymon.glb')],
  ['coronamon', require('../assets/models/coronamon.glb')],
  ['firamon', require('../assets/models/firamon.glb')],
  ['flaremon', require('../assets/models/flaremon.glb')],
  ['apollomon', require('../assets/models/apollomon.glb')],
  ['gracenovamon', require('../assets/models/gracenovamon.glb')],
  ['birdramon', require('../assets/models/birdramon.glb')],
  ['bukamon', require('../assets/models/bukamon.glb')],
  ['dianamon', require('../assets/models/dianamon.glb')],
  ['garudamon', require('../assets/models/garudamon.glb')],
  ['gomamon', require('../assets/models/gomamon.glb')],
  ['hououmon', require('../assets/models/hououmon.glb')],
  ['ikkakumon', require('../assets/models/ikkakumon.glb')],
  ['pichimon', require('../assets/models/pichimon.glb')],
  ['plesiomon', require('../assets/models/plesiomon.glb')],
  ['vikemon', require('../assets/models/vikemon.glb')],
  ['yokomon', require('../assets/models/yokomon.glb')],
  ['zudomon', require('../assets/models/zudomon.glb')],
  ['alphamon', require('../assets/models/alphamon.glb')],
  ['alphamonouryuken', require('../assets/models/alphamonouryuken.glb')],
  ['dorimon', require('../assets/models/dorimon.glb')],
  ['dorugamon', require('../assets/models/dorugamon.glb')],
  ['dorumon', require('../assets/models/dorumon.glb')],
  ['hisyaryumon', require('../assets/models/hisyaryumon.glb')],
  ['lunamon', require('../assets/models/lunamon.glb')],
  ['ouryumon', require('../assets/models/ouryumon.glb')],
  ['ginryumon', require('../assets/models/ginryumon.glb')],
  ['ryudamon', require('../assets/models/ryudamon.glb')],
  ['gallantmon', require('../assets/models/gallantmon.glb')],
  ['gallantmoncrimsonmode', require('../assets/models/gallantmoncrimsonmode.glb')],
  ['gallantmonx', require('../assets/models/gallantmonx.glb')],
  ['gigimon', require('../assets/models/gigimon.glb')],
  ['growlmon', require('../assets/models/growlmon.glb')],
  ['guilmon', require('../assets/models/guilmon.glb')],
  ['jyarimon', require('../assets/models/jyarimon.glb')],
  ['wargrowlmon', require('../assets/models/wargrowlmon.glb')],
  ['agumon', require('../assets/models/agumon.glb')],
  ['angemon', require('../assets/models/angemon.glb')],
  ['angewomon', require('../assets/models/angewomon.glb')],
  ['botamon', require('../assets/models/botamon.glb')],
  ['gabumon', require('../assets/models/gabumon.glb')],
  ['garurumon', require('../assets/models/garurumon.glb')],
  ['goldramon', require('../assets/models/goldramon.glb')],
  ['greymon', require('../assets/models/greymon.glb')],
  ['lillymon', require('../assets/models/lillymon.glb')],
  ['magnaangemon', require('../assets/models/magnaangemon.glb')],
  ['magnadramon', require('../assets/models/magnadramon.glb')],
  ['metalgarurumon', require('../assets/models/metalgarurumon.glb')],
  ['metalgreymon', require('../assets/models/metalgreymon.glb')],
  ['nyaromon', require('../assets/models/nyaromon.glb')],
  ['omegamon', require('../assets/models/omegamon.glb')],
  ['ophanimon', require('../assets/models/ophanimon.glb')],
  ['ophanimonfalldownmode', require('../assets/models/ophanimonfalldownmode.glb')],
  ['palmon', require('../assets/models/palmon.glb')],
  ['patamon', require('../assets/models/patamon.glb')],
  ['piximon', require('../assets/models/piximon.glb')],
  ['poyomon', require('../assets/models/poyomon.glb')],
  ['punimon', require('../assets/models/punimon.glb')],
  ['rosemon', require('../assets/models/rosemon.glb')],
  ['salamon', require('../assets/models/salamon.glb')],
  ['seraphimon', require('../assets/models/seraphimon.glb')],
  ['tailmon', require('../assets/models/tailmon.glb')],
  ['tanemon', require('../assets/models/tanemon.glb')],
  ['togemon', require('../assets/models/togemon.glb')],
  ['tokomon', require('../assets/models/tokomon.glb')],
  ['tsunomon', require('../assets/models/tsunomon.glb')],
  ['wargreymon', require('../assets/models/wargreymon.glb')],
  ['weregarurumon', require('../assets/models/weregarurumon.glb')],
  ['blacktailmon', require('../assets/models/blacktailmon.glb')],
  ['koromon', require('../assets/models/koromon.glb')],
  ['rosemonburstmode', require('../assets/models/rosemonburstmode.glb')],
  ['slashangemon', require('../assets/models/slashangemon.glb')],
  ['yukimibotamon', require('../assets/models/yukimibotamon.glb')],
  ['yuramon', require('../assets/models/yuramon.glb')],
  ['raidramon', require('../assets/models/raidramon.glb')],
  ['veemon', require('../assets/models/veemon.glb')],
  ['flamedramon', require('../assets/models/flamedramon.glb')],
  ['exveemon', require('../assets/models/exveemon.glb')],
  ['veedramon', require('../assets/models/veedramon.glb')],
  ['aeroveedramon', require('../assets/models/aeroveedramon.glb')],
  ['ulforceveedramon', require('../assets/models/ulforceveedramon.glb')],
  ['chibomon', require('../assets/models/chibomon.glb')],
  ['demiveemon', require('../assets/models/demiveemon.glb')],
  ['ulforceveedramonx', require('../assets/models/ulforceveedramon-x.glb')],
  ['magnamon', require('../assets/models/magnamon.glb')],
  ['magnamonx', require('../assets/models/magnamon-x.glb')],
  ['paildramon', require('../assets/models/paildramon.glb')],
  ['imperialdramondm', require('../assets/models/imperialdramon-dm.glb')],
  ['imperialdramonfm', require('../assets/models/imperialdramon-fm.glb')],
  ['imperialdramonpm', require('../assets/models/imperialdramon-pm.glb')],
  ['blackimperialdramondm', require('../assets/models/black-imperialdramon-dm.glb')],
]);

// Match the visible silhouette of the reference avatars across the idle cycle.
const MODEL_SCALE_ADJUSTMENTS = new Map<string, number>([
  // Baby reference: Jyarimon.
  ['botamon', 0.535],
  ['punimon', 0.575],
  ['poyomon', 0.59],
  ['yuramon', 0.571],
  ['yukimibotamon', 0.534],
  ['chibomon', 0.755],
  // Training references: Nyaromon and Koromon.
  ['tokomon', 1.079],
  ['gigimon', 1.115],
  ['tanemon', 0.855],
  ['tsunomon', 0.883],
  ['demiveemon', 0.821],
  // Give Rookie models a consistent upper size limit in the same card.
  ['agumon', 0.8],
  ['agumonx', 0.628],
  ['blackagumonx', 0.628],
  ['piyomon', 0.603],
  ['gabumon', 0.8],
  ['guilmon', 0.697],
  ['palmon', 0.768],
  ['patamon', 0.8],
  ['salamon', 0.76],
  ['veemon', 0.679],
]);

const FRAMED_CAMERA = {
  'camera-target': '0m 0m 0m',
  'camera-orbit': '25deg 75deg 2.60m',
  'min-camera-orbit': 'auto auto 2.60m',
  'max-camera-orbit': 'auto auto 2.60m',
  'field-of-view': '36deg',
  'min-field-of-view': '36deg',
  'max-field-of-view': '36deg',
};

let viewerRegistration: Promise<unknown> | undefined;

function IdleModel({ uri, name, size, fallback, framed, scale, bancoCamera = false, allowOrbit = false, frontAngle, orientation, animationName = 'idle', autoplay = true, battleMotion, reuseAttackForSpecial = false }: {
  uri: string;
  name: string;
  size: number;
  fallback: IdleDigimonAvatarProps['fallback'];
  framed: boolean;
  scale: number;
  bancoCamera?: boolean;
  allowOrbit?: boolean;
  frontAngle?: number;
  orientation?: string;
  reuseAttackForSpecial?: boolean;
  animationName?: string | false;
  autoplay?: boolean;
  battleMotion?: IdleDigimonAvatarProps['battleMotion'];
}) {
  const viewer = useRef<ModelViewerElement>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    viewerRegistration ??= import('@google/model-viewer');
    viewerRegistration.then(
      () => { if (mounted) setReady(true); },
      () => { if (mounted) setFailed(true); },
    );
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const element = viewer.current;
    if (!ready || !element) return;
    const onLoad = () => setLoaded(true);
    const onError = () => setFailed(true);
    element.addEventListener('load', onLoad);
    element.addEventListener('error', onError);
    element.setAttribute('src', uri);
    return () => {
      element.removeEventListener('load', onLoad);
      element.removeEventListener('error', onError);
    };
  }, [ready, uri]);

  useEffect(() => {
    const element = viewer.current;
    if (!loaded || !element || !battleMotion || !autoplay || !animationName) return;
    const attackClips = ['attack', 'attack01'];
    const candidates = battleMotion.clip === 'attack'
      ? attackClips
      : battleMotion.clip === 'special'
        ? ['special', 'special01', ...(reuseAttackForSpecial ? attackClips : [])]
        : ['damage'];
    const clip = candidates.map((name) => element.availableAnimations.find((available) =>
      available.toLowerCase() === name,
    )).find(Boolean);
    if (!clip) {
      if (element.animationName !== animationName) {
        element.animationName = animationName;
        element.play();
      }
      return;
    }
    const returnToIdle = () => {
      element.animationName = animationName;
      element.play();
    };
    let active = true;
    element.animationName = clip;
    void element.updateComplete.then(() => {
      if (!active) return;
      element.addEventListener('finished', returnToIdle, { once: true });
      element.play({ repetitions: 1, pingpong: false });
      element.currentTime = 0;
    });
    return () => {
      active = false;
      element.removeEventListener('finished', returnToIdle);
    };
  }, [loaded, animationName, autoplay, battleMotion, reuseAttackForSpecial]);

  if (failed) return fallback;

  const viewerSize = size * scale;
  const offset = (size - viewerSize) / 2;
  const camera = framed ? FRAMED_CAMERA : { 'camera-orbit': '25deg 75deg auto' };
  const bancoCameraOptions = framed
    ? {
        'field-of-view': BANCO_FIELD_OF_VIEW,
        'min-field-of-view': BANCO_FIELD_OF_VIEW,
        'max-field-of-view': BANCO_FIELD_OF_VIEW,
      }
    : {
        'camera-orbit': BANCO_AUTO_ORBIT,
        'max-camera-orbit': BANCO_AUTO_ORBIT_LIMIT,
      };

  return createElement('div', { style: { position: 'relative', width: size, height: size, pointerEvents: allowOrbit ? 'auto' : 'none' } },
    !loaded && createElement('div', { style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' } }, fallback),
    ready && createElement('model-viewer', {
      ref: viewer,
      alt: name,
      orientation,
      ...(animationName ? { 'animation-name': animationName, ...(autoplay ? { autoplay: true } : {}) } : {}),
      loading: 'lazy',
      reveal: 'auto',
      'interaction-prompt': 'none',
      ...(allowOrbit && loaded ? {
        'camera-controls': true,
        'touch-action': 'none',
        'disable-pan': true,
        'disable-zoom': true,
      } : {}),
      ...camera,
      ...(bancoCamera ? bancoCameraOptions : {}),
      ...(frontAngle === undefined ? {} : { 'camera-orbit': `${frontAngle}deg 75deg 2.60m` }),
      style: {
        position: 'absolute',
        top: offset,
        left: offset,
        width: viewerSize,
        height: viewerSize,
        opacity: loaded ? 1 : 0,
        pointerEvents: allowOrbit && loaded ? 'auto' : 'none',
        cursor: allowOrbit && loaded ? 'grab' : undefined,
        touchAction: allowOrbit && loaded ? 'none' : undefined,
        background: 'transparent',
        '--progress-bar-height': '0px',
      },
    }),
  );
}

function getModelAsset(idKey: string, nameKey: string) {
  return FRAMED_MODELS.get(idKey) ?? FRAMED_MODELS.get(nameKey) ?? MODELS.get(idKey) ?? MODELS.get(nameKey);
}

const MODELS_REUSING_ATTACK_FOR_SPECIAL = new Set([
  'botamon', 'bukamon', 'candlemon', 'cherubimonx',
  'coronamon', 'cresgarurumon', 'devidramon', 'evilcherubimonx',
  'flaremon', 'gallantmonx', 'gracenovamon', 'growlmon',
  'guilmon', 'hououmonx', 'junomon', 'kumbhiramon',
  'kuramon', 'metabee', 'mihiramon', 'motimon',
  'nyaromon', 'omedamon', 'omnimonmercifulmode', 'pabumon',
  'pagumon', 'piximon', 'poyomon', 'punimon',
  'rasenmon', 'slashangemon', 'snowagumon', 'superstarmon',
  'tanemon', 'tsumemon', 'tsunomon', 'volcanicdramon',
  'vorvomon', 'wanyamon', 'yokomon', 'yukimibotamon',
  'zeedmillenniummon',
].map((key) => getModelAsset(key, key)));

export function getDigimonModelAsset(characterId: string, name: string) {
  return getModelAsset(getDigimonModelKey(characterId), getDigimonModelKey(name));
}

export function IdleDigimonAvatar({ characterId, name, size, fallback, framedScale = 1, bancoStage, fitIdleModel, allowOrbit, staticPose, battleMotion }: IdleDigimonAvatarProps) {
  const idKey = getDigimonModelKey(characterId);
  const nameKey = getDigimonModelKey(name ?? '');
  const framedModel = FRAMED_MODELS.get(idKey) ?? FRAMED_MODELS.get(nameKey);
  const model = getModelAsset(idKey, nameKey);
  if (!model) return fallback;
  const sizeAdjustment = MODEL_SCALE_ADJUSTMENTS.get(idKey) ?? MODEL_SCALE_ADJUSTMENTS.get(nameKey) ?? 1;
  const uri = Asset.fromModule(model).uri;
  const framed = framedModel !== undefined;
  const isTokomon = idKey === 'tokomon' || nameKey === 'tokomon';
  const isFlamedramon = idKey === 'flamedramon' || nameKey === 'flamedramon';
  // The Flamedramon asset was exported lying along the depth axis.
  const orientation = isFlamedramon ? '0deg 90deg 0deg' : undefined;
  const measuredScale = fitIdleModel
    ? getDigimonPreviewScale(idKey, nameKey)
    : bancoStage ? getBancoModelScale(bancoStage, idKey, nameKey) : undefined;
  return (
    <IdleModel
      key={uri}
      uri={uri}
      name={name ?? characterId}
      size={size}
      fallback={fallback}
      framed={framed}
      scale={measuredScale ?? framedScale * sizeAdjustment}
      bancoCamera={measuredScale !== undefined}
      allowOrbit={allowOrbit}
      frontAngle={isTokomon ? 0 : undefined}
      orientation={orientation}
      animationName='idle'
      autoplay={!staticPose}
      battleMotion={battleMotion}
      reuseAttackForSpecial={MODELS_REUSING_ATTACK_FOR_SPECIAL.has(model)}
    />
  );
}

export function StaticAssetModel({ asset, name, size, fallback }: StaticAssetModelProps) {
  const uri = Asset.fromModule(asset).uri;
  return <IdleModel key={uri} uri={uri} name={name} size={size} fallback={fallback} framed={false} scale={1} animationName={false} />;
}

export function StaticAssetView({ uri, name, size }: { uri: string; name: string; size: number }) {
  return <IdleModel key={uri} uri={uri} name={name} size={size} fallback={null} framed={false} scale={1} animationName={false} />;
}
