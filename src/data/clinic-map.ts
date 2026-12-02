// Organization and two entrances: Yandex organization 1109627586, checked 2026-12-02.
// Positions use the same Mercator projection as scripts/build-golitsino-map.py.
export const CLINIC_MAP_BOUNDS = {"left":0,"top":0,"right":1800,"bottom":1500.03} as const;
export const CLINIC_MAP_ENTRANCES = [{"longitude":36.98200889,"latitude":55.61865281,"x":848,"y":815.15},{"longitude":36.98248696,"latitude":55.61870115,"x":898.62,"y":806.09}] as const;
export const CLINIC_MAP_BRANCHES = [{
  id: 'golitsino', number: 1, street: 'Советская улица', building: 'Голицыно',
  houseNumber: '58', address: 'Советская улица, 58',
  yandexUrl: 'https://yandex.ru/maps/org/altamed_golitsyno/1109627586/',
  latitude: 55.618709, longitude: 36.982261,
  x: 874.69, y: 804.62,
}] as const;
