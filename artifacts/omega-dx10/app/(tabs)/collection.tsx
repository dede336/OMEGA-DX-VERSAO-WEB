import { getDisplayLocale } from '@/utils/displayLocalization';
import { Text, Alert, TextInput } from '@/components/localization/LocalizedNative';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Platform, Modal, Pressable, Animated, Image, Easing, FlatList } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useGame, OwnedCharacter, SacrificeResult } from '@/context/GameContext';
import {
  CHARACTERS, EVOLUTIONS, ALTERNATE_EVOLUTIONS, EXTRA_ALTERNATE_EVOLUTIONS, FUSIONS, FORM_CHANGES, FORM_CHANGE_MIN_LEVEL,
  RARITY_COLORS, RARITY_LABELS,
  SACRIFICE_DROPS, ROOKIE_OF, SACRIFICE_SCAN_OVERRIDES, SACRIFICE_SCAN_PCT, ITEM_NAMES, TAMERS,
  Character,
} from '@/constants/gameData';
import { getCharacter, getCharacterImageSource, getHatchTargets } from '@/constants/digimon';
import { pixelStyle } from '@/constants/pixelStyle';
import { CharacterCard, LockedCard, CharacterAvatar, AttributeBadge, ElementBadge } from '@/components/GameComponents';
import { getTemaImages } from '@/constants/temaImages';
import { useLanguage } from '@/context/LanguageContext';
import { AscensionStars } from '@/components/AscensionStars';
import AscensionAnimation from '@/components/AscensionAnimation';
import EvolutionAnimation from '@/components/EvolutionAnimation';
import FusionAnimation from '@/components/FusionAnimation';
import {
  ASCENSION_LEVEL_REQUIREMENT,
  GOLDEN_STAR_FRAGMENT_ID,
  GOLDEN_STAR_FRAGMENTS_REQUIRED,
  GOLDEN_STAR_ITEM_ID,
  getAscensionStars,
} from '@/utils/ascension';

const DIGIBANK_ATTR_FILTERS = [
  { key: '', label: 'Todos', color: '#6b7280' }, { key: 'VC', label: 'Vacina', color: '#22c55e' },
  { key: 'VR', label: 'Vírus', color: '#ef4444' }, { key: 'DA', label: 'Data', color: '#3b82f6' },
  { key: 'NO', label: 'Nulo', color: '#6b7280' }, { key: 'UN', label: 'Desconhecido', color: '#a855f7' },
  { key: 'FR', label: 'Livre', color: '#f59e0b' },
];
const DIGIBANK_RARITY_FILTERS = [
  { key:'',label:'Todas' }, { key:'BABY',label:'Bebê' }, { key:'TRAINING',label:'Treinamento' },
  { key:'ROOKIE',label:'Rookie' }, { key:'CHAMPION',label:'Champion' }, { key:'ULTIMATE',label:'Ultimate' },
  { key:'MEGA',label:'Mega' }, { key:'ULTRA',label:'Ultra' }, { key:'BURST',label:'Burst' }, { key:'EGG',label:'Ovo' },
];
const DIGIBANK_ELEM_FILTERS = [
  {key:'',label:'Todos',color:'#6b7280'}, {key:'FIRE',label:'Fogo',color:'#ff6b35'}, {key:'PLANT',label:'Planta',color:'#22c55e'},
  {key:'WATER',label:'Água',color:'#3b82f6'}, {key:'WIND',label:'Vento',color:'#84cc16'}, {key:'EARTH',label:'Terra',color:'#a16207'},
  {key:'LIGHTNING',label:'Raio',color:'#facc15'}, {key:'LIGHT',label:'Luz',color:'#fde68a'}, {key:'DARK',label:'Trevas',color:'#8b5cf6'},
  {key:'NULL',label:'Nulo',color:'#6b7280'}, {key:'ICE',label:'Gelo',color:'#a8d8f0'}, {key:'METAL',label:'Metal',color:'#94a3b8'},
];

const XP_BATTERIES = [
  { id: 'piece_battery_green',  name: 'Bateria Verde',   xp: 200,  color: '#22c55e', img: require('../../assets/images/battery_green.webp') },
  { id: 'piece_battery_blue',   name: 'Bateria Azul',    xp: 400,  color: '#3b82f6', img: require('../../assets/images/battery_blue.webp') },
  { id: 'piece_battery_purple', name: 'Bateria Roxa',    xp: 800,  color: '#a855f7', img: require('../../assets/images/battery_purple.webp') },
  { id: 'piece_battery_gold',   name: 'Bateria Dourada', xp: 1600, color: '#f59e0b', img: require('../../assets/images/battery_gold.webp') },
] as const;


const DIGIVICE_IMG   = require('../../assets/images/digivice.webp');
const LENS_FLARE_IMG = require('../../assets/images/lens-flare.webp');

