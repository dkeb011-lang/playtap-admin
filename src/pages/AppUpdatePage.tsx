import React, { useRef, useState } from 'react';
import { Hero } from '../components/Hero';
import './AppUpdatePage.css';

interface HomeListItem {
  id: number;
  title: string;
  subtitle: string;
}

type CmsTab = 'home' | 'performance' | 'map' | 'md' | 'faq';
type PreviewMode = 'artist' | 'timetable';
type FestivalDay = 'DAY 1' | 'DAY 2' | 'DAY 3';
type ArtistCategory = '아티스트' | 'DJ' | '동아리';
type PerformanceStatus = '예정' | '진행중' | '종료' | '취소';
type StageName = '메인 스테이지' | '서브 스테이지';
type MapCategory = '무대' | '입장/티켓' | '식음료' | 'MD/콘텐츠' | '편의시설' | '안전/의료' | '휴식/환경' | '스폰서/프로모션';
type MapMarkerType =
  | '메인 스테이지'
  | '서브 스테이지'
  | '글로벌 스테이지'
  | '루키 스테이지'
  | '입장 게이트'
  | '티켓 부스'
  | '보안검색대'
  | '종합안내소'
  | '번역 안내'
  | 'F&B 부스'
  | '맥주 부스'
  | '워터바'
  | '푸드트럭'
  | '공식 MD'
  | '아티스트 MD'
  | '콘텐츠 부스'
  | '화장실'
  | '장애인 화장실'
  | '수유실'
  | '세면대'
  | '물품보관소'
  | '모바일 충전소'
  | '키오스크'
  | '의료부스'
  | '쿨링 의료부스'
  | '경찰/보안'
  | '배리어프리 안내'
  | '흡연구역'
  | '리프레시존'
  | '피크닉존'
  | '캠핑존'
  | '스폰서 라운지'
  | '프로모션존'
  | '이벤트 팝업';

interface Performance {
  id: number;
  artistName: string;
  category: ArtistCategory;
  image: string;
  liked: boolean;
  day: FestivalDay;
  stage: StageName;
  start: string;
  end: string;
  status: PerformanceStatus;
}

interface OverlapWarning {
  ids: number[];
  message: string;
}

interface MapMarker {
  id: number;
  name: string;
  category: MapCategory;
  type: MapMarkerType;
  detail: string;
  x: number;
  y: number;
  status: '운영중' | '준비중' | '마감';
  image: string;
}

interface MdProduct {
  id: number;
  name: string;
  category: '의류' | '잡화' | '응원용품' | '한정판';
  price: number;
  image: string;
  status: '판매중' | '품절' | '준비중';
  pickup: '현장판매' | '사전예약' | '온라인';
  sizes: string;
  detail: string;
}

interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: '입장' | '티켓' | '공연' | '편의시설' | 'MD' | '기타';
  pinned: boolean;
  visible: boolean;
}

const festivalDays: FestivalDay[] = ['DAY 1', 'DAY 2', 'DAY 3'];
const stages: StageName[] = ['메인 스테이지', '서브 스테이지'];
const mapTypePresets: Record<MapCategory, MapMarkerType[]> = {
  '무대': ['메인 스테이지', '서브 스테이지', '글로벌 스테이지', '루키 스테이지'],
  '입장/티켓': ['입장 게이트', '티켓 부스', '보안검색대', '종합안내소', '번역 안내'],
  '식음료': ['F&B 부스', '맥주 부스', '워터바', '푸드트럭'],
  'MD/콘텐츠': ['공식 MD', '아티스트 MD', '콘텐츠 부스'],
  '편의시설': ['화장실', '장애인 화장실', '수유실', '세면대', '물품보관소', '모바일 충전소', '키오스크'],
  '안전/의료': ['의료부스', '쿨링 의료부스', '경찰/보안', '배리어프리 안내'],
  '휴식/환경': ['흡연구역', '리프레시존', '피크닉존', '캠핑존'],
  '스폰서/프로모션': ['스폰서 라운지', '프로모션존', '이벤트 팝업'],
};
const mapCategories = Object.keys(mapTypePresets) as MapCategory[];

const markerDescriptions: Record<MapMarkerType, string> = {
  '메인 스테이지': '대표 공연이 진행되는 메인 무대입니다.',
  '서브 스테이지': '서브 공연과 특별 무대가 진행됩니다.',
  '글로벌 스테이지': '해외 및 스페셜 라인업 공연 무대입니다.',
  '루키 스테이지': '신인 아티스트와 루키팀 공연 무대입니다.',
  '입장 게이트': '관객 입장과 팔찌 확인이 진행됩니다.',
  '티켓 부스': '티켓 교환과 현장 문의를 처리합니다.',
  '보안검색대': '입장 전 반입 물품 확인 구역입니다.',
  '종합안내소': '분실물, 운영 문의, 현장 안내를 지원합니다.',
  '번역 안내': '외국인 관객을 위한 안내 지원 구역입니다.',
  'F&B 부스': '식음료 판매 부스입니다.',
  '맥주 부스': '맥주 및 주류 판매 부스입니다.',
  '워터바': '식수와 음료를 제공하는 구역입니다.',
  '푸드트럭': '푸드트럭 메뉴를 판매합니다.',
  '공식 MD': '공식 굿즈 판매 부스입니다.',
  '아티스트 MD': '아티스트별 굿즈 판매 부스입니다.',
  '콘텐츠 부스': '체험형 콘텐츠와 현장 이벤트 부스입니다.',
  '화장실': '일반 화장실 위치입니다.',
  '장애인 화장실': '휠체어 접근 가능한 화장실입니다.',
  '수유실': '영유아 동반 관객을 위한 수유실입니다.',
  '세면대': '손 씻기와 간단한 정비가 가능한 구역입니다.',
  '물품보관소': '소지품 보관 서비스를 제공합니다.',
  '모바일 충전소': '휴대폰 충전 지원 구역입니다.',
  '키오스크': '현장 정보 확인과 셀프 안내 기기입니다.',
  '의료부스': '응급 처치와 의료 지원 구역입니다.',
  '쿨링 의료부스': '온열 질환 대응과 휴식 지원 구역입니다.',
  '경찰/보안': '안전 관리와 신고 대응 구역입니다.',
  '배리어프리 안내': '이동 약자 관객 안내 지원 구역입니다.',
  '흡연구역': '지정 흡연 가능 구역입니다.',
  '리프레시존': '관객 휴식과 재정비를 위한 구역입니다.',
  '피크닉존': '돗자리와 휴식이 가능한 구역입니다.',
  '캠핑존': '캠핑 이용객 전용 구역입니다.',
  '스폰서 라운지': '스폰서 브랜드 라운지입니다.',
  '프로모션존': '브랜드 프로모션과 이벤트 구역입니다.',
  '이벤트 팝업': '기간 한정 팝업 이벤트 구역입니다.',
};

