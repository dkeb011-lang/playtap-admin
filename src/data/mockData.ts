import { Event, MenuItem, Schedule, Venue, Banner, Incident, Vehicle } from '../types';

export const EVENTS: Event[] = [
  {
    id: 'sogang',
    title: '서강대학교 대동제',
    date: '2026.05.13. ~ 2026.05.15.',
    place: '서강대학교 캠퍼스',
    status: '운영 준비중',
    progress: 74,
  },
  {
    id: 'pentaport',
    title: '인천 펜타포트',
    date: '2026.07.30. ~ 2026.08.01.',
    place: '송도 달빛축제공원',
    status: '기획 진행중',
    progress: 42,
  },
];

export const MENU: MenuItem[] = [
  { group: 'MAIN', name: '대시보드', icon: '▦' },
  { group: '행사관리', name: '기본정보 수정', icon: '✎' },
  { group: '행사관리', name: '일정 관리', icon: '◷' },
  { group: '행사관리', name: '장소 관리', icon: '⌖' },
  { group: '행사관리', name: '배너 관리', icon: '▣' },
  { group: '입장·티켓', name: '입장관리', icon: '⇥' },
  { group: '입장·티켓', name: '티켓 관리', icon: '◇' },
  { group: '입장·티켓', name: '요금 관리', icon: '₩' },
  { group: '방문자', name: '일반 방문자 관리', icon: '◉' },
  { group: '방문자', name: '관리자 및 프레스 관리', icon: '◎' },
  { group: '방문자', name: '차량등록', icon: '▤' },
  { group: '운영', name: '포인트 정산 관리', icon: '₽' },
  { group: '운영', name: '인원 및 혼잡 관리', icon: '▥' },
  { group: 'APP 관리', name: '정보 업데이트', icon: '⇪' },
  { group: 'APP 관리', name: '공지사항 추가', icon: '✉' },
  { group: 'SETTING', name: '관리자 설정', icon: '⚙' },
];

export const SCHEDULES: Schedule[] = [
  { day: 'DAY 1', time: '10:00', title: '게이트 오픈 / 티켓 배부 시작', location: '정문 A·B 게이트', status: '확정' },
  { day: 'DAY 1', time: '14:00', title: '스폰서 프로모션 운영', location: '스폰서 프로모션 존', status: '확정' },
  { day: 'DAY 1', time: '19:30', title: '메인 아티스트 공연', location: '메인 스테이지', status: '대기' },
  { day: 'DAY 2', time: '09:00', title: '스태프 집합 및 장비 점검', location: '운영본부', status: '확정' },
  { day: 'DAY 2', time: '17:00', title: 'F&B 피크타임 운영', location: 'F&B A·B 구역', status: '모니터링' },
  { day: 'DAY 3', time: '22:30', title: '퇴장 안내 및 이동 동선 관리', location: '전 게이트', status: '예정' },
];

export const VENUES: Venue[] = [
  { name: '메인 스테이지', type: '공연', location: '중앙 광장', visibility: '앱 노출', status: '운영' },
  { name: 'A 게이트', type: '입장', location: '정문 방향', visibility: '앱 노출', status: 'RFID 연결' },
  { name: 'F&B A 구역', type: '부스', location: '학생회관 옆', visibility: '앱 노출', status: '결제 가능' },
  { name: '응급 의료부스', type: '안전', location: '메인 스테이지 오른쪽', visibility: '앱 노출', status: '대기' },
  { name: '운영본부', type: '운영', location: '체육관 1층', visibility: '비공개', status: '운영' },
];

export const BANNERS: Banner[] = [
  { title: 'KB 프로모션 메인 배너', position: '앱 메인 상단', period: '05.13 10:00 ~ 05.15 22:00', status: '노출중', views: '128,400', clicks: '8,240' },
  { title: '입장 안내 배너', position: '티켓 화면', period: '05.13 09:00 ~ 05.15 21:00', status: '노출중', views: '74,120', clicks: '5,010' },
  { title: '긴급 공지 배너', position: '앱 메인 팝업', period: '예약 대기', status: '대기중', views: '-', clicks: '-' },
];

export const INCIDENTS: Incident[] = [
  { type: '응급', title: 'A 게이트 인근 응급 조치', time: '18:12', state: '처리중' },
  { type: '운영', title: 'F&B B 구역 결제 단말 지연', time: '17:46', state: '확인완료' },
  { type: '혼잡', title: '메인 스테이지 진입 동선 혼잡', time: '17:20', state: '모니터링' },
];

export const INITIAL_VEHICLES: Vehicle[] = [
  { number: '12가 3456', status: '등록 완료' },
  { number: '34나 7890', status: '등록 완료' },
  { number: '56다 1122', status: '입차 대기' },
  { number: '78라 3344', status: '등록 완료' },
  { number: '90마 5566', status: '임시 허용' },
];
