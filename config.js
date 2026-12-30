// 자료 주소. 비워 두면 data/ 안의 저장본만 보여 준다.
window.MAP_CONFIG={
  weather:'https://raw.githubusercontent.com/ExilQ/world-weather-feed/data',
  events:'https://events-production-be2766b5.up.railway.app',  // 공개용 /v1만 열려 있다. 못 읽으면 저장본을 보여 준다
  countries:['KR'],
  together:'wss://relay-production-02b1dd49.up.railway.app',  // 위치 나누기 중계. 비우면 '함께' 단추가 나오지 않는다
  // tiles와 satMap, sat, weather, events는 1.0도 함께 쓴다. 지우거나 이름을 바꾸지 않는다
  tiles:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  street:'https://tiles.openfreemap.org',   // 거리 지도(벡터). 비우면 큰길만 보인다
  forecast:'https://api.open-meteo.com/v1/forecast',  // 날씨 피드에 예보가 없을 때만 쓴다. CC BY 4.0, 비상업용
  forecast2:'https://api.met.no/weatherapi/locationforecast/2.0/compact',  // 위의 것이 안 될 때. CC BY 4.0
  sat:'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/Himawari_AHI_Band13_Clean_Infrared/default/{t}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png',  // 비우면 구름 버튼이 사라진다
  satMap:'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg',  // CC BY-NC-SA 4.0: 돈을 버는 사이트에는 못 쓴다
  air:{url:'https://api.vworld.kr/req/wmts/1.0.0/{key}/Satellite/{z}/{y}/{x}.jpeg',keyFile:'vworld-key.txt',from:13},  // 브이월드 항공사진(1.3부터). 공공누리 1유형, 제3자 권리 포함: 출처를 보여야 한다
  hideNewsOnly:true        // 사용 허락을 확인하기 전까지 켜 둔다. true면 언론 제목 목록으로만 알게 된 소식을 숨긴다
};