export const AppUpdatePage: React.FC = () => {
  const mapEditorRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<CmsTab>('home');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('artist');
  const [selectedDay, setSelectedDay] = useState<FestivalDay>('DAY 2');

  const [homeConfig, setHomeConfig] = useState({
    themeColor: '#ff8f7a',
    heroImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=900',
    eventName: "서강대학교 대동제 'Odyssey'",
    eventPeriod: '2026.05.13 - 2026.05.15',
    stampTitle: '스탬프 투어',
    stampSubtitle: '현재 진행도 36%',
    mdTitle: 'MD 굿즈',
    mdSubtitle: '다양한 사전 굿즈 준비 완료!',
    bannerImage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=900',
    bannerTitle: '놓칠 수 없는 대동제 사전 혜택!',
    bannerCaption: '사전 예약자 대상 최대 50만원 혜택',
    noticeTitle: '[필독] ODYSSEY 입장 안내',
    noticeMeta: 'NEW · 26.04.23',
  });

  const [pubs, setPubs] = useState<HomeListItem[]>([
    { id: 1, title: '경영대학', subtitle: '칵테일' },
    { id: 2, title: '경제대학', subtitle: '공식주점' },
    { id: 3, title: '공과대학', subtitle: '공대의 술' },
    { id: 4, title: '인문대학', subtitle: '인문주막' },
  ]);

  const [foodTrucks, setFoodTrucks] = useState<HomeListItem[]>([
    { id: 1, title: '원키친', subtitle: '분식집' },
    { id: 2, title: '메타몽', subtitle: '떡볶이' },
    { id: 3, title: '판타스틱볼', subtitle: '타코야끼' },
  ]);

  const [performances, setPerformances] = useState<Performance[]>([
    {
      id: 1,
      artistName: 'CRYING NUT',
      category: '아티스트',
      image: 'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?q=80&w=900',
      liked: true,
      day: 'DAY 2',
      stage: '메인 스테이지',
      start: '16:20',
      end: '16:50',
      status: '예정',
    },
    {
      id: 2,
      artistName: '딥트',
      category: '아티스트',
      image: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=900',
      liked: false,
      day: 'DAY 2',
      stage: '메인 스테이지',
      start: '18:30',
      end: '19:00',
      status: '진행중',
    },
    {
      id: 3,
      artistName: '트리플에스',
      category: '아티스트',
      image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=900',
      liked: true,
      day: 'DAY 2',
      stage: '서브 스테이지',
      start: '19:00',
      end: '19:25',
      status: '예정',
    },
    {
      id: 4,
      artistName: 'YB',
      category: '아티스트',
      image: 'https://images.unsplash.com/photo-1501612780327-45045538702b?q=80&w=900',
      liked: false,
      day: 'DAY 3',
      stage: '메인 스테이지',
      start: '20:30',
      end: '21:30',
      status: '예정',
    },
  ]);

  const [mapConfig, setMapConfig] = useState({
    mapImage: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=900',
    defaultZoomLabel: '남문',
    popupTitle: '몬스터 팝업',
    popupDescription: '시험기간 몬스터 에너지와 함께 몬스터 에너지 증정 이벤트',
  });

  const [selectedMarkerId, setSelectedMarkerId] = useState(1);
  const [draggingMarkerId, setDraggingMarkerId] = useState<number | null>(null);
  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([
    {
      id: 1,
      name: 'DJ Booth',
      category: '무대',
      type: '서브 스테이지',
      detail: '중앙 광장 주무대',
      x: 64,
      y: 42,
      status: '운영중',
      image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=900',
    },
    {
      id: 2,
      name: '경영대학 주점',
      category: '식음료',
      type: '맥주 부스',
      detail: '비즈니스 클래스',
      x: 36,
      y: 58,
      status: '운영중',
      image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?q=80&w=900',
    },
    {
      id: 3,
      name: '원키친',
      category: '식음료',
      type: '푸드트럭',
      detail: '분식 메뉴',
      x: 22,
      y: 38,
      status: '준비중',
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=900',
    },
  ]);

  const [mdProducts, setMdProducts] = useState<MdProduct[]>([
    {
      id: 1,
      name: '카라 축구복 (기본)',
      category: '의류',
      price: 37000,
      image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?q=80&w=900',
      status: '판매중',
      pickup: '현장판매',
      sizes: 'S, M, L, XL, 2XL, 3XL',
      detail: '대표 유니폼 굿즈입니다. 현장 재고 소진 시 품절 처리됩니다.',
    },
    {
      id: 2,
      name: 'Odyssey 반팔티',
      category: '의류',
      price: 17000,
      image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=900',
      status: '판매중',
      pickup: '현장판매',
      sizes: 'M, L, XL',
      detail: '축제 로고가 들어간 기본 반팔 티셔츠입니다.',
    },
    {
      id: 3,
      name: '아이리브 키링',
      category: '잡화',
      price: 7000,
      image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=900',
      status: '품절',
      pickup: '사전예약',
      sizes: 'FREE',
      detail: '사전예약 수량이 마감되었습니다.',
    },
  ]);

  const [faqItems, setFaqItems] = useState<FaqItem[]>([
    {
      id: 1,
      question: '현장 입장 시 입장 줄은 어떻게 운영되며, 재학생은 어떤 절차를 거쳐야 하나요?',
      answer: '현장 입장과 팔찌 수령은 별도 구역에서 진행됩니다. 재학생은 학생 인증 후 입장권을 확인합니다.',
      category: '입장',
      pinned: true,
      visible: true,
    },
    {
      id: 2,
      question: '공연 시작 후에도 입장이 가능한가요?',
      answer: '공연 진행 중에도 입장은 가능하지만 안전 통제 상황에 따라 일시적으로 제한될 수 있습니다.',
      category: '공연',
      pinned: false,
      visible: true,
    },
    {
      id: 3,
      question: 'MD 구매 후 교환이나 환불이 가능한가요?',
      answer: '상품 불량을 제외한 단순 변심 교환/환불은 제한됩니다. 사이즈는 구매 전 확인해 주세요.',
      category: 'MD',
      pinned: false,
      visible: true,
    },
  ]);

  const updatePub = (id: number, field: keyof HomeListItem, value: string) => {
    setPubs(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const updateFoodTruck = (id: number, field: keyof HomeListItem, value: string) => {
    setFoodTrucks(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const updatePerformance = <K extends keyof Performance>(id: number, field: K, value: Performance[K]) => {
    setPerformances(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const addPerformance = () => {
    const nextId = Math.max(0, ...performances.map(item => item.id)) + 1;
    setPerformances(prev => [
      ...prev,
      {
        id: nextId,
        artistName: '신규 아티스트',
        category: '아티스트',
        image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=900',
        liked: false,
        day: selectedDay,
        stage: '서브 스테이지',
        start: '17:00',
        end: '17:30',
        status: '예정',
      },
    ]);
    setActiveTab('performance');
    setPreviewMode('timetable');
  };

  const deletePerformance = (performanceId: number) => {
    const target = performances.find(item => item.id === performanceId);
    const label = target?.artistName || '선택한 공연';

    if (window.confirm(`${label} 공연을 삭제하시겠습니까?`)) {
      setPerformances(prev => prev.filter(item => item.id !== performanceId));
    }
  };

  const updateMarker = <K extends keyof MapMarker>(id: number, field: K, value: MapMarker[K]) => {
    setMapMarkers(prev => prev.map(marker => marker.id === id ? { ...marker, [field]: value } : marker));
  };

  const addMarker = (position?: { x: number; y: number }, type: MapMarkerType = '종합안내소') => {
    const nextId = Math.max(0, ...mapMarkers.map(marker => marker.id)) + 1;
    const category = mapCategories.find(item => mapTypePresets[item].includes(type)) || '입장/티켓';
    const newMarker: MapMarker = {
      id: nextId,
      name: type,
      category,
      type,
      detail: markerDescriptions[type],
      x: position?.x ?? 50,
      y: position?.y ?? 50,
      status: '준비중',
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=900',
    };
    setMapMarkers(prev => [...prev, newMarker]);
    setSelectedMarkerId(nextId);
  };

  const deleteMarker = (markerId: number) => {
    const target = mapMarkers.find(marker => marker.id === markerId);
    if (window.confirm(`${target?.name || '선택한 마커'}를 삭제하시겠습니까?`)) {
      setMapMarkers(prev => {
        const next = prev.filter(marker => marker.id !== markerId);
        setSelectedMarkerId(next[0]?.id || 0);
        return next;
      });
    }
  };

  const updateMdProduct = <K extends keyof MdProduct>(id: number, field: K, value: MdProduct[K]) => {
    setMdProducts(prev => prev.map(product => product.id === id ? { ...product, [field]: value } : product));
  };

  const addMdProduct = () => {
    const nextId = Math.max(0, ...mdProducts.map(product => product.id)) + 1;
    setMdProducts(prev => [
      ...prev,
      {
        id: nextId,
        name: '신규 MD 상품',
        category: '잡화',
        price: 10000,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=900',
        status: '준비중',
        pickup: '현장판매',
        sizes: 'FREE',
        detail: '상품 설명을 입력하세요.',
      },
    ]);
  };

  const deleteMdProduct = (id: number) => {
    const target = mdProducts.find(product => product.id === id);
    if (window.confirm(`${target?.name || '선택한 상품'}을 삭제하시겠습니까?`)) {
      setMdProducts(prev => prev.filter(product => product.id !== id));
    }
  };

  const updateFaqItem = <K extends keyof FaqItem>(id: number, field: K, value: FaqItem[K]) => {
    setFaqItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const addFaqItem = () => {
    const nextId = Math.max(0, ...faqItems.map(item => item.id)) + 1;
    setFaqItems(prev => [
      ...prev,
      {
        id: nextId,
        question: '새 FAQ 질문을 입력하세요.',
        answer: '답변 내용을 입력하세요.',
        category: '기타',
        pinned: false,
        visible: true,
      },
    ]);
  };

  const deleteFaqItem = (id: number) => {
    const target = faqItems.find(item => item.id === id);
    if (window.confirm(`${target?.question || '선택한 FAQ'}을 삭제하시겠습니까?`)) {
      setFaqItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const applyMarkerType = (markerId: number, type: MapMarkerType) => {
    const category = mapCategories.find(item => mapTypePresets[item].includes(type)) || '입장/티켓';
    setMapMarkers(prev => prev.map(marker => marker.id === markerId ? {
      ...marker,
      type,
      category,
      name: type,
      detail: markerDescriptions[type],
    } : marker));
  };

  const getMapPosition = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = mapEditorRef.current?.getBoundingClientRect();
    if (!rect) return { x: 50, y: 50 };

    const x = Math.min(95, Math.max(5, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(88, Math.max(8, ((event.clientY - rect.top) / rect.height) * 100));
    return { x: Math.round(x), y: Math.round(y) };
  };

  const handleMapEditorPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    addMarker(getMapPosition(event));
  };

  const handleMarkerPointerDown = (event: React.PointerEvent<HTMLButtonElement>, markerId: number) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelectedMarkerId(markerId);
    setDraggingMarkerId(markerId);
  };

  const handleMapEditorPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingMarkerId) return;
    const nextPosition = getMapPosition(event);
    setMapMarkers(prev => prev.map(marker => marker.id === draggingMarkerId ? { ...marker, ...nextPosition } : marker));
  };

  const stopMarkerDrag = () => {
    setDraggingMarkerId(null);
  };

  const toggleLike = (performanceId: number) => {
    setPerformances(prev => prev.map(item => item.id === performanceId ? { ...item, liked: !item.liked } : item));
  };

  const toMinutes = (time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    return hour * 60 + minute;
  };

  const overlapWarnings: OverlapWarning[] = [];
  for (let i = 0; i < performances.length; i += 1) {
    for (let j = i + 1; j < performances.length; j += 1) {
      const a = performances[i];
      const b = performances[j];
      const sameTrack = a.day === b.day && a.stage === b.stage;
      const active = a.status !== '취소' && b.status !== '취소';
      const validTime = a.start < a.end && b.start < b.end;
      const overlaps = toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);

      if (sameTrack && active && validTime && overlaps) {
        overlapWarnings.push({
          ids: [a.id, b.id],
          message: `${a.day} ${a.stage}에서 ${a.artistName}(${a.start}-${a.end})와 ${b.artistName}(${b.start}-${b.end}) 시간이 겹칩니다.`,
        });
      }
    }
  }

  const overlappedIds = new Set(overlapWarnings.flatMap(warning => warning.ids));
  const dayPerformances = performances
    .filter(item => item.day === selectedDay)
    .sort((a, b) => a.start.localeCompare(b.start));
  const selectedMarker = mapMarkers.find(marker => marker.id === selectedMarkerId) || mapMarkers[0];

  return (
    <div className="page-content">
      <Hero
        badge="APP HOME CMS"
        title="앱 화면 정보 업데이트"
        description="홈 화면과 아티스트·타임테이블 콘텐츠를 앱 미리보기와 함께 수정합니다."
      />

      <div className="app-update-container">
        <div className="config-section">
          <div className="cms-tabs">
            <button className={`cms-tab ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>홈</button>
            <button className={`cms-tab ${activeTab === 'performance' ? 'active' : ''}`} onClick={() => setActiveTab('performance')}>아티스트·타임테이블</button>
            <button className={`cms-tab ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>지도</button>
            <button className={`cms-tab ${activeTab === 'md' ? 'active' : ''}`} onClick={() => setActiveTab('md')}>MD</button>
            <button className={`cms-tab ${activeTab === 'faq' ? 'active' : ''}`} onClick={() => setActiveTab('faq')}>FAQ</button>
          </div>

          {activeTab === 'home' ? (
            <>
              <div className="config-group">
                <h4>메인 히어로</h4>
                <div className="field-grid">
                  <label className="input-field">
                    <span>행사명</span>
                    <input value={homeConfig.eventName} onChange={e => setHomeConfig({ ...homeConfig, eventName: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>행사 기간</span>
                    <input value={homeConfig.eventPeriod} onChange={e => setHomeConfig({ ...homeConfig, eventPeriod: e.target.value })} />
                  </label>
                </div>
                <label className="input-field">
                  <span>메인 이미지 URL</span>
                  <input value={homeConfig.heroImage} onChange={e => setHomeConfig({ ...homeConfig, heroImage: e.target.value })} />
                </label>
                <label className="input-field">
                  <span>홈 포인트 컬러</span>
                  <div className="color-row">
                    <input type="color" value={homeConfig.themeColor} onChange={e => setHomeConfig({ ...homeConfig, themeColor: e.target.value })} />
                    <b>{homeConfig.themeColor}</b>
                  </div>
                </label>
              </div>

              <div className="config-group">
                <h4>상단 퀵카드</h4>
                <div className="field-grid">
                  <label className="input-field">
                    <span>스탬프 투어 제목</span>
                    <input value={homeConfig.stampTitle} onChange={e => setHomeConfig({ ...homeConfig, stampTitle: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>스탬프 투어 설명</span>
                    <input value={homeConfig.stampSubtitle} onChange={e => setHomeConfig({ ...homeConfig, stampSubtitle: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>MD 카드 제목</span>
                    <input value={homeConfig.mdTitle} onChange={e => setHomeConfig({ ...homeConfig, mdTitle: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>MD 카드 설명</span>
                    <input value={homeConfig.mdSubtitle} onChange={e => setHomeConfig({ ...homeConfig, mdSubtitle: e.target.value })} />
                  </label>
                </div>
              </div>

              <div className="config-group">
                <h4>메인 배너와 홈 공지</h4>
                <label className="input-field">
                  <span>배너 이미지 URL</span>
                  <input value={homeConfig.bannerImage} onChange={e => setHomeConfig({ ...homeConfig, bannerImage: e.target.value })} />
                </label>
                <div className="field-grid">
                  <label className="input-field">
                    <span>배너 제목</span>
                    <input value={homeConfig.bannerTitle} onChange={e => setHomeConfig({ ...homeConfig, bannerTitle: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>배너 설명</span>
                    <input value={homeConfig.bannerCaption} onChange={e => setHomeConfig({ ...homeConfig, bannerCaption: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>대표 공지 제목</span>
                    <input value={homeConfig.noticeTitle} onChange={e => setHomeConfig({ ...homeConfig, noticeTitle: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>대표 공지 메타</span>
                    <input value={homeConfig.noticeMeta} onChange={e => setHomeConfig({ ...homeConfig, noticeMeta: e.target.value })} />
                  </label>
                </div>
              </div>

              <div className="config-group">
                <h4>주점 리스트</h4>
                <div className="list-editor">
                  {pubs.map(item => (
                    <div key={item.id} className="list-editor-row">
                      <input value={item.title} onChange={e => updatePub(item.id, 'title', e.target.value)} />
                      <input value={item.subtitle} onChange={e => updatePub(item.id, 'subtitle', e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <h4>푸드트럭 리스트</h4>
                <div className="list-editor">
                  {foodTrucks.map(item => (
                    <div key={item.id} className="list-editor-row">
                      <input value={item.title} onChange={e => updateFoodTruck(item.id, 'title', e.target.value)} />
                      <input value={item.subtitle} onChange={e => updateFoodTruck(item.id, 'subtitle', e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>

              <button className="primary-btn" style={{ padding: '20px' }}>홈 화면 변경사항 저장</button>
            </>
          ) : activeTab === 'performance' ? (
            <>
              <div className="config-group">
                <div className="section-title-row">
                  <div>
                    <h4>공연 통합 편집</h4>
                    <p className="helper-text">아티스트 정보와 타임테이블 정보를 한 카드에서 같이 수정합니다.</p>
                  </div>
                  <div className="section-actions">
                    <div className="segmented">
                      {festivalDays.map(day => (
                        <button key={day} className={selectedDay === day ? 'active' : ''} onClick={() => setSelectedDay(day)}>{day}</button>
                      ))}
                    </div>
                    <button className="add-item-btn" onClick={addPerformance}>+ 공연 추가</button>
                  </div>
                </div>

                {overlapWarnings.length > 0 && (
                  <div className="overlap-alert">
                    <b>시간 겹침 확인 필요</b>
                    {overlapWarnings.map(warning => <p key={warning.message}>{warning.message}</p>)}
                  </div>
                )}

                <div className="performance-editor-list">
                  {performances.map(performance => (
                    <div key={performance.id} className={`performance-editor-card ${overlappedIds.has(performance.id) ? 'has-overlap' : ''}`}>
                      <button className={`heart-toggle ${performance.liked ? 'liked' : ''}`} onClick={() => toggleLike(performance.id)}>
                        {performance.liked ? '♥' : '♡'}
                      </button>
                      <button className="delete-performance-btn" onClick={() => deletePerformance(performance.id)}>
                        삭제
                      </button>

                      <div className="performance-editor-head">
                        <b>{performance.artistName || '이름 없음'}</b>
                        <span>{performance.day} · {performance.stage} · {performance.start}-{performance.end}</span>
                      </div>

                      <label className="input-field">
                        <span>아티스트명</span>
                        <input value={performance.artistName} onChange={e => updatePerformance(performance.id, 'artistName', e.target.value)} />
                      </label>

                      <div className="field-grid">
                        <label className="input-field">
                          <span>구분</span>
                          <select value={performance.category} onChange={e => updatePerformance(performance.id, 'category', e.target.value as ArtistCategory)}>
                            <option value="아티스트">아티스트</option>
                            <option value="DJ">DJ</option>
                            <option value="동아리">동아리</option>
                          </select>
                        </label>
                        <label className="input-field">
                          <span>출연일</span>
                          <select value={performance.day} onChange={e => updatePerformance(performance.id, 'day', e.target.value as FestivalDay)}>
                            {festivalDays.map(day => <option key={day} value={day}>{day}</option>)}
                          </select>
                        </label>
                      </div>

                      <div className="slot-grid">
                        <label className="input-field">
                          <span>스테이지</span>
                          <select value={performance.stage} onChange={e => updatePerformance(performance.id, 'stage', e.target.value as StageName)}>
                            {stages.map(stage => <option key={stage} value={stage}>{stage}</option>)}
                          </select>
                        </label>
                        <label className="input-field">
                          <span>시작</span>
                          <input type="time" value={performance.start} onChange={e => updatePerformance(performance.id, 'start', e.target.value)} />
                        </label>
                        <label className="input-field">
                          <span>종료</span>
                          <input type="time" value={performance.end} onChange={e => updatePerformance(performance.id, 'end', e.target.value)} />
                        </label>
                        <label className="input-field">
                          <span>상태</span>
                          <select value={performance.status} onChange={e => updatePerformance(performance.id, 'status', e.target.value as PerformanceStatus)}>
                            <option value="예정">예정</option>
                            <option value="진행중">진행중</option>
                            <option value="종료">종료</option>
                            <option value="취소">취소</option>
                          </select>
                        </label>
                      </div>

                      <label className="input-field">
                        <span>대표 이미지 URL</span>
                        <input value={performance.image} onChange={e => updatePerformance(performance.id, 'image', e.target.value)} />
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <button className="primary-btn" style={{ padding: '20px' }}>아티스트·타임테이블 저장</button>
            </>
          ) : activeTab === 'map' ? (
            <>
              <div className="config-group">
                <div className="section-title-row">
                  <div>
                    <h4>지도 기본 설정</h4>
                    <p className="helper-text">앱 MAP 화면의 배경 지도와 하단 팝업 기본 문구를 관리합니다.</p>
                  </div>
                  <button className="add-item-btn" onClick={() => addMarker()}>+ 기본 마커 추가</button>
                </div>
                <label className="input-field">
                  <span>지도 배경 이미지 URL</span>
                  <input value={mapConfig.mapImage} onChange={e => setMapConfig({ ...mapConfig, mapImage: e.target.value })} />
                </label>
                <div className="field-grid">
                  <label className="input-field">
                    <span>지도 하단 위치 라벨</span>
                    <input value={mapConfig.defaultZoomLabel} onChange={e => setMapConfig({ ...mapConfig, defaultZoomLabel: e.target.value })} />
                  </label>
                  <label className="input-field">
                    <span>대표 팝업 제목</span>
                    <input value={mapConfig.popupTitle} onChange={e => setMapConfig({ ...mapConfig, popupTitle: e.target.value })} />
                  </label>
                </div>
                <label className="input-field">
                  <span>대표 팝업 설명</span>
                  <input value={mapConfig.popupDescription} onChange={e => setMapConfig({ ...mapConfig, popupDescription: e.target.value })} />
                </label>
                <div className="marker-preset-panel">
                  {mapCategories.map(category => (
                    <div key={category} className="marker-preset-group">
                      <b>{category}</b>
                      <div>
                        {mapTypePresets[category].map(type => (
                          <button key={type} onClick={() => addMarker(undefined, type)}>{type}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <div className="section-title-row">
                  <div>
                    <h4>드래그 지도 편집기</h4>
                    <p className="helper-text">마커를 끌어서 위치를 바꾸고, 지도 빈 곳을 클릭하면 새 마커가 추가됩니다.</p>
                  </div>
                  <div className="segmented map-marker-tabs">
                    {mapMarkers.map(marker => (
                      <button
                        key={marker.id}
                        className={selectedMarkerId === marker.id ? 'active' : ''}
                        onClick={() => setSelectedMarkerId(marker.id)}
                      >
                        {marker.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  ref={mapEditorRef}
                  className="map-editor-canvas"
                  style={{ backgroundImage: `linear-gradient(rgba(248,250,252,.72), rgba(248,250,252,.72)), url(${mapConfig.mapImage})` }}
                  onPointerDown={handleMapEditorPointerDown}
                  onPointerMove={handleMapEditorPointerMove}
                  onPointerUp={stopMarkerDrag}
                  onPointerLeave={stopMarkerDrag}
                >
                  {mapMarkers.map(marker => (
                    <button
                      key={marker.id}
                      className={`map-editor-marker ${selectedMarkerId === marker.id ? 'active' : ''} ${draggingMarkerId === marker.id ? 'dragging' : ''}`}
                      style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                      onPointerDown={(event) => handleMarkerPointerDown(event, marker.id)}
                    >
                      <span>{marker.category}</span>
                      <b>{marker.name}</b>
                    </button>
                  ))}
                  <div className="map-editor-hint">빈 곳 클릭: 마커 추가 · 마커 드래그: 위치 이동</div>
                </div>

                {selectedMarker ? (
                  <div className="marker-editor-card">
                    <button className="delete-performance-btn" onClick={() => deleteMarker(selectedMarker.id)}>삭제</button>
                    <label className="input-field">
                      <span>마커명</span>
                      <input value={selectedMarker.name} onChange={e => updateMarker(selectedMarker.id, 'name', e.target.value)} />
                    </label>
                    <div className="field-grid">
                      <label className="input-field">
                        <span>카테고리</span>
                        <select
                          value={selectedMarker.category}
                          onChange={e => {
                            const nextCategory = e.target.value as MapCategory;
                            const nextType = mapTypePresets[nextCategory][0];
                            updateMarker(selectedMarker.id, 'category', nextCategory);
                            applyMarkerType(selectedMarker.id, nextType);
                          }}
                        >
                          {mapCategories.map(category => <option key={category} value={category}>{category}</option>)}
                        </select>
                      </label>
                      <label className="input-field">
                        <span>마커 종류</span>
                        <select value={selectedMarker.type} onChange={e => applyMarkerType(selectedMarker.id, e.target.value as MapMarkerType)}>
                          {mapTypePresets[selectedMarker.category].map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                      </label>
                    </div>
                    <div className="field-grid">
                      <label className="input-field">
                        <span>운영 상태</span>
                        <select value={selectedMarker.status} onChange={e => updateMarker(selectedMarker.id, 'status', e.target.value as MapMarker['status'])}>
                          <option value="운영중">운영중</option>
                          <option value="준비중">준비중</option>
                          <option value="마감">마감</option>
                        </select>
                      </label>
                    </div>
                    <label className="input-field">
                      <span>상세 설명</span>
                      <input value={selectedMarker.detail} onChange={e => updateMarker(selectedMarker.id, 'detail', e.target.value)} />
                    </label>
                    <div className="range-grid">
                      <label className="input-field">
                        <span>X 좌표 {selectedMarker.x}%</span>
                        <input type="range" min="5" max="95" value={selectedMarker.x} onChange={e => updateMarker(selectedMarker.id, 'x', Number(e.target.value))} />
                      </label>
                      <label className="input-field">
                        <span>Y 좌표 {selectedMarker.y}%</span>
                        <input type="range" min="8" max="88" value={selectedMarker.y} onChange={e => updateMarker(selectedMarker.id, 'y', Number(e.target.value))} />
                      </label>
                    </div>
                    <label className="input-field">
                      <span>팝업 이미지 URL</span>
                      <input value={selectedMarker.image} onChange={e => updateMarker(selectedMarker.id, 'image', e.target.value)} />
                    </label>
                  </div>
                ) : (
                  <div className="empty-preview">등록된 마커가 없습니다.</div>
                )}
              </div>

              <button className="primary-btn" style={{ padding: '20px' }}>지도 변경사항 저장</button>
            </>
          ) : activeTab === 'md' ? (
            <>
              <div className="config-group">
                <div className="section-title-row">
                  <div>
                    <h4>MD 상품 운영</h4>
                    <p className="helper-text">품절, 판매 방식, 가격, 사이즈를 현장에서 바로 갱신합니다.</p>
                  </div>
                  <button className="add-item-btn" onClick={addMdProduct}>+ 상품 추가</button>
                </div>
                <div className="md-editor-list">
                  {mdProducts.map(product => (
                    <div key={product.id} className={`md-editor-card ${product.status === '품절' ? 'soldout' : ''}`}>
                      <button className="delete-performance-btn" onClick={() => deleteMdProduct(product.id)}>삭제</button>
                      <div className="md-editor-head">
                        <img src={product.image} alt={product.name} />
                        <div>
                          <b>{product.name}</b>
                          <span>{product.price.toLocaleString()}원 · {product.status}</span>
                        </div>
                      </div>
                      <label className="input-field">
                        <span>상품명</span>
                        <input value={product.name} onChange={e => updateMdProduct(product.id, 'name', e.target.value)} />
                      </label>
                      <div className="field-grid">
                        <label className="input-field">
                          <span>카테고리</span>
                          <select value={product.category} onChange={e => updateMdProduct(product.id, 'category', e.target.value as MdProduct['category'])}>
                            <option value="의류">의류</option>
                            <option value="잡화">잡화</option>
                            <option value="응원용품">응원용품</option>
                            <option value="한정판">한정판</option>
                          </select>
                        </label>
                        <label className="input-field">
                          <span>가격</span>
                          <input type="number" value={product.price} onChange={e => updateMdProduct(product.id, 'price', Number(e.target.value))} />
                        </label>
                        <label className="input-field">
                          <span>판매 상태</span>
                          <select value={product.status} onChange={e => updateMdProduct(product.id, 'status', e.target.value as MdProduct['status'])}>
                            <option value="판매중">판매중</option>
                            <option value="품절">품절</option>
                            <option value="준비중">준비중</option>
                          </select>
                        </label>
                        <label className="input-field">
                          <span>수령/판매 방식</span>
                          <select value={product.pickup} onChange={e => updateMdProduct(product.id, 'pickup', e.target.value as MdProduct['pickup'])}>
                            <option value="현장판매">현장판매</option>
                            <option value="사전예약">사전예약</option>
                            <option value="온라인">온라인</option>
                          </select>
                        </label>
                      </div>
                      <label className="input-field">
                        <span>사이즈/옵션</span>
                        <input value={product.sizes} onChange={e => updateMdProduct(product.id, 'sizes', e.target.value)} />
                      </label>
                      <label className="input-field">
                        <span>상품 이미지 URL</span>
                        <input value={product.image} onChange={e => updateMdProduct(product.id, 'image', e.target.value)} />
                      </label>
                      <label className="input-field">
                        <span>판매 안내</span>
                        <input value={product.detail} onChange={e => updateMdProduct(product.id, 'detail', e.target.value)} />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <button className="primary-btn" style={{ padding: '20px' }}>MD 변경사항 저장</button>
            </>
          ) : (
            <>
              <div className="config-group">
                <div className="section-title-row">
                  <div>
                    <h4>FAQ 운영</h4>
                    <p className="helper-text">반복 문의를 줄이기 위해 상단 고정, 노출 여부, 카테고리를 관리합니다.</p>
                  </div>
                  <button className="add-item-btn" onClick={addFaqItem}>+ FAQ 추가</button>
                </div>
                <div className="faq-editor-list">
                  {faqItems.map(item => (
                    <div key={item.id} className={`faq-editor-card ${!item.visible ? 'hidden-faq' : ''}`}>
                      <button className="delete-performance-btn" onClick={() => deleteFaqItem(item.id)}>삭제</button>
                      <div className="field-grid">
                        <label className="input-field">
                          <span>카테고리</span>
                          <select value={item.category} onChange={e => updateFaqItem(item.id, 'category', e.target.value as FaqItem['category'])}>
                            <option value="입장">입장</option>
                            <option value="티켓">티켓</option>
                            <option value="공연">공연</option>
                            <option value="편의시설">편의시설</option>
                            <option value="MD">MD</option>
                            <option value="기타">기타</option>
                          </select>
                        </label>
                        <div className="faq-switch-row">
                          <label><input type="checkbox" checked={item.pinned} onChange={e => updateFaqItem(item.id, 'pinned', e.target.checked)} /> 상단 고정</label>
                          <label><input type="checkbox" checked={item.visible} onChange={e => updateFaqItem(item.id, 'visible', e.target.checked)} /> 앱 노출</label>
                        </div>
                      </div>
                      <label className="input-field">
                        <span>질문</span>
                        <input value={item.question} onChange={e => updateFaqItem(item.id, 'question', e.target.value)} />
                      </label>
                      <label className="input-field">
                        <span>답변</span>
                        <textarea value={item.answer} onChange={e => updateFaqItem(item.id, 'answer', e.target.value)} rows={4} />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <button className="primary-btn" style={{ padding: '20px' }}>FAQ 변경사항 저장</button>
            </>
          )}
        </div>

        <div className="phone-preview-wrapper">
          <p style={{ fontWeight: 900, color: 'var(--muted)', fontSize: '13px' }}>
            LIVE PREVIEW · {activeTab === 'home' ? 'HOME' : activeTab === 'map' ? 'MAP' : activeTab === 'md' ? 'MD' : activeTab === 'faq' ? 'FAQ' : previewMode.toUpperCase()}
          </p>
          <div className="phone-case">
            <div className="phone-notch"></div>
            <div className="phone-screen home-preview-screen">
              <div className="phone-status">
                <b>09:41</b>
                <span>●●●</span>
              </div>

              {activeTab === 'home' ? (
                <HomePreview
                  homeConfig={homeConfig}
                  pubs={pubs}
                  foodTrucks={foodTrucks}
                />
              ) : activeTab === 'performance' ? (
                <PerformancePreview
                  mode={previewMode}
                  selectedDay={selectedDay}
                  performances={dayPerformances}
                  onModeChange={setPreviewMode}
                  onDayChange={setSelectedDay}
                  onLike={toggleLike}
                />
              ) : activeTab === 'map' ? (
                <MapPreview
                  mapConfig={mapConfig}
                  markers={mapMarkers}
                  selectedMarkerId={selectedMarkerId}
                  onSelectMarker={setSelectedMarkerId}
                />
              ) : activeTab === 'md' ? (
                <MdPreview products={mdProducts} />
              ) : (
                <FaqPreview items={faqItems} />
              )}

              <div className="app-bottom-nav" style={{ '--active-color': homeConfig.themeColor } as React.CSSProperties}>
                <span>ARTIST</span>
                <span>PERSONAL</span>
                <b>HOME</b>
                <span>MAP</span>
                <span>MORE</span>
              </div>
            </div>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--muted)', textAlign: 'center' }}>앱 화면 CMS 미리보기</p>
        </div>
      </div>
    </div>
  );
};

const HomePreview: React.FC<{
  homeConfig: {
    themeColor: string;
    heroImage: string;
    eventName: string;
    eventPeriod: string;
    stampTitle: string;
    stampSubtitle: string;
    mdTitle: string;
    mdSubtitle: string;
    bannerImage: string;
    bannerTitle: string;
    bannerCaption: string;
    noticeTitle: string;
    noticeMeta: string;
  };
  pubs: HomeListItem[];
  foodTrucks: HomeListItem[];
}> = ({ homeConfig, pubs, foodTrucks }) => (
  <div className="home-preview-content">
    <section className="home-hero-preview" style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,.15), rgba(0,0,0,.78)), url(${homeConfig.heroImage})` }}>
      <div className="home-logo">Odyssey</div>
      <div>
        <h2>{homeConfig.eventName}</h2>
        <p>{homeConfig.eventPeriod}</p>
      </div>
    </section>

    <div className="quick-card">
      <span>ST</span>
      <div>
        <b>{homeConfig.stampTitle}</b>
        <p>{homeConfig.stampSubtitle}</p>
      </div>
    </div>
    <div className="quick-card">
      <span>MD</span>
      <div>
        <b>{homeConfig.mdTitle}</b>
        <p>{homeConfig.mdSubtitle}</p>
      </div>
    </div>

    <section className="banner-preview" style={{ backgroundImage: `linear-gradient(to right, rgba(0,0,0,.75), rgba(0,0,0,.15)), url(${homeConfig.bannerImage})` }}>
      <b>{homeConfig.bannerTitle}</b>
      <span style={{ background: homeConfig.themeColor }}>{homeConfig.bannerCaption}</span>
    </section>

    <PreviewSection title="공지사항">
      <div className="home-notice-row">
        <b>{homeConfig.noticeTitle}</b>
        <span>{homeConfig.noticeMeta}</span>
      </div>
      <div className="home-notice-row muted">
        <b>ODYSSEY 앱 사전 이벤트 공개</b>
        <span>26.04.21</span>
      </div>
    </PreviewSection>

    <PreviewSection title="주점 리스트">
      <div className="mini-card-grid">
        {pubs.map(item => <MiniCard key={item.id} item={item} />)}
      </div>
    </PreviewSection>

    <PreviewSection title="푸드트럭 리스트">
      <div className="mini-card-grid">
        {foodTrucks.map(item => <MiniCard key={item.id} item={item} />)}
      </div>
    </PreviewSection>
  </div>
);

const PerformancePreview: React.FC<{
  mode: PreviewMode;
  selectedDay: FestivalDay;
  performances: Performance[];
  onModeChange: (mode: PreviewMode) => void;
  onDayChange: (day: FestivalDay) => void;
  onLike: (performanceId: number) => void;
}> = ({ mode, selectedDay, performances, onModeChange, onDayChange, onLike }) => (
  <div className="artist-preview-content">
    <h3>ARTIST</h3>
    <div className="artist-preview-tabs">
      <button className={mode === 'artist' ? 'active' : ''} onClick={() => onModeChange('artist')}>라인업</button>
      <button className={mode === 'timetable' ? 'active' : ''} onClick={() => onModeChange('timetable')}>타임테이블</button>
    </div>
    <div className="day-filter">
      {festivalDays.map(day => (
        <button key={day} className={selectedDay === day ? 'active' : ''} onClick={() => onDayChange(day)}>{day.replace('DAY ', 'Day ')}</button>
      ))}
    </div>

    {mode === 'artist' ? (
      <div className="lineup-preview-list">
        <b className="preview-day-title">{selectedDay}</b>
        {performances.length ? performances.map(performance => (
          <ArtistPreviewCard key={performance.id} performance={performance} onLike={onLike} />
        )) : (
          <div className="empty-preview">해당 날짜에 등록된 아티스트가 없습니다.</div>
        )}
      </div>
    ) : (
      <div className="stage-timetable-preview">
        {stages.map(stage => (
          <div key={stage} className="stage-column">
            <b>{stage}</b>
            <div className="time-card-list">
              {performances.filter(item => item.stage === stage).length ? (
                performances
                  .filter(item => item.stage === stage)
                  .map(performance => <TimetablePreviewCard key={performance.id} performance={performance} onLike={onLike} />)
              ) : (
                <div className="empty-stage">등록 없음</div>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const PreviewSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="preview-section">
    <div className="preview-section-head">
      <b>{title}</b>
      <span>MORE</span>
    </div>
    {children}
  </section>
);

const MiniCard: React.FC<{ item: HomeListItem }> = ({ item }) => (
  <div className="mini-card">
    <span>□</span>
    <b>{item.title}</b>
    <p>{item.subtitle}</p>
  </div>
);

const ArtistPreviewCard: React.FC<{ performance: Performance; onLike: (performanceId: number) => void }> = ({ performance, onLike }) => (
  <div className="artist-card-preview" style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,.05), rgba(0,0,0,.72)), url(${performance.image})` }}>
    <span>{performance.artistName}</span>
    <button className={performance.liked ? 'liked' : ''} onClick={() => onLike(performance.id)}>
      {performance.liked ? '♥' : '♡'}
    </button>
  </div>
);

const TimetablePreviewCard: React.FC<{ performance: Performance; onLike: (performanceId: number) => void }> = ({ performance, onLike }) => (
  <div className={`schedule-card-preview ${performance.status === '취소' ? 'disabled' : ''} ${performance.status === '진행중' ? 'live' : ''}`}>
    <div>
      <b>{performance.artistName}</b>
      <span>{performance.status}</span>
    </div>
    <p>{performance.start}-{performance.end}</p>
    <button className={performance.liked ? 'liked' : ''} onClick={() => onLike(performance.id)}>
      {performance.liked ? '♥' : '♡'}
    </button>
  </div>
);

const MapPreview: React.FC<{
  mapConfig: {
    mapImage: string;
    defaultZoomLabel: string;
    popupTitle: string;
    popupDescription: string;
  };
  markers: MapMarker[];
  selectedMarkerId: number;
  onSelectMarker: (markerId: number) => void;
}> = ({ mapConfig, markers, selectedMarkerId, onSelectMarker }) => {
  const selectedMarker = markers.find(marker => marker.id === selectedMarkerId) || markers[0];

  return (
    <div className="map-preview-content">
      <h3>MAP</h3>
      <div className="map-preview-canvas" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,.78), rgba(248,250,252,.78)), url(${mapConfig.mapImage})` }}>
        {markers.map(marker => (
          <button
            key={marker.id}
            className={`map-preview-marker ${selectedMarkerId === marker.id ? 'active' : ''} ${marker.status === '마감' ? 'closed' : ''}`}
            style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
            onClick={() => onSelectMarker(marker.id)}
          >
            <span>{marker.category}</span>
            <b>{marker.type}</b>
          </button>
        ))}
        <div className="map-location-label">{mapConfig.defaultZoomLabel}</div>
      </div>

      <div className="map-category-sheet">
        {mapCategories.map(category => (
          <div key={category} className="map-category-row">
            <span>{category}</span>
            <b>{markers.filter(marker => marker.category === category).length}</b>
          </div>
        ))}
      </div>

      {selectedMarker && (
        <div className="map-popup-preview">
          <div className="map-popup-head">
            <b>{mapConfig.popupTitle || selectedMarker.name}</b>
            <span>{selectedMarker.status}</span>
          </div>
          <img src={selectedMarker.image} alt={selectedMarker.name} />
          <h4>{selectedMarker.name}</h4>
          <p>{selectedMarker.detail || mapConfig.popupDescription}</p>
        </div>
      )}
    </div>
  );
};

const MdPreview: React.FC<{ products: MdProduct[] }> = ({ products }) => {
  const visibleProducts = products;

  return (
    <div className="md-preview-content">
      <h3>MD</h3>
      <div className="md-notice-card">
        <b>2026 ODYSSEY OFFICIAL GOODS</b>
        <p>사전수량 안내사항 · 현장구매 안내사항 · 기타 안내사항</p>
      </div>
      <div className="md-preview-grid">
        {visibleProducts.map(product => (
          <div key={product.id} className={`md-product-card ${product.status === '품절' ? 'soldout' : ''}`}>
            <div className="md-product-image" style={{ backgroundImage: `url(${product.image})` }}>
              {product.status !== '판매중' && <span>{product.status}</span>}
            </div>
            <b>{product.name}</b>
            <p>{product.price.toLocaleString()}원</p>
            <small>{product.pickup} · {product.sizes}</small>
          </div>
        ))}
      </div>
    </div>
  );
};

const FaqPreview: React.FC<{ items: FaqItem[] }> = ({ items }) => {
  const visibleItems = items
    .filter(item => item.visible)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="faq-preview-content">
      <h3>FAQ</h3>
      <div className="faq-preview-title">
        <b>자주 묻는 <span>질문</span></b>
        <p>궁금한 내용을 눌러 답변을 확인해보세요.</p>
      </div>
      <div className="faq-preview-list">
        {visibleItems.map(item => (
          <div key={item.id} className={`faq-preview-item ${item.pinned ? 'pinned' : ''}`}>
            <div>
              <span>Q</span>
              <b>{item.question}</b>
            </div>
            <p>{item.answer}</p>
            <small>{item.category}{item.pinned ? ' · 고정' : ''}</small>
          </div>
        ))}
      </div>
    </div>
  );
};