// ─── Animated digivice evolution indicator ────────────────────────────────────
function DigiviceEvoIndicator({ tintColor }: { tintColor?: string }) {
  const spin   = useRef(new Animated.Value(0)).current;
  const pulse  = useRef(new Animated.Value(1)).current;
  const rock   = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: false }),
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.2,  duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0.85, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      ]),
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(rock, { toValue: 1,    duration: 400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
        Animated.timing(rock, { toValue: -1,   duration: 400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
        Animated.timing(rock, { toValue: 0.5,  duration: 200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
        Animated.timing(rock, { toValue: -0.5, duration: 200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
        Animated.timing(rock, { toValue: 0,    duration: 200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
        Animated.delay(1200),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: -1, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        Animated.timing(bounce, { toValue: 0,  duration: 150, easing: Easing.in(Easing.quad),  useNativeDriver: false }),
        Animated.delay(2000),
      ])
    ).start();
  }, []);

  const spinDeg    = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const rotateDeg  = rock.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-12deg', '0deg', '12deg'] });
  const translateY = bounce.interpolate({ inputRange: [-1, 0], outputRange: [-4, 0] });

  return (
    <View style={digiviceStyles.wrap}>
      <Animated.Image
        source={LENS_FLARE_IMG}
        tintColor={tintColor ?? '#f59e0b'}
        style={[digiviceStyles.flare, { transform: [{ rotate: spinDeg }, { scale: pulse }] }]}
        resizeMode="contain"
      />
      <Animated.Image
        source={DIGIVICE_IMG}
        style={[digiviceStyles.digivice, { transform: [{ rotate: rotateDeg }, { translateY }] }]}
        resizeMode="contain"
      />
    </View>
  );
}

const digiviceStyles = StyleSheet.create({
  wrap:     { position: 'absolute', top: 2, left: 2, width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  flare:    { position: 'absolute', width: 36, height: 36, opacity: 0.45 },
  digivice: { width: 14, height: 14 },
});

// ─── Grid card component (must be outside CollectionScreen for hooks) ─────────
interface DigiGridCardProps {
  owned: OwnedCharacter;
  char: Character;
  isSelected: boolean;
  canEvolve: boolean;
  tamerAccent?: string;
  onPress: () => void;
}

function DigiGridCard({ owned, char, isSelected, canEvolve, tamerAccent, onPress }: DigiGridCardProps) {
  const colors = useColors();
  const { tamerId } = useGame();
  const rarityColor = RARITY_COLORS[char.rarity as keyof typeof RARITY_COLORS] ?? '#888';
  return (
    <TouchableOpacity
      style={[
        gridCardStyles.card,
        { borderColor: isSelected ? colors.primary : colors.border, borderWidth: isSelected ? 2 : 1 },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={gridCardStyles.artwork}>
        <Image source={getTemaImages(tamerId).digibank} style={gridCardStyles.themeImage} resizeMode="contain" />
        {canEvolve && <DigiviceEvoIndicator tintColor={tamerAccent} />}
        <View style={gridCardStyles.lvBadge}>
          <Text style={[gridCardStyles.lvText, { color: rarityColor }]}>Lv{owned.level}</Text>
        </View>
        <View style={gridCardStyles.avatar}>
          <CharacterAvatar
            characterId={owned.characterId} showIdleModel
            size={char.rarity === 'EGG' || owned.characterId === 'mushroomon' ? 90 * 0.8 : owned.characterId === 'salamon' ? 90 * 0.85 : owned.characterId === 'blackSalamon' ? 90 * 1.15 : 90}
            ascensionStars={owned.ascensionStars}
          />
          <AscensionStars stars={owned.ascensionStars} size="small" />
        </View>
      </View>
      <View style={gridCardStyles.details}>
        {char.rarity !== 'EGG' && (
          <View style={gridCardStyles.badgeRow}>
            <AttributeBadge attr={char.attribute} />
            <ElementBadge elem={char.element} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const gridCardStyles = StyleSheet.create({
  themeImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  card: {
    width: '100%',
    minWidth: 0,
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#246187',
    alignItems: 'center',
    paddingBottom: 4,
  },
  artwork: {
    width: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '9%',
    alignItems: 'center',
    zIndex: 1,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 18,
    gap: 3,
  },
  lvBadge: {
    position: 'absolute',
    top: 3,
    right: 3,
    paddingHorizontal: 5,
    zIndex: 2,
  },
  lvText: {
    fontSize: 9,
    fontWeight: '800' as const,
  },
  evoBadge: {
    position: 'absolute' as const,
    top: 3,
    left: 4,
    backgroundColor: '#f59e0b',
    borderRadius: 4,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  evoBadgeText: {
    fontSize: 8,
    color: '#000',
    fontWeight: '900' as const,
  },
  badgeRow: {
    flexDirection: 'row' as const,
    gap: 1,
    justifyContent: 'center' as const,
  },
  name: {
    fontSize: 9,
    fontWeight: '700' as const,
    textAlign: 'center' as const,
    paddingHorizontal: 4,
    width: '100%',
  },
  bottomAccent: {
    height: 3,
    width: '100%',
    marginTop: 6,
  },
});

export default function CollectionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const {
    collection, selectedCharacter, setSelectedCharacter, evolveDigimon, changeFormDigimon,
    pieces, inventory, sacrificeDigimon, isAdmin, tamerId, useXpItem,
    tamerLevel, farmEggSlots, farmNurserySlots, sendToFarmProcess,
    ascendDigimon, craftGoldenAscensionStar,
  } = useGame();
  const tamerAccent = TAMERS.find(t => t.id === tamerId)?.accentColor;

  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const DIGIBANK_LIMIT = 500;
  const ownedCount = collection.length;

  const [digiTab, setDigiTab] = useState<'digimons' | 'eggs'>('digimons');
  const [search, setSearch] = useState('');
  const [attrFilter, setAttrFilter] = useState('');
  const [rarityFilter, setRarityFilter] = useState('');
  const [elemFilter, setElemFilter] = useState('');
  const [filterModalOpen, setFilterModalOpen] = useState<'elem'|'rarity'|'attr'|null>(null);

  const resolvedCollection = collection.flatMap((owned) => {
    const char = getCharacter(owned.characterId) ?? CHARACTERS[owned.characterId];
    return char ? [{ owned, char }] : [];
  });
  const digimons = resolvedCollection.filter(({ owned, char }) =>
    char.rarity !== 'EGG'
    && owned.characterId !== 'specialDigitama'
    && char.name?.toLowerCase() !== 'digitama especial'
  );
  const eggs = resolvedCollection.filter(({ owned, char }) =>
    char.rarity === 'EGG'
    || owned.characterId === 'specialDigitama'
    || char.name?.toLowerCase() === 'digitama especial'
  );
  const activeCollectionBase = digiTab === 'digimons' ? digimons : eggs;
  const activeCollection = activeCollectionBase.filter(({ char }) => {
    const q = search.trim().toLowerCase();
    if (q && !char.name.toLowerCase().includes(q)) return false;
    if (attrFilter && char.attribute !== attrFilter) return false;
    if (rarityFilter && char.rarity !== rarityFilter) return false;
    if (elemFilter && char.element !== elemFilter) return false;
    return true;
  });
  const activeFiltersCount = [attrFilter, rarityFilter, elemFilter].filter(Boolean).length;
  const activeRows: { owned: OwnedCharacter; char: Character }[][] = [];
  for (let index = 0; index < activeCollection.length; index += 3) {
    activeRows.push(activeCollection.slice(index, index + 3));
  }

  // Modal state
  const [modalOwned, setModalOwned] = useState<OwnedCharacter | null>(null);
  const [confirmSacrificeVisible, setConfirmSacrificeVisible] = useState(false);
  const [sacrificeResult, setSacrificeResult] = useState<SacrificeResult | null>(null);
  const [xpPanelVisible, setXpPanelVisible] = useState(false);
  const [selectedBatteryId, setSelectedBatteryId] = useState<string>('piece_battery_green');
  const [batteryQty, setBatteryQty] = useState(1);
  const [ascensionPickerVisible, setAscensionPickerVisible] = useState(false);
  const [ascensionMessage, setAscensionMessage] = useState('');
  const [ascensionAnim, setAscensionAnim] = useState<{ characterId: string; previousStars: number } | null>(null);

  // Alt-evo sacrifice picker
  const [sacrificePickerVisible, setSacrificePickerVisible] = useState(false);
  const [pendingAltEvo, setPendingAltEvo] = useState<{ ownedId: string; fromCharId: string; toCharId: string } | null>(null);
  const [itemPickerVisible, setItemPickerVisible] = useState(false);
  const [pendingItemEvo, setPendingItemEvo] = useState<{ ownedId: string; fromCharId: string; toCharId: string; alternate?: boolean; alternate2?: boolean; requiredItem: string } | null>(null);
  // Evolution animation state
  const [evoAnim, setEvoAnim] = useState<{ fromCharId: string; toCharId: string } | null>(null);
  // Fusion animation state — used when an evolution consumes another Digimon
  const [fusionAnim, setFusionAnim] = useState<{ baseCharId: string; partnerCharId: string; resultCharId: string } | null>(null);

  function openModal(owned: OwnedCharacter) {
    setXpPanelVisible(false);
    setBatteryQty(1);
    setModalOwned(owned);
  }

  function closeModal() {
    setXpPanelVisible(false);
    setModalOwned(null);
  }

  const handleEvolve = useCallback((
    ownedId: string,
    fromCharId: string,
    toCharId: string,
    alternate?: boolean,
    sacrificeOwnedId?: string,
    alternate2?: boolean,
    fusionPartnerCharId?: string,
    selectedItemId?: string,
  ) => {
    const recipe = alternate2
      ? EXTRA_ALTERNATE_EVOLUTIONS[fromCharId]
      : alternate
        ? ALTERNATE_EVOLUTIONS[fromCharId]
        : EVOLUTIONS[fromCharId];

    if (!recipe) return;

    if (recipe.requiredItem && !selectedItemId) {
      setPendingItemEvo({
        ownedId,
        fromCharId,
        toCharId,
        alternate,
        alternate2,
        requiredItem: recipe.requiredItem,
      });
      setItemPickerVisible(true);
      return;
    }

    const evolved = evolveDigimon(ownedId, alternate, sacrificeOwnedId, alternate2, selectedItemId);
    if (!evolved) return;

    closeModal();
    setItemPickerVisible(false);
    setPendingItemEvo(null);
    setFusionAnim(null);
    setEvoAnim({ fromCharId, toCharId });
  }, [evolveDigimon]);

  // Computed evolution info for modal
  const modalEvo       = modalOwned ? EVOLUTIONS[modalOwned.characterId] : undefined;
  const hasReqItem     = !modalEvo?.requiredItem || inventory.includes(modalEvo.requiredItem);
  const modalCanEvolve = !!(modalOwned && modalEvo && modalOwned.level >= modalEvo.requiredLevel && hasReqItem);
  const modalEvoChar   = modalEvo ? CHARACTERS[modalEvo.evolvesTo] : undefined;

  const modalFormChangeId = modalOwned ? (FORM_CHANGES[modalOwned.characterId] ?? null) : null;
  const modalFormChangeChar = modalFormChangeId ? CHARACTERS[modalFormChangeId] : null;
  const modalFormChangeRequiredLevel = modalOwned
    ? (FORM_CHANGE_MIN_LEVEL[modalOwned.characterId] ?? 0)
    : 0;
  const modalCanChangeForm = !!(
    modalOwned &&
    modalFormChangeId &&
    modalOwned.level >= modalFormChangeRequiredLevel
  );

  const modalAltEvo            = modalOwned && !(
    modalOwned.characterId === 'lucemonChaosMode' && modalOwned.acquisitionMethod === 'fusion'
  ) ? ALTERNATE_EVOLUTIONS[modalOwned.characterId] : undefined;
  const hasAltReqItem          = !modalAltEvo?.requiredItem || inventory.includes(modalAltEvo.requiredItem);
  const altSacrificeCharId     = modalAltEvo?.requiredSacrificeCharacter;
  const altSacrificeCharIds    = (modalAltEvo as any)?.requiredSacrificeCharacters as string[] | undefined;
  const altSacrificeChar       = altSacrificeCharId ? CHARACTERS[altSacrificeCharId] : undefined;
  const altSacrificeCopies     = altSacrificeCharId
    ? collection.filter((c) => c.ownedId !== modalOwned?.ownedId && c.characterId === altSacrificeCharId)
    : [];
  // Multi-sacrifice: all required characters must exist in collection
  const hasAltMultiSacrifice   = !altSacrificeCharIds || altSacrificeCharIds.length === 0
    ? true
    : altSacrificeCharIds.every((cid) => collection.some((c) => c.ownedId !== modalOwned?.ownedId && c.characterId === cid));
  const hasAltSacrifice        = altSacrificeCharIds && altSacrificeCharIds.length > 0
    ? hasAltMultiSacrifice
    : (!altSacrificeCharId || altSacrificeCopies.length > 0);
  const modalCanAltEvolve = !!(modalOwned && modalAltEvo && modalOwned.level >= modalAltEvo.requiredLevel && hasAltReqItem && hasAltSacrifice);
  const modalAltEvoChar   = modalAltEvo ? CHARACTERS[modalAltEvo.evolvesTo] : undefined;

  // ── Extra Alternate Evolution (alt2) ──────────────────────────────────────
  const modalAlt2Evo          = modalOwned ? EXTRA_ALTERNATE_EVOLUTIONS[modalOwned.characterId] : undefined;
  const hasAlt2ReqItem        = !modalAlt2Evo?.requiredItem || inventory.includes(modalAlt2Evo.requiredItem);
  const modalCanAlt2Evolve    = !!(modalOwned && modalAlt2Evo && modalOwned.level >= modalAlt2Evo.requiredLevel && hasAlt2ReqItem);
  const modalAlt2EvoChar      = modalAlt2Evo ? CHARACTERS[modalAlt2Evo.evolvesTo] : undefined;

  // ── Fusion / Jogress ─────────────────────────────────────────────────────
  const modalFusionRecipes = modalOwned ? (FUSIONS[modalOwned.characterId] ?? []) : [];

  // Sacrifice info for current modal character
  const modalChar = modalOwned ? (getCharacter(modalOwned.characterId) ?? CHARACTERS[modalOwned.characterId] ?? null) : null;
  const sacrificeDrops = modalOwned ? (SACRIFICE_DROPS[modalOwned.characterId] ?? []) : [];
  const sacrificeOverride = modalOwned ? SACRIFICE_SCAN_OVERRIDES[modalOwned.characterId] : undefined;
  const sacrificeRookieId = modalOwned ? (ROOKIE_OF[modalOwned.characterId] ?? null) : null;
  const sacrificeScanPct  = modalChar ? (SACRIFICE_SCAN_PCT[modalChar.rarity] ?? 0) : 0;
  const canSacrifice = !!(modalChar && !['EGG', 'ROOKIE'].includes(String(modalChar.rarity)));
  const modalAscensionStars = getAscensionStars(modalOwned);
  const isModalMega = modalChar?.rarity === 'MEGA';
  const ascensionCandidates = modalOwned
    ? collection.filter((candidate) =>
        candidate.ownedId !== modalOwned.ownedId &&
        candidate.characterId === modalOwned.characterId &&
        candidate.level >= ASCENSION_LEVEL_REQUIREMENT &&
        getAscensionStars(candidate) === modalAscensionStars
      )
    : [];
  const hasGoldenAscensionStar = inventory.includes(GOLDEN_STAR_ITEM_ID);
  const canOpenAscension = !!(
    modalOwned && isModalMega && modalOwned.level >= ASCENSION_LEVEL_REQUIREMENT &&
    modalAscensionStars < 4 && ascensionCandidates.length > 0 &&
    (modalAscensionStars < 3 || hasGoldenAscensionStar)
  );


  return (
    <View style={[styles.container, { backgroundColor: '#07182c' }]}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 6, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('collection.title')}</Text>
        <View style={[styles.countBadge, { backgroundColor: colors.primary + '22', borderColor: colors.primary }, pixelStyle]}>
          <Text style={[styles.countText, { color: colors.primary }]}>{ownedCount} / {DIGIBANK_LIMIT}</Text>
        </View>
      </View>

      {/* Pesquisa e filtros — mesmo sistema do Banco */}
      <View style={[styles.searchRow, { borderColor: colors.border, backgroundColor: colors.card }, pixelStyle]}>
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput style={[styles.searchInput,{color:colors.foreground}]} placeholder="Pesquisar Digimon..." placeholderTextColor={colors.mutedForeground} value={search} onChangeText={setSearch} returnKeyType="search" />
        {!!search && <TouchableOpacity onPress={()=>setSearch('')}><Feather name="x" size={16} color={colors.mutedForeground}/></TouchableOpacity>}
      </View>
      <View style={styles.filterBtnRow}>
        {([
          ['elem','Elemento',elemFilter], ['rarity','Fase',rarityFilter], ['attr','Atributo',attrFilter],
        ] as const).map(([kind,label,value])=>(
          <TouchableOpacity key={kind} style={[styles.filterBtn,{borderColor:value?colors.primary:colors.border},pixelStyle]} onPress={()=>setFilterModalOpen(kind)}>
            <Text style={[styles.filterBtnText,{color:value?colors.primary:colors.mutedForeground}]}>{value || label}</Text>
            <Feather name="chevron-down" size={12} color={colors.mutedForeground}/>
          </TouchableOpacity>
        ))}
        {activeFiltersCount>0 && <TouchableOpacity style={styles.clearFilterBtn} onPress={()=>{setAttrFilter('');setRarityFilter('');setElemFilter('')}}><Feather name="x" size={14} color="#ef4444"/></TouchableOpacity>}
      </View>
      <Modal visible={filterModalOpen!==null} transparent animationType="fade" onRequestClose={()=>setFilterModalOpen(null)}>
        <Pressable style={styles.filterOverlay} onPress={()=>setFilterModalOpen(null)}>
          <Pressable style={[styles.filterSheet,{backgroundColor:colors.card},pixelStyle]} onPress={e=>e.stopPropagation()}>
            <Text style={[styles.sheetTitle,{color:colors.foreground,textAlign:'center'}]}>{filterModalOpen==='elem'?'⚡ ELEMENTO':filterModalOpen==='rarity'?'🎖 FASE':'🛡 ATRIBUTO'}</Text>
            {(filterModalOpen==='elem'?DIGIBANK_ELEM_FILTERS:filterModalOpen==='rarity'?DIGIBANK_RARITY_FILTERS:DIGIBANK_ATTR_FILTERS).map((opt:any)=>{
              const current=filterModalOpen==='elem'?elemFilter:filterModalOpen==='rarity'?rarityFilter:attrFilter;
              const color=opt.color ?? (opt.key ? (RARITY_COLORS[opt.key as keyof typeof RARITY_COLORS]??colors.primary) : '#6b7280');
              return <TouchableOpacity key={opt.key} style={[styles.filterOption,{borderColor:current===opt.key?color:colors.border,backgroundColor:current===opt.key?color+'22':colors.background}]} onPress={()=>{if(filterModalOpen==='elem')setElemFilter(opt.key);else if(filterModalOpen==='rarity')setRarityFilter(opt.key);else setAttrFilter(opt.key);setFilterModalOpen(null)}}><Text style={{color:current===opt.key?color:colors.foreground,fontWeight:'700'}}>{opt.label}</Text>{current===opt.key&&<Feather name="check" size={14} color={color}/>}</TouchableOpacity>
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Tab bar ── */}
      <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tabBtn, digiTab === 'digimons' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setDigiTab('digimons')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabBtnText, { color: digiTab === 'digimons' ? colors.primary : colors.mutedForeground }]}>
            Digimons {digimons.length > 0 ? `(${digimons.length})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, digiTab === 'eggs' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setDigiTab('eggs')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabBtnText, { color: digiTab === 'eggs' ? colors.primary : colors.mutedForeground }]}>
            Ovos {eggs.length > 0 ? `(${eggs.length})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={{ backgroundColor: '#07182c' }}
        data={activeRows}
        keyExtractor={(_, index) => `digibank-row-${index}`}
        contentContainerStyle={[styles.grid, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews={false}
        renderItem={({ item: row, index: rowIndex }) => {
          return (
            <View style={styles.gridRow}>
              {[0, 1, 2].map((columnIndex) => {
                const entry = row[columnIndex];
                if (!entry) return <View key={`empty-${columnIndex}`} style={styles.gridSlot} />;
                const { owned, char } = entry;
                const evo = EVOLUTIONS[owned.characterId];
                const canEvolve = !!(evo && owned.level >= evo.requiredLevel);
                return (
                  <View key={`cell-${rowIndex}-${columnIndex}-${owned.ownedId}`} style={styles.gridSlot}>
                    <DigiGridCard
                      owned={owned}
                      char={char}
                      isSelected={selectedCharacter?.ownedId === owned.ownedId}
                      canEvolve={canEvolve}
                      tamerAccent={tamerAccent}
                      onPress={() => openModal(owned)}
                    />
                  </View>
                );
              })}
            </View>
          );
        }}
      />

      {/* ── Item picker for item-based evolution ── */}
      <Modal
        visible={itemPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => { setItemPickerVisible(false); setPendingItemEvo(null); }}
      >
        <Pressable style={styles.modalOverlay} onPress={() => { setItemPickerVisible(false); setPendingItemEvo(null); }}>
          <Pressable style={[styles.modalSheet, { backgroundColor: colors.card, maxHeight: 360 }, pixelStyle]} onPress={(e) => e.stopPropagation()}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground, textAlign: 'center' }]}>SELECIONE O ITEM</Text>
            {pendingItemEvo && (() => {
              const qty = inventory.filter((itemId) => itemId === pendingItemEvo.requiredItem).length;
              const itemName = ITEM_NAMES[pendingItemEvo.requiredItem] ?? pendingItemEvo.requiredItem;
              return (
                <View style={{ paddingVertical: 18 }}>
                  <TouchableOpacity
                    style={[styles.evoRow, { backgroundColor: '#a855f722', borderColor: '#a855f7', opacity: qty > 0 ? 1 : 0.45 }]}
                    disabled={qty <= 0}
                    onPress={() => {
                      const pending = pendingItemEvo;
                      handleEvolve(
                        pending.ownedId,
                        pending.fromCharId,
                        pending.toCharId,
                        pending.alternate,
                        undefined,
                        pending.alternate2,
                        undefined,
                        pending.requiredItem,
                      );
                    }}
                  >
                    <Feather name="package" size={18} color="#a855f7" />
                    <Text style={[styles.evoRowText, { color: '#a855f7', flex: 1 }]}>{itemName}</Text>
                    <Text style={{ color: colors.mutedForeground }}>x{qty}</Text>
                  </TouchableOpacity>
                </View>
              );
            })()}
            <TouchableOpacity
              style={[styles.evoRow, { backgroundColor: colors.background, borderColor: colors.border, justifyContent: 'center' }]}
              onPress={() => { setItemPickerVisible(false); setPendingItemEvo(null); }}
            >
              <Text style={{ color: colors.mutedForeground, fontWeight: '700' }}>CANCELAR</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Evolution Modal ── */}
      <Modal
        visible={modalOwned !== null}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <Pressable style={styles.modalOverlay} onPress={closeModal}>
          <Pressable
            style={[styles.modalSheet, { backgroundColor: colors.card }, pixelStyle]}
            onPress={(e) => e.stopPropagation()}
          >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScrollContent}>
            {modalOwned && (() => {
              const char = getCharacter(modalOwned.characterId) ?? CHARACTERS[modalOwned.characterId];
              const rarityColor = char ? RARITY_COLORS[char.rarity as keyof typeof RARITY_COLORS] : colors.primary;
              // Only show alt evo if its target is different from the primary evo target
              const showAltEvo = !!(modalAltEvo && modalAltEvoChar && modalAltEvo.evolvesTo !== modalEvo?.evolvesTo);
              const isEggModal = !!(char && (char.rarity === 'EGG' || modalOwned.characterId === 'specialDigitama' || char.name?.toLowerCase() === 'digitama especial'));
              const isSpecialEggModal = modalOwned.characterId === 'specialDigitama' || char?.name?.toLowerCase() === 'digitama especial';
              const hatchTargets = isEggModal && char ? getHatchTargets(char.element, isSpecialEggModal) : [];

              return (
                <>
                  {/* Handle bar */}
                  <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />

                  {/* Avatar + Name + Level */}
                  <View style={styles.sheetHero}>
                    {(() => {
                      const mImg = getCharacterImageSource(modalOwned.characterId);
                      const hasMApiUri = mImg && typeof mImg === 'object' && 'uri' in mImg;
                      if (hasMApiUri) {
                        return (
                          <ExpoImage
                            source={mImg}
                            style={{ width: 90, height: 90 }}
                            contentFit="contain"
                            autoplay
                          />
                        );
                      }
                      return <CharacterAvatar characterId={modalOwned.characterId} showIdleModel size={72} />;
                    })()}
                    <View style={styles.sheetHeroText}>
                      <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
                        {char?.name ?? modalOwned.characterId}
                      </Text>
                      <View style={styles.sheetSubRow}>
                        {!isEggModal && <Text style={[styles.sheetSub, { color: rarityColor }]}>Lv {modalOwned.level}</Text>}
                        <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>
                          {!isEggModal ? ' · ' : ''}{char ? RARITY_LABELS[char.rarity] : ''}
                        </Text>
                      </View>
                      {!isEggModal && <AscensionStars stars={modalOwned.ascensionStars} size="medium" />}
                      {char && (
                        <View style={styles.sheetBadgeRow}>
                          <AttributeBadge attr={char.attribute} />
                          <ElementBadge elem={char.element} />
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Divider */}
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />

                  {isEggModal && (
                    <View style={{ marginBottom: 14 }}>
                      <Text style={[styles.sheetTitle, { color: colors.foreground, fontSize: 13, marginBottom: 8 }]}>POSSÍVEIS DIGIMON AO CHOCAR ({hatchTargets.length})</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                        {hatchTargets.map((characterId) => {
                          const target = getCharacter(characterId) ?? CHARACTERS[characterId];
                          if (!target) return null;
                          return (
                            <View key={characterId} style={{ width: '30%', minWidth: 86, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background }}>
                              <CharacterAvatar characterId={characterId} size={42} />
                              <Text numberOfLines={2} style={{ color: colors.foreground, fontSize: 9, fontWeight: '700', textAlign: 'center', marginTop: 5 }}>{target.name}</Text>
                              <View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>
                                <AttributeBadge attr={target.attribute} />
                                <ElementBadge elem={target.element} />
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}

                  {/* Pré-Rookie só é processado na DigiFarm. */}
                  {char && ['EGG','BABY','TRAINING'].includes(String(char.rarity)) && (
                    <TouchableOpacity
                      style={[styles.evoRow, { backgroundColor: '#16a34a22', borderColor: '#16a34a', marginBottom: 12 }]}
                      activeOpacity={0.85}
                      onPress={() => {
                        const ok = sendToFarmProcess(modalOwned.ownedId);
                        if (ok) {
                          Alert.alert(
                            'Digifarm',
                            char.rarity === 'EGG'
                              ? 'Ovo enviado para a incubadora. Tempo para chocar: 1 hora.'
                              : char.rarity === 'BABY'
                                ? 'Digimon enviado para treinamento. Evolui em 1 hora.'
                                : 'Digimon enviado para treinamento. Evolui para Rookie em 2 horas e 30 minutos.',
                          );
                          closeModal();
                        } else {
                          const max = Math.max(1, Math.min(5, Math.floor(tamerLevel / 5) + 1));
                          const used = char.rarity === 'EGG' ? farmEggSlots.length : farmNurserySlots.length;
                          Alert.alert('Slots ocupados', `Você possui ${used}/${max} slots disponíveis para esta área da Digifarm.`);
                        }
                      }}
                    >
                      <Feather name={char.rarity === 'EGG' ? 'sun' : 'activity'} size={18} color="#16a34a" />
                      <Text style={[styles.evoRowText, { color: '#16a34a' }]}>
                        {char.rarity === 'EGG' ? 'LEVAR PARA CHOCAR' : 'LEVAR PARA TREINAR'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {/* Evolution row — ovos/Baby/Training são processados somente na DigiFarm. */}
                  {char && !['EGG','BABY','TRAINING'].includes(String(char.rarity)) && modalEvo && modalEvoChar ? (
                    modalCanEvolve ? (
                      <TouchableOpacity
                        style={[styles.evoRow, { backgroundColor: '#f59e0b22', borderColor: '#f59e0b' }]}
                        activeOpacity={0.85}
                        onPress={() => {
                          if (!modalOwned || !modalEvo) return;
                          handleEvolve(modalOwned.ownedId, modalOwned.characterId, modalEvo.evolvesTo);
                        }}
                      >
                        <Feather name="arrow-up-circle" size={18} color="#f59e0b" />
                        <Text style={[styles.evoRowText, { color: '#f59e0b' }]}>
                          {t('collection.evolveBtn')} {modalEvo.label}
                        </Text>
                        <CharacterAvatar characterId={modalEvo.evolvesTo} size={32} />
                      </TouchableOpacity>
                    ) : (
                      <View style={[styles.evoRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                        <Feather name="lock" size={16} color={colors.mutedForeground} />
                        <Text style={[styles.evoRowText, { color: colors.mutedForeground, flex: 1 }]}>
                          → {modalEvoChar.name}
                          {' · Lv '}{modalEvo.requiredLevel}
                          {modalEvo.requiredItem ? `  · ${ITEM_NAMES[modalEvo.requiredItem] ?? modalEvo.requiredItem}` : ''}
                        </Text>
                        <CharacterAvatar characterId={modalEvo.evolvesTo} size={32} />
                      </View>
                    )
                  ) : char && !['EGG','BABY','TRAINING'].includes(String(char.rarity)) ? (
                    <View style={[styles.evoRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                      <Feather name="check-circle" size={16} color={colors.mutedForeground} />
                      <Text style={[styles.evoRowText, { color: colors.mutedForeground }]}>{t('collection.finalForm')}</Text>
                    </View>
                  ) : null}

                  {/* Alt evo row (only if different target) */}
                  {showAltEvo && (
                    modalCanAltEvolve ? (
                      <TouchableOpacity
                        style={[styles.evoRow, { backgroundColor: '#a855f722', borderColor: '#a855f7' }]}
                        activeOpacity={0.85}
                        onPress={() => {
                          if (!modalOwned || !modalAltEvo) return;
                          if (altSacrificeCharIds && altSacrificeCharIds.length > 0) {
                            // Multi-sacrifice: GameContext auto-finds all sacrifices, no picker needed
                            handleEvolve(
                              modalOwned.ownedId,
                              modalOwned.characterId,
                              modalAltEvo.evolvesTo,
                              true,
                              undefined,
                              undefined,
                              altSacrificeCharIds[0],
                            );
                          } else if (altSacrificeCharId) {
                            setPendingAltEvo({ ownedId: modalOwned.ownedId, fromCharId: modalOwned.characterId, toCharId: modalAltEvo.evolvesTo });
                            setSacrificePickerVisible(true);
                          } else {
                            handleEvolve(modalOwned.ownedId, modalOwned.characterId, modalAltEvo.evolvesTo, true);
                          }
                        }}
                      >
                        <Feather name="arrow-up-circle" size={18} color="#a855f7" />
                        <Text style={[styles.evoRowText, { color: '#a855f7' }]}>
                          {t('collection.evolveBtn')} {modalAltEvo!.label}
                        </Text>
                        <CharacterAvatar characterId={modalAltEvo!.evolvesTo} size={32} />
                      </TouchableOpacity>
                    ) : (
                      <View style={[styles.evoRow, { backgroundColor: colors.background, borderColor: '#a855f744' }]}>
                        <Feather name="lock" size={16} color="#a855f7" />
                        <Text style={[styles.evoRowText, { color: colors.mutedForeground, flex: 1 }]}>
                          → {modalAltEvoChar!.name}
                          {' · Lv '}{modalAltEvo!.requiredLevel}
                          {altSacrificeCharIds && altSacrificeCharIds.length > 0
                            ? `  · ⚔️ ${altSacrificeCharIds.map((cid) => {
                                const c = getCharacter(cid) ?? CHARACTERS[cid];
                                return c ? c.name : cid;
                              }).join(', ')}`
                            : altSacrificeChar ? `  · ⚔️ ${altSacrificeChar.name}` : ''}
                          {modalAltEvo!.requiredItem ? `  · ${ITEM_NAMES[modalAltEvo!.requiredItem] ?? modalAltEvo!.requiredItem}` : ''}
                        </Text>
                        <CharacterAvatar characterId={modalAltEvo!.evolvesTo} size={32} />
                      </View>
                    )
                  )}

                  {/* Alt2 evo row — extra alternate evolution (e.g. Black Digitron) */}
                  {modalAlt2Evo && modalAlt2EvoChar && (
                    modalCanAlt2Evolve ? (
                      <TouchableOpacity
                        style={[styles.evoRow, { backgroundColor: '#0f172a', borderColor: '#6366f1' }]}
                        activeOpacity={0.85}
                        onPress={() => {
                          if (!modalOwned || !modalAlt2Evo) return;
                          handleEvolve(modalOwned.ownedId, modalOwned.characterId, modalAlt2Evo.evolvesTo, false, undefined, true);
                        }}
                      >
                        <Feather name="arrow-up-circle" size={18} color="#6366f1" />
                        <Text style={[styles.evoRowText, { color: '#6366f1' }]}>
                          {t('collection.evolveBtn')} {modalAlt2Evo.label}
                        </Text>
                        <CharacterAvatar characterId={modalAlt2Evo.evolvesTo} size={32} />
                      </TouchableOpacity>
                    ) : (
                      <View style={[styles.evoRow, { backgroundColor: colors.background, borderColor: '#6366f144' }]}>
                        <Feather name="lock" size={16} color="#6366f1" />
                        <Text style={[styles.evoRowText, { color: colors.mutedForeground, flex: 1 }]}>
                          → {modalAlt2EvoChar.name}
                          {' · Lv '}{modalAlt2Evo.requiredLevel}
                          {modalAlt2Evo.requiredItem ? `  · ${ITEM_NAMES[modalAlt2Evo.requiredItem] ?? modalAlt2Evo.requiredItem}` : ''}
                        </Text>
                        <CharacterAvatar characterId={modalAlt2Evo.evolvesTo} size={32} />
                      </View>
                    )
                  )}

                  {/* Fusion / Jogress rows */}
                  {modalFusionRecipes.map((recipe) => {
                    const requiredPartners = recipe.partners ?? (recipe.partner ? [recipe.partner] : []);
                    const hasPartners = requiredPartners.every((partnerId) =>
                      collection.some((copy) => copy.ownedId !== modalOwned.ownedId && copy.characterId === partnerId)
                    );
                    const hasFusionItem = !recipe.requiredItem || inventory.includes(recipe.requiredItem);
                    const canOpenFusion = modalOwned.level >= recipe.requiredLevel && hasPartners && hasFusionItem;
                    const result = getCharacter(recipe.resultId) ?? CHARACTERS[recipe.resultId];
                    return (
                      <TouchableOpacity
                        key={`fusion-${recipe.resultId}-${requiredPartners.join('-')}`}
                        style={[styles.evoRow, { backgroundColor: canOpenFusion ? '#ff3c6e18' : colors.background, borderColor: canOpenFusion ? '#ff3c6e' : '#ff3c6e44' }]}
                        activeOpacity={0.85}
                        disabled={!canOpenFusion}
                        onPress={() => {
                          closeModal();
                          router.push(`/character/${modalOwned.ownedId}` as any);
                        }}
                      >
                        <Feather name={canOpenFusion ? 'git-merge' : 'lock'} size={17} color="#ff3c6e" />
                        <Text style={[styles.evoRowText, { color: canOpenFusion ? '#ff3c6e' : colors.mutedForeground, flex: 1 }]}>
                          JOGRESS → {result?.name ?? recipe.resultName}
                          {' · Lv '}{recipe.requiredLevel}
                          {requiredPartners.length > 0 ? ` · ⚔️ ${requiredPartners.map((id) => (getCharacter(id) ?? CHARACTERS[id])?.name ?? id).join(', ')}` : ''}
                          {recipe.requiredItem ? ` · ${ITEM_NAMES[recipe.requiredItem] ?? recipe.requiredItem}` : ''}
                        </Text>
                        <CharacterAvatar characterId={recipe.resultId} size={32} />
                      </TouchableOpacity>
                    );
                  })}

                  {/* Form change row */}
                  {modalFormChangeId && modalFormChangeChar && (
                    modalCanChangeForm ? (
                      <TouchableOpacity
                        style={[styles.evoRow, { backgroundColor: '#06b6d422', borderColor: '#06b6d4' }]}
                        activeOpacity={0.85}
                        onPress={() => {
                          if (!modalOwned) return;
                          changeFormDigimon(modalOwned.ownedId);
                          closeModal();
                        }}
                      >
                        <Feather name="refresh-cw" size={16} color="#06b6d4" />
                        <Text style={[styles.evoRowText, { color: '#06b6d4', flex: 1 }]}>
                          {t('collection.changeTo')} {modalFormChangeChar.name}
                        </Text>
                        <CharacterAvatar characterId={modalFormChangeId} size={32} />
                      </TouchableOpacity>
                    ) : (
                      <View style={[styles.evoRow, { backgroundColor: colors.background, borderColor: '#06b6d444' }]}>
                        <Feather name="lock" size={16} color="#06b6d4" />
                        <Text style={[styles.evoRowText, { color: colors.mutedForeground, flex: 1 }]}>
                          → {modalFormChangeChar.name} · Lv {modalFormChangeRequiredLevel}
                        </Text>
                        <CharacterAvatar characterId={modalFormChangeId} size={32} />
                      </View>
                    )
                  )}

                  {isModalMega && (
                    <View style={[styles.ascensionBox, { borderColor: modalAscensionStars === 4 ? '#facc15' : '#60a5fa', backgroundColor: '#0f172a' }]}>
                      <View style={styles.ascensionTitleRow}>
                        <Feather name="star" size={17} color="#facc15" />
                        <Text style={styles.ascensionTitle}>ASCENSÃO</Text>
                        <Text style={styles.ascensionBonus}>+{modalAscensionStars * 20}% status base</Text>
                      </View>
                      <AscensionStars stars={modalOwned.ascensionStars} size="large" />
                      {modalAscensionStars < 4 ? (
                        <>
                          <Text style={styles.ascensionRequirement}>
                            Base e sacrifício: mesmo Digimon · Lv 60 · Mega · {modalAscensionStars} estrela(s)
                            {modalAscensionStars === 3 ? ' · requer Estrela Dourada' : ''}
                          </Text>
                          {modalAscensionStars === 3 && !hasGoldenAscensionStar && (
                            <View style={styles.fragmentRow}>
                              <Image source={require('../../assets/images/items/golden_star_fragment.gif')} style={styles.goldenStarThumb} resizeMode="contain" />
                              <Text style={styles.fragmentText}>
                                Fragmentos: {pieces[GOLDEN_STAR_FRAGMENT_ID] ?? 0}/{GOLDEN_STAR_FRAGMENTS_REQUIRED}
                              </Text>
                              <TouchableOpacity
                                style={[styles.craftStarBtn, { opacity: (pieces[GOLDEN_STAR_FRAGMENT_ID] ?? 0) >= GOLDEN_STAR_FRAGMENTS_REQUIRED ? 1 : 0.45 }]}
                                disabled={(pieces[GOLDEN_STAR_FRAGMENT_ID] ?? 0) < GOLDEN_STAR_FRAGMENTS_REQUIRED}
                                onPress={() => {
                                  const crafted = craftGoldenAscensionStar();
                                  setAscensionMessage(crafted ? 'Estrela de Ascensão Dourada criada!' : 'Fragmentos insuficientes.');
                                }}
                              >
                                <Text style={styles.craftStarText}>CRIAR</Text>
                              </TouchableOpacity>
                            </View>
                          )}
                          <TouchableOpacity
                            style={[styles.ascendBtn, { opacity: canOpenAscension ? 1 : 0.45 }]}
                            disabled={!canOpenAscension}
                            onPress={() => { setAscensionMessage(''); setAscensionPickerVisible(true); }}
                          >
                            <Text style={styles.ascendBtnText}>ASCENDER PARA {modalAscensionStars + 1}★</Text>
                          </TouchableOpacity>
                          {!canOpenAscension && (
                            <Text style={styles.ascensionHint}>
                              {ascensionCandidates.length === 0
                                ? 'Falta uma segunda cópia compatível no nível 60.'
                                : modalAscensionStars === 3 && !hasGoldenAscensionStar
                                  ? 'Crie ou obtenha uma Estrela de Ascensão Dourada.'
                                  : 'Os requisitos ainda não foram cumpridos.'}
                            </Text>
                          )}
                          {!!ascensionMessage && <Text style={styles.ascensionMessage}>{ascensionMessage}</Text>}
                        </>
                      ) : (
                        <Text style={styles.ascensionMax}>ASCENSÃO DOURADA MÁXIMA</Text>
                      )}
                    </View>
                  )}

                  {/* Sacrifice row */}
                  {canSacrifice && (
                    <TouchableOpacity
                      style={[styles.evoRow, { backgroundColor: '#ef444408', borderColor: '#ef444433' }]}
                      activeOpacity={0.8}
                      onPress={() => setConfirmSacrificeVisible(true)}
                    >
                      <Feather name="trash-2" size={15} color="#ef4444" />
                      <Text style={[styles.evoRowText, { color: '#ef4444', flex: 1 }]}>
                        {t('collection.sacrificeBtn')}
                        {(sacrificeOverride || sacrificeRookieId) && (
                          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                            {' '}(+{Math.round((sacrificeOverride?.percent ?? sacrificeScanPct) * 100)}% scan)
                          </Text>
                        )}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {/* Divider */}
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />

                  {/* Ovos não podem ser definidos como ativos. */}
                  {!isEggModal && <TouchableOpacity
                    style={[styles.setActiveBtn, { backgroundColor: colors.primary }, pixelStyle]}
                    onPress={() => {
                      setSelectedCharacter(modalOwned.ownedId);
                      closeModal();
                    }}
                    activeOpacity={0.85}
                  >
                    <Feather name="star" size={16} color={colors.primaryForeground} />
                    <Text style={[styles.setActiveBtnText, { color: colors.primaryForeground }]}>{t('collection.setActive')}</Text>
                  </TouchableOpacity>}

                  {!isEggModal && <TouchableOpacity
                    style={[styles.xpBatteryButton, { borderColor: '#22c55e', backgroundColor: '#22c55e18' }, pixelStyle]}
                    onPress={() => setXpPanelVisible((visible) => !visible)}
                    activeOpacity={0.85}
                  >
                    <Image source={require('../../assets/images/battery_green.webp')} style={styles.xpBatteryButtonImage} resizeMode="contain" />
                    <Text style={styles.xpBatteryButtonText}>USAR BATERIA EXP</Text>
                    <Feather name={xpPanelVisible ? 'chevron-up' : 'chevron-down'} size={17} color="#22c55e" />
                  </TouchableOpacity>}

                  {!isEggModal && xpPanelVisible && (() => {
                    const battery = XP_BATTERIES.find((item) => item.id === selectedBatteryId) ?? XP_BATTERIES[0];
                    const available = pieces[battery.id] ?? 0;
                    return (
                      <View style={[styles.xpBatteryPanel, { borderColor: colors.border, backgroundColor: colors.background }]}> 
                        <Text style={[styles.xpBatteryPanelTitle, { color: colors.foreground }]}>Escolha a bateria</Text>
                        <View style={styles.xpBatteryOptions}>
                          {XP_BATTERIES.map((item) => {
                            const quantity = pieces[item.id] ?? 0;
                            const selected = selectedBatteryId === item.id;
                            return (
                              <TouchableOpacity
                                key={item.id}
                                style={[
                                  styles.xpBatteryOption,
                                  { borderColor: selected ? item.color : colors.border, backgroundColor: selected ? item.color + '1f' : colors.card, opacity: quantity > 0 ? 1 : 0.45 },
                                ]}
                                onPress={() => {
                                  setSelectedBatteryId(item.id);
                                  setBatteryQty(1);
                                }}
                                activeOpacity={0.8}
                              >
                                <Image source={item.img} style={styles.xpBatteryImage} resizeMode="contain" />
                                <Text style={[styles.xpBatteryAmount, { color: item.color }]}>×{quantity}</Text>
                                <Text style={[styles.xpBatteryValue, { color: colors.mutedForeground }]}>+{item.xp}</Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>

                        <View style={styles.xpQuantityRow}>
                          <TouchableOpacity
                            style={[styles.xpQuantityButton, { borderColor: colors.border }]}
                            onPress={() => setBatteryQty((quantity) => Math.max(1, quantity - 1))}
                          >
                            <Feather name="minus" size={17} color={colors.foreground} />
                          </TouchableOpacity>
                          <View style={styles.xpQuantityCenter}>
                            <Text style={[styles.xpQuantityNumber, { color: colors.foreground }]}>{batteryQty}</Text>
                            <Text style={[styles.xpQuantityAvailable, { color: colors.mutedForeground }]}>Disponível: {available}</Text>
                          </View>
                          <TouchableOpacity
                            style={[styles.xpQuantityButton, { borderColor: colors.border }]}
                            onPress={() => setBatteryQty((quantity) => Math.min(available, quantity + 1))}
                          >
                            <Feather name="plus" size={17} color={colors.foreground} />
                          </TouchableOpacity>
                        </View>

                        <Text style={[styles.xpTotalText, { color: battery.color }]}>+{(battery.xp * batteryQty).toLocaleString(getDisplayLocale())} EXP</Text>
                        <TouchableOpacity
                          style={[styles.xpConfirmButton, { backgroundColor: battery.color, opacity: available > 0 ? 1 : 0.45 }]}
                          disabled={available <= 0}
                          onPress={() => {
                            if (available <= 0) return;
                            useXpItem(modalOwned.ownedId, battery.id, batteryQty);
                            closeModal();
                          }}
                        >
                          <Image source={battery.img} style={styles.xpConfirmImage} resizeMode="contain" />
                          <Text style={styles.xpConfirmText}>CONFIRMAR USO</Text>
                        </TouchableOpacity>
                      </View>
                    );
                  })()}

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={[styles.detailBtn, { borderColor: colors.border }, pixelStyle]}
                      onPress={() => { closeModal(); router.push(`/character/${modalOwned.ownedId}`); }}
                    >
                      <Feather name="info" size={15} color={colors.foreground} />
                      <Text style={[styles.detailBtnText, { color: colors.foreground }]}>{t('collection.viewDetails')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.closeBtn, { borderColor: colors.border }, pixelStyle]}
                      onPress={closeModal}
                    >
                      <Text style={[styles.closeBtnText, { color: colors.mutedForeground }]}>{t('common.close')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              );
            })()}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {evoAnim && (
        <EvolutionAnimation
          visible
          fromCharacterId={evoAnim.fromCharId}
          toCharacterId={evoAnim.toCharId}
          onClose={() => setEvoAnim(null)}
        />
      )}

      {fusionAnim && (
        <FusionAnimation
          visible
          baseCharacterId={fusionAnim.baseCharId}
          partnerCharacterId={fusionAnim.partnerCharId}
          resultCharacterId={fusionAnim.resultCharId}
          onClose={() => setFusionAnim(null)}
        />
      )}

      {/* ── Sacrifice Confirm Modal ───────────────────────────────────── */}
      <Modal visible={confirmSacrificeVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmSheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.confirmTitle, { color: '#ef4444' }]}>Sacrificar Digimon?</Text>
            <Text style={[styles.confirmBody, { color: colors.mutedForeground }]}>
              <Text style={{ fontWeight: '700', color: colors.foreground }}>
                {modalChar?.name}
              </Text>
              {' '}será removido permanentemente da sua DigiBank.{'\n\n'}
              Possíveis recompensas:{'\n'}
              {sacrificeOverride
                ? `• +${Math.round(sacrificeOverride.percent * 100)}% scan de ${CHARACTERS[sacrificeOverride.characterId]?.name}`
                : sacrificeRookieId
                  ? `• +${Math.round(sacrificeScanPct * 100)}% scan de ${CHARACTERS[sacrificeRookieId]?.name ?? sacrificeRookieId}`
                  : '• Sem bônus de scan'}
              {sacrificeDrops.length > 0
                ? `\n• ${Math.round(sacrificeDrops[0].chance * 100)}% de ${ITEM_NAMES[sacrificeDrops[0].itemId] ?? sacrificeDrops[0].itemId}`
                : ''}
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.confirmCancelBtn, { borderColor: colors.border }]}
                onPress={() => setConfirmSacrificeVisible(false)}
              >
                <Text style={[styles.confirmCancelText, { color: colors.mutedForeground }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmSacrificeBtn}
                onPress={() => {
                  if (!modalOwned) return;
                  const result = sacrificeDigimon(modalOwned.ownedId);
                  setConfirmSacrificeVisible(false);
                  setSacrificeResult(result);
                  setModalOwned(null);
                }}
              >
                <Feather name="trash-2" size={15} color="#fff" />
                <Text style={styles.confirmSacrificeText}>Confirmar Sacrifício</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Ascension Sacrifice Picker ──────────────────────────────── */}
      <Modal visible={ascensionPickerVisible} transparent animationType="slide" onRequestClose={() => setAscensionPickerVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setAscensionPickerVisible(false)}>
          <Pressable style={[styles.modalSheet, { backgroundColor: colors.card }, pixelStyle]} onPress={(event) => event.stopPropagation()}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: '#facc15' }]}>⭐ Escolher Digimon para Ascensão</Text>
            <Text style={[styles.sheetSub, { color: colors.mutedForeground, marginBottom: 12 }]}>A cópia escolhida será consumida permanentemente.</Text>
            <Text style={{ color: '#facc15', fontSize: 11, lineHeight: 16, marginBottom: 12, textAlign: 'center' }}>
              Na Ascensão, a base e o sacrifício precisam ter a mesma quantidade de estrelas.
            </Text>
            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 360 }}>
              {ascensionCandidates.map((copy) => {
                const copyChar = getCharacter(copy.characterId) ?? CHARACTERS[copy.characterId];
                return (
                  <View key={copy.ownedId} style={[styles.sacrificePickerCard, { backgroundColor: colors.background, borderColor: '#facc1555' }, pixelStyle]}>
                    <View style={{ alignItems: 'center' }}>
                      <CharacterAvatar characterId={copy.characterId} size={56} />
                      <AscensionStars stars={copy.ascensionStars} size="small" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ color: colors.foreground, fontWeight: '700', fontSize: 14 }}>{copyChar?.name ?? copy.characterId}</Text>
                      <Text style={{ color: '#facc15', fontSize: 12, marginTop: 2 }}>Lv {copy.level} · {getAscensionStars(copy)}★</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.sacrificePickerBtn, { backgroundColor: '#ca8a04' }, pixelStyle]}
                      onPress={() => {
                        if (!modalOwned) return;
                        const result = ascendDigimon(modalOwned.ownedId, copy.ownedId);
                        setAscensionMessage(result.message);
                        setAscensionPickerVisible(false);
                        if (result.success) {
                          setAscensionAnim({ characterId: modalOwned.characterId, previousStars: getAscensionStars(modalOwned) });
                          setModalOwned(null);
                        }
                      }}
                    >
                      <Feather name="star" size={13} color="#fff" />
                      <Text style={styles.sacrificePickerBtnText}>ASCENDER</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={[styles.evoRow, { borderColor: colors.border, marginTop: 12, justifyContent: 'center' }]} onPress={() => setAscensionPickerVisible(false)}>
              <Text style={{ color: colors.mutedForeground, fontWeight: '700' }}>Cancelar</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {ascensionAnim && <AscensionAnimation visible characterId={ascensionAnim.characterId} previousStars={ascensionAnim.previousStars} onClose={() => setAscensionAnim(null)} />}

      {/* ── Alt-evo Sacrifice Picker Modal ─────────────────────────────── */}
      <Modal visible={sacrificePickerVisible} transparent animationType="slide" onRequestClose={() => setSacrificePickerVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setSacrificePickerVisible(false)}>
          <Pressable
            style={[styles.modalSheet, { backgroundColor: colors.card }, pixelStyle]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
              ⚔️ Escolher Sacrifício
            </Text>
            <Text style={[styles.sheetSub, { color: colors.mutedForeground, marginBottom: 12 }]}>
              {t('collection.pickSacrifice')} {altSacrificeChar?.name}
            </Text>
            <Text style={{ color: '#facc15', fontSize: 11, lineHeight: 16, marginBottom: 12, textAlign: 'center' }}>
              Na fusão, prevalece a menor quantidade de estrelas entre os Digimons.
            </Text>
            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 360 }}>
              {altSacrificeCopies.map((copy) => {
                const copyChar = getCharacter(copy.characterId) ?? CHARACTERS[copy.characterId];
                const rc = copyChar ? RARITY_COLORS[copyChar.rarity as keyof typeof RARITY_COLORS] : colors.primary;
                return (
                  <View key={copy.ownedId} style={[styles.sacrificePickerCard, { backgroundColor: colors.background, borderColor: '#a855f755' }, pixelStyle]}>
                    <CharacterAvatar characterId={copy.characterId} size={56} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ color: colors.foreground, fontWeight: '700', fontSize: 14 }}>
                        {copyChar?.name ?? copy.characterId}
                      </Text>
                      <Text style={{ color: rc, fontSize: 12, marginTop: 2 }}>Lv {copy.level}</Text>
                      <Text style={{ color: colors.mutedForeground, fontSize: 11 }}>
                        {copyChar ? RARITY_LABELS[copyChar.rarity] : ''}
                      </Text>
                      {modalOwned && (
                        <Text style={{ color: '#facc15', fontSize: 11, marginTop: 3 }}>
                          Resultado: {Math.min(getAscensionStars(modalOwned), getAscensionStars(copy))}★
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      style={[styles.sacrificePickerBtn, { backgroundColor: '#a855f7' }, pixelStyle]}
                      activeOpacity={0.8}
                      onPress={() => {
                        if (!pendingAltEvo) return;
                        handleEvolve(
                          pendingAltEvo.ownedId,
                          pendingAltEvo.fromCharId,
                          pendingAltEvo.toCharId,
                          true,
                          copy.ownedId,
                          undefined,
                          copy.characterId,
                        );
                      }}
                    >
                      <Feather name="zap" size={13} color="#fff" />
                      <Text style={styles.sacrificePickerBtnText}>{t('collection.sacrificeBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={[styles.evoRow, { borderColor: colors.border, marginTop: 12, justifyContent: 'center' }, pixelStyle]}
              onPress={() => setSacrificePickerVisible(false)}
            >
              <Text style={{ color: colors.mutedForeground, textAlign: 'center', fontWeight: '700' }}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Sacrifice Result Modal ────────────────────────────────────── */}
      <Modal visible={!!sacrificeResult} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmSheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Resultado do Sacrifício</Text>
            {sacrificeResult?.scanGained && (
              <View style={styles.resultRow}>
                <Feather name="search" size={16} color={colors.primary} />
                <Text style={[styles.resultText, { color: colors.foreground }]}>
                  +{sacrificeResult.scanGained.amount}% scan de{' '}
                  <Text style={{ fontWeight: '700' }}>
                    {CHARACTERS[sacrificeResult.scanGained.characterId]?.name ?? sacrificeResult.scanGained.characterId}
                  </Text>
                </Text>
              </View>
            )}
            {sacrificeResult?.droppedItem && (
              <View style={styles.resultRow}>
                <Feather name="package" size={16} color="#f59e0b" />
                <Text style={[styles.resultText, { color: colors.foreground }]}>
                  Obteve:{' '}
                  <Text style={{ fontWeight: '700', color: '#f59e0b' }}>
                    {ITEM_NAMES[sacrificeResult.droppedItem] ?? sacrificeResult.droppedItem}
                  </Text>
                </Text>
              </View>
            )}
            {!sacrificeResult?.scanGained && !sacrificeResult?.droppedItem && (
              <Text style={[styles.confirmBody, { color: colors.mutedForeground }]}>
                Nenhuma recompensa desta vez.
              </Text>
            )}
            <TouchableOpacity
              style={[styles.confirmSacrificeBtn, { backgroundColor: colors.primary }]}
              onPress={() => setSacrificeResult(null)}
            >
              <Text style={styles.confirmSacrificeText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    backgroundColor: '#0b2841',
    borderBottomColor: '#246187',
  },
  title: { fontSize: Platform.select({ web: 18, default: 20 }), fontWeight: '800' as const },
  countBadge: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  countText: { fontSize: 11, fontWeight: '700' as const },
  searchRow: { marginHorizontal: 12, marginTop: 8, marginBottom: 6, borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, height: 40, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 0 },
  filterBtnRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 6, marginBottom: 8 },
  filterBtn: { flex: 1, minWidth: 0, borderWidth: 1, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  filterBtnText: { fontSize: 10, fontWeight: '700', flexShrink: 1 },
  clearFilterBtn: { width: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: '#ef4444' },
  filterOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  filterSheet: { padding: 16, paddingBottom: 28, borderTopLeftRadius: 18, borderTopRightRadius: 18, maxHeight: '75%' },
  filterOption: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 11, marginTop: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tabBar: {
    flexDirection: 'row' as const,
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center' as const,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: '700' as const,
  },
  list: { paddingHorizontal: Platform.select({ web: 12, default: 20 }), paddingTop: 12 },
  grid: {
    padding: 10,
    gap: 6,
  },
  gridRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 6,
  },
  gridSlot: {
    minWidth: 0,
    flex: 1,
    flexBasis: 0,
    overflow: 'hidden',
  },

  // ── Grid cards ──────────────────────────────────────────────────────────────
  gridCard: {
    flex: 1,
    backgroundColor: '#0c2942',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#246187',
    overflow: 'hidden',
    alignItems: 'center',
    position: 'relative' as const,
  },
  gridLvBadge: {
    alignSelf: 'flex-end',
    paddingHorizontal: 5,
    paddingTop: 3,
  },
  gridLvText: {
    fontSize: 9,
    fontWeight: '800' as const,
  },
  gridEvoBadge: {
    position: 'absolute' as const,
    top: 3,
    left: 4,
    backgroundColor: '#f59e0b',
    borderRadius: 4,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  gridEvoBadgeText: {
    fontSize: 8,
    color: '#000',
    fontWeight: '900' as const,
  },
  gridBadgeRow: {
    flexDirection: 'row' as const,
    gap: 3,
    marginTop: 2,
    marginBottom: 4,
    flexWrap: 'wrap' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 4,
  },
  gridName: {
    fontSize: 9,
    fontWeight: '700' as const,
    textAlign: 'center' as const,
    paddingHorizontal: 4,
    marginBottom: 0,
  },
  gridBottomAccent: {
    height: 3,
    width: '100%',
    marginTop: 6,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
    gap: 14,
    maxHeight: '94%',
  },
  modalScrollContent: { gap: 14 },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
  sheetHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  sheetHeroText: {
    flex: 1,
    gap: 4,
  },
  sheetTitle: { fontSize: 16, fontWeight: '800' as const },
  sheetSubRow: { flexDirection: 'row', alignItems: 'center' },
  sheetSub: { fontSize: 13, fontWeight: '600' as const },
  sheetBadgeRow: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' as const },
  divider: { height: 1, borderRadius: 1 },

  xpBatteryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, borderWidth: 1.5, paddingVertical: 10 },
  xpBatteryButtonImage: { width: 24, height: 24 },
  xpBatteryButtonText: { flex: 1, color: '#22c55e', fontSize: 12, fontWeight: '900' as const, textAlign: 'center' as const },
  xpBatteryPanel: { borderRadius: 14, borderWidth: 1, padding: 12, gap: 10 },
  xpBatteryPanelTitle: { fontSize: 12, fontWeight: '800' as const, textAlign: 'center' as const },
  xpBatteryOptions: { flexDirection: 'row', gap: 7, justifyContent: 'center' },
  xpBatteryOption: { flex: 1, maxWidth: 78, borderRadius: 10, borderWidth: 1.5, paddingVertical: 7, alignItems: 'center' },
  xpBatteryImage: { width: 34, height: 34 },
  xpBatteryAmount: { fontSize: 11, fontWeight: '900' as const, marginTop: 2 },
  xpBatteryValue: { fontSize: 9, marginTop: 1 },
  xpQuantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  xpQuantityButton: { width: 38, height: 38, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  xpQuantityCenter: { minWidth: 90, alignItems: 'center' },
  xpQuantityNumber: { fontSize: 18, fontWeight: '900' as const },
  xpQuantityAvailable: { fontSize: 9, marginTop: 1 },
  xpTotalText: { fontSize: 14, fontWeight: '900' as const, textAlign: 'center' as const },
  xpConfirmButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 10, paddingVertical: 10 },
  xpConfirmImage: { width: 22, height: 22 },
  xpConfirmText: { color: '#fff', fontSize: 12, fontWeight: '900' as const },

  // Compact evo rows
  evoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  evoRowText: { fontSize: 13, fontWeight: '700' as const, flex: 1 },

  setActiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
  },
  setActiveBtnText: { fontSize: 13, fontWeight: '800' as const },
  modalActions: { flexDirection: 'row', gap: 10 },
  detailBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
  },
  detailBtnText: { fontSize: 13, fontWeight: '700' as const },
  closeBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
  },
  closeBtnText: { fontSize: 13, fontWeight: '600' as const },
  // ── Digivolution overlay ──────────────────────────────────────────────────
  evoOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  evoGifBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.55,
  },
  evoOverlayDim: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
    opacity: 0.35,
  },
  evoContent: {
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 32,
  },
  evoTopLabel: {
    fontSize: 17,
    fontWeight: '900' as const,
    color: '#f59e0b',
    textAlign: 'center',
    letterSpacing: 1.5,
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  evoAvatarWrap: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  evoSilhouette: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#000',
  },
  evoFromName: {
    fontSize: 15,
    fontWeight: '800' as const,
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  evoToName: {
    fontSize: 17,
    fontWeight: '900' as const,
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    textAlign: 'center',
  },
  evoBadgesRowBig: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  evoDismiss: {
    fontSize: 13,
    color: '#ffffff88',
    marginTop: 8,
  },

  // ── Sacrifice section ─────────────────────────────────────────────────────
  sacrificeSection: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  sacrificeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sacrificeTitle: {
    fontSize: 13,
    fontWeight: '800' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
  },
  sacrificeDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  sacrificeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
    marginTop: 2,
  },
  sacrificeBtnText: {
    fontSize: 13,
    fontWeight: '700' as const,
  },

  // ── Sacrifice picker card ─────────────────────────────────────────────────
  sacrificePickerCard: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  sacrificePickerBtn: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sacrificePickerBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700' as const,
  },

  // ── Ascension ────────────────────────────────────────────────────────────
  ascensionBox: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 8 },
  ascensionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  ascensionTitle: { color: '#facc15', fontSize: 13, fontWeight: '900' as const, letterSpacing: 1 },
  ascensionBonus: { color: '#86efac', fontSize: 11, fontWeight: '800' as const, marginLeft: 'auto' },
  ascensionRequirement: { color: '#cbd5e1', fontSize: 11, lineHeight: 16, textAlign: 'center' as const },
  ascensionHint: { color: '#94a3b8', fontSize: 10, lineHeight: 15, textAlign: 'center' as const },
  ascensionMessage: { color: '#fde68a', fontSize: 11, fontWeight: '700' as const, textAlign: 'center' as const },
  ascensionMax: { color: '#facc15', fontSize: 12, fontWeight: '900' as const, textAlign: 'center' as const, letterSpacing: 0.8 },
  ascendBtn: { backgroundColor: '#ca8a04', borderRadius: 10, paddingVertical: 10, alignItems: 'center' as const },
  ascendBtnText: { color: '#fff', fontSize: 12, fontWeight: '900' as const },
  fragmentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#020617', borderRadius: 10, padding: 8 },
  goldenStarThumb: { width: 34, height: 34, borderRadius: 6 },
  fragmentText: { color: '#fde68a', fontSize: 11, fontWeight: '700' as const, flex: 1 },
  craftStarBtn: { backgroundColor: '#eab308', borderRadius: 7, paddingHorizontal: 10, paddingVertical: 7 },
  craftStarText: { color: '#422006', fontSize: 10, fontWeight: '900' as const },

  // ── Confirm & result sheets ───────────────────────────────────────────────
  confirmSheet: {
    margin: 24,
    borderRadius: 20,
    padding: 22,
    gap: 14,
    alignSelf: 'center' as const,
    width: '88%',
  },
  confirmTitle: {
    fontSize: 14,
    fontWeight: '800' as const,
    textAlign: 'center' as const,
  },
  confirmBody: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center' as const,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  confirmCancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
  },
  confirmCancelText: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  confirmSacrificeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    backgroundColor: '#ef4444',
    paddingVertical: 12,
  },
  confirmSacrificeText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  resultText: {
    fontSize: 12,
    lineHeight: 20,
    flex: 1,
  },
});
