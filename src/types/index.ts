export interface Event {
  id: string;
  title: string;
  date: string;
  place: string;
  status: string;
  progress: number;
}

export type VehicleStatus = '등록 완료' | '입차 대기' | '임시 허용';

export interface Vehicle {
  number: string;
  status: VehicleStatus;
}

export interface MenuItem {
  group: string;
  name: string;
  icon: string;
}

export interface Schedule {
  day: string;
  time: string;
  title: string;
  location: string;
  status: string;
}

export interface Venue {
  name: string;
  type: string;
  location: string;
  visibility: string;
  status: string;
}

export interface Banner {
  title: string;
  position: string;
  period: string;
  status: string;
  views: string;
  clicks: string;
}

export interface Incident {
  type: string;
  title: string;
  time: string;
  state: string;
}
